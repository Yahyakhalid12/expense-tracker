const fetch = require('node-fetch');

// Test the authentication flow
async function testAuthFlow() {
  const baseUrl = 'http://localhost:5000/api';
  
  try {
    console.log('🧪 Testing authentication flow...\n');
    
    // 1. Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await fetch(`${baseUrl.replace('/api', '')}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData.status);
    
    // 2. Test registration
    console.log('\n2. Testing user registration...');
    const registerResponse = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      })
    });
    
    const registerData = await registerResponse.json();
    console.log('✅ Registration response:', registerData.success ? 'Success' : 'Failed');
    
    if (registerData.success && registerData.token) {
      console.log('✅ Token received:', registerData.token.substring(0, 20) + '...');
      
      // 3. Test profile endpoint with token
      console.log('\n3. Testing profile endpoint with token...');
      const profileResponse = await fetch(`${baseUrl}/auth/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${registerData.token}`,
          'Content-Type': 'application/json',
        }
      });
      
      const profileData = await profileResponse.json();
      console.log('✅ Profile response:', profileData.success ? 'Success' : 'Failed');
      
      if (profileData.success) {
        console.log('✅ User data received:', {
          id: profileData.user.id,
          name: profileData.user.name,
          email: profileData.user.email
        });
      }
    }
    
    // 4. Test login
    console.log('\n4. Testing login...');
    const loginResponse = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('✅ Login response:', loginData.success ? 'Success' : 'Failed');
    
    console.log('\n🎉 Authentication flow test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAuthFlow(); 