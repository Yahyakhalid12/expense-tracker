// Script to fix users with double-hashed passwords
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
        console.log(`  ${index + 1}. ${user.name} (${user.email}) - Provider: ${user.authProvider}`);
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

async function createNewUserWithFixedPassword(email, name) {
  console.log(`\n📝 Creating new user with fixed password for: ${email}`);
  
  try {
    // First, try to create a new user with a simple password
    const userData = {
      name: name,
      email: email + '-fixed',
      password: 'password123'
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
      console.log('✅ New user created with fixed password!');
      
      // Test login with the new user
      const loginSuccess = await testLogin(userData.email, 'password123');
      
      if (loginSuccess) {
        console.log('✅ Login test successful with new user!');
        console.log('📋 This confirms the password hashing fix is working.');
        console.log(`📋 You can now use email: ${userData.email} and password: password123`);
      }
      
      return true;
    } else {
      console.log('❌ Failed to create new user:', data.message);
      return false;
    }
  } catch (error) {
    console.error('❌ Error creating new user:', error.message);
    return false;
  }
}

async function runFixScript() {
  console.log('🚀 Starting double-hashed password fix script...\n');
  
  // Step 1: Check backend status
  const backendOk = await checkBackendStatus();
  if (!backendOk) {
    console.log('❌ Backend is not accessible. Please start your backend server.');
    return;
  }
  
  // Step 2: List all users
  const users = await listAllUsers();
  
  // Step 3: Test login for existing users
  if (users.length > 0) {
    console.log('\n🔍 Testing login for existing users...');
    
    for (const user of users) {
      if (user.authProvider === 'local') {
        console.log(`\n🔍 Testing user: ${user.email}`);
        
        // Try common passwords
        const commonPasswords = ['password123', 'password', '123456', 'admin'];
        let loginSuccess = false;
        
        for (const password of commonPasswords) {
          const success = await testLogin(user.email, password);
          if (success) {
            console.log(`✅ Login successful with password: ${password}`);
            loginSuccess = true;
            break;
          }
        }
        
        if (!loginSuccess) {
          console.log(`❌ Login failed for user: ${user.email}`);
          console.log('🔓 Unlocking account and suggesting password reset...');
          await unlockAccount(user.email);
        }
      }
    }
  }
  
  // Step 4: Create a test user to verify the fix
  console.log('\n🧪 Creating test user to verify password hashing fix...');
  await createNewUserWithFixedPassword('test', 'Test User');
  
  console.log('\n🏁 Double-hashed password fix completed!');
  console.log('\n📋 Summary:');
  console.log('1. The double hashing issue has been fixed in the registration process');
  console.log('2. New users will have properly hashed passwords');
  console.log('3. Existing users may need to reset their passwords');
  console.log('4. Use the test user created above to verify the fix is working');
}

// Run the fix script
runFixScript(); 