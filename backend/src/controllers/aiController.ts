import { Request, Response } from 'express';
import Expense from '../models/Expense';
import Category from '../models/Category';
import { getUserId } from '../utils/userUtils';

export const predictExpenseCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { description, amount } = req.body;
    const userId = getUserId(req);

    if (!description) {
      res.status(400).json({
        message: 'Description is required for category prediction'
      });
      return;
    }

    // Simple ML-based prediction using historical data
    const userExpenses = await Expense.find({ user: userId })
      .populate('category')
      .limit(100);

    // Group expenses by category and calculate frequency
    const categoryFrequency: { [key: string]: number } = {};
    const categoryAmounts: { [key: string]: number } = {};

    userExpenses.forEach(expense => {
      const categoryName = expense.category;
      categoryFrequency[categoryName] = (categoryFrequency[categoryName] || 0) + 1;
      categoryAmounts[categoryName] = (categoryAmounts[categoryName] || 0) + expense.amount;
    });

    // Simple keyword matching for prediction
    const descriptionLower = description.toLowerCase();
    let predictedCategory = 'Other';

    // Keyword-based prediction
    const keywordMap: { [key: string]: string[] } = {
      'Food': ['food', 'restaurant', 'meal', 'dinner', 'lunch', 'breakfast', 'groceries'],
      'Transport': ['transport', 'uber', 'taxi', 'bus', 'train', 'gas', 'fuel'],
      'Shopping': ['shopping', 'clothes', 'shoes', 'electronics', 'amazon'],
      'Entertainment': ['movie', 'concert', 'game', 'entertainment', 'netflix'],
      'Bills': ['bill', 'electricity', 'water', 'internet', 'phone', 'rent'],
      'Healthcare': ['medical', 'doctor', 'pharmacy', 'health', 'medicine']
    };

    for (const [category, keywords] of Object.entries(keywordMap)) {
      if (keywords.some(keyword => descriptionLower.includes(keyword))) {
        predictedCategory = category;
        break;
      }
    }

    // If no keyword match, use most frequent category
    if (predictedCategory === 'Other' && Object.keys(categoryFrequency).length > 0) {
      const sortedCategories = Object.entries(categoryFrequency)
        .sort(([,a], [,b]) => b - a);
      if (sortedCategories.length > 0) {
        predictedCategory = sortedCategories[0][0];
      }
    }

    res.json({
      predictedCategory,
      confidence: 0.8, // Mock confidence score
      alternatives: Object.keys(categoryFrequency).slice(0, 3)
    });
  } catch (error) {
    console.error('Category prediction error:', error);
    res.status(500).json({
      message: 'Internal server error during category prediction'
    });
  }
};

export const getExpenseInsights = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = getUserId(req);
    const { period = 'month' } = req.query;

    // Calculate date range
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
      default:
        startDate.setMonth(now.getMonth() - 1);
    }

    // Get expenses for the period with populated categories
    const expenses = await Expense.find({
      user: userId,
      date: { $gte: startDate, $lte: now }
    }).populate('category', 'name color icon');

    // Calculate insights
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const averageExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;
    
    // Category breakdown with proper category names
    const categoryBreakdown: { [key: string]: number } = {};
    expenses.forEach(expense => {
      const categoryName = typeof expense.category === 'object' && expense.category.name 
        ? expense.category.name 
        : (typeof expense.category === 'string' ? expense.category : 'Unknown');
      
      categoryBreakdown[categoryName] = (categoryBreakdown[categoryName] || 0) + expense.amount;
    });

    // Top spending categories
    const topCategories = Object.entries(categoryBreakdown)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([category, amount]) => ({ category, amount }));

    // Spending trend (daily average)
    const daysDiff = Math.ceil((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const dailyAverage = daysDiff > 0 ? totalExpenses / daysDiff : 0;

    res.json({
      period,
      totalExpenses,
      averageExpense,
      dailyAverage,
      topCategories,
      totalTransactions: expenses.length,
      insights: {
        mostExpensiveCategory: topCategories.length > 0 ? topCategories[0].category : 'N/A',
        averageTransactionValue: averageExpense,
        spendingFrequency: expenses.length / Math.max(daysDiff, 1)
      }
    });
  } catch (error) {
    console.error('Expense insights error:', error);
    res.status(500).json({
      message: 'Internal server error while generating insights'
    });
  }
}; 