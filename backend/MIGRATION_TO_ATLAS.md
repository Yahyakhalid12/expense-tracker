# Migration Guide: Local MongoDB to MongoDB Atlas

This guide will help you migrate from using local MongoDB to MongoDB Atlas.

## 🚀 Quick Migration Steps

### 1. **Set Up MongoDB Atlas**
```bash
cd backend
npm run setup:atlas
```

### 2. **Test Your Connection**
```bash
npm run test:db
```

### 3. **Start Your Server**
```bash
npm run dev
```

## 📋 What's Changed

### ✅ **Updated Files**
- `src/config/db.ts` - Enhanced with Atlas connection options
- `src/config/env.ts` - Removed local MongoDB fallback
- `add-admin-user.js` - Now requires Atlas connection
- `add-admin-user.ts` - Now requires Atlas connection
- `create-admin-user.js` - Now requires Atlas connection
- `test-connection.js` - Now requires Atlas connection
- `setup-database.js` - Now requires Atlas connection

### ✅ **New Files Created**
- `test-mongodb-atlas.js` - Atlas connection testing
- `setup-mongodb-atlas.js` - Interactive Atlas setup
- `MONGODB_ATLAS_SETUP.md` - Detailed setup guide
- `MONGODB_ATLAS_QUICK_START.md` - Quick start guide

### ✅ **New NPM Scripts**
- `npm run setup:atlas` - Interactive setup
- `npm run test:db` - Test Atlas connection

## 🔄 Data Migration

### Option 1: Fresh Start (Recommended for Development)
1. Your collections will be created automatically when you first connect
2. Default categories will be created on first run
3. Start with a clean slate

### Option 2: Export/Import Data (For Production)
If you have existing data in local MongoDB:

1. **Export from local MongoDB:**
   ```bash
   # Export all collections
   mongodump --db expense-tracker --out ./backup
   
   # Or export specific collections
   mongoexport --db expense-tracker --collection users --out users.json
   mongoexport --db expense-tracker --collection expenses --out expenses.json
   ```

2. **Import to MongoDB Atlas:**
   ```bash
   # Import all collections
   mongorestore --uri="mongodb+srv://username:password@cluster.mongodb.net/expense-tracker" ./backup/expense-tracker
   
   # Or import specific collections
   mongoimport --uri="mongodb+srv://username:password@cluster.mongodb.net/expense-tracker" --collection users --file users.json
   mongoimport --uri="mongodb+srv://username:password@cluster.mongodb.net/expense-tracker" --collection expenses --file expenses.json
   ```

## 🔧 Environment Variables

### Required in `.env` file:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expense-tracker?retryWrites=true&w=majority
JWT_SECRET=your-secret-key
PORT=5000
```

### Optional (with defaults):
```env
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## 🧪 Testing Your Migration

### 1. **Test Database Connection**
```bash
npm run test:db
```

Expected output:
```
✅ Successfully connected to MongoDB Atlas!
✅ Database connection verified. Found X collections
```

### 2. **Test Server Startup**
```bash
npm run dev
```

Expected output:
```
✅ MongoDB Atlas connected successfully
✅ Database connection verified. Found X collections
🚀 Server started successfully
```

### 3. **Test API Endpoints**
```bash
# Test health endpoint
curl http://localhost:5000/health

# Test categories endpoint
curl http://localhost:5000/api/categories
```

## 🔍 Troubleshooting Migration Issues

### Common Issues:

1. **"MONGODB_URI environment variable is required"**
   - Solution: Create `.env` file with your Atlas connection string
   - Run: `npm run setup:atlas`

2. **"Authentication failed"**
   - Check username/password in connection string
   - Verify database user permissions in Atlas

3. **"Server selection timed out"**
   - Check IP whitelist in Atlas Network Access
   - Verify cluster is running

4. **"Invalid connection string"**
   - Check connection string format
   - Ensure special characters in password are URL-encoded

### Debug Commands:
```bash
# Check environment variables
node -e "console.log(require('dotenv').config())"

# Test connection with verbose logging
npm run test:db

# Check server logs
npm run dev
```

## 🗑️ Cleanup (Optional)

### Remove Local MongoDB References:
These files still contain local MongoDB references but are not critical:
- `add-admin-user-simple.js` (root directory)
- `test-categories.js` (root directory)
- `ERROR_HANDLING_AND_PORTS.md`
- `README.md`

### Uninstall Local MongoDB (Optional):
```bash
# Windows
# Uninstall MongoDB from Control Panel

# macOS
brew uninstall mongodb-community

# Ubuntu/Debian
sudo apt-get remove mongodb-org*
```

## ✅ Migration Checklist

- [ ] Set up MongoDB Atlas account
- [ ] Create cluster and database user
- [ ] Configure network access
- [ ] Run `npm run setup:atlas`
- [ ] Test connection with `npm run test:db`
- [ ] Start server with `npm run dev`
- [ ] Test API endpoints
- [ ] Migrate data (if needed)
- [ ] Update deployment configuration
- [ ] Remove local MongoDB (optional)

## 🎉 Migration Complete!

Your application is now using MongoDB Atlas! Benefits:
- ✅ Cloud-hosted database
- ✅ Automatic backups
- ✅ Scalability
- ✅ No local MongoDB installation needed
- ✅ Access from anywhere

## 📚 Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Detailed Setup Guide](./MONGODB_ATLAS_SETUP.md)
- [Quick Start Guide](./MONGODB_ATLAS_QUICK_START.md)
