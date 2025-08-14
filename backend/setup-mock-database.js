const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Mock database file
const DB_FILE = path.join(__dirname, 'mock-database.json');

// Initialize mock database
const initializeDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      users: [],
      expenses: [],
      categories: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    console.log('✅ Created mock database file');
  }
};

// Read database
const readDB = () => {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Error reading database:', error.message);
    return { users: [], expenses: [], categories: [] };
  }
};

// Write database
const writeDB = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ Error writing database:', error.message);
  }
};

// Create admin user
const createAdminUser = async () => {
  const db = readDB();
  
  const adminData = {
    _id: 'admin_' + Date.now(),
    name: 'Admin User',
    email: 'admin@expensetracker.com',
    password: await bcrypt.hash('admin123', 12),
    role: 'admin',
    isActive: true,
    authProvider: 'local',
    hasCompletedSetup: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // Check if admin already exists
  const existingAdmin = db.users.find(user => user.email === adminData.email);
  if (existingAdmin) {
    console.log('⚠️  Admin user already exists');
    console.log('Email:', existingAdmin.email);
    console.log('Role:', existingAdmin.role);
    return;
  }

  db.users.push(adminData);
  writeDB(db);

  console.log('✅ Admin user created successfully!');
  console.log('Email:', adminData.email);
  console.log('Password: admin123');
  console.log('Role:', adminData.role);
  console.log('\n🔐 You can now login to the admin panel with these credentials');
};

// Create test users
const createTestUsers = async () => {
  const db = readDB();
  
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
    },
    {
      name: 'Diana Prince',
      email: 'diana@example.com',
      password: 'password123',
      role: 'user',
      isActive: true
    },
    {
      name: 'Eve Adams',
      email: 'eve@example.com',
      password: 'password123',
      role: 'user',
      isActive: false
    }
  ];

  let createdCount = 0;
  for (const userData of testUsers) {
    const existingUser = db.users.find(user => user.email === userData.email);
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      const user = {
        _id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        ...userData,
        password: hashedPassword,
        authProvider: 'local',
        hasCompletedSetup: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.users.push(user);
      console.log(`✅ Created test user: ${userData.name} (${userData.email})`);
      createdCount++;
    } else {
      console.log(`⚠️  Test user already exists: ${userData.name} (${userData.email})`);
    }
  }
  
  if (createdCount > 0) {
    writeDB(db);
    console.log(`\n📊 Created ${createdCount} new test users`);
  }
};

