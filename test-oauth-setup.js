const axios = require('axios');

async function testOAuthSetup() {
  console.log('🔍 Testing Google OAuth Setup...\n');

  try {
    // Test 1: Check if backend is running
    console.log('1. Testing backend connectivity...');
    const healthResponse = await axios.get('http://localhost:5000/health');
    console.log('✅ Backend is running:', healthResponse.data);

    // Test 2: Check Google OAuth endpoint
    console.log('\n2. Testing Google OAuth endpoint...');
    try {
      const oauthResponse = await axios.get('http://localhost:3000/api/auth/google', {
        maxRedirects: 0,
        validateStatus: (status) => status === 302
      });
      console.log('✅ Google OAuth endpoint is working');
      console.log('📍 Redirect location:', oauthResponse.headers.location);
    } catch (error) {
      if (error.response && error.response.status === 302) {
        console.log('✅ Google OAuth endpoint is working');
        console.log('📍 Redirect location:', error.response.headers.location);
      } else {
        console.log('❌ Google OAuth endpoint error:', error.message);
      }
    }

    // Test 3: Check environment variables
    console.log('\n3. Testing environment variables...');
    const envResponse = await axios.get('http://localhost:5000/api/auth/test');
    console.log('✅ Environment test response:', envResponse.data);

    // Test 4: Check if frontend is accessible
    console.log('\n4. Testing frontend connectivity...');
    try {
      const frontendResponse = await axios.get('http://localhost:3000', {
        timeout: 5000
      });
      console.log('✅ Frontend is running (status:', frontendResponse.status + ')');
    } catch (error) {
      console.log('❌ Frontend not accessible:', error.message);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testOAuthSetup();
