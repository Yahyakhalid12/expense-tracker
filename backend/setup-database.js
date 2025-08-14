const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

require('dotenv').config();

// Database connection
const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI environment variable is not set');
    console.log('\n🔧 Please set up MongoDB Atlas:');
    console.log('1. Create a .env file in the backend directory');
    console.log('2. Add your MongoDB Atlas connection string:');
    console.log('   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database');
    console.log('3. Or run: npm run setup:atlas');
    process.exit(1);
  }

  try {
    console.log('🔍 Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('✅ MongoDB Atlas connected successfully');
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB Atlas:', error.message);
    console.log('\n🔧 Please check:');
    console.log('1. Your MongoDB Atlas connection string is correct');
    console.log('2. Your IP is whitelisted in Atlas Network Access');
    console.log('3. Your database user has the correct permissions');
    process.exit(1);
  }
};

// Define User schema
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

// Create some real test users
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
      },
      {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'password123',
        role: 'user',
        isActive: true
      },
      {
        name: 'Charlie Brown',
        email: 'charlie@example.com',
        password: 'password123',
        role: 'user',
        isActive: true
      }
    ];

    let createdCount = 0;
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
        createdCount++;
      } else {
        console.log(`⚠️  Test user already exists: ${userData.name} (${userData.email})`);
      }
    }
    
    if (createdCount > 0) {
      console.log(`\n📊 Created ${createdCount} new test users`);
    }
  } catch (error) {
    console.error('❌ Error creating test users:', error);
  }
};

// Show all users
const showAllUsers = async () => {
  try {
    const allUsers = await User.find({}).select('-password').sort({ createdAt: -1 });
    console.log('\n📋 All users in database:');
    console.log('─'.repeat(80));
    console.log('Name'.padEnd(20) + 'Email'.padEnd(30) + 'Role'.padEnd(10) + 'Status'.padEnd(10) + 'Created');
    console.log('─'.repeat(80));
    
    allUsers.forEach(user => {
      const status = user.isActive ? 'Active' : 'Inactive';
      const created = new Date(user.createdAt).toLocaleDateString();
      console.log(
        user.name.padEnd(20) + 
        user.email.padEnd(30) + 
        user.role.padEnd(10) + 
        status.padEnd(10) + 
        created
      );
    });
    
    console.log('─'.repeat(80));
    console.log(`Total users: ${allUsers.length}`);
  } catch (error) {
    console.error('❌ Error showing users:', error);
  }
};

// Main function
const main = async () => {
  console.log('🚀 Setting up database and creating users...\n');
  
  const connectedUrl = await connectDB();
  console.log(`\n📡 Connected to: ${connectedUrl}\n`);
  
  await createAdminUser();
  await createTestUsers();
  await showAllUsers();
  
  console.log('\n✅ Database setup completed successfully!');
  console.log('\n🎯 Next steps:');
  console.log('1. Start the backend server: npm start');
  console.log('2. Start the admin panel: cd ../admin && npm run dev');
  console.log('3. Login to admin panel with: admin@expensetracker.com / admin123');
  
  process.exit(0);
};

// Run the script
main().catch((error) => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
