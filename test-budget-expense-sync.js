const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5000/api';
const TEST_USER = {
  email: 'test@example.com',
  password: 'testpassword123'
};

// Test data
const testExpense = {
  amount: 50.00,
  category: 'food',
  subcategory: 'groceries',
  description: 'Test expense for budget sync',
  date: new Date().toISOString().split('T')[0]
};

const testBudget = {
  monthlyBudget: 1000,
  currency: 'USD',
  categories: [
    { categoryId: 'food', allocatedAmount: 300, spentAmount: 0 },
    { categoryId: 'transport', allocatedAmount: 200, spentAmount: 0 },
    { categoryId: 'entertainment', allocatedAmount: 100, spentAmount: 0 },
    { categoryId: 'bills', allocatedAmount: 400, spentAmount: 0 }
  ]
};

let authToken = '';
let userId = '';
let expenseId = '';
let budgetId = '';

async function login() {
  console.log('🔐 Logging in...');
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, TEST_USER);
    authToken = response.data.token;
    userId = response.data.user.id;
    console.log('✅ Login successful');
    return true;
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function createBudget() {
  console.log('💰 Creating test budget...');
  try {
    const response = await axios.post(`${BASE_URL}/budget`, testBudget, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    budgetId = response.data.budget._id;
    console.log('✅ Budget created successfully');
    console.log('📊 Budget details:', {
      monthlyBudget: response.data.budget.monthlyBudget,
      totalSpent: response.data.budget.statistics?.totalSpent || 0,
      categories: response.data.budget.categories.map(cat => ({
        categoryId: cat.categoryId,
        allocated: cat.allocatedAmount,
        spent: cat.spentAmount
      }))
    });
    return true;
  } catch (error) {
    console.error('❌ Budget creation failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function getBudget() {
  console.log('📊 Fetching current budget...');
  try {
    const response = await axios.get(`${BASE_URL}/budget`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const budget = response.data.budget;
    console.log('✅ Budget fetched successfully');
    console.log('📊 Budget details:', {
      monthlyBudget: budget.monthlyBudget,
      totalSpent: budget.statistics?.totalSpent || 0,
      categories: budget.categories.map(cat => ({
        categoryId: cat.categoryId,
        allocated: cat.allocatedAmount,
        spent: cat.spentAmount
      }))
    });
    return budget;
  } catch (error) {
    console.error('❌ Budget fetch failed:', error.response?.data?.message || error.message);
    return null;
  }
}

async function addExpense() {
  console.log('💸 Adding test expense...');
  try {
    const response = await axios.post(`${BASE_URL}/expenses`, testExpense, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    expenseId = response.data.expense._id;
    console.log('✅ Expense added successfully');
    console.log('💸 Expense details:', {
      id: response.data.expense._id,
      amount: response.data.expense.amount,
      category: response.data.expense.category,
      description: response.data.expense.description
    });
    return true;
  } catch (error) {
    console.error('❌ Expense addition failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function deleteExpense() {
  console.log('🗑️ Deleting test expense...');
  try {
    const response = await axios.delete(`${BASE_URL}/expenses/${expenseId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Expense deleted successfully');
    return true;
  } catch (error) {
    console.error('❌ Expense deletion failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function runTest() {
  console.log('🧪 Starting Budget-Expense Sync Test\n');

  // Step 1: Login
  if (!(await login())) {
    console.log('❌ Test failed at login step');
    return;
  }

  // Step 2: Create budget
  if (!(await createBudget())) {
    console.log('❌ Test failed at budget creation step');
    return;
  }

  // Step 3: Check initial budget state
  console.log('\n📊 Initial budget state:');
  const initialBudget = await getBudget();
  if (!initialBudget) {
    console.log('❌ Test failed at initial budget fetch');
    return;
  }

  // Step 4: Add expense
  if (!(await addExpense())) {
    console.log('❌ Test failed at expense addition step');
    return;
  }

  // Step 5: Check budget after expense addition
  console.log('\n📊 Budget state after adding expense:');
  const budgetAfterAdd = await getBudget();
  if (!budgetAfterAdd) {
    console.log('❌ Test failed at budget fetch after expense addition');
    return;
  }

  // Step 6: Verify budget was updated
  const initialSpent = initialBudget.statistics?.totalSpent || 0;
  const afterAddSpent = budgetAfterAdd.statistics?.totalSpent || 0;
  const foodCategoryInitial = initialBudget.categories.find(cat => cat.categoryId === 'food')?.spentAmount || 0;
  const foodCategoryAfterAdd = budgetAfterAdd.categories.find(cat => cat.categoryId === 'food')?.spentAmount || 0;

  console.log('\n🔍 Verifying budget updates:');
  console.log(`Total spent before: $${initialSpent}`);
  console.log(`Total spent after: $${afterAddSpent}`);
  console.log(`Food category spent before: $${foodCategoryInitial}`);
  console.log(`Food category spent after: $${foodCategoryAfterAdd}`);

  if (afterAddSpent === initialSpent + testExpense.amount && 
      foodCategoryAfterAdd === foodCategoryInitial + testExpense.amount) {
    console.log('✅ Budget correctly updated after expense addition!');
  } else {
    console.log('❌ Budget not updated correctly after expense addition');
    console.log(`Expected total spent: $${initialSpent + testExpense.amount}, Got: $${afterAddSpent}`);
    console.log(`Expected food category spent: $${foodCategoryInitial + testExpense.amount}, Got: $${foodCategoryAfterAdd}`);
  }

  // Step 7: Delete expense
  if (!(await deleteExpense())) {
    console.log('❌ Test failed at expense deletion step');
    return;
  }

  // Step 8: Check budget after expense deletion
  console.log('\n📊 Budget state after deleting expense:');
  const budgetAfterDelete = await getBudget();
  if (!budgetAfterDelete) {
    console.log('❌ Test failed at budget fetch after expense deletion');
    return;
  }

  // Step 9: Verify budget was updated after deletion
  const afterDeleteSpent = budgetAfterDelete.statistics?.totalSpent || 0;
  const foodCategoryAfterDelete = budgetAfterDelete.categories.find(cat => cat.categoryId === 'food')?.spentAmount || 0;

  console.log('\n🔍 Verifying budget updates after deletion:');
  console.log(`Total spent after deletion: $${afterDeleteSpent}`);
  console.log(`Food category spent after deletion: $${foodCategoryAfterDelete}`);

  if (afterDeleteSpent === initialSpent && foodCategoryAfterDelete === foodCategoryInitial) {
    console.log('✅ Budget correctly updated after expense deletion!');
  } else {
    console.log('❌ Budget not updated correctly after expense deletion');
    console.log(`Expected total spent: $${initialSpent}, Got: $${afterDeleteSpent}`);
    console.log(`Expected food category spent: $${foodCategoryInitial}, Got: $${foodCategoryAfterDelete}`);
  }

  console.log('\n🎉 Budget-Expense Sync Test completed!');
}

// Run the test
runTest().catch(console.error);
