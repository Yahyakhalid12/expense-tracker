import { Request, Response } from 'express';
import User from '../models/user';
import Category from '../models/Category';
import Expense from '../models/Expense';
import { asyncHandler, OperationalError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

// Middleware to check if user is admin
const requireAdmin = async (req: Request, res: Response, next: Function) => {
  if (!req.user || (req.user as any).role !== 'admin' && (req.user as any).role !== 'superadmin') {
    throw new OperationalError('Admin access required', 403, 'ADMIN_ACCESS_REQUIRED');
  }
  next();
};

// Get admin dashboard statistics
export const getAdminStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const [
    totalUsers,
    activeUsers,
    totalCategories,
    totalExpenses,
    recentUsers,
    monthlyStats
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Category.countDocuments(),
    Expense.countDocuments(),
    User.find().sort({ createdAt: -1 }).limit(5),
    getMonthlyStats()
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      activeUsers,
      totalCategories,
      totalExpenses,
      recentUsers,
      monthlyStats
    }
  });
});

// Get all users (admin only)
export const getAllUsers = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const { page = 1, limit = 10, search = '', status = '' } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  let query: any = {};
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  if (status) {
    query.isActive = status === 'active';
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password -loginAttempts -lockUntil')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    User.countDocuments(query)
  ]);

  // Get expense counts for each user
  const usersWithExpenses = await Promise.all(
    users.map(async (user) => {
      const expenseCount = await Expense.countDocuments({ user: user._id });
      const totalAmount = await Expense.aggregate([
        { $match: { user: user._id } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      return {
        ...user.toJSON(),
        expenseCount,
        totalAmount: totalAmount[0]?.total || 0
      };
    })
  );

  res.json({
    success: true,
    users: usersWithExpenses,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit))
    }
  });
});

// Create user (admin only)
export const createUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const { name, email, password, role = 'user' } = req.body;

  if (!name || !email) {
    throw new OperationalError('Name and email are required', 400, 'MISSING_FIELDS');
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new OperationalError('User with this email already exists', 409, 'USER_EXISTS');
  }

  // Create user
  const userData: any = {
    name,
    email,
    role,
    authProvider: 'local',
    isActive: true
  };

  if (password) {
    userData.password = password;
  }

  const newUser = await User.create(userData);

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    user: {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      isActive: newUser.isActive,
      createdAt: newUser.createdAt
    }
  });
});

// Update user (admin only)
export const updateUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const { id } = req.params;
  const { name, email, role, isActive } = req.body;

  const user = await User.findById(id);
  if (!user) {
    throw new OperationalError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Update fields
  if (name) user.name = name;
  if (email) user.email = email;
  if (role) user.role = role;
  if (typeof isActive === 'boolean') user.isActive = isActive;

  await user.save();

  res.json({
    success: true,
    message: 'User updated successfully',
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt
    }
  });
});

// Toggle user status (admin only)
export const toggleUserStatus = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const { id } = req.params;
  const { isActive } = req.body;

  const user = await User.findById(id);
  if (!user) {
    throw new OperationalError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Prevent deactivating superadmin
  if (user.role === 'superadmin' && !isActive) {
    throw new OperationalError('Cannot deactivate superadmin user', 403, 'SUPERADMIN_PROTECTED');
  }

  user.isActive = isActive;
  await user.save();

  res.json({
    success: true,
    message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt
    }
  });
});

// Get user details (admin only)
export const getUserDetails = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const { id } = req.params;

  const user = await User.findById(id).select('-password -loginAttempts -lockUntil');
  if (!user) {
    throw new OperationalError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Get user's expenses and statistics
  const [expenseCount, totalAmount, recentExpenses, monthlyStats] = await Promise.all([
    Expense.countDocuments({ user: id }),
    Expense.aggregate([
      { $match: { user: user._id } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]),
    Expense.find({ user: id })
      .populate('category', 'name color')
      .sort({ createdAt: -1 })
      .limit(10),
    getMonthlyStatsForUser(id)
  ]);

  res.json({
    success: true,
    user: {
      ...user.toJSON(),
      expenseCount,
      totalAmount: totalAmount[0]?.total || 0,
      recentExpenses,
      monthlyStats
    }
  });
});

