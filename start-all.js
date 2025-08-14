const { spawn, execSync } = require('child_process');
const path = require('path');

console.log('🚀 Starting Expense Tracker Full Stack Application...\n');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function runCommand(command, cwd, label) {
  return new Promise((resolve, reject) => {
    log(`📦 Installing dependencies for ${label}...`, 'blue');
    
    const child = spawn(command, [], {
      cwd,
      stdio: 'inherit',
      shell: true
    });

    child.on('close', (code) => {
      if (code === 0) {
        log(`✅ ${label} dependencies installed successfully`, 'green');
        resolve();
      } else {
        log(`❌ Failed to install ${label} dependencies`, 'red');
        reject(new Error(`Command failed with code ${code}`));
      }
    });

    child.on('error', (error) => {
      log(`❌ Error installing ${label} dependencies: ${error.message}`, 'red');
      reject(error);
    });
  });
}

async function installDependencies() {
  try {
    // Install backend dependencies
    await runCommand('npm install', path.join(__dirname, 'backend'), 'Backend');
    
    // Install client dependencies
    await runCommand('npm install', path.join(__dirname, 'client'), 'Client');
    
    // Install admin dependencies (if exists)
    try {
      await runCommand('npm install', path.join(__dirname, 'admin'), 'Admin Panel');
    } catch (error) {
      log('⚠️ Admin panel not found or failed to install', 'yellow');
    }
    
    log('\n🎉 All dependencies installed successfully!', 'green');
  } catch (error) {
    log(`\n❌ Failed to install dependencies: ${error.message}`, 'red');
    process.exit(1);
  }
}

function startServices() {
  log('\n🚀 Starting services...', 'cyan');
  
  // Start backend
  const backend = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, 'backend'),
    stdio: 'inherit',
    shell: true
  });

  // Wait a bit for backend to start
  setTimeout(() => {
    // Start client
    const client = spawn('npm', ['start'], {
      cwd: path.join(__dirname, 'client'),
      stdio: 'inherit',
      shell: true
    });

    // Start admin (if exists)
    setTimeout(() => {
      try {
        const admin = spawn('npm', ['run', 'dev'], {
          cwd: path.join(__dirname, 'admin'),
          stdio: 'inherit',
          shell: true
        });
      } catch (error) {
        log('⚠️ Admin panel not found or failed to start', 'yellow');
      }
    }, 2000);

  }, 3000);

  // Handle process termination
  process.on('SIGINT', () => {
    log('\n🛑 Shutting down services...', 'yellow');
    backend.kill('SIGINT');
    process.exit(0);
  });
}

async function main() {
  log('🔧 Expense Tracker Setup and Startup', 'bright');
  log('=====================================\n', 'bright');
  
  // Check if .env files exist
  const fs = require('fs');
  const backendEnvPath = path.join(__dirname, 'backend', '.env');
  const clientEnvPath = path.join(__dirname, 'client', '.env');
  
  if (!fs.existsSync(backendEnvPath)) {
    log('❌ Backend .env file not found!', 'red');
    log('Please run: node setup-project.js first', 'yellow');
    process.exit(1);
  }
  
  if (!fs.existsSync(clientEnvPath)) {
    log('❌ Client .env file not found!', 'red');
    log('Please run: node setup-project.js first', 'yellow');
    process.exit(1);
  }
  
  log('✅ Environment files found', 'green');
  
  // Install dependencies
  await installDependencies();
  
  // Start services
  startServices();
  
  log('\n🌐 Services will be available at:', 'cyan');
  log('   Backend API: http://localhost:5000', 'green');
  log('   Client App:  http://localhost:3000', 'green');
  log('   Admin Panel: http://localhost:3001 (if available)', 'green');
  log('\n📝 Press Ctrl+C to stop all services', 'yellow');
}

main().catch((error) => {
  log(`\n💥 Critical error: ${error.message}`, 'red');
  process.exit(1);
});
