const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Database connection
const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is required. Please set up MongoDB Atlas connection string.');
    }
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Define User schema inline since we can't import TypeScript directly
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
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: function() {
      return this.authProvider === 'local';
    }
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
  authProvider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local'
  },
  googleId: String,
  hasCompletedSetup: {
    type: Boolean,
    default: false
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const User = mongoose.model('User', userSchema);

// Create admin user
const createAdminUser = async () => {
  try {
    const adminData = {
      name: 'Admin User',
      email: 'admin@expensetracker.com',
      password: 'admin123',
      role: 'admin',
      isActive: true,
      authProvider: 'local',
      hasCompletedSetup: true
    };

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminData.email });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists');
      console.log('Email:', existingAdmin.email);
      console.log('Role:', existingAdmin.role);
      return;
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(adminData.password, saltRounds);

    // Create admin user
    const adminUser = new User({
      ...adminData,
      password: hashedPassword
    });

    await adminUser.save();

    console.log('✅ Admin user created successfully!');
    console.log('Email:', adminData.email);
    console.log('Password:', adminData.password);
    console.log('Role:', adminData.role);
    console.log('\n🔐 You can now login to the admin panel with these credentials');

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  }
};

// Create some test users for demonstration
const createTestUsers = async () => {
  try {
    const testUsers = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'user',
        isActive: true
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        role: 'user',
        isActive: true
      },
      {
        name: 'Bob Wilson',
        email: 'bob@example.com',
        password: 'password123',
        role: 'user',
        isActive: false
      }
    ];

    for (const userData of testUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, 12);
        const user = new User({
          ...userData,
          password: hashedPassword,
          authProvider: 'local',
          hasCompletedSetup: true
        });
        await user.save();
        console.log(`✅ Created test user: ${userData.name} (${userData.email})`);
      } else {
        console.log(`⚠️  Test user already exists: ${userData.name} (${userData.email})`);
      }
    }
  } catch (error) {
    console.error('❌ Error creating test users:', error);
  }
};

// Main function
const main = async () => {
  console.log('🚀 Starting user creation...');
  
  await connectDB();
  await createAdminUser();
  await createTestUsers();
  
  // Show all users
  const allUsers = await User.find({}).select('-password');
  console.log('\n📋 All users in database:');
  allUsers.forEach(user => {
    console.log(`- ${user.name} (${user.email}) - ${user.role} - ${user.isActive ? 'Active' : 'Inactive'}`);
  });
  
  console.log('\n✅ Script completed');
  process.exit(0);
};

// Run the script
main().catch((error) => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
