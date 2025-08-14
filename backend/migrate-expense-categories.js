const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Expense = require('./src/models/Expense');
const Category = require('./src/models/Category');

async function migrateExpenseCategories() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker');
    console.log('✅ Connected to MongoDB');

    // Get all expenses
    const expenses = await Expense.find({});
    console.log(`📊 Found ${expenses.length} expenses to migrate`);

    let updatedCount = 0;
    let skippedCount = 0;

    for (const expense of expenses) {
      try {
        // Check if category is already an ObjectId (already migrated)
        if (mongoose.Types.ObjectId.isValid(expense.category) && typeof expense.category === 'string') {
          // Find the category by name first (in case it's stored as name)
          let category = await Category.findById(expense.category);
          
          if (!category) {
            // Try to find by name (for backward compatibility)
            category = await Category.findOne({ name: expense.category });
          }

          if (category) {
            // Update the expense to use the category ObjectId
            await Expense.findByIdAndUpdate(expense._id, {
              category: category._id
            });
            console.log(`✅ Updated expense ${expense._id}: ${expense.description} -> category: ${category.name}`);
            updatedCount++;
          } else {
            console.log(`⚠️  No category found for expense ${expense._id}: ${expense.description} (category: ${expense.category})`);
            skippedCount++;
          }
        } else {
          console.log(`⏭️  Expense ${expense._id} already has proper category reference`);
          skippedCount++;
        }
      } catch (error) {
        console.error(`❌ Error updating expense ${expense._id}:`, error.message);
        skippedCount++;
      }
    }

    console.log('\n📈 Migration Summary:');
    console.log(`✅ Updated: ${updatedCount} expenses`);
    console.log(`⏭️  Skipped: ${skippedCount} expenses`);
    console.log(`📊 Total processed: ${expenses.length} expenses`);

  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run migration
migrateExpenseCategories();
