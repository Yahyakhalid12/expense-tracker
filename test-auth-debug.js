// Comprehensive test script to debug authentication issues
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

async function testRegistration() {
  console.log('\n📝 Testing user registration...');
  
  const testUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123'
  };

  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testUser),
    });

    const data = await response.json();
    console.log('📝 Registration response:', data);
    
    if (data.success) {
      console.log('✅ Registration successful');
      return data.token;
    } else {
      console.log('⚠️ Registration failed (user might exist):', data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Registration error:', error.message);
    return null;
  }
}

async function testLogin() {
  console.log('\n🔐 Testing user login...');
  
  const credentials = {
    email: 'test@example.com',
    password: 'password123'
  };

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();
    console.log('🔐 Login response:', data);
    
    if (data.success) {
      console.log('✅ Login successful');
      return data.token;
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
    console.log('👤 Profile response:', data);
    
    if (data.success) {
      console.log('✅ Profile fetch successful');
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

async function runAllTests() {
  console.log('🚀 Starting comprehensive authentication tests...\n');
  
  // Test 1: Backend connectivity
  const backendOk = await testBackendConnectivity();
  if (!backendOk) {
    console.log('❌ Backend is not accessible. Please start the backend server.');
    return;
  }
  
  // Test 2: Registration
  const regToken = await testRegistration();
  
  // Test 3: Login
  const loginToken = await testLogin();
  
  // Test 4: Profile fetch with login token
  if (loginToken) {
    await testProfileFetch(loginToken);
  }
  
  console.log('\n🏁 All tests completed!');
}

// Run the tests
runAllTests(); 