const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// User Schema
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

async function createAdminUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker');
    console.log('✅ Connected to MongoDB');

    const adminEmail = 'admin@expense-tracker.com';
    const adminPassword = 'admin123';

    // Check if admin user already exists
    const existingUser = await User.findOne({ email: adminEmail });
    if (existingUser) {
      console.log('⚠️  Admin user already exists!');
      console.log('Current user details:', {
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role,
        isActive: existingUser.isActive
      });
      
      // Update existing user to admin if needed
      if (existingUser.role !== 'admin' && existingUser.role !== 'superadmin') {
        await User.updateOne(
          { email: adminEmail },
          { 
            role: 'admin',
            isActive: true,
            hasCompletedSetup: true
          }
        );
        console.log('✅ Updated existing user to admin role');
      }
      
      console.log('\n🔑 Admin Credentials:');
      console.log(`Email: ${adminEmail}`);
      console.log(`Password: ${adminPassword}`);
      return;
    }

    // Hash the password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);

    // Create admin user
    const adminUser = new User({
      name: 'Admin User',
      email: adminEmail,
      password: hashedPassword,
      authProvider: 'local',
      hasCompletedSetup: true,
      role: 'admin',
      isActive: true,
      createdAt: new Date(),
      lastLogin: new Date()
    });

    // Save the admin user
    await adminUser.save();
    console.log('✅ Admin user created successfully!');
    console.log('Admin user details:', {
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
      isActive: adminUser.isActive
    });

    console.log('\n🔑 Admin Credentials:');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run the function
createAdminUser();
