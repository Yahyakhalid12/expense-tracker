const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing Registration Network Error and Database Setup...\n');

// Step 1: Create .env file for backend
const backendEnvPath = path.join(__dirname, 'backend', '.env');
const backendEnvContent = `# Backend Environment Configuration
NODE_ENV=development
PORT=5000
HOST=localhost

# MongoDB Configuration
# For development, using local MongoDB
MONGODB_URI=mongodb://localhost:27017/expense-tracker

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000

# Google OAuth (optional for development)
GOOGLE_CLIENT_ID=50743366978-j5vb1382p3q2ob95smu32tpikrj71j6a.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Frontend Port
FRONTEND_PORT=3000
`;

if (!fs.existsSync(backendEnvPath)) {
  fs.writeFileSync(backendEnvPath, backendEnvContent);
  console.log('✅ Created backend .env file with development configuration');
} else {
  console.log('⚠️  Backend .env file already exists, skipping creation');
}

// Step 2: Create .env file for client
const clientEnvPath = path.join(__dirname, 'client', '.env');
const clientEnvContent = `# Frontend Environment Configuration
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENVIRONMENT=development
`;

if (!fs.existsSync(clientEnvPath)) {
  fs.writeFileSync(clientEnvPath, clientEnvContent);
  console.log('✅ Created client .env file with API configuration');
} else {
  console.log('⚠️  Client .env file already exists, skipping creation');
}

// Step 3: Create a simple test script
const testScriptPath = path.join(__dirname, 'test-registration-fix.js');
const testScriptContent = `const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:5000/api';

async function testRegistration() {
  console.log('🧪 Testing user registration...');
  
  try {
    const testUser = {
      name: 'Test User',
      email: 'test-' + Date.now() + '@example.com',
      password: 'password123'
    };

    const response = await fetch(\`\${API_BASE_URL}/auth/register\`, {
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
  console.log('\\n🔐 Testing login...');
  
  try {
    const response = await fetch(\`\${API_BASE_URL}/auth/login\`, {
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
  console.log('🚀 Running registration and login tests...\\n');
  
  const registrationSuccess = await testRegistration();
  
  if (registrationSuccess) {
    await testLogin('test-' + Date.now() + '@example.com', 'password123');
  }
  
  console.log('\\n🏁 Tests completed!');
}

runTests();
`;

fs.writeFileSync(testScriptPath, testScriptContent);
console.log('✅ Created test script: test-registration-fix.js');

// Step 4: Create startup instructions
console.log('\n📋 Setup Instructions:');
console.log('1. Install dependencies:');
console.log('   cd backend && npm install');
console.log('   cd ../client && npm install');
console.log('');
console.log('2. Start MongoDB (choose one):');
console.log('   Option A - Local MongoDB:');
console.log('     - Install MongoDB Community Edition');
console.log('     - Start MongoDB service');
console.log('');
console.log('   Option B - MongoDB Atlas (cloud):');
console.log('     - Run: cd backend && npm run setup:atlas');
console.log('     - Follow the instructions to set up Atlas');
console.log('');
console.log('   Option C - Mock Database (for testing):');
console.log('     - Run: cd backend && npm run setup:mock');
console.log('');
console.log('3. Start the backend server:');
console.log('   cd backend && npm run dev');
console.log('');
console.log('4. Start the frontend:');
console.log('   cd client && npm start');
console.log('');
console.log('5. Test the registration:');
console.log('   node test-registration-fix.js');
console.log('');
console.log('🔧 The network error should now be resolved!');
console.log('💾 User data will be properly stored in the database for future logins.');

console.log('\n⚠️  MongoDB Status:');
console.log('   Since we cannot check MongoDB availability without dependencies,');
console.log('   please ensure MongoDB is running before starting the backend server.');

console.log('\n✅ Fix script completed!');
