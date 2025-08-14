const fs = require('fs');
const path = require('path');
const readline = require('readline');

/**
 * MongoDB Atlas Setup Script
 * This script helps you create a .env file with MongoDB Atlas configuration
 */

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

const setupMongoDBAtlas = async () => {
  console.log('🚀 MongoDB Atlas Setup Script');
  console.log('=============================\n');

  try {
    // Check if .env file already exists
    const envPath = path.join(__dirname, '.env');
    if (fs.existsSync(envPath)) {
      const overwrite = await question('⚠️  .env file already exists. Overwrite? (y/N): ');
      if (overwrite.toLowerCase() !== 'y' && overwrite.toLowerCase() !== 'yes') {
        console.log('❌ Setup cancelled');
        rl.close();
        return;
      }
    }

    console.log('📝 Please provide your MongoDB Atlas configuration:\n');

    // Get MongoDB Atlas connection details
    const username = await question('MongoDB Atlas Username: ');
    const password = await question('MongoDB Atlas Password: ');
    const cluster = await question('MongoDB Atlas Cluster Name (e.g., cluster0.abc123): ');
    const database = await question('Database Name (default: expense-tracker): ') || 'expense-tracker';

    // Get other configuration
    const jwtSecret = await question('JWT Secret (default: your-super-secret-jwt-key): ') || 'your-super-secret-jwt-key';
    const port = await question('Backend Port (default: 5000): ') || '5000';
    const frontendPort = await question('Frontend Port (default: 3000): ') || '3000';

    // Build the connection string
    const connectionString = `mongodb+srv://${username}:${password}@${cluster}.mongodb.net/${database}?retryWrites=true&w=majority`;

    // Create .env content
    const envContent = `# Environment Configuration
NODE_ENV=development
PORT=${port}
HOST=localhost

# MongoDB Atlas Configuration
MONGODB_URI=${connectionString}

# JWT Configuration
JWT_SECRET=${jwtSecret}
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:${frontendPort}

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Frontend Configuration
FRONTEND_PORT=${frontendPort}
FRONTEND_URL=http://localhost:${frontendPort}
BACKEND_URL=http://localhost:${port}
`;

    // Write .env file
    fs.writeFileSync(envPath, envContent);

    console.log('\n✅ .env file created successfully!');
    console.log('📁 File location:', envPath);
    console.log('\n🔗 Your MongoDB Atlas connection string:');
    console.log(`   ${connectionString.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`);

    console.log('\n📋 Next steps:');
    console.log('1. Test your connection: npm run test:db');
    console.log('2. Start the development server: npm run dev');
    console.log('3. Check MongoDB Atlas dashboard to verify connection');

    console.log('\n⚠️  Important:');
    console.log('- Never commit .env files to version control');
    console.log('- Keep your MongoDB Atlas credentials secure');
    console.log('- Update Google OAuth credentials if needed');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  } finally {
    rl.close();
  }
};

// Run the setup
setupMongoDBAtlas().catch((error) => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
