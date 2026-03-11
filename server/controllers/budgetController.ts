import { Request, Response, NextFunction } from "express";
import db from "../models/db.js";

export const getBudgets = (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user.id;
    const { month = new Date().toISOString().slice(0, 7) } = req.query;
    
    // Get budgets for the month
    const budgets = db.prepare("SELECT * FROM budgets WHERE user_id = ? AND month = ?").all(userId, month) as any[];
    
    // Get spending for the month per category
    const spending = db.prepare(`
      SELECT category, SUM(amount) as spent 
      FROM expenses 
      WHERE user_id = ? AND strftime('%Y-%m', date) = ? 
      GROUP BY category
    `).all(userId, month) as any[];

    // Calculate total spent for the month (all categories)
    const totalSpentResult = db.prepare(`
      SELECT SUM(amount) as total_spent 
      FROM expenses 
      WHERE user_id = ? AND strftime('%Y-%m', date) = ?
    `).get(userId, month) as any;
    const totalSpent = totalSpentResult?.total_spent || 0;

    const budgetsWithSpent = budgets.map(b => {
      const spent = spending.find(s => s.category === b.category)?.spent || 0;
      return {
        ...b,
        spent,
        remaining: b.limit_amount - spent,
        percent: b.limit_amount > 0 ? (spent / b.limit_amount) * 100 : 0
      };
    });

    res.json({
      budgets: budgetsWithSpent,
      totalSpent,
      month
    });
  } catch (error: any) {
    next(error);
  }
};

export const setBudget = (req: any, res: Response, next: NextFunction) => {
  try {
    const userId = req.user.id;
    const { category, limit_amount, month = new Date().toISOString().slice(0, 7) } = req.body;
    
    if (!category || isNaN(limit_amount)) {
      return res.status(400).json({ error: "Category and limit_amount are required" });
    }

    if (limit_amount < 0) {
      return res.status(400).json({ error: "Budget limit cannot be negative" });
    }

    const stmt = db.prepare(`
      INSERT INTO budgets (user_id, category, limit_amount, month) 
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, category, month) 
      DO UPDATE SET limit_amount = excluded.limit_amount
    `);
    
    stmt.run(userId, category, limit_amount, month);
    res.json({ success: true, category, limit_amount, month });
  } catch (error: any) {
    next(error);
  }
};

export const deleteBudget = (req: any, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid budget ID" });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: User session not found" });
    }

    // First, check if the budget exists and who it belongs to
    const budget = db.prepare("SELECT user_id FROM budgets WHERE id = ?").get(id) as { user_id: number } | undefined;

    if (!budget) {
      return res.status(404).json({ error: "Budget not found" });
    }

    if (budget.user_id !== userId) {
      return res.status(403).json({ error: "Unauthorized: You do not have permission to delete this budget" });
    }

    // Proceed with deletion using parameterized query
    const stmt = db.prepare("DELETE FROM budgets WHERE id = ? AND user_id = ?");
    const result = stmt.run(id, userId);

    if (result.changes === 0) {
      return res.status(500).json({ error: "Failed to delete budget" });
    }

    return res.json({ 
      success: true, 
      message: "Budget deleted successfully",
      id: id
    });
  } catch (error: any) {
    console.error("Delete budget error:", error);
    return next(error);
  }
};
