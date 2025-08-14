// Test script to debug login functionality
const fetch = require('node-fetch');

async function testLogin() {
  const testEmail = 'test@example.com';
  const testPassword = 'password123';

  console.log('🔍 Testing login functionality...');
  console.log('📧 Email:', testEmail);
  console.log('🔑 Password:', testPassword);

  try {
    // Test registration first
    console.log('\n📝 Testing registration...');
    const registerResponse = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Test User',
        email: testEmail,
        password: testPassword,
      }),
    });

    const registerData = await registerResponse.json();
    console.log('📝 Registration response:', registerData);

    if (registerData.success) {
      console.log('✅ Registration successful');
    } else {
      console.log('⚠️ Registration failed (user might already exist)');
    }

    // Test login
    console.log('\n🔐 Testing login...');
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });

    const loginData = await loginResponse.json();
    console.log('🔐 Login response:', loginData);

    if (loginData.success) {
      console.log('✅ Login successful');
      console.log('🎫 Token:', loginData.token ? 'Present' : 'Missing');
      console.log('👤 User:', loginData.user ? 'Present' : 'Missing');
    } else {
      console.log('❌ Login failed:', loginData.message);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testLogin(); 