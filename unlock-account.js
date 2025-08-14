// Script to unlock a user account
const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:5000/api';

async function unlockAccount(email) {
  console.log(`🔓 Unlocking account for: ${email}`);
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/unlock`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    console.log('🔓 Unlock response:', data);
    
    if (data.success) {
      console.log('✅ Account unlocked successfully!');
      console.log('🔄 You can now try logging in again.');
    } else {
      console.log('❌ Failed to unlock account:', data.message);
    }
  } catch (error) {
    console.error('❌ Error unlocking account:', error.message);
  }
}

// Replace 'your-email@example.com' with your actual email
const emailToUnlock = 'your-email@example.com'; // Change this to your email

if (emailToUnlock === 'your-email@example.com') {
  console.log('⚠️ Please edit this script and replace "your-email@example.com" with your actual email address.');
  console.log('📧 Then run: node unlock-account.js');
} else {
  unlockAccount(emailToUnlock);
} 