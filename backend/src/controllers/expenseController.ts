import { Request, Response } from 'express';
import Expense from '../models/Expense';
import Budget from '../models/Budget';
import { logger } from '../utils/logger';
import { getUserId } from '../utils/userUtils';

// Helper function to update budget spent amounts
const updateBudgetSpentAmounts = async (userId: string) => {
  try {
    logger.info(`🔄 Starting budget spent amounts update for user: ${userId}`);
    
    // Get all expenses for the user
    const expenses = await Expense.find({ user: userId }).populate('category');
    logger.info(`📊 Found ${expenses.length} expenses for user ${userId}`);
    
    // Get the active budget
    const budget = await Budget.findOne({ userId, isActive: true });
    
    if (!budget) {
      logger.info(`No active budget found for user: ${userId}`);
      return;
    }

    logger.info(`💰 Found active budget for user ${userId} with ${budget.categories.length} categories`);

    // Reset all spent amounts to 0
    budget.categories.forEach(category => {
      category.spentAmount = 0;
    });

    // Calculate spent amounts from actual expenses
    expenses.forEach(expense => {
      const categoryIndex = budget.categories.findIndex(
        cat => cat.categoryId.toString() === expense.category._id.toString()
      );
      
      if (categoryIndex >= 0) {
        budget.categories[categoryIndex].spentAmount += expense.amount;
        logger.info(`💸 Updated category ${budget.categories[categoryIndex].categoryId}: +$${expense.amount} = $${budget.categories[categoryIndex].spentAmount}`);
      } else {
        logger.warn(`⚠️ No matching category found for expense category: ${expense.category._id}`);
      }
    });

    await budget.save();
    logger.info(`✅ Budget spent amounts updated for user: ${userId}`);
  } catch (error) {
    logger.error(`❌ Error updating budget spent amounts for user ${userId}:`, error);
  }
};

// Add expense controller function
export const addExpense = async (req: Request, res: Response): Promise<void> => {
  try {
    const { amount, category, subcategory, description, date } = req.body;
    const userId = getUserId(req);
    
    logger.info(`🔍 Adding expense for user ${userId}: ${description} - $${amount}`);
    
    // Validate required fields
    if (!amount || !category || !subcategory || !description || !date) {
      res.status(400).json({ 
        success: false,
        message: 'All fields (amount, category, subcategory, description, date) are required' 
      });
      return;
    }

    // Validate amount
    if (amount <= 0) {
      res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
      return;
    }

    // Create new expense
    const expense = new Expense({
      amount,
      category,
      subcategory,
      description: description.trim(),
      date: new Date(date),
      user: userId // From auth middleware
    });

    const savedExpense = await expense.save();
    
    logger.info(`✅ Expense saved: ${savedExpense._id} - ${savedExpense.description} - $${savedExpense.amount}`);
    
    // Update budget spent amounts
    logger.info(`🔄 Updating budget spent amounts for user ${userId}`);
    await updateBudgetSpentAmounts(userId);
    
    logger.info(`✅ Expense added by user ${userId}: ${savedExpense.description} - $${savedExpense.amount}`);
    
    res.status(201).json({
      success: true,
      message: 'Expense added successfully',
      expense: savedExpense
    });
  } catch (error) {
    logger.error('❌ Error adding expense:', error);
    res.status(500).json({ 
      success: false,
      message: 'Internal server error while adding expense' 
    });
  }
};

// Get all expenses for a user
export const getExpenses = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = getUserId(req);
    const { page = 1, limit = 20, category, startDate, endDate } = req.query;

    const filter: Record<string, any> = { user: userId };
    
    if (category) {
      filter.category = category;
    }
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate as string);
      if (endDate) filter.date.$lte = new Date(endDate as string);
    }

    const expenses = await Expense.find(filter)
      .populate('category', 'name color icon')
      .sort({ date: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Expense.countDocuments(filter);

    logger.info(`📊 Expenses fetched for user ${userId}: ${expenses.length} expenses`);

    res.json({
      success: true,
      expenses,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    logger.error('❌ Error fetching expenses:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching expenses'
    });
  }
};

// Get expense by ID
export const getExpenseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = getUserId(req);

    const expense = await Expense.findOne({ _id: id, user: userId }).populate('category', 'name color icon');
    
    if (!expense) {
      res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
      return;
    }

    res.json({ 
      success: true,
      expense 
    });
  } catch (error) {
    logger.error('❌ Error fetching expense:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching expense'
    });
  }
};

// Update expense
export const updateExpense = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { amount, category, subcategory, description, date } = req.body;
    const userId = getUserId(req);

    // Validate amount if provided
    if (amount !== undefined && amount <= 0) {
      res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
      return;
    }

    const updateData: any = {};
    if (amount !== undefined) updateData.amount = amount;
    if (category !== undefined) updateData.category = category;
    if (subcategory !== undefined) updateData.subcategory = subcategory;
    if (description !== undefined) updateData.description = description.trim();
    if (date !== undefined) updateData.date = new Date(date);

    const expense = await Expense.findOneAndUpdate(
      { _id: id, user: userId },
      updateData,
      { new: true, runValidators: true }
    ).populate('category', 'name color icon');

    if (!expense) {
      res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
      return;
    }

    // Update budget spent amounts
    await updateBudgetSpentAmounts(userId);

    logger.info(`✅ Expense updated by user ${userId}: ${expense.description} - $${expense.amount}`);

    res.json({
      success: true,
      message: 'Expense updated successfully',
      expense
    });
  } catch (error) {
    logger.error('❌ Error updating expense:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while updating expense'
    });
  }
};

// Delete expense
export const deleteExpense = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = getUserId(req);

    const expense = await Expense.findOneAndDelete({ _id: id, user: userId });

    if (!expense) {
      res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
      return;
    }

    // Update budget spent amounts
    await updateBudgetSpentAmounts(userId);

    logger.info(`✅ Expense deleted by user ${userId}: ${expense.description} - $${expense.amount}`);

    res.json({
      success: true,
      message: 'Expense deleted successfully'
    });
  } catch (error) {
    logger.error('❌ Error deleting expense:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while deleting expense'
    });
  }
};