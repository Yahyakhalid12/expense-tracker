import app from './app';
import connectDB from './config/db';
import { config } from './config/env';
import { logger } from './utils/logger';
import { CategoryService } from './services/categoryService';

/**
 * Main server startup function
 * Handles database connection, server startup, and graceful shutdown
 */
const startServer = async (): Promise<void> => {
  let server: any;

  try {
    // Connect to MongoDB
    logger.info('Connecting to MongoDB...');
    await connectDB();
    logger.info('✅ MongoDB connected successfully');

    // Create default categories if they don't exist
    logger.info('Creating default categories...');
    await CategoryService.createDefaultCategories();
    logger.info('✅ Default categories created/verified');

    // Start the Express server
    server = app.listen(config.PORT, () => {
      logger.info(`🚀 Server started successfully`);
      logger.info(`📍 Server running on port ${config.PORT}`);
      logger.info(`🌍 Environment: ${config.NODE_ENV}`);
      logger.info(`🔗 Health check available at: http://localhost:${config.PORT}/health`);
      
      // Log memory usage
      const memUsage = process.memoryUsage();
      logger.info(`💾 Memory usage: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`);
    });

    // Handle server startup errors
    server.on('error', (error: NodeJS.ErrnoException) => {
      if (error.syscall !== 'listen') {
        throw error;
      }

      switch (error.code) {
        case 'EACCES':
          logger.error(`Port ${config.PORT} requires elevated privileges`);
          process.exit(1);
        case 'EADDRINUSE':
          logger.error(`Port ${config.PORT} is already in use`);
          process.exit(1);
        default:
          logger.error('Server startup error:', error);
          process.exit(1);
      }
    });

    // Monitor memory usage every 5 minutes
    const memoryMonitor = setInterval(() => {
      const memUsage = process.memoryUsage();
      const heapUsedMB = Math.round(memUsage.heapUsed / 1024 / 1024);
      const heapTotalMB = Math.round(memUsage.heapTotal / 1024 / 1024);
      
      logger.info(`💾 Memory usage: ${heapUsedMB}MB / ${heapTotalMB}MB`);
      
      // Warn if memory usage is high
      if (heapUsedMB > 500) {
        logger.warn(`⚠️ High memory usage detected: ${heapUsedMB}MB`);
      }
    }, 5 * 60 * 1000); // 5 minutes

    // Graceful shutdown handler
    const gracefulShutdown = (signal: string) => {
      logger.info(`📡 Received ${signal}. Starting graceful shutdown...`);
      
      // Clear memory monitor
      clearInterval(memoryMonitor);
      
      // Stop accepting new connections
      server.close((err: Error | undefined) => {
        if (err) {
          logger.error('Error during server shutdown:', err);
          process.exit(1);
        }
        
        logger.info('✅ Server closed successfully');
        logger.info('🔄 Process terminating...');
        process.exit(0);
      });

      // Force shutdown after 30 seconds if graceful shutdown fails
      setTimeout(() => {
        logger.error('⚠️  Forced shutdown after timeout');
        process.exit(1);
      }, 30000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions with better logging
    process.on('uncaughtException', (error: Error) => {
      logger.error('💥 Uncaught Exception:', error);
      logger.error('💥 Stack trace:', error.stack);
      
      // Log memory usage before exit
      const memUsage = process.memoryUsage();
      logger.error(`💾 Final memory usage: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`);
      
      process.exit(1);
    });

    // Handle unhandled promise rejections with better logging
    process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
      logger.error(`💥 Unhandled Rejection at: ${promise}, reason: ${reason}`);
      
      // Log memory usage before exit
      const memUsage = process.memoryUsage();
      logger.error(`💾 Final memory usage: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`);
      
      process.exit(1);
    });

    // Handle MongoDB connection issues
    const mongoose = require('mongoose');
    mongoose.connection.on('error', (error: Error) => {
      logger.error('❌ MongoDB connection error:', error);
      // Don't exit immediately, let it try to reconnect
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('⚠️ MongoDB disconnected - attempting to reconnect...');
    });

  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer().catch((error) => {
  logger.error('💥 Critical error during server startup:', error);
  process.exit(1);
}); 