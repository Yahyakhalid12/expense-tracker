const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

// Test settings functionality
async function testSettings() {
  console.log('🧪 Testing Settings API...\n');

  try {
    // Test 1: Get available languages
    console.log('1. Testing GET /api/settings/languages');
    const languagesResponse = await axios.get(`${API_BASE_URL}/settings/languages`);
    console.log('✅ Languages:', languagesResponse.data.languages.length, 'languages available');
    console.log('   Sample:', languagesResponse.data.languages.slice(0, 3));
    console.log('');

    // Test 2: Get available currencies
    console.log('2. Testing GET /api/settings/currencies');
    const currenciesResponse = await axios.get(`${API_BASE_URL}/settings/currencies`);
    console.log('✅ Currencies:', currenciesResponse.data.currencies.length, 'currencies available');
    console.log('   Sample:', currenciesResponse.data.currencies.slice(0, 3));
    console.log('');

    // Test 3: Test with authentication (this will fail without a valid token)
    console.log('3. Testing authenticated endpoints (will fail without token)');
    try {
      const settingsResponse = await axios.get(`${API_BASE_URL}/settings`);
      console.log('✅ Settings retrieved:', settingsResponse.data);
    } catch (error) {
      console.log('❌ Expected error (no auth):', error.response?.status, error.response?.data?.message);
    }
    console.log('');

    console.log('🎉 Settings API tests completed!');
    console.log('\n📝 Note: To test authenticated endpoints, you need to:');
    console.log('   1. Register/login to get a token');
    console.log('   2. Include the token in the Authorization header');
    console.log('   3. Test the protected endpoints');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

// Test i18n setup
async function testI18n() {
  console.log('🌐 Testing i18n setup...\n');

  try {
    // Check if the client is running
    const clientResponse = await axios.get('http://localhost:3000');
    console.log('✅ Client is running on port 3000');
  } catch (error) {
    console.log('❌ Client not running on port 3000');
    console.log('   Start the client with: cd client && npm start');
  }
  console.log('');
}

// Run tests
async function runTests() {
  console.log('🚀 Starting Settings Tests\n');
  
  await testI18n();
  await testSettings();
  
  console.log('\n✨ All tests completed!');
}

// Check if backend is running
async function checkBackend() {
  try {
    const response = await axios.get(`${API_BASE_URL.replace('/api', '')}/health`);
    console.log('✅ Backend is running:', response.data.status);
    return true;
  } catch (error) {
    console.log('❌ Backend not running on port 5000');
    console.log('   Start the backend with: cd backend && npm start');
    return false;
  }
}

// Main execution
async function main() {
  const backendRunning = await checkBackend();
  if (backendRunning) {
    await runTests();
  }
}

main().catch(console.error);
