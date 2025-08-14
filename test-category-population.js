const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:5000/api';
const TEST_USER = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'testpassword123'
};

let authToken = '';
let userId = '';
let categoryId = '';

async function registerUser() {
  console.log('📝 Registering test user...');
  try {
    const response = await axios.post(`${BASE_URL}/auth/register`, TEST_USER);
    authToken = response.data.token;
    userId = response.data.user.id;
    console.log('✅ User registered successfully');
    return true;
  } catch (error) {
    console.error('❌ Registration failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function login() {
  console.log('🔐 Logging in...');
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: TEST_USER.email,
      password: TEST_USER.password
    });
    authToken = response.data.token;
    userId = response.data.user.id;
    console.log('✅ Login successful');
    return true;
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function getCategories() {
  console.log('📂 Fetching categories...');
  try {
    const response = await axios.get(`${BASE_URL}/categories`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Categories fetched successfully');
    console.log('📂 Available categories:', response.data.categories.map(cat => ({
      id: cat._id,
      name: cat.name,
      color: cat.color
    })));
    return response.data.categories;
  } catch (error) {
    console.error('❌ Failed to fetch categories:', error.response?.data?.message || error.message);
    return [];
  }
}

async function createBudget(categories) {
  console.log('💰 Creating test budget...');
  try {
    const budgetData = {
      monthlyBudget: 1000,
      currency: 'USD',
      categories: categories.map(cat => ({
        categoryId: cat._id,
        allocatedAmount: 200,
        spentAmount: 0
      }))
    };

    const response = await axios.post(`${BASE_URL}/budget`, budgetData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Budget created successfully');
    return response.data.budget;
  } catch (error) {
    console.error('❌ Budget creation failed:', error.response?.data?.message || error.message);
    return null;
  }
}

async function getBudget() {
  console.log('📊 Fetching budget...');
  try {
    const response = await axios.get(`${BASE_URL}/budget`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Budget fetched successfully');
    console.log('📊 Budget categories:');
    response.data.budget.categories.forEach(cat => {
      console.log(`  - ${cat.category?.name || 'Unknown'} (${cat.categoryId}): $${cat.allocatedAmount} allocated, $${cat.spentAmount} spent`);
    });
    return response.data.budget;
  } catch (error) {
    console.error('❌ Budget fetch failed:', error.response?.data?.message || error.message);
    return null;
  }
}

async function addExpense() {
  console.log('💸 Adding test expense...');
  try {
    const expenseData = {
      amount: 50,
      category: categoryId,
      subcategory: 'groceries',
      description: 'Test grocery expense',
      date: new Date().toISOString().split('T')[0]
    };

    const response = await axios.post(`${BASE_URL}/expenses`, expenseData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Expense added successfully');
    return response.data.expense;
  } catch (error) {
    console.error('❌ Expense addition failed:', error.response?.data?.message || error.message);
    return null;
  }
}

async function runTest() {
  console.log('🧪 Starting Category Population Test\n');

  // Step 1: Register user
  if (!(await registerUser())) {
    console.log('❌ Test failed at registration step');
    return;
  }

  // Step 2: Get categories
  const categories = await getCategories();
  if (categories.length === 0) {
    console.log('❌ No categories available');
    return;
  }

  // Use the first category for testing
  categoryId = categories[0]._id;
  console.log(`🎯 Using category: ${categories[0].name} (${categoryId})`);

  // Step 3: Create budget
  const budget = await createBudget(categories);
  if (!budget) {
    console.log('❌ Test failed at budget creation step');
    return;
  }

  // Step 4: Check budget before expense
  console.log('\n📊 Budget before adding expense:');
  await getBudget();

  // Step 5: Add expense
  const expense = await addExpense();
  if (!expense) {
    console.log('❌ Test failed at expense addition step');
    return;
  }

  // Step 6: Check budget after expense
  console.log('\n📊 Budget after adding expense:');
  const updatedBudget = await getBudget();

  // Step 7: Verify category names are populated
  console.log('\n🔍 Verifying category population:');
  let allCategoriesPopulated = true;
  updatedBudget.categories.forEach(cat => {
    if (!cat.category || !cat.category.name) {
      console.log(`❌ Category ${cat.categoryId} not properly populated`);
      allCategoriesPopulated = false;
    } else {
      console.log(`✅ Category ${cat.categoryId} properly populated: ${cat.category.name}`);
    }
  });

  if (allCategoriesPopulated) {
    console.log('\n🎉 All categories are properly populated!');
  } else {
    console.log('\n❌ Some categories are not properly populated');
  }

  console.log('\n🎉 Category Population Test completed!');
}

// Run the test
runTest().catch(console.error);
