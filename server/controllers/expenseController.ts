import { Request, Response, NextFunction } from "express";
import db from "../models/db.js";
import { stringify } from 'csv-stringify/sync';
import { AuthRequest } from "../middleware/authMiddleware.js";

export const getExpenses = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      sortBy = 'date', 
      order = 'DESC',
      category = '',
      startDate = '',
      endDate = ''
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    
    let query = "SELECT * FROM expenses WHERE user_id = ?";
    const params: any[] = [userId];

    if (search) {
      query += " AND (title LIKE ? OR description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    if (category) {
      query += " AND category = ?";
      params.push(category);
    }

    if (startDate) {
      query += " AND date >= ?";
      params.push(startDate);
    }

    if (endDate) {
      query += " AND date <= ?";
      params.push(endDate);
    }

    // Validate sortBy and order to prevent SQL injection
    const validSortBy = ['date', 'amount', 'title', 'category'].includes(sortBy as string) ? sortBy : 'date';
    const validOrder = ['ASC', 'DESC'].includes(order as string) ? order : 'DESC';

    query += ` ORDER BY ${validSortBy} ${validOrder} LIMIT ? OFFSET ?`;
    params.push(Number(limit), offset);

    const expenses = db.prepare(query).all(...params);
    
    // Get total count for pagination
    let countQuery = "SELECT COUNT(*) as total FROM expenses WHERE user_id = ?";
    const countParams: any[] = [userId];
    if (search) {
      countQuery += " AND (title LIKE ? OR description LIKE ?)";
      countParams.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
      countQuery += " AND category = ?";
      countParams.push(category);
    }
    if (startDate) {
      countQuery += " AND date >= ?";
      countParams.push(startDate);
    }
    if (endDate) {
      countQuery += " AND date <= ?";
      countParams.push(endDate);
    }
    const { total } = db.prepare(countQuery).get(...countParams) as any;

    res.json({
      expenses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error: any) {
    next(error);
  }
};

export const getExpenseById = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const expense = db.prepare("SELECT * FROM expenses WHERE id = ? AND user_id = ?").get(id, userId);
    
    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    res.json(expense);
  } catch (error: any) {
    next(error);
  }
};

export const createExpense = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { title, category, amount, date, description, is_recurring, recurring_frequency } = req.body;
    if (!title || !category || isNaN(amount) || !date) {
      return res.status(400).json({ error: "Missing or invalid fields" });
    }
    const stmt = db.prepare("INSERT INTO expenses (user_id, title, category, amount, date, description, is_recurring, recurring_frequency) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    const result = stmt.run(userId, title, category, amount, date, description, is_recurring ? 1 : 0, recurring_frequency || null);
    res.json({ id: Number(result.lastInsertRowid), title, category, amount, date, description, is_recurring, recurring_frequency });
  } catch (error: any) {
    next(error);
  }
};

export const updateExpense = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Check ownership
    const expense = db.prepare("SELECT user_id FROM expenses WHERE id = ?").get(id) as { user_id: number } | undefined;
    
    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    if (expense.user_id !== userId) {
      return res.status(403).json({ error: "Unauthorized: You do not have permission to update this expense" });
    }

    const { title, category, amount, date, description, is_recurring, recurring_frequency } = req.body;
    const stmt = db.prepare("UPDATE expenses SET title = ?, category = ?, amount = ?, date = ?, description = ?, is_recurring = ?, recurring_frequency = ? WHERE id = ? AND user_id = ?");
    const result = stmt.run(title, category, amount, date, description, is_recurring ? 1 : 0, recurring_frequency || null, id, userId);
    
    if (result.changes === 0) {
      return res.status(500).json({ error: "Failed to update expense" });
    }
    res.json({ success: true, message: "Updated successfully" });
  } catch (error: any) {
    next(error);
  }
};

export const deleteExpense = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid expense ID" });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: User session not found" });
    }

    // First, check if the expense exists and who it belongs to
    const expense = db.prepare("SELECT user_id FROM expenses WHERE id = ?").get(id) as { user_id: number } | undefined;

    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    if (expense.user_id !== userId) {
      return res.status(403).json({ error: "Unauthorized: You do not have permission to delete this expense" });
    }

    // Proceed with deletion using parameterized query
    const stmt = db.prepare("DELETE FROM expenses WHERE id = ? AND user_id = ?");
    const result = stmt.run(id, userId);

    if (result.changes === 0) {
      // This case should theoretically not be reached due to the check above, but good for safety
      return res.status(500).json({ error: "Failed to delete expense" });
    }

    return res.json({ 
      success: true, 
      message: "Expense deleted successfully",
      id: id
    });
  } catch (error: any) {
    console.error("Delete expense error:", error);
    return next(error);
  }
};

export const exportExpenses = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const expenses = db.prepare("SELECT title, category, amount, date, description FROM expenses WHERE user_id = ? ORDER BY date DESC").all(userId);
    
    const csv = stringify(expenses, {
      header: true,
      columns: ['title', 'category', 'amount', 'date', 'description']
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses.csv');
    res.status(200).send(csv);
  } catch (error: any) {
    next(error);
  }
};
