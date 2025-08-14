const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

// Test configuration
const testConfig = {
  headers: {
    'Content-Type': 'application/json',
    // Add your auth token here if needed
    // 'Authorization': 'Bearer YOUR_TOKEN'
  }
};

async function testCategories() {
  console.log('🔍 Testing categories API...');
  
  try {
    const response = await axios.get(`${API_BASE_URL}/categories`, testConfig);
    console.log('✅ Categories API response:', {
      success: response.data.success,
      count: response.data.categories?.length || 0,
      categories: response.data.categories?.map(cat => cat.name) || []
    });
    return response.data.categories || [];
  } catch (error) {
    console.error('❌ Categories API error:', error.response?.data || error.message);
    return [];
  }
}

async function testBudget() {
  console.log('🔍 Testing budget API...');
  
  try {
    const response = await axios.get(`${API_BASE_URL}/budget`, testConfig);
    console.log('✅ Budget API response:', {
      success: response.data.success,
      hasBudget: response.data.hasBudget,
      budget: response.data.budget ? {
        monthlyBudget: response.data.budget.monthlyBudget,
        totalSpent: response.data.budget.statistics?.totalSpent,
        remainingBudget: response.data.budget.statistics?.remainingBudget,
        categories: response.data.budget.categories?.length || 0
      } : null
    });
    return response.data.budget;
  } catch (error) {
    console.error('❌ Budget API error:', error.response?.data || error.message);
    return null;
  }
}

async function testExpenseCreation(categories) {
  if (categories.length === 0) {
    console.log('⚠️ No categories available, skipping expense test');
    return;
  }

  console.log('🔍 Testing expense creation...');
  
  const testExpense = {
    amount: 25.50,
    category: categories[0]._id,
    subcategory: 'Test Subcategory',
    description: 'Test Expense from Script',
    date: new Date().toISOString().split('T')[0]
  };

  try {
    const response = await axios.post(`${API_BASE_URL}/expenses`, testExpense, testConfig);
    console.log('✅ Expense creation response:', {
      success: response.data.success,
      expense: response.data.expense ? {
        id: response.data.expense._id,
        amount: response.data.expense.amount,
        description: response.data.expense.description,
        category: response.data.expense.category
      } : null
    });
    return response.data.expense;
  } catch (error) {
    console.error('❌ Expense creation error:', error.response?.data || error.message);
    return null;
  }
}

async function testBudgetAfterExpense() {
  console.log('🔍 Testing budget after expense creation...');
  
  try {
    const response = await axios.get(`${API_BASE_URL}/budget`, testConfig);
    console.log('✅ Budget after expense:', {
      success: response.data.success,
      hasBudget: response.data.hasBudget,
      budget: response.data.budget ? {
        monthlyBudget: response.data.budget.monthlyBudget,
        totalSpent: response.data.budget.statistics?.totalSpent,
        remainingBudget: response.data.budget.statistics?.remainingBudget,
        categories: response.data.budget.categories?.map(cat => ({
          categoryId: cat.categoryId,
          allocatedAmount: cat.allocatedAmount,
          spentAmount: cat.spentAmount
        })) || []
      } : null
    });
  } catch (error) {
    console.error('❌ Budget API error after expense:', error.response?.data || error.message);
  }
}

async function runTests() {
  console.log('🚀 Starting API tests...\n');

  // Test 1: Get categories
  const categories = await testCategories();
  console.log('');

  // Test 2: Get current budget
  const budget = await testBudget();
  console.log('');

  // Test 3: Create an expense
  const expense = await testExpenseCreation(categories);
  console.log('');

  // Test 4: Check budget after expense
  if (expense) {
    await testBudgetAfterExpense();
  }

  console.log('✅ All tests completed!');
}

// Run the tests
runTests().catch(console.error);
