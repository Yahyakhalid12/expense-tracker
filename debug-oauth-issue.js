// Comprehensive debugging script for OAuth and user data issues
const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:5000/api';

async function testBackendConnectivity() {
  console.log('🔍 Testing backend connectivity...');
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/test`);
    const data = await response.json();
    console.log('✅ Backend test response:', data);
    return true;
  } catch (error) {
    console.error('❌ Backend connectivity failed:', error.message);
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
        console.log(`  ${index + 1}. ${user.name} (${user.email}) - Provider: ${user.authProvider} - Google ID: ${user.googleId || 'N/A'}`);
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

async function testProfileFetchWithSpecificUser(email) {
  console.log(`\n👤 Testing profile fetch for user: ${email}`);
  
  try {
    // First, try to login with this user to get a token
    const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        password: 'password123' // Assuming this is the password
      }),
    });

    const loginData = await loginResponse.json();
    
    if (loginData.success && loginData.token) {
      console.log('✅ Login successful, got token');
      
      // Now test profile fetch with this token
      const profileResponse = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${loginData.token}`,
          'Content-Type': 'application/json',
        },
      });

      const profileData = await profileResponse.json();
      console.log('👤 Profile response:', profileData);
      
      if (profileData.success) {
        console.log('✅ Profile fetch successful');
        return true;
      } else {
        console.log('❌ Profile fetch failed:', profileData.message);
        return false;
      }
    } else {
      console.log('❌ Login failed:', loginData.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Error testing profile fetch:', error.message);
    return false;
  }
}

async function testGoogleOAuthUser() {
  console.log('\n🔍 Looking for Google OAuth users...');
  
  const users = await listAllUsers();
  const googleUsers = users.filter(user => user.authProvider === 'google');
  
  if (googleUsers.length > 0) {
    console.log(`✅ Found ${googleUsers.length} Google OAuth users`);
    googleUsers.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.name} (${user.email}) - Google ID: ${user.googleId}`);
    });
    
    // Test profile fetch for the first Google user
    if (googleUsers[0]) {
      console.log(`\n🧪 Testing profile fetch for Google user: ${googleUsers[0].email}`);
      // Note: We can't test login for Google users since they don't have passwords
      console.log('⚠️ Google users don\'t have passwords, so we can\'t test login directly');
    }
  } else {
    console.log('❌ No Google OAuth users found in database');
  }
  
  return googleUsers;
}

async function checkDatabaseConnection() {
  console.log('\n🗄️ Testing database connection...');
  
  try {
    // Try to create a test user
    const testUser = {
      name: 'DB Test User',
      email: 'db-test-' + Date.now() + '@example.com',
      password: 'password123'
    };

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
      return data.token;
    } else {
      console.log('❌ Database test failed:', data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    return null;
  }
}

async function runComprehensiveDebug() {
  console.log('🚀 Starting comprehensive OAuth debugging...\n');
  
  // Test 1: Backend connectivity
  const backendOk = await testBackendConnectivity();
  if (!backendOk) {
    console.log('❌ Backend is not accessible. Please start the backend server.');
    return;
  }
  
  // Test 2: Database connection
  const token = await checkDatabaseConnection();
  
  // Test 3: List all users
  await listAllUsers();
  
  // Test 4: Check for Google OAuth users
  await testGoogleOAuthUser();
  
  // Test 5: Test profile fetch with regular user
  if (token) {
    await testProfileFetchWithSpecificUser('db-test@example.com');
  }
  
  console.log('\n🏁 Comprehensive debugging completed!');
  console.log('\n📋 Analysis:');
  console.log('1. If no Google users found: OAuth user creation is failing');
  console.log('2. If Google users found but profile fetch fails: Authentication middleware issue');
  console.log('3. If profile fetch works: Issue is in the frontend OAuth flow');
  console.log('4. Check backend logs for detailed error messages');
}

// Run the comprehensive debug
runComprehensiveDebug(); 