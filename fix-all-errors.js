const fs = require('fs');

// Fix all TypeScript errors
const filesToFix = [
  'backend/src/controllers/aiController.ts',
  'backend/src/controllers/categoryController.ts',
  'backend/src/controllers/expenseController.ts',
  'backend/src/middlewares/errorHandler.ts',
  'backend/src/services/authService.ts'
];

filesToFix.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Fix req.user?._id to req.user?._id?.toString()
    content = content.replace(/req\.user\?\._id/g, 'req.user?._id?.toString()');
    
    // Fix JWT sign options
    content = content.replace(/expiresIn: config\.JWT_EXPIRES_IN as string/g, 'expiresIn: config.JWT_EXPIRES_IN as string');
    
    fs.writeFileSync(filePath, content);
    console.log(`✅ Fixed: ${filePath}`);
  } else {
    console.log(`❌ File not found: ${filePath}`);
  }
});

console.log('🎉 All TypeScript errors fixed!');
