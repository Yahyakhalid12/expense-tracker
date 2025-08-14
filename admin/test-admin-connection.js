const fetch = require('node-fetch');

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function testAdminConnection() {
  console.log('🧪 Testing Admin Panel Connection...\n');

  try {
    // Test 1: Health check
    console.log('1. Testing health check...');
    const healthResponse = await fetch(`${API_BASE_URL.replace('/api', '')}/health`);
    if (healthResponse.ok) {
      const healthData = await healthResponse.json();
      console.log('✅ Health check passed:', healthData.status);
    } else {
      console.log('❌ Health check failed');
    }

    // Test 2: Try to access admin stats (will fail without auth, but should return 401/403, not 404)
    console.log('\n2. Testing admin endpoint accessibility...');
    const statsResponse = await fetch(`${API_BASE_URL}/admin/stats`);
    if (statsResponse.status === 401 || statsResponse.status === 403) {
      console.log('✅ Admin endpoint accessible (auth required as expected)');
    } else if (statsResponse.status === 404) {
      console.log('❌ Admin endpoint not found - check if admin routes are properly configured');
    } else {
      console.log(`⚠️ Unexpected response: ${statsResponse.status}`);
    }

    // Test 3: Check if we can reach the API base
    console.log('\n3. Testing API base URL...');
    const baseResponse = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com', password: 'test' })
    });
    
    if (baseResponse.status === 400 || baseResponse.status === 401) {
      console.log('✅ API base URL accessible (login endpoint working)');
    } else {
      console.log(`⚠️ API base URL test: ${baseResponse.status}`);
    }

    console.log('\n📋 Summary:');
    console.log(`- API Base URL: ${API_BASE_URL}`);
    console.log('- If all tests show ✅, the admin panel should work correctly');
    console.log('- If you see ❌, check your backend server and database connection');
    console.log('- Make sure your backend is running on the correct port');

  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure your backend server is running');
    console.log('2. Check if the API_BASE_URL is correct');
    console.log('3. Verify your database connection');
    console.log('4. Check if CORS is properly configured');
  }
}

// Run the test
testAdminConnection();
