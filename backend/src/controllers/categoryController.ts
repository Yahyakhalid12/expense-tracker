import { Request, Response } from 'express';
import Category from '../models/Category';
import { getUserId } from '../utils/userUtils';
import { asyncHandler, OperationalError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

export const getCategories = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = getUserId(req);
  
  logger.info(`🔍 Fetching categories for user: ${userId}`);
  
  // Get both default categories and user-specific categories
  const categories = await Category.find({
    $or: [
      { isDefault: true },
      { user: userId }
    ]
  }).sort({ isDefault: -1, name: 1 });

  logger.info(`✅ Found ${categories.length} categories for user ${userId}`);
  logger.info(`📋 Categories: ${categories.map(cat => cat.name).join(', ')}`);

  res.json({
    success: true,
    categories
  });
});

export const createCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { name, color, icon } = req.body;
  const userId = getUserId(req);

  // Validate required fields
  if (!name) {
    throw new OperationalError('Category name is required', 400, 'MISSING_NAME');
  }

  // Check if category already exists for this user
  const existingCategory = await Category.findOne({
    name: { $regex: new RegExp(`^${name}$`, 'i') },
    user: userId
  });

  if (existingCategory) {
    throw new OperationalError('Category with this name already exists', 409, 'DUPLICATE_CATEGORY');
  }

  // Create new category
  const category = new Category({
    name,
    color: color || '#3B82F6',
    icon: icon || '💰',
    user: userId,
    isDefault: false
  });

  const savedCategory = await category.save();

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    category: savedCategory
  });
});

export const updateCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { name, color, icon } = req.body;
  const userId = getUserId(req);

  // Find category and ensure it belongs to the user
  const category = await Category.findOne({
    _id: id,
    user: userId,
    isDefault: false
  });

  if (!category) {
    throw new OperationalError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  // Update category
  if (name) category.name = name;
  if (color) category.color = color;
  if (icon) category.icon = icon;

  const updatedCategory = await category.save();

  res.json({
    success: true,
    message: 'Category updated successfully',
    category: updatedCategory
  });
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const userId = getUserId(req);

  // Find category and ensure it belongs to the user
  const category = await Category.findOne({
    _id: id,
    user: userId,
    isDefault: false
  });

  if (!category) {
    throw new OperationalError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  await Category.findByIdAndDelete(id);

  res.json({
    success: true,
    message: 'Category deleted successfully'
  });
}); 