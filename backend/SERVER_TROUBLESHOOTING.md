# Server Troubleshooting Guide

## Why Does the Server Stop After a Few Minutes?

### 🔍 **Common Causes**

1. **Memory Leaks**
   - Unclosed database connections
   - Event listeners not properly removed
   - Large objects not garbage collected

2. **Database Connection Issues**
   - MongoDB connection timeouts
   - Network connectivity problems
   - Database server restarts

3. **Unhandled Exceptions**
   - Async operations without proper error handling
   - Promise rejections not caught
   - Invalid data processing

4. **Resource Exhaustion**
   - Too many concurrent connections
   - File descriptor limits
   - CPU/memory limits

### ✅ **Solutions Implemented**

#### **1. Enhanced Error Handling**
- Better logging for uncaught exceptions
- Memory usage monitoring
- Graceful shutdown handling

#### **2. Improved Database Connection**
- Connection pooling (max 10 connections)
- Auto-reconnection on disconnection
- Keep-alive settings
- Timeout configurations

#### **3. Memory Monitoring**
- Regular memory usage logging
- High memory usage warnings
- Memory cleanup on shutdown

#### **4. Server Monitoring Script**
- Automatic restart on crashes
- Restart attempt limiting
- Better process management

### 🚀 **How to Use**

#### **Option 1: Use the Monitoring Script (Recommended)**
```bash
npm run start:monitor
```

This will:
- Start the server with monitoring
- Automatically restart on crashes
- Log all restart attempts
- Limit restart attempts to prevent infinite loops

#### **Option 2: Regular Start**
```bash
npm run start
```

#### **Option 3: Development Mode**
```bash
npm run dev
```

### 🔧 **Manual Troubleshooting Steps**

#### **1. Check Memory Usage**
```bash
# On Windows
tasklist /FI "IMAGENAME eq node.exe"

# On Linux/Mac
ps aux | grep node
```

#### **2. Check Database Connection**
```bash
# Test MongoDB connection
mongo --eval "db.runCommand('ping')"
```

#### **3. Check Logs**
Look for these patterns in your logs:
- `💥 Uncaught Exception`
- `💥 Unhandled Rejection`
- `⚠️ High memory usage detected`
- `❌ MongoDB connection error`

#### **4. Monitor System Resources**
- Check CPU usage
- Monitor memory consumption
- Verify network connectivity

### 🛠️ **Advanced Debugging**

#### **1. Enable Verbose Logging**
Add to your `.env` file:
```env
DEBUG=*
NODE_ENV=development
```

#### **2. Use Node.js Inspector**
```bash
node --inspect dist/server.js
```

#### **3. Monitor with PM2 (Production)**
```bash
npm install -g pm2
pm2 start dist/server.js --name "expense-tracker"
pm2 monit
```

### 📊 **Performance Monitoring**

The server now includes:
- Memory usage logging every 5 minutes
- Database connection monitoring
- Automatic restart capabilities
- Detailed error logging

### 🔄 **Restart Strategies**

1. **Immediate Restart**: Server crashes → 5-second delay → restart
2. **Limited Attempts**: Maximum 10 restart attempts
3. **Graceful Shutdown**: Proper cleanup on SIGINT/SIGTERM

### 🚨 **When to Seek Help**

Contact support if you see:
- Consistent crashes every few minutes
- Memory usage growing continuously
- Database connection failures
- High CPU usage without apparent cause

### 📝 **Log Analysis**

Look for these log patterns:

**Normal Operation:**
```
✅ MongoDB connected successfully
🚀 Server started successfully
💾 Memory usage: 45MB / 120MB
```

**Warning Signs:**
```
⚠️ High memory usage detected: 512MB
⚠️ MongoDB disconnected - attempting to reconnect...
```

**Critical Issues:**
```
💥 Uncaught Exception: [error details]
💥 Unhandled Rejection: [error details]
❌ MongoDB connection failed: [error details]
```

### 🎯 **Quick Fixes**

1. **Server keeps crashing**: Use `npm run start:monitor`
2. **High memory usage**: Check for memory leaks in your code
3. **Database issues**: Verify MongoDB is running and accessible
4. **Port conflicts**: Change port in `.env` file

### 📞 **Getting Help**

If issues persist:
1. Check the logs for specific error messages
2. Monitor system resources
3. Try the monitoring script
4. Contact support with detailed logs
