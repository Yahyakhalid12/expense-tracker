import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/user';

dotenv.config();

// MongoDB connection string from environment or default
const MONGODB_URI = process.env.MONGODB_URI || (() => {
  throw new Error('MONGODB_URI environment variable is required. Please set up MongoDB Atlas connection string.');
})();

async function addAdminUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin user already exists
    const existingUser = await User.findOne({ email: 'Admin@gmail.com' });
    if (existingUser) {
      console.log('⚠️  Admin user already exists!');
      console.log('Current user details:', {
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role || 'user',
        isActive: existingUser.isActive
      });
      
      // Update existing user to admin if needed
      if (existingUser.role !== 'admin' && existingUser.role !== 'superadmin') {
        await User.updateOne(
          { email: 'Admin@gmail.com' },
          { 
            role: 'admin',
            isActive: true,
            hasCompletedSetup: true
          }
        );
        console.log('✅ Updated existing user to admin role');
      } else {
        console.log('✅ User is already an admin');
      }
      
      return;
    }

    // Hash the password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash('Yahya248@@', saltRounds);

    // Create admin user
    const adminUser = new User({
      name: 'Admin User',
      email: 'Admin@gmail.com',
      password: hashedPassword,
      authProvider: 'local',
      hasCompletedSetup: true,
      role: 'admin',
      isActive: true,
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
    console.log('\n🎉 Login credentials:');
    console.log('Email: Admin@gmail.com');
    console.log('Password: Yahya248@@');

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the function
addAdminUser();
