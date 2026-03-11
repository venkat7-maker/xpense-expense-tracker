import { z } from "zod";
import { Request, Response, NextFunction } from "express";

export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error: any) {
      const firstError = error.errors?.[0]?.message || "Validation failed";
      return res.status(400).json({ 
        success: false,
        message: firstError, 
        details: error.errors 
      });
    }
  };
};

export const expenseSchema = z.object({
  body: z.object({
    title: z.string().min(1, "Title is required"),
    category: z.string().min(1, "Category is required"),
    amount: z.number().positive("Amount must be positive"),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
    description: z.string().optional(),
    is_recurring: z.boolean().optional(),
    recurring_frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']).optional().nullable(),
  })
});

export const budgetSchema = z.object({
  body: z.object({
    category: z.string().min(1, "Category is required"),
    limit_amount: z.number().nonnegative("Limit must be non-negative"),
    month: z.string().regex(/^\d{4}-\d{2}$/, "Invalid month format (YYYY-MM)"),
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
  })
});

export const registerSchema = z.object({
  body: z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  })
});
