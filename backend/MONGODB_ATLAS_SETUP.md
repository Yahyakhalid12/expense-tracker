# MongoDB Atlas Setup Guide

This guide will help you connect your Express.js backend to MongoDB Atlas.

## Prerequisites

1. A MongoDB Atlas account (free tier available)
2. Your Express.js backend project (already set up)

## Step 1: Create MongoDB Atlas Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Sign up or log in to your account
3. Create a new project (or use existing)
4. Build a new cluster:
   - Choose "FREE" tier (M0)
   - Select your preferred cloud provider and region
   - Click "Create"

## Step 2: Configure Database Access

1. In your Atlas dashboard, go to "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create a username and password (save these!)
5. Set privileges to "Read and write to any database"
6. Click "Add User"

## Step 3: Configure Network Access

1. Go to "Network Access"
2. Click "Add IP Address"
3. For development: Click "Allow Access from Anywhere" (0.0.0.0/0)
4. For production: Add your specific IP addresses
5. Click "Confirm"

## Step 4: Get Connection String

1. Go to "Database" in your cluster
2. Click "Connect"
3. Choose "Connect your application"
4. Copy the connection string

## Step 5: Create Environment File

Create a `.env` file in your `backend` directory with the following content:

```env
# Environment Configuration
NODE_ENV=development
PORT=5000
HOST=localhost

# MongoDB Atlas Configuration
# Replace <username>, <password>, <cluster>, and <database> with your actual values
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expense-tracker?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Frontend Configuration
FRONTEND_PORT=3000
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000
```

## Step 6: Update Connection String

Replace the placeholders in your `MONGODB_URI`:
- `<username>`: Your MongoDB Atlas username
- `<password>`: Your MongoDB Atlas password
- `<cluster>`: Your cluster name
- `<database>`: Your database name (e.g., "expense-tracker")

## Step 7: Test Connection

Run the following command to test your MongoDB Atlas connection:

```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
✅ Database connection verified. Found X collections
```

## Step 8: Verify Database Creation

1. Go to your Atlas dashboard
2. Click on "Browse Collections"
3. You should see your database and collections created automatically

## Troubleshooting

### Connection Issues

1. **Authentication Error**: Double-check username and password
2. **Network Error**: Ensure your IP is whitelisted in Network Access
3. **Timeout Error**: Check your internet connection and cluster status

### Common Error Messages

- `MongoServerError: Authentication failed`: Wrong username/password
- `MongoServerError: Server selection timed out`: Network/IP access issue
- `MongoParseError: Invalid connection string`: Malformed connection string

### Security Best Practices

1. **Never commit .env files** to version control
2. **Use strong passwords** for database users
3. **Restrict IP access** in production
4. **Rotate JWT secrets** regularly
5. **Use environment-specific configurations**

## Production Considerations

1. **Use environment variables** for all sensitive data
2. **Set up proper CORS** for your production domain
3. **Configure SSL/TLS** for secure connections
4. **Set up database backups** in Atlas
5. **Monitor performance** using Atlas metrics

## Next Steps

After successful connection:

1. Your models will automatically create collections
2. Default categories will be created on first run
3. Users can register and login
4. Expenses and budgets will be stored in Atlas

## Support

If you encounter issues:
1. Check the MongoDB Atlas documentation
2. Review the connection logs in your server
3. Verify all environment variables are set correctly
4. Test with a simple connection script
