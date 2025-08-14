const mongoose = require('mongoose');
require('dotenv').config();

/**
 * Test MongoDB Atlas Connection
 * This script tests the connection to MongoDB Atlas
 */

const testMongoDBAtlasConnection = async () => {
  console.log('🔍 Testing MongoDB Atlas Connection...');
  
  // Check if MONGODB_URI is set
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI environment variable is not set');
    console.log('📝 Please create a .env file with your MongoDB Atlas connection string');
    console.log('📝 Example: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database');
    process.exit(1);
  }

  // Log connection string (without credentials)
  const maskedUri = process.env.MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@');
  console.log(`🔗 Connecting to: ${maskedUri}`);

  try {
    // Connect to MongoDB Atlas
    await mongoose.connect(process.env.MONGODB_URI, {
      // MongoDB Atlas connection options
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log('✅ Successfully connected to MongoDB Atlas!');

    // Test database operations
    console.log('🧪 Testing database operations...');

    // List all databases
    const adminDb = mongoose.connection.db.admin();
    const dbList = await adminDb.listDatabases();
    console.log(`📊 Found ${dbList.databases.length} databases`);

    // List collections in current database
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`📁 Found ${collections.length} collections in current database`);

    // Test creating a simple document
    const testSchema = new mongoose.Schema({
      test: String,
      timestamp: { type: Date, default: Date.now }
    });
    const TestModel = mongoose.model('TestConnection', testSchema);

    const testDoc = new TestModel({ test: 'MongoDB Atlas connection test' });
    await testDoc.save();
    console.log('✅ Successfully created test document');

    // Clean up test document
    await TestModel.deleteOne({ _id: testDoc._id });
    console.log('✅ Successfully cleaned up test document');

    // Get connection info
    const connectionState = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    console.log(`🔗 Connection state: ${states[connectionState]}`);

    // Get database info
    const dbName = mongoose.connection.name;
    const host = mongoose.connection.host;
    const port = mongoose.connection.port;
    console.log(`📊 Database: ${dbName}`);
    console.log(`🌐 Host: ${host}:${port}`);

    console.log('\n🎉 MongoDB Atlas connection test completed successfully!');
    console.log('✅ Your backend is ready to use MongoDB Atlas');

  } catch (error) {
    console.error('❌ MongoDB Atlas connection failed:');
    console.error(error.message);
    
    // Provide helpful error messages
    if (error.message.includes('Authentication failed')) {
      console.log('\n💡 Authentication Error:');
      console.log('   - Check your username and password in the connection string');
      console.log('   - Verify the database user has the correct permissions');
    } else if (error.message.includes('Server selection timed out')) {
      console.log('\n💡 Network Error:');
      console.log('   - Check your internet connection');
      console.log('   - Verify your IP is whitelisted in MongoDB Atlas');
      console.log('   - Check if the cluster is running');
    } else if (error.message.includes('Invalid connection string')) {
      console.log('\n💡 Connection String Error:');
      console.log('   - Verify the connection string format');
      console.log('   - Check for special characters in username/password');
    }
    
    process.exit(1);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log('🔌 Connection closed');
  }
};

// Run the test
testMongoDBAtlasConnection().catch((error) => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
