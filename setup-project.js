const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up Expense Tracker Project...\n');

// Create .env file for backend
const backendEnvContent = `# ========================================
# EXPENSE TRACKER BACKEND CONFIGURATION
# ========================================

# MongoDB Atlas Connection String
# Replace <username>, <password>, and <cluster> with your actual values
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expense-tracker?retryWrites=true&w=majority

# Server Configuration
PORT=5000
NODE_ENV=development
HOST=localhost

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Session Configuration
SESSION_SECRET=your-super-secret-session-key-change-this-in-production

# Frontend Configuration
FRONTEND_PORT=3000

# ========================================
# OPTIONAL CONFIGURATIONS
# ========================================

# Logging Level (debug, info, warn, error)
LOG_LEVEL=info

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload Limits
MAX_FILE_SIZE=10485760
`;

// Create .env file for client
const clientEnvContent = `# ========================================
# EXPENSE TRACKER CLIENT CONFIGURATION
# ========================================

REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
REACT_APP_ENVIRONMENT=development
`;

// Create .env file for admin
const adminEnvContent = `# ========================================
# EXPENSE TRACKER ADMIN CONFIGURATION
# ========================================

NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
NEXT_PUBLIC_ENVIRONMENT=development
`;

try {
  // Create backend .env file
  fs.writeFileSync(path.join(__dirname, 'backend', '.env'), backendEnvContent);
  console.log('✅ Created backend/.env file');

  // Create client .env file
  fs.writeFileSync(path.join(__dirname, 'client', '.env'), clientEnvContent);
  console.log('✅ Created client/.env file');

  // Create admin .env file
  fs.writeFileSync(path.join(__dirname, 'admin', '.env'), adminEnvContent);
  console.log('✅ Created admin/.env file');

  console.log('\n📝 Next Steps:');
  console.log('1. Update the .env files with your actual credentials');
  console.log('2. Replace <username>, <password>, and <cluster> in backend/.env');
  console.log('3. Add your Google OAuth credentials if using Google login');
  console.log('4. Run: npm install in each directory (backend, client, admin)');
  console.log('5. Start the servers with: npm run dev');

} catch (error) {
  console.error('❌ Error creating .env files:', error.message);
}
