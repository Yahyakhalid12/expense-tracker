const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Expense Tracker Backend for Development...\n');

// Create .env file if it doesn't exist
const envPath = path.join(__dirname, '.env');
const envContent = `# Backend Environment Configuration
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

if (!fs.existsSync(envPath)) {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env file with development configuration');
} else {
  console.log('⚠️  .env file already exists, skipping creation');
}

console.log('\n📋 Next steps:');
console.log('1. Install MongoDB locally or use MongoDB Atlas');
console.log('2. If using local MongoDB, make sure it\'s running on port 27017');
console.log('3. If using MongoDB Atlas, update the MONGODB_URI in .env file');
console.log('4. Run: npm install');
console.log('5. Run: npm run dev');
console.log('\n🔧 For MongoDB Atlas setup, run: npm run setup:atlas');
console.log('🔧 For mock database setup, run: node setup-mock-database.js');

console.log('\n✅ Development setup completed!');
