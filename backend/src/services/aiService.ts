import Expense from '../models/Expense';
import Category from '../models/Category';

export class AIService {
  static async predictCategory(description: string, userId: string): Promise<{
    predictedCategory: string;
    confidence: number;
    alternatives: string[];
  }> {
    // Get user's historical expense data
    const userExpenses = await Expense.find({ user: userId })
      .limit(100);

    // Calculate category frequency
    const categoryFrequency: { [key: string]: number } = {};
    userExpenses.forEach(expense => {
      categoryFrequency[expense.category] = (categoryFrequency[expense.category] || 0) + 1;
    });

    // Keyword-based prediction
    const descriptionLower = description.toLowerCase();
    let predictedCategory = 'Other';

    const keywordMap: { [key: string]: string[] } = {
      'Food': ['food', 'restaurant', 'meal', 'dinner', 'lunch', 'breakfast', 'groceries', 'cafe', 'pizza', 'burger'],
      'Transport': ['transport', 'uber', 'taxi', 'bus', 'train', 'gas', 'fuel', 'parking', 'metro', 'subway'],
      'Shopping': ['shopping', 'clothes', 'shoes', 'electronics', 'amazon', 'walmart', 'target', 'mall'],
      'Entertainment': ['movie', 'concert', 'game', 'entertainment', 'netflix', 'spotify', 'theater', 'show'],
      'Bills': ['bill', 'electricity', 'water', 'internet', 'phone', 'rent', 'mortgage', 'insurance'],
      'Healthcare': ['medical', 'doctor', 'pharmacy', 'health', 'medicine', 'dental', 'hospital']
    };

    // Check for keyword matches
    for (const [category, keywords] of Object.entries(keywordMap)) {
      if (keywords.some(keyword => descriptionLower.includes(keyword))) {
        predictedCategory = category;
        break;
      }
    }

    // If no keyword match, use most frequent category
    if (predictedCategory === 'Other' && Object.keys(categoryFrequency).length > 0) {
      const mostFrequent = Object.entries(categoryFrequency)
        .sort(([,a], [,b]) => b - a)[0][0];
      predictedCategory = mostFrequent;
    }

    // Calculate confidence based on keyword match strength
    let confidence = 0.5; // Base confidence
    if (predictedCategory !== 'Other') {
      const matchedKeywords = keywordMap[predictedCategory]?.filter(keyword => 
        descriptionLower.includes(keyword)
      ) || [];
      confidence = Math.min(0.9, 0.5 + (matchedKeywords.length * 0.1));
    }

    // Get alternatives (top 3 most frequent categories)
    const alternatives = Object.entries(categoryFrequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([category]) => category);

    return {
      predictedCategory,
      confidence,
      alternatives
    };
  }

  static async getExpenseInsights(userId: string, period: 'week' | 'month' | 'year' = 'month') {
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

    // Calculate insights
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const averageExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;
    
    // Category breakdown
    const categoryBreakdown: { [key: string]: number } = {};
    expenses.forEach(expense => {
      categoryBreakdown[expense.category] = (categoryBreakdown[expense.category] || 0) + expense.amount;
    });

    // Top spending categories
    const topCategories = Object.entries(categoryBreakdown)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([category, amount]) => ({ category, amount }));

    // Spending trend analysis
    const daysDiff = Math.ceil((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const dailyAverage = daysDiff > 0 ? totalExpenses / daysDiff : 0;

    // Spending pattern analysis
    const spendingPatterns = this.analyzeSpendingPatterns(expenses);

    return {
      period,
      totalExpenses,
      averageExpense,
      dailyAverage,
      topCategories,
      totalTransactions: expenses.length,
      spendingPatterns,
      insights: {
        mostExpensiveCategory: topCategories[0]?.category || 'N/A',
        averageTransactionValue: averageExpense,
        spendingFrequency: expenses.length / Math.max(daysDiff, 1),
        budgetRecommendation: this.generateBudgetRecommendation(totalExpenses, period)
      }
    };
  }

  private static analyzeSpendingPatterns(expenses: any[]) {
    // Group by day of week
    const dayOfWeekSpending: { [key: string]: number } = {};
    expenses.forEach(expense => {
      const day = new Date(expense.date).toLocaleDateString('en-US', { weekday: 'long' });
      dayOfWeekSpending[day] = (dayOfWeekSpending[day] || 0) + expense.amount;
    });

    // Find peak spending day
    const peakDay = Object.entries(dayOfWeekSpending)
      .sort(([,a], [,b]) => b - a)[0];

    return {
      peakSpendingDay: peakDay?.[0] || 'N/A',
      dayOfWeekBreakdown: dayOfWeekSpending
    };
  }

  private static generateBudgetRecommendation(totalExpenses: number, period: string): string {
    const monthlyAverage = period === 'month' ? totalExpenses : 
                          period === 'week' ? totalExpenses * 4 : 
                          totalExpenses / 12;

    if (monthlyAverage > 2000) {
      return 'Consider reviewing your spending habits. Your monthly average is above typical household expenses.';
    } else if (monthlyAverage > 1000) {
      return 'Your spending is within moderate range. Consider setting up a budget to track expenses better.';
    } else {
      return 'Great job managing your expenses! Your spending is well-controlled.';
    }
  }
} 