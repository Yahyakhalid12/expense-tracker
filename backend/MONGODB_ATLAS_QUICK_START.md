# MongoDB Atlas Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### Option 1: Automated Setup (Recommended)

1. **Run the setup script:**
   ```bash
   cd backend
   npm run setup:atlas
   ```

2. **Follow the prompts** to enter your MongoDB Atlas credentials

3. **Test the connection:**
   ```bash
   npm run test:db
   ```

4. **Start the server:**
   ```bash
   npm run dev
   ```

### Option 2: Manual Setup

1. **Create a `.env` file** in the `backend` directory:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expense-tracker?retryWrites=true&w=majority
   JWT_SECRET=your-secret-key
   PORT=5000
   ```

2. **Replace the placeholders** with your actual MongoDB Atlas credentials

3. **Test and start** as shown above

## 📋 Prerequisites

- MongoDB Atlas account (free tier available)
- Node.js and npm installed
- Your backend project set up

## 🔧 MongoDB Atlas Setup Steps

### 1. Create Atlas Account
- Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
- Sign up for free account

### 2. Create Cluster
- Choose "FREE" tier (M0)
- Select cloud provider and region
- Click "Create"

### 3. Configure Access
- **Database Access**: Create username/password
- **Network Access**: Allow your IP (or 0.0.0.0/0 for development)

### 4. Get Connection String
- Go to "Database" → "Connect"
- Choose "Connect your application"
- Copy the connection string

## 🧪 Testing Your Connection

```bash
# Test MongoDB Atlas connection
npm run test:db

# Expected output:
# ✅ Successfully connected to MongoDB Atlas!
# ✅ Database connection verified. Found X collections
```

## 🚀 Starting Your Server

```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

## 📊 What Gets Created

When you first connect, these collections will be automatically created:
- `users` - User accounts and authentication
- `expenses` - Expense records
- `categories` - Expense categories
- `budgets` - Budget settings
- `usersettings` - User preferences

## 🔍 Troubleshooting

### Common Issues

1. **Authentication Error**
   - Check username/password in connection string
   - Verify database user permissions

2. **Network Error**
   - Ensure IP is whitelisted in Atlas
   - Check internet connection

3. **Connection Timeout**
   - Verify cluster is running
   - Check connection string format

### Debug Commands

```bash
# Test database connection
npm run test:db

# Check server logs
npm run dev

# Verify environment variables
node -e "console.log(require('dotenv').config())"
```

## 🔒 Security Notes

- ✅ Never commit `.env` files
- ✅ Use strong passwords
- ✅ Restrict IP access in production
- ✅ Rotate JWT secrets regularly

## 📚 Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [Detailed Setup Guide](./MONGODB_ATLAS_SETUP.md)

## 🆘 Need Help?

1. Check the detailed setup guide: `MONGODB_ATLAS_SETUP.md`
2. Review server logs for error messages
3. Verify all environment variables are set
4. Test with the provided test script
