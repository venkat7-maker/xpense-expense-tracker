import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../models/db.js";

const JWT_SECRET = process.env.JWT_SECRET || "expense-tracker-jwt-secret-key-2024";

export const register = async (req: Request, res: Response, next: NextFunction) => {
  const { username, email, password } = req.body;
  const trimmedEmail = email?.trim().toLowerCase();
  const trimmedUsername = username?.trim();
  const trimmedPassword = password?.trim();

  if (!trimmedEmail || !trimmedPassword || !trimmedUsername) {
    return res.status(400).json({ success: false, message: "Username, email, and password are required" });
  }

  try {
    const hashedPassword = bcrypt.hashSync(trimmedPassword, 10);
    const stmt = db.prepare("INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)");
    const result = stmt.run(trimmedUsername, trimmedEmail, hashedPassword, 'user');
    const userId = Number(result.lastInsertRowid);
    
    const token = jwt.sign({ id: userId, email: trimmedEmail, role: 'user' }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      success: true, 
      token,
      user: { id: userId, username: trimmedUsername, email: trimmedEmail, role: 'user' } 
    });
  } catch (error: any) {
    if (error.message.includes("UNIQUE")) {
      return res.status(400).json({ success: false, message: "Username or email already exists" });
    }
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const trimmedEmail = email?.trim().toLowerCase();
    const trimmedPassword = password?.trim();

    if (!trimmedEmail || !trimmedPassword) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    // Use a case-insensitive search that is compatible with the existing data
    const user: any = db.prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?)").get(trimmedEmail);
    
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = bcrypt.compareSync(trimmedPassword, user.password);
    
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    
    return res.json({ 
      success: true, 
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role } 
    });
  } catch (error: any) {
    return next(error);
  }
};

export const getMe = (req: any, res: Response, next: NextFunction) => {
  try {
    const user: any = db.prepare("SELECT id, username, email, role FROM users WHERE id = ?").get(req.user.id);
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(404).json({ success: false, message: "User not found" });
    }
  } catch (error: any) {
    next(error);
  }
};
