// Test script to verify registration and login flow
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

async function testRegistration(email, password) {
  console.log(`\n📝 Testing registration for: ${email}`);
  
  try {
    const userData = {
      name: 'Test User',
      email: email,
      password: password
    };

    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Registration successful!');
      console.log('🎫 Token received:', data.token ? 'Yes' : 'No');
      console.log('👤 User data received:', data.user ? 'Yes' : 'No');
      console.log('👤 User details:', data.user);
      return { token: data.token, user: data.user };
    } else {
      console.log('❌ Registration failed:', data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Registration error:', error.message);
    return null;
  }
}

async function testLogin(email, password) {
  console.log(`\n🔐 Testing login for: ${email}`);
  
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

async function testLogoutAndRelogin(email, password) {
  console.log(`\n🔄 Testing logout and re-login for: ${email}`);
  
  // Simulate logout by clearing any stored tokens
  console.log('🔄 Simulating logout...');
  
  // Try to login again
  const loginResult = await testLogin(email, password);
  
  if (loginResult) {
    console.log('✅ Re-login successful after logout simulation!');
    await testProfileFetch(loginResult.token);
    return true;
  } else {
    console.log('❌ Re-login failed after logout simulation');
    return false;
  }
}

async function runRegistrationLoginTests() {
  console.log('🚀 Starting registration and login flow tests...\n');
  
  // Test 1: Backend connectivity
  const backendOk = await testBackendConnectivity();
  if (!backendOk) {
    console.log('❌ Backend is not accessible. Please start your backend server.');
    return;
  }
  
  // Test 2: Registration
  const testEmail = 'test-user-' + Date.now() + '@example.com';
  const testPassword = 'password123';
  
  const registrationResult = await testRegistration(testEmail, testPassword);
  
  if (registrationResult) {
    // Test 3: Login with registered user
    const loginResult = await testLogin(testEmail, testPassword);
    
    if (loginResult) {
      // Test 4: Profile fetch
      await testProfileFetch(loginResult.token);
      
      // Test 5: Logout and re-login
      await testLogoutAndRelogin(testEmail, testPassword);
    }
  }
  
  console.log('\n🏁 Registration and login tests completed!');
  console.log('\n📋 Analysis:');
  console.log('1. If registration works: User creation is working');
  console.log('2. If login works after registration: Password hashing is fixed');
  console.log('3. If re-login works: The double hashing issue is resolved');
  console.log('4. If profile fetch works: Authentication system is working correctly');
}

// Run the tests
runRegistrationLoginTests(); 