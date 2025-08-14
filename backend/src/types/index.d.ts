import { IUser } from '../models/user';

declare global {
  namespace Express {
    interface User extends IUser {} // This extends the User interface to include IUser properties
  }
}
// User model interface (for database operations)
export interface User {
  _id: string;
  name: string;
  email: string;
  password?: string;
  isActive: boolean;
  lastLogin?: Date;
  loginAttempts: number;
  lockUntil?: Date;
  googleId?: string;
  googleEmail?: string;
  avatar?: string;
  authProvider: 'local' | 'google';
  createdAt: Date;
  updatedAt: Date;
}

// Request user interface (for JWT token data)
export interface RequestUser {
  id: string;
  email: string;
}

export interface Expense {
  _id: string;
  amount: number;
  category: string;
  description: string;
  date: Date;
  user: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  _id: string;
  name: string;
  color: string;
  icon: string;
  user?: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthToken {
  id: string;
  email: string;
  iat: number;
  exp: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  meta?: any;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ExpenseStats {
  totalAmount: number;
  averageAmount: number;
  totalTransactions: number;
  categoryBreakdown: { [key: string]: number };
  period: string;
}

export interface AIInsights {
  period: string;
  totalExpenses: number;
  averageExpense: number;
  dailyAverage: number;
  topCategories: Array<{ category: string; amount: number }>;
  totalTransactions: number;
  spendingPatterns: {
    peakSpendingDay: string;
    dayOfWeekBreakdown: { [key: string]: number };
  };
  insights: {
    mostExpensiveCategory: string;
    averageTransactionValue: number;
    spendingFrequency: number;
    budgetRecommendation: string;
  };
} 