import Expense, { IExpense } from '../models/Expense';

export class ExpenseService {
  static async createExpense(expenseData: {
    amount: number;
    category: string;
    description: string;
    date: Date;
    user: string;
  }): Promise<IExpense> {
    const expense = new Expense(expenseData);
    return await expense.save();
  }

  static async getExpensesByUser(userId: string, options: {
    limit?: number;
    skip?: number;
    sort?: { [key: string]: 1 | -1 };
    filter?: { [key: string]: any };
  } = {}): Promise<IExpense[]> {
    const { limit = 50, skip = 0, sort = { date: -1 }, filter = {} } = options;
    
    return await Expense.find({ user: userId, ...filter })
      .sort(sort)
      .limit(limit)
      .skip(skip);
  }

  static async getExpenseById(expenseId: string, userId: string): Promise<IExpense | null> {
    return await Expense.findOne({ _id: expenseId, user: userId });
  }

  static async updateExpense(expenseId: string, userId: string, updateData: Partial<IExpense>): Promise<IExpense | null> {
    return await Expense.findOneAndUpdate(
      { _id: expenseId, user: userId },
      updateData,
      { new: true, runValidators: true }
    );
  }

  static async deleteExpense(expenseId: string, userId: string): Promise<boolean> {
    const result = await Expense.deleteOne({ _id: expenseId, user: userId });
    return result.deletedCount > 0;
  }

  static async getExpenseStats(userId: string, period: 'week' | 'month' | 'year' = 'month') {
    const now = new Date();
    let startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    const expenses = await Expense.find({
      user: userId,
      date: { $gte: startDate, $lte: now }
    });

    const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const averageAmount = expenses.length > 0 ? totalAmount / expenses.length : 0;

    // Category breakdown
    const categoryBreakdown: { [key: string]: number } = {};
    expenses.forEach(expense => {
      categoryBreakdown[expense.category] = (categoryBreakdown[expense.category] || 0) + expense.amount;
    });

    return {
      totalAmount,
      averageAmount,
      totalTransactions: expenses.length,
      categoryBreakdown,
      period
    };
  }
} 