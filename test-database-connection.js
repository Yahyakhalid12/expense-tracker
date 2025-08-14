// Test script to verify database connection and login functionality
const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:5000/api';

async function testBackendConnectivity() {
  console.log('🔍 Testing backend connectivity...');
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/test`);
    const data = await response.json();
    console.log('✅ Backend is running:', data);
    return true;
  } catch (error) {
    console.error('❌ Backend is not accessible:', error.message);
    return false;
  }
}

async function testDatabaseConnection() {
  console.log('\n🗄️ Testing database connection...');
  
  try {
    // Try to create a test user
    const testUser = {
      name: 'Database Test User',
      email: 'db-test-' + Date.now() + '@example.com',
      password: 'password123'
    };

    console.log('📝 Creating test user:', testUser.email);

    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testUser),
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Database connection working - test user created');
      console.log('👤 User data received:', data.user);
      return { token: data.token, user: data.user };
    } else {
      console.log('❌ Database test failed:', data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    return null;
  }
}

async function testLoginWithUser(email, password) {
  console.log(`\n🔐 Testing login with user: ${email}`);
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Login successful!');
      console.log('🎫 Token received:', data.token ? 'Yes' : 'No');
      console.log('👤 User data received:', data.user ? 'Yes' : 'No');
      console.log('👤 User details:', data.user);
      return data;
    } else {
      console.log('❌ Login failed:', data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Login error:', error.message);
    return null;
  }
}

async function testProfileFetch(token) {
  console.log('\n👤 Testing profile fetch...');
  
  if (!token) {
    console.log('❌ No token available for profile test');
    return false;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Profile fetch successful!');
      console.log('👤 User data:', data.user);
      return true;
    } else {
      console.log('❌ Profile fetch failed:', data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Profile fetch error:', error.message);
    return false;
  }
}

async function listAllUsers() {
  console.log('\n👥 Listing all users in database...');
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/users`);
    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ Found ${data.count} users in database:`);
      data.users.forEach((user, index) => {
        console.log(`  ${index + 1}. ${user.name} (${user.email}) - Provider: ${user.authProvider}`);
      });
      return data.users;
    } else {
      console.log('❌ Failed to list users:', data.message);
      return [];
    }
  } catch (error) {
    console.error('❌ Error listing users:', error.message);
    return [];
  }
}

async function runDatabaseTests() {
  console.log('🚀 Starting database connection and login tests...\n');
  
  // Test 1: Backend connectivity
  const backendOk = await testBackendConnectivity();
  if (!backendOk) {
    console.log('❌ Backend is not accessible. Please start your backend server.');
    return;
  }
  
  // Test 2: Database connection and user creation
  const testResult = await testDatabaseConnection();
  
  // Test 3: List all users
  await listAllUsers();
  
  // Test 4: Login with created user
  if (testResult) {
    const loginResult = await testLoginWithUser(testResult.user.email, 'password123');
    
    // Test 5: Profile fetch with login token
    if (loginResult && loginResult.token) {
      await testProfileFetch(loginResult.token);
    }
  }
  
  console.log('\n🏁 Database tests completed!');
  console.log('\n📋 Analysis:');
  console.log('1. If all tests pass: Database connection and login are working correctly');
  console.log('2. If user creation fails: Database connection issue');
  console.log('3. If login fails: Authentication system issue');
  console.log('4. If profile fetch fails: Authorization middleware issue');
}

// Run the tests
runDatabaseTests(); 