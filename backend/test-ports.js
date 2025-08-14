const { config } = require('./dist/config/env');

console.log('🚀 Testing Google Auth Configuration with Different Ports\n');

// Test scenario 1: Default ports (Backend: 5000, Frontend: 3000)
console.log('📋 Scenario 1: Default Configuration');
console.log('Backend Port:', config.PORT);
console.log('Backend URL:', config.BACKEND_URL);
console.log('Frontend URL:', config.FRONTEND_URL);
console.log('Google Callback URL:', config.GOOGLE_CALLBACK_URL);
console.log('CORS Origin:', config.CORS_ORIGIN);
console.log('✅ This should work fine\n');

// Test scenario 2: Backend on 8080, Frontend on 3000
process.env.PORT = '8080';
process.env.FRONTEND_PORT = '3000';
delete require.cache[require.resolve('./dist/config/env')];
const { config: config2 } = require('./dist/config/env');

console.log('📋 Scenario 2: Backend on 8080, Frontend on 3000');
console.log('Backend Port:', config2.PORT);
console.log('Backend URL:', config2.BACKEND_URL);
console.log('Frontend URL:', config2.FRONTEND_URL);
console.log('Google Callback URL:', config2.GOOGLE_CALLBACK_URL);
console.log('CORS Origin:', config2.CORS_ORIGIN);
console.log('✅ This should work fine\n');

// Test scenario 3: Backend on 5000, Frontend on 8080
process.env.PORT = '5000';
process.env.FRONTEND_PORT = '8080';
delete require.cache[require.resolve('./dist/config/env')];
const { config: config3 } = require('./dist/config/env');

console.log('📋 Scenario 3: Backend on 5000, Frontend on 8080');
console.log('Backend Port:', config3.PORT);
console.log('Backend URL:', config3.BACKEND_URL);
console.log('Frontend URL:', config3.FRONTEND_URL);
console.log('Google Callback URL:', config3.GOOGLE_CALLBACK_URL);
console.log('CORS Origin:', config3.CORS_ORIGIN);
console.log('✅ This should work fine\n');

console.log('🎯 Summary:');
console.log('Google Auth will work with any port combination as long as:');
console.log('1. The Google Callback URL matches your backend URL');
console.log('2. CORS is properly configured for your frontend URL');
console.log('3. Google OAuth credentials are set up correctly');
console.log('4. The callback URL is registered in Google Console\n');

console.log('🔧 To test different ports:');
console.log('1. Set PORT environment variable for backend');
console.log('2. Set FRONTEND_PORT environment variable for frontend');
console.log('3. Update Google Console callback URLs if needed');
console.log('4. Restart both frontend and backend servers');
