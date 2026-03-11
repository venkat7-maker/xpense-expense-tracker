export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Expense {
  id: number;
  user_id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
  description?: string;
  is_recurring?: boolean;
  recurring_frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export interface Budget {
  id: number;
  user_id: number;
  category: string;
  limit_amount: number;
  month: string;
  spent?: number;
  remaining?: number;
  percent?: number;
}

export interface AnalyticsSummary {
  total: number;
  monthly: number;
  topCategory: { category: string; amount: number } | null;
  budgetStatus: {
    category: string;
    limit: number;
    spent: number;
    remaining: number;
    percent: number;
  }[];
  trend: { month: string; amount: number }[];
  categorySummary: { category: string; amount: number }[];
  recent: Expense[];
}

export type Category = 'Food' | 'Transport' | 'Shopping' | 'Bills' | 'Entertainment' | 'Health' | 'Housing' | 'Utilities' | 'Education' | 'Travel' | 'Personal Care' | 'Gifts' | 'Investment' | 'Insurance' | 'Other';
