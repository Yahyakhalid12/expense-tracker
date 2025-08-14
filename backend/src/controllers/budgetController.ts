import { Request, Response } from 'express';
import Budget, { IBudget } from '../models/Budget';
import Expense from '../models/Expense';
import UserSettings from '../models/UserSettings';
import { logger } from '../utils/logger';

// Helper function to recalculate budget spent amounts
const recalculateBudgetSpentAmounts = async (userId: string) => {
  try {
    // Get all expenses for the user
    const expenses = await Expense.find({ user: userId });
    
    // Get the active budget
    const budget = await Budget.findOne({ userId, isActive: true });
    
    if (!budget) {
      logger.info(`No active budget found for user: ${userId}`);
      return { success: false, message: 'No active budget found' };
    }

    // Reset all spent amounts to 0
    budget.categories.forEach(category => {
      category.spentAmount = 0;
    });

    // Calculate spent amounts from actual expenses
    expenses.forEach(expense => {
      const categoryIndex = budget.categories.findIndex(
        cat => cat.categoryId.toString() === expense.category
      );
      
      if (categoryIndex >= 0) {
        budget.categories[categoryIndex].spentAmount += expense.amount;
      }
    });

    await budget.save();
    logger.info(`✅ Budget spent amounts recalculated for user: ${userId}`);
    return { success: true, budget };
  } catch (error) {
    logger.error(`❌ Error recalculating budget spent amounts for user ${userId}:`, error);
    return { success: false, error };
  }
};

// @desc Get user's current budget
// @route GET /api/budget
// @access Private
export const getCurrentBudget = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;

    logger.info(`🔍 Fetching budget for user: ${userId}`);

    const budget = await Budget.findOne({ 
      userId, 
      isActive: true 
    }).populate('categories.categoryId');

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'No active budget found. Please create a budget first.',
        hasBudget: false
      });
    }

    // Transform the budget data to include category information
    const transformedBudget = {
      ...budget.toJSON(),
      categories: budget.categories.map(cat => ({
        categoryId: cat.categoryId._id || cat.categoryId,
        allocatedAmount: cat.allocatedAmount,
        spentAmount: cat.spentAmount,
        category: cat.categoryId // This will be the populated category object
      }))
    };

    // Calculate budget statistics
    const totalAllocated = budget.categories.reduce((sum, cat) => sum + cat.allocatedAmount, 0);
    const totalSpent = budget.categories.reduce((sum, cat) => sum + cat.spentAmount, 0);
    const remainingBudget = budget.monthlyBudget - totalSpent;
    const budgetUtilization = (totalSpent / budget.monthlyBudget) * 100;

    logger.info(`✅ Budget retrieved for user: ${userId}`);

    res.json({
      success: true,
      budget: {
        ...transformedBudget,
        statistics: {
          totalAllocated,
          totalSpent,
          remainingBudget,
          budgetUtilization: Math.round(budgetUtilization * 100) / 100
        }
      },
      hasBudget: true
    });

  } catch (error) {
    logger.error('❌ Error fetching budget:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching budget'
    });
  }
};

// @desc Create or update user's budget
// @route POST /api/budget
// @access Private
export const createOrUpdateBudget = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const { monthlyBudget, currency, categories } = req.body;

    logger.info(`🔍 Creating/updating budget for user: ${userId}`);

    // Validate required fields
    if (!monthlyBudget || monthlyBudget <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Monthly budget is required and must be greater than 0'
      });
    }

    // Deactivate any existing active budget
    await Budget.updateMany(
      { userId, isActive: true },
      { isActive: false, endDate: new Date() }
    );

    // Create new budget
    const newBudget = new Budget({
      userId,
      monthlyBudget,
      currency: currency || 'USD',
      startDate: new Date(),
      categories: categories || []
    });

    const savedBudget = await newBudget.save();

    // Update user's setup completion status
    await UserSettings.findOneAndUpdate(
      { userId },
      { 
        $setOnInsert: { userId },
        currency: currency || 'USD'
      },
      { upsert: true, new: true }
    );

    logger.info(`✅ Budget created/updated for user: ${userId}`);

    res.status(201).json({
      success: true,
      message: 'Budget created successfully',
      budget: savedBudget
    });

  } catch (error) {
    logger.error('❌ Error creating/updating budget:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while creating budget'
    });
  }
};

// @desc Update budget category allocation
// @route PUT /api/budget/categories
// @access Private
export const updateCategoryAllocation = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const { categoryId, allocatedAmount } = req.body;

    logger.info(`🔍 Updating category allocation for user: ${userId}`);

    if (!categoryId || allocatedAmount === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Category ID and allocated amount are required'
      });
    }

    const budget = await Budget.findOne({ userId, isActive: true });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'No active budget found'
      });
    }

    // Update or add category allocation
    const categoryIndex = budget.categories.findIndex(
      cat => cat.categoryId.toString() === categoryId
    );

    if (categoryIndex >= 0) {
      budget.categories[categoryIndex].allocatedAmount = allocatedAmount;
    } else {
      budget.categories.push({
        categoryId: categoryId as any, // Cast to ObjectId
        allocatedAmount,
        spentAmount: 0
      });
    }

    await budget.save();

    logger.info(`✅ Category allocation updated for user: ${userId}`);

    res.json({
      success: true,
      message: 'Category allocation updated successfully',
      budget
    });

  } catch (error) {
    logger.error('❌ Error updating category allocation:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while updating category allocation'
    });
  }
};

// @desc Get budget history
// @route GET /api/budget/history
// @access Private
export const getBudgetHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const { page = 1, limit = 10 } = req.query;

    logger.info(`🔍 Fetching budget history for user: ${userId}`);

    const budgets = await Budget.find({ userId })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .populate('categories.categoryId');

    const total = await Budget.countDocuments({ userId });

    logger.info(`✅ Budget history retrieved for user: ${userId}`);

    res.json({
      success: true,
      budgets,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
        totalBudgets: total,
        hasNextPage: Number(page) * Number(limit) < total,
        hasPrevPage: Number(page) > 1
      }
    });

  } catch (error) {
    logger.error('❌ Error fetching budget history:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching budget history'
    });
  }
};

// @desc Delete budget
// @route DELETE /api/budget/:id
// @access Private
export const deleteBudget = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const { id } = req.params;

    logger.info(`🔍 Deleting budget ${id} for user: ${userId}`);

    const budget = await Budget.findOne({ _id: id, userId });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    await Budget.findByIdAndDelete(id);

    logger.info(`✅ Budget deleted for user: ${userId}`);

    res.json({
      success: true,
      message: 'Budget deleted successfully'
    });

  } catch (error) {
    logger.error('❌ Error deleting budget:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while deleting budget'
    });
  }
};

// @desc Recalculate budget spent amounts from expenses
// @route POST /api/budget/recalculate
// @access Private
export const recalculateBudget = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;

    logger.info(`🔍 Recalculating budget for user: ${userId}`);

    const result = await recalculateBudgetSpentAmounts(userId);

    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: result.message || 'Failed to recalculate budget'
      });
    }

    logger.info(`✅ Budget recalculated for user: ${userId}`);

    res.json({
      success: true,
      message: 'Budget recalculated successfully',
      budget: result.budget
    });

  } catch (error) {
    logger.error('❌ Error recalculating budget:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while recalculating budget'
    });
  }
};
