const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting Admin Panel...\n');

// Check if node_modules exists
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 Installing dependencies...');
  try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed successfully!\n');
  } catch (error) {
    console.error('❌ Failed to install dependencies:', error.message);
    process.exit(1);
  }
}

// Check if .next directory exists and clean if needed
const nextDir = path.join(__dirname, '.next');
if (fs.existsSync(nextDir)) {
  console.log('🧹 Cleaning previous build...');
  try {
    fs.rmSync(nextDir, { recursive: true, force: true });
    console.log('✅ Build directory cleaned!\n');
  } catch (error) {
    console.error('⚠️ Could not clean build directory:', error.message);
  }
}

// Start the development server
console.log('🌐 Starting development server...');
console.log('📱 Admin panel will be available at: http://localhost:3000');
console.log('🔧 Backend should be running at: http://localhost:5000');
console.log('⏹️  Press Ctrl+C to stop the server\n');

try {
  execSync('npm run dev', { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Failed to start development server:', error.message);
  process.exit(1);
}