// Create some sample expenses for users
const createSampleExpenses = async () => {
  const db = readDB();
  
  const categories = [
    { name: 'Food & Dining', color: '#FF6B6B', icon: '🍕' },
    { name: 'Transportation', color: '#4ECDC4', icon: '🚗' },
    { name: 'Shopping', color: '#45B7D1', icon: '🛍️' },
    { name: 'Entertainment', color: '#96CEB4', icon: '🎬' },
    { name: 'Bills & Utilities', color: '#FFEAA7', icon: '💡' }
  ];

  // Add categories to database
  categories.forEach((cat, index) => {
    const existingCat = db.categories.find(c => c.name === cat.name);
    if (!existingCat) {
      db.categories.push({
        _id: 'cat_' + Date.now() + '_' + index,
        ...cat,
        isDefault: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
  });

  // Create sample expenses for each user
  const users = db.users.filter(user => user.role === 'user');
  const expenseDescriptions = [
    'Grocery shopping', 'Gas station', 'Movie tickets', 'Restaurant dinner',
    'Online shopping', 'Electricity bill', 'Phone bill', 'Coffee shop',
    'Public transport', 'Netflix subscription', 'Amazon purchase', 'Gym membership'
  ];

  users.forEach(user => {
    const numExpenses = Math.floor(Math.random() * 8) + 3; // 3-10 expenses per user
    
    for (let i = 0; i < numExpenses; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const amount = Math.floor(Math.random() * 200) + 10; // $10-$210
      const description = expenseDescriptions[Math.floor(Math.random() * expenseDescriptions.length)];
      
      const expense = {
        _id: 'exp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        user: user._id,
        category: category.name,
        description: description,
        amount: amount,
        date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(), // Random date in last 30 days
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      db.expenses.push(expense);
    }
  });

  writeDB(db);
  console.log(`✅ Created sample expenses for ${users.length} users`);
};

// Show all users
const showAllUsers = () => {
  const db = readDB();
  const users = db.users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  console.log('\n📋 All users in database:');
  console.log('─'.repeat(80));
  console.log('Name'.padEnd(20) + 'Email'.padEnd(30) + 'Role'.padEnd(10) + 'Status'.padEnd(10) + 'Created');
  console.log('─'.repeat(80));
  
  users.forEach(user => {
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
  console.log(`Total users: ${users.length}`);
  
  // Show expense counts
  const expenseCounts = {};
  db.expenses.forEach(expense => {
    expenseCounts[expense.user] = (expenseCounts[expense.user] || 0) + 1;
  });
  
  console.log('\n💰 User expense counts:');
  users.forEach(user => {
    const count = expenseCounts[user._id] || 0;
    console.log(`- ${user.name}: ${count} expenses`);
  });
};

// Create a simple API server for the mock database
const createMockAPIServer = () => {
  const express = require('express');
  const cors = require('cors');
  const jwt = require('jsonwebtoken');
  const bcrypt = require('bcryptjs');
  
  const app = express();
  app.use(cors());
  app.use(express.json());
  
  const JWT_SECRET = 'your-secret-key';
  
  // Middleware to verify JWT token
  const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Access token required' });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) {
        return res.status(403).json({ message: 'Invalid token' });
      }
      req.user = user;
      next();
    });
  };
  
  // Login endpoint
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const db = readDB();
    
    const user = db.users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  });
  
  // Admin stats endpoint
  app.get('/api/admin/stats', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const db = readDB();
    const totalUsers = db.users.length;
    const activeUsers = db.users.filter(u => u.isActive).length;
    const totalExpenses = db.expenses.length;
    const totalCategories = db.categories.length;
    
    // Calculate monthly stats
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyUsers = db.users.filter(u => new Date(u.createdAt) >= startOfMonth).length;
    const monthlyExpenses = db.expenses.filter(e => new Date(e.date) >= startOfMonth).length;
    const monthlyAmount = db.expenses
      .filter(e => new Date(e.date) >= startOfMonth)
      .reduce((sum, e) => sum + e.amount, 0);
    
    res.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalCategories,
        totalExpenses,
        recentUsers: db.users.slice(-5),
        monthlyStats: {
          newUsers: monthlyUsers,
          newExpenses: monthlyExpenses,
          totalExpenseAmount: monthlyAmount
        }
      }
    });
  });
  
  // Get all users endpoint
  app.get('/api/admin/users', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const db = readDB();
    const { page = 1, limit = 10, search = '' } = req.query;
    
    let users = db.users.filter(user => {
      if (search) {
        return user.name.toLowerCase().includes(search.toLowerCase()) ||
               user.email.toLowerCase().includes(search.toLowerCase());
      }
      return true;
    });
    
    // Add expense counts
    const expenseCounts = {};
    db.expenses.forEach(expense => {
      expenseCounts[expense.user] = (expenseCounts[expense.user] || 0) + 1;
    });
    
    users = users.map(user => ({
      ...user,
      expenseCount: expenseCounts[user._id] || 0,
      totalAmount: db.expenses
        .filter(e => e.user === user._id)
        .reduce((sum, e) => sum + e.amount, 0)
    }));
    
    const total = users.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedUsers = users.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      users: paginatedUsers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  });
  
  // Get user details endpoint
  app.get('/api/admin/users/:id', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const db = readDB();
    const user = db.users.find(u => u._id === req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const userExpenses = db.expenses.filter(e => e.user === user._id);
    const expenseCount = userExpenses.length;
    const totalAmount = userExpenses.reduce((sum, e) => sum + e.amount, 0);
    const recentExpenses = userExpenses
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10)
      .map(expense => ({
        _id: expense._id,
        description: expense.description,
        amount: expense.amount,
        category: {
          name: expense.category,
          color: db.categories.find(c => c.name === expense.category)?.color || '#000000'
        },
        createdAt: expense.date
      }));
    
    // Calculate monthly stats
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const currentMonthExpenses = userExpenses.filter(e => {
      const expenseDate = new Date(e.date);
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });
    
    const previousMonthExpenses = userExpenses.filter(e => {
      const expenseDate = new Date(e.date);
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      return expenseDate.getMonth() === prevMonth && expenseDate.getFullYear() === prevYear;
    });
    
    const currentMonthAmount = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const previousMonthAmount = previousMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const change = previousMonthAmount > 0 ? ((currentMonthAmount - previousMonthAmount) / previousMonthAmount) * 100 : 0;
    
    res.json({
      success: true,
      user: {
        ...user,
        expenseCount,
        totalAmount,
        recentExpenses,
        monthlyStats: {
          currentMonth: currentMonthAmount,
          previousMonth: previousMonthAmount,
          change: Math.round(change * 100) / 100
        }
      }
    });
  });
  
  const PORT = 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Mock API server running on http://localhost:${PORT}`);
    console.log('📡 This server provides mock data for the admin panel');
  });
};

// Main function
const main = async () => {
  console.log('🚀 Setting up mock database and creating users...\n');
  
  initializeDB();
  await createAdminUser();
  await createTestUsers();
  await createSampleExpenses();
  showAllUsers();
  
  console.log('\n✅ Mock database setup completed successfully!');
  console.log('\n🎯 Next steps:');
  console.log('1. Start the mock API server: node setup-mock-database.js --server');
  console.log('2. Start the admin panel: cd ../admin && npm run dev');
  console.log('3. Login to admin panel with: admin@expensetracker.com / admin123');
  
  // Check if --server flag is provided
  if (process.argv.includes('--server')) {
    console.log('\n🌐 Starting mock API server...');
    createMockAPIServer();
  } else {
    console.log('\n💡 To start the mock API server, run: node setup-mock-database.js --server');
  }
};

// Run the script
main().catch((error) => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
