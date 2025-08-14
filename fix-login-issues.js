// Script to fix login issues and check database state
const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:5000/api';

async function checkBackendStatus() {
  console.log('🔍 Checking backend status...');
  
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

async function listAllUsers() {
  console.log('\n👥 Listing all users in database...');
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/users`);
    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ Found ${data.count} users in database:`);
      data.users.forEach((user, index) => {
        console.log(`  ${index + 1}. ${user.name} (${user.email})`);
        console.log(`     - Provider: ${user.authProvider}`);
        console.log(`     - Google ID: ${user.googleId || 'N/A'}`);
        console.log(`     - Created: ${user.createdAt}`);
        console.log(`     - Last Login: ${user.lastLogin || 'Never'}`);
        console.log('');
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

async function unlockAccount(email) {
  console.log(`\n🔓 Unlocking account for: ${email}`);
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/unlock`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Account unlocked successfully!');
      return true;
    } else {
      console.log('❌ Failed to unlock account:', data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Error unlocking account:', error.message);
    return false;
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

async function runFixScript() {
  console.log('🚀 Starting login issue fix script...\n');
  
  // Step 1: Check backend status
  const backendOk = await checkBackendStatus();
  if (!backendOk) {
    console.log('❌ Backend is not running. Please start your backend server first.');
    return;
  }
  
  // Step 2: List all users
  const users = await listAllUsers();
  
  // Step 3: Find and unlock locked accounts
  if (users.length > 0) {
    console.log('\n🔓 Checking for locked accounts...');
    
    for (const user of users) {
      if (user.authProvider === 'local') {
        console.log(`\n🔍 Testing login for local user: ${user.email}`);
        const token = await testLogin(user.email, 'password123'); // Try common password
        
        if (!token) {
          console.log(`🔓 Attempting to unlock account: ${user.email}`);
          await unlockAccount(user.email);
          
          // Try login again after unlock
          console.log(`🔐 Retrying login after unlock: ${user.email}`);
          const retryToken = await testLogin(user.email, 'password123');
          
          if (retryToken) {
            console.log(`✅ Successfully unlocked and logged in: ${user.email}`);
            await testProfileFetch(retryToken);
          }
        } else {
          console.log(`✅ User ${user.email} can login successfully`);
          await testProfileFetch(token);
        }
      }
    }
  }
  
  console.log('\n🏁 Login issue fix completed!');
  console.log('\n📋 Summary:');
  console.log('1. If login works now: The account was locked and has been unlocked');
  console.log('2. If login still fails: The password might be different');
  console.log('3. If profile fetch works: The authentication system is working correctly');
  console.log('4. For Google OAuth: The system appears to be working based on your logs');
}

// Run the fix script
runFixScript(); 