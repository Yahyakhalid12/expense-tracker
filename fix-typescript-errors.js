const fs = require('fs');
const path = require('path');

// Files to fix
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
    
    // Fix req.user?.id to req.user?._id
    content = content.replace(/req\.user\?\.id/g, 'req.user?._id');
    
    // Fix JWT sign options
    content = content.replace(/expiresIn: config\.JWT_EXPIRES_IN as SignOptions\['expiresIn'\]/g, 'expiresIn: config.JWT_EXPIRES_IN');
    
    fs.writeFileSync(filePath, content);
    console.log(`✅ Fixed: ${filePath}`);
  } else {
    console.log(`❌ File not found: ${filePath}`);
  }
});

console.log('🎉 TypeScript errors fixed!');
