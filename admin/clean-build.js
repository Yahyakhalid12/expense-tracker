const fs = require('fs');
const path = require('path');

console.log('🧹 Cleaning build directory...');

// Remove .next directory
const nextDir = path.join(__dirname, '.next');
if (fs.existsSync(nextDir)) {
  console.log('Removing .next directory...');
  fs.rmSync(nextDir, { recursive: true, force: true });
}

// Remove node_modules (optional - uncomment if needed)
// const nodeModulesDir = path.join(__dirname, 'node_modules');
// if (fs.existsSync(nodeModulesDir)) {
//   console.log('Removing node_modules...');
//   fs.rmSync(nodeModulesDir, { recursive: true, force: true });
// }

console.log('✅ Build directory cleaned!');
console.log('📝 Next steps:');
console.log('1. Run: npm install (if you removed node_modules)');
console.log('2. Run: npm run dev');
console.log('3. The admin panel should now work without errors');
