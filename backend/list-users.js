const mongoose = require('mongoose');
require('dotenv').config();

// User Schema (copy from your backend)
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  avatar: {
    type: String
  },
  authProvider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local'
  },
  hasCompletedSetup: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'superadmin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date
  }
});

const User = mongoose.model('User', userSchema);

async function listUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker');
    console.log('✅ Connected to MongoDB');

    // Get all users
    const users = await User.find({}).select('-password');
    console.log(`\n📋 Found ${users.length} users in database:`);
    
    users.forEach((user, index) => {
      console.log(`\n${index + 1}. User Details:`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Auth Provider: ${user.authProvider}`);
      console.log(`   Is Active: ${user.isActive}`);
      console.log(`   Has Completed Setup: ${user.hasCompletedSetup}`);
      console.log(`   Created: ${user.createdAt}`);
      console.log(`   Last Login: ${user.lastLogin || 'Never'}`);
    });

    // Check for admin users
    const adminUsers = users.filter(user => user.role === 'admin' || user.role === 'superadmin');
    if (adminUsers.length > 0) {
      console.log(`\n👑 Found ${adminUsers.length} admin user(s):`);
      adminUsers.forEach(admin => {
        console.log(`   - ${admin.email} (${admin.role})`);
      });
    } else {
      console.log('\n❌ No admin users found in database');
    }

  } catch (error) {
    console.error('❌ Error listing users:', error);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run the function
listUsers();
