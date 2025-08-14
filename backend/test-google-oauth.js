const { config } = require('./dist/config/env');

console.log('🔍 Google OAuth Configuration Test');
console.log('=====================================');
console.log('');

console.log('📋 Current Configuration:');
console.log(`   Client ID: ${config.GOOGLE_CLIENT_ID ? '✅ Set' : '❌ Missing'}`);
console.log(`   Client Secret: ${config.GOOGLE_CLIENT_SECRET ? '✅ Set' : '❌ Missing'}`);
console.log(`   Callback URL: ${config.GOOGLE_CALLBACK_URL}`);
console.log('');

console.log('🔧 What you need to do:');
console.log('');
console.log('1. Go to Google Cloud Console: https://console.cloud.google.com/apis/credentials');
console.log('2. Find your OAuth 2.0 Client ID');
console.log('3. Click "Edit"');
console.log('4. In "Authorized redirect URIs", add EXACTLY:');
console.log(`   ${config.GOOGLE_CALLBACK_URL}`);
console.log('');
console.log('5. Make sure there are NO trailing slashes');
console.log('6. Make sure you use "http://" not "https://" for localhost');
console.log('7. Save the changes');
console.log('');

console.log('🧪 Test URLs:');
console.log(`   OAuth Initiation: http://localhost:5000/api/auth/google`);
console.log(`   Health Check: http://localhost:5000/health`);
console.log('');

console.log('⚠️  Common Issues:');
console.log('   - Trailing slash in redirect URI');
console.log('   - Wrong protocol (https vs http)');
console.log('   - Wrong port number');
console.log('   - Missing /api/auth/google/callback path');
console.log('');

console.log('✅ After updating Google Console, test with:');
console.log('   npm run start');
console.log('   Then visit: http://localhost:5000/api/auth/google');
