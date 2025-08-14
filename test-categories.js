const mongoose = require('mongoose');
const Category = require('./backend/src/models/Category');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/expense-tracker', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function testCategories() {
  try {
    console.log('Testing categories...');
    
    // Check if default categories exist
    const categories = await Category.find({ isDefault: true });
    console.log('Default categories found:', categories.length);
    categories.forEach(cat => {
      console.log(`- ${cat.name} (${cat._id})`);
    });
    
    // Check all categories
    const allCategories = await Category.find({});
    console.log('Total categories:', allCategories.length);
    
    // Create default categories if they don't exist
    const CategoryService = require('./backend/src/services/categoryService');
    await CategoryService.createDefaultCategories();
    
    // Check again after creation
    const updatedCategories = await Category.find({ isDefault: true });
    console.log('Default categories after creation:', updatedCategories.length);
    
  } catch (error) {
    console.error('Error testing categories:', error);
  } finally {
    mongoose.connection.close();
  }
}

testCategories();
