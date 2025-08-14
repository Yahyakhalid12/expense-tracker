// Simple script to add admin user
// Run this in your backend directory: node add-admin-user-simple.js

const bcrypt = require('bcryptjs');

// Update these values with your actual database connection
const MONGODB_URI = 'mongodb://localhost:27017/expense-tracker'; // Update this!

async function addAdminUser() {
  try {
    // Import your existing User model
    const mongoose = require('mongoose');
    
    // Connect to your database
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to database');

    // Import your User model (adjust path as needed)
    const User = require('./models/User'); // Update path to your User model

    // Check if admin already exists
    const existingUser = await User.findOne({ email: 'Admin@gmail.com' });
    if (existingUser) {
      console.log('⚠️  User already exists!');
      
      // Update to admin if needed
      if (existingUser.role !== 'admin' && existingUser.role !== 'superadmin') {
        await User.updateOne(
          { email: 'Admin@gmail.com' },
          { 
            role: 'admin',
            isActive: true,
            hasCompletedSetup: true
          }
        );
        console.log('✅ Updated user to admin role');
      } else {
        console.log('✅ User is already an admin');
      }
      
      console.log('User details:', {
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role || 'user'
      });
      
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('Yahya248@@', 12);

    // Create admin user
    const adminUser = new User({
      name: 'Admin User',
      email: 'Admin@gmail.com',
      password: hashedPassword,
      authProvider: 'local',
      hasCompletedSetup: true,
      role: 'admin',
      isActive: true
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully!');
    console.log('Login credentials:');
    console.log('Email: Admin@gmail.com');
    console.log('Password: Yahya248@@');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    process.exit(0);
  }
}

addAdminUser();
