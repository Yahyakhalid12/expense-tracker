const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Expense Tracker Backend Server...');
console.log('📊 Server monitor active - will restart on crashes');

let restartCount = 0;
const maxRestarts = 10;
const restartDelay = 5000; // 5 seconds

function startServer() {
  console.log(`\n🔄 Starting server (attempt ${restartCount + 1}/${maxRestarts})...`);
  
  const server = spawn('node', ['dist/server.js'], {
    stdio: 'inherit',
    cwd: __dirname
  });

  server.on('close', (code) => {
    console.log(`\n⚠️ Server process exited with code ${code}`);
    
    if (restartCount < maxRestarts) {
      restartCount++;
      console.log(`⏳ Restarting server in ${restartDelay/1000} seconds...`);
      
      setTimeout(() => {
        startServer();
      }, restartDelay);
    } else {
      console.log('❌ Maximum restart attempts reached. Please check the server manually.');
      process.exit(1);
    }
  });

  server.on('error', (error) => {
    console.error('💥 Failed to start server process:', error);
  });

  // Handle process termination
  process.on('SIGINT', () => {
    console.log('\n📡 Received SIGINT, shutting down server...');
    server.kill('SIGINT');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n📡 Received SIGTERM, shutting down server...');
    server.kill('SIGTERM');
    process.exit(0);
  });
}

// Start the server
startServer();
