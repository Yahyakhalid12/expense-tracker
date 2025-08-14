const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:5000/api';

async function testRegistration() {
  console.log('🧪 Testing user registration...');
  
  try {
    const testUser = {
      name: 'Test User',
      email: 'test-' + Date.now() + '@example.com',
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
      console.log('✅ Registration successful!');
      console.log('👤 User created:', data.user.email);
      console.log('🎫 Token received:', data.token ? 'Yes' : 'No');
      return true;
    } else {
      console.log('❌ Registration failed:', data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Network error:', error.message);
    console.log('💡 Make sure the backend server is running on port 5000');
    return false;
  }
}

async function testLogin(email, password) {
  console.log('\n🔐 Testing login...');
  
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
      console.log('👤 User logged in:', data.user.email);
      return true;
    } else {
      console.log('❌ Login failed:', data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Login error:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Running registration and login tests...\n');
  
  const registrationSuccess = await testRegistration();
  
  if (registrationSuccess) {
    await testLogin('test-' + Date.now() + '@example.com', 'password123');
  }
  
  console.log('\n🏁 Tests completed!');
}

runTests();
