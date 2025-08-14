import mongoose from 'mongoose';
import { logger } from '../utils/logger';

const connectDB = async () => {
  try {
    // Your MongoDB connection string
    const MONGODB_URI =
      'mongodb+srv://yahya:mypassword123@expense-tracker-db.xsjpbj2.mongodb.net/expense-tracker?retryWrites=true&w=majority&appName=Cluster0';

    logger.info('🔍 Attempting to connect to MongoDB...');
    logger.info(
      `🔍 MongoDB URI: ${MONGODB_URI.replace(
        /\/\/[^:]+:[^@]+@/,
        '//***:***@'
      )}`
    ); // Hide credentials in logs

    const connectionOptions: mongoose.ConnectOptions = {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
      retryWrites: true,
      w: 'majority',
    };

    await mongoose.connect(MONGODB_URI, connectionOptions);

    logger.info('✅ MongoDB connected successfully');

    mongoose.connection.on('error', (error) => {
      logger.error('❌ MongoDB connection error:', error);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('⚠️ MongoDB disconnected - attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('✅ MongoDB reconnected');
    });

    mongoose.connection.on('close', () => {
      logger.warn('🔌 MongoDB connection closed');
    });

    try {
      const collections = await mongoose.connection.db
        .listCollections()
        .toArray();
      logger.info(
        `✅ Database connection verified. Found ${collections.length} collections`
      );

      logger.info(
        `📊 Connected to database: ${mongoose.connection.name} on ${mongoose.connection.host}`
      );
    } catch (testError) {
      logger.error('❌ Database connection test failed:', testError);
      throw testError;
    }
  } catch (error) {
    logger.error('❌ MongoDB connection failed:', error);

    if (error instanceof Error) {
      if (error.message.includes('Authentication failed')) {
        logger.error(
          '💡 Authentication Error: Check username and password in connection string'
        );
      } else if (error.message.includes('Server selection timed out')) {
        logger.error(
          '💡 Network Error: Check IP whitelist and internet connection'
        );
      } else if (error.message.includes('Invalid connection string')) {
        logger.error(
          '💡 Connection String Error: Verify the format of your MongoDB URI'
        );
      } else if (
        error.message.includes('mongodb+srv URI cannot have port number')
      ) {
        logger.error(
          '💡 Connection String Error: Remove any port numbers from the MongoDB URI'
        );
      } else {
        logger.error('💡 Connection Error:', error.message);
      }
    }

    throw error;
  }
};

export default connectDB;
