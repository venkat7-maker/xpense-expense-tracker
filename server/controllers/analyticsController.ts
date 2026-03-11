import { Request, Response, NextFunction } from "express";
import db from "../models/db.js";

export const getSummary = (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7); // 'YYYY-MM'
    const firstDayOfMonth = `${currentMonth}-01`;

    // Total Expenses
    const total = db.prepare("SELECT SUM(amount) as total FROM expenses WHERE user_id = ?").get(userId) as any;
    
    // Monthly Expenses
    const monthly = db.prepare("SELECT SUM(amount) as total FROM expenses WHERE user_id = ? AND date >= ?").get(userId, firstDayOfMonth) as any;

    // Top Spending Category
    const topCategory = db.prepare("SELECT category, SUM(amount) as amount FROM expenses WHERE user_id = ? GROUP BY category ORDER BY amount DESC LIMIT 1").get(userId) as any;

    // Budget Progress (Current Month)
    const budgets = db.prepare("SELECT category, limit_amount FROM budgets WHERE user_id = ? AND month = ?").all(userId, currentMonth) as any[];
    const categorySpending = db.prepare("SELECT category, SUM(amount) as amount FROM expenses WHERE user_id = ? AND date >= ? GROUP BY category").all(userId, firstDayOfMonth) as any[];

    const budgetStatus = budgets.map(b => {
      const spent = categorySpending.find(s => s.category === b.category)?.amount || 0;
      return {
        category: b.category,
        limit: b.limit_amount,
        spent,
        remaining: b.limit_amount - spent,
        percent: b.limit_amount > 0 ? (spent / b.limit_amount) * 100 : 0
      };
    });

    // Monthly Trend (Last 6 Months)
    const trend = db.prepare(`
      SELECT strftime('%Y-%m', date) as month, SUM(amount) as amount 
      FROM expenses 
      WHERE user_id = ? 
      GROUP BY month 
      ORDER BY month DESC 
      LIMIT 6
    `).all(userId) as any[];

    // Category Summary (All time)
    const categorySummary = db.prepare("SELECT category, SUM(amount) as amount FROM expenses WHERE user_id = ? GROUP BY category").all(userId);

    // Recent Expenses
    const recent = db.prepare("SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC LIMIT 50").all(userId);

    res.json({
      total: total?.total || 0,
      monthly: monthly?.total || 0,
      topCategory: topCategory || null,
      budgetStatus,
      trend: trend.reverse(),
      categorySummary,
      recent
    });
  } catch (error: any) {
    next(error);
  }
};

export const getInsights = (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user.id;
    const { year = new Date().getFullYear() } = req.query;
    
    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7);
    const lastMonthDate = new Date();
    lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
    const lastMonth = lastMonthDate.toISOString().slice(0, 7);

    // Monthly aggregation for the year
    const monthlyData = db.prepare(`
      SELECT strftime('%Y-%m', date) as month, SUM(amount) as amount 
      FROM expenses 
      WHERE user_id = ? AND strftime('%Y', date) = ?
      GROUP BY month 
      ORDER BY month ASC
    `).all(userId, year.toString()) as any[];

    // Category breakdown for the year
    const categoryData = db.prepare(`
      SELECT category, SUM(amount) as amount 
      FROM expenses 
      WHERE user_id = ? AND strftime('%Y', date) = ?
      GROUP BY category
      ORDER BY amount DESC
    `).all(userId, year.toString()) as any[];

    // Month-over-Month Comparison
    const currentMonthSpent = db.prepare("SELECT SUM(amount) as amount FROM expenses WHERE user_id = ? AND strftime('%Y-%m', date) = ?").get(userId, currentMonth) as any;
    const lastMonthSpent = db.prepare("SELECT SUM(amount) as amount FROM expenses WHERE user_id = ? AND strftime('%Y-%m', date) = ?").get(userId, lastMonth) as any;

    const currentAmount = currentMonthSpent?.amount || 0;
    const lastAmount = lastMonthSpent?.amount || 0;
    let momChange = 0;
    if (lastAmount > 0) {
      momChange = ((currentAmount - lastAmount) / lastAmount) * 100;
    }

    // Generate Smart Insights
    const textInsights: string[] = [];
    
    if (lastAmount > 0) {
      const direction = currentAmount > lastAmount ? "more" : "less";
      textInsights.push(`You spent ${Math.abs(momChange).toFixed(1)}% ${direction} than last month.`);
    }

    if (categoryData.length > 0) {
      textInsights.push(`Your highest expense category is ${categoryData[0].category}.`);
    }

    // Budget Usage Insight
    const budgets = db.prepare("SELECT limit_amount FROM budgets WHERE user_id = ? AND month = ?").all(userId, currentMonth) as any[];
    const totalBudget = budgets.reduce((sum, b) => sum + b.limit_amount, 0);
    if (totalBudget > 0) {
      const usage = (currentAmount / totalBudget) * 100;
      if (usage > 100) {
        textInsights.push(`Warning: You have exceeded your total budget by ${(usage - 100).toFixed(1)}%.`);
      } else if (usage > 80) {
        textInsights.push(`Careful: You have used ${usage.toFixed(1)}% of your monthly budget.`);
      } else {
        textInsights.push(`Great job! You are within a safe budget range (${usage.toFixed(1)}% used).`);
      }
    }

    // Trend Insight
    if (monthlyData.length >= 2) {
      const lastTwo = monthlyData.slice(-2);
      const trendDirection = lastTwo[1].amount > lastTwo[0].amount ? "increasing" : "decreasing";
      textInsights.push(`Your spending trend is currently ${trendDirection}.`);
    }

    // Highest spending month
    const highestMonth = monthlyData.reduce((prev, current) => (prev.amount > current.amount) ? prev : current, { month: 'N/A', amount: 0 });
    
    // Lowest spending month
    const lowestMonth = monthlyData.length > 0 
      ? monthlyData.reduce((prev, current) => (prev.amount < current.amount) ? prev : current)
      : { month: 'N/A', amount: 0 };

    // Average monthly spending
    const avgMonthly = monthlyData.length > 0 
      ? monthlyData.reduce((sum, item) => sum + item.amount, 0) / monthlyData.length 
      : 0;

    // Weekly average (all time)
    const weeklyAvg = db.prepare(`
      SELECT AVG(weekly_sum) as avg_weekly FROM (
        SELECT strftime('%Y-%W', date) as week, SUM(amount) as weekly_sum 
        FROM expenses 
        WHERE user_id = ? 
        GROUP BY week
      )
    `).get(userId) as any;

    res.json({
      monthlyData,
      categoryData,
      highestMonth,
      lowestMonth,
      avgMonthly,
      weeklyAverage: weeklyAvg?.avg_weekly || 0,
      year: Number(year),
      momChange,
      textInsights
    });
  } catch (error: any) {
    next(error);
  }
};
