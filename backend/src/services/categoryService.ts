import Category, { ICategory } from '../models/Category';

export class CategoryService {
  static async getCategories(userId: string): Promise<ICategory[]> {
    return await Category.find({
      $or: [
        { isDefault: true },
        { user: userId }
      ]
    }).sort({ isDefault: -1, name: 1 });
  }

  static async createCategory(categoryData: {
    name: string;
    color?: string;
    icon?: string;
    user: string;
  }): Promise<ICategory> {
    const category = new Category({
      ...categoryData,
      isDefault: false
    });
    return await category.save();
  }

  static async updateCategory(categoryId: string, userId: string, updateData: Partial<ICategory>): Promise<ICategory | null> {
    return await Category.findOneAndUpdate(
      { _id: categoryId, user: userId, isDefault: false },
      updateData,
      { new: true, runValidators: true }
    );
  }

  static async deleteCategory(categoryId: string, userId: string): Promise<boolean> {
    const result = await Category.deleteOne({
      _id: categoryId,
      user: userId,
      isDefault: false
    });
    return result.deletedCount > 0;
  }

  static async getCategoryById(categoryId: string, userId: string): Promise<ICategory | null> {
    return await Category.findOne({
      _id: categoryId,
      $or: [
        { isDefault: true },
        { user: userId }
      ]
    });
  }

  static async getDefaultCategories(): Promise<ICategory[]> {
    return await Category.find({ isDefault: true }).sort({ name: 1 });
  }

  static async createDefaultCategories(): Promise<void> {
    const defaultCategories = [
      { name: 'Food', color: '#EF4444', icon: '🍔', isDefault: true },
      { name: 'Transport', color: '#3B82F6', icon: '🚗', isDefault: true },
      { name: 'Shopping', color: '#8B5CF6', icon: '🛍️', isDefault: true },
      { name: 'Entertainment', color: '#F59E0B', icon: '🎬', isDefault: true },
      { name: 'Bills', color: '#10B981', icon: '📄', isDefault: true },
      { name: 'Healthcare', color: '#EC4899', icon: '🏥', isDefault: true },
      { name: 'Other', color: '#6B7280', icon: '💰', isDefault: true }
    ];

    for (const categoryData of defaultCategories) {
      const existingCategory = await Category.findOne({
        name: categoryData.name,
        isDefault: true
      });

      if (!existingCategory) {
        await Category.create(categoryData);
      }
    }
  }
} 