// Delete user (admin only)
export const deleteUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const { id } = req.params;

  const user = await User.findById(id);
  if (!user) {
    throw new OperationalError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Prevent deleting superadmin
  if (user.role === 'superadmin') {
    throw new OperationalError('Cannot delete superadmin user', 403, 'SUPERADMIN_PROTECTED');
  }

  // Delete user's expenses and categories
  await Promise.all([
    Expense.deleteMany({ user: id }),
    Category.deleteMany({ user: id }),
    User.findByIdAndDelete(id)
  ]);

  res.json({
    success: true,
    message: 'User deleted successfully'
  });
});

// Get all categories (admin only)
export const getAllCategories = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const categories = await Category.find()
    .populate('user', 'name email')
    .sort({ isDefault: -1, name: 1 });

  // Get expense counts for each category
  const categoriesWithExpenses = await Promise.all(
    categories.map(async (category) => {
      const expenseCount = await Expense.countDocuments({ category: category._id });
      const totalAmount = await Expense.aggregate([
        { $match: { category: category._id } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      return {
        ...category.toJSON(),
        expenseCount,
        totalAmount: totalAmount[0]?.total || 0
      };
    })
  );

  res.json({
    success: true,
    categories: categoriesWithExpenses
  });
});

// Create global category (admin only)
export const createGlobalCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const { name, color, icon } = req.body;

  if (!name) {
    throw new OperationalError('Category name is required', 400, 'MISSING_NAME');
  }

  // Check if category already exists
  const existingCategory = await Category.findOne({
    name: { $regex: new RegExp(`^${name}$`, 'i') },
    isDefault: true
  });

  if (existingCategory) {
    throw new OperationalError('Category with this name already exists', 409, 'DUPLICATE_CATEGORY');
  }

  const category = new Category({
    name,
    color: color || '#3B82F6',
    icon: icon || '💰',
    isDefault: true
  });

  const savedCategory = await category.save();

  res.status(201).json({
    success: true,
    message: 'Global category created successfully',
    category: savedCategory
  });
});

// Update global category (admin only)
export const updateGlobalCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const { id } = req.params;
  const { name, color, icon } = req.body;

  const category = await Category.findOne({ _id: id, isDefault: true });
  if (!category) {
    throw new OperationalError('Global category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  if (name) category.name = name;
  if (color) category.color = color;
  if (icon) category.icon = icon;

  const updatedCategory = await category.save();

  res.json({
    success: true,
    message: 'Global category updated successfully',
    category: updatedCategory
  });
});

// Delete global category (admin only)
export const deleteGlobalCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await requireAdmin(req, res, () => {});

  const { id } = req.params;

  const category = await Category.findOne({ _id: id, isDefault: true });
  if (!category) {
    throw new OperationalError('Global category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  // Check if category is being used
  const expenseCount = await Expense.countDocuments({ category: id });
  if (expenseCount > 0) {
    throw new OperationalError('Cannot delete category that has expenses', 400, 'CATEGORY_IN_USE');
  }

  await Category.findByIdAndDelete(id);

  res.json({
    success: true,
    message: 'Global category deleted successfully'
  });
});

// Helper function to get monthly statistics
async function getMonthlyStats() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const [newUsers, newExpenses, totalExpenseAmount] = await Promise.all([
    User.countDocuments({ createdAt: { $gte: startOfMonth, $lte: endOfMonth } }),
    Expense.countDocuments({ createdAt: { $gte: startOfMonth, $lte: endOfMonth } }),
    Expense.aggregate([
      { $match: { createdAt: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
  ]);

  return {
    newUsers,
    newExpenses,
    totalExpenseAmount: totalExpenseAmount[0]?.total || 0
  };
}

// Helper function to get monthly statistics for a specific user
async function getMonthlyStatsForUser(userId: string) {
  const now = new Date();
  const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfCurrentMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const startOfPreviousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const [currentMonthAmount, previousMonthAmount] = await Promise.all([
    Expense.aggregate([
      { $match: { 
        user: userId,
        createdAt: { $gte: startOfCurrentMonth, $lte: endOfCurrentMonth } 
      }},
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]),
    Expense.aggregate([
      { $match: { 
        user: userId,
        createdAt: { $gte: startOfPreviousMonth, $lte: endOfPreviousMonth } 
      }},
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
  ]);

  const currentMonth = currentMonthAmount[0]?.total || 0;
  const previousMonth = previousMonthAmount[0]?.total || 0;
  const change = previousMonth > 0 ? ((currentMonth - previousMonth) / previousMonth) * 100 : 0;

  return {
    currentMonth,
    previousMonth,
    change: Math.round(change * 100) / 100
  };
}
