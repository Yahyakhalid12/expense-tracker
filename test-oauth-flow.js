// Test script to debug OAuth flow and user data fetching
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

async function testDatabaseConnection() {
  console.log('\n🗄️ Testing database connection...');
  
  try {
    // Try to register a test user to see if database is working
    const testUser = {
      name: 'Database Test User',
      email: 'db-test@example.com',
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
    console.log('🗄️ Database test response:', data);
    
    if (data.success) {
      console.log('✅ Database connection working - user created');
      return data.token;
    } else {
      console.log('⚠️ Database test failed:', data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Database test error:', error.message);
    return null;
  }
}

async function testProfileFetchWithToken(token) {
  console.log('\n👤 Testing profile fetch with token...');
  
  if (!token) {
    console.log('❌ No token available for profile test');
    return false;
  }

  try {
    console.log('🔑 Using token:', token.substring(0, 20) + '...');
    
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Response status:', response.status);
    console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));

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

async function testTokenDecoding(token) {
  console.log('\n🔍 Testing token decoding...');
  
  if (!token) {
    console.log('❌ No token available for decoding test');
    return null;
  }

  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      console.log('❌ Invalid JWT token format');
      return null;
    }

    const payload = parts[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    
    const decoded = JSON.parse(jsonPayload);
    console.log('✅ Token decoded successfully');
    console.log('🔍 Decoded token payload:', decoded);
    return decoded;
  } catch (error) {
    console.error('❌ Token decoding error:', error.message);
    return null;
  }
}

async function runOAuthFlowTests() {
  console.log('🚀 Starting OAuth flow debugging tests...\n');
  
  // Test 1: Backend connectivity
  const backendOk = await testBackendConnectivity();
  if (!backendOk) {
    console.log('❌ Backend is not accessible. Please start the backend server.');
    return;
  }
  
  // Test 2: Database connection
  const token = await testDatabaseConnection();
  
  // Test 3: Token decoding
  if (token) {
    await testTokenDecoding(token);
  }
  
  // Test 4: Profile fetch
  if (token) {
    await testProfileFetchWithToken(token);
  }
  
  console.log('\n🏁 OAuth flow tests completed!');
  console.log('\n📋 Next steps:');
  console.log('1. Check if your backend server is running on port 5000');
  console.log('2. Check if MongoDB is connected properly');
  console.log('3. Try the Google OAuth flow again');
  console.log('4. Check the browser console and backend logs for errors');
}

// Run the tests
runOAuthFlowTests(); 