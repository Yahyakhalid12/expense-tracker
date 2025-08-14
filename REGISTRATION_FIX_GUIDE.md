# Registration Network Error Fix Guide

## Problem Description
When users try to create an account, they encounter a network error. This happens because:
1. The backend server is not running
2. Database connection is not configured
3. Environment variables are missing
4. CORS configuration issues

## Quick Fix Solution

### Step 1: Run the Fix Script
```bash
node fix-registration-network-error.js
```

This script will:
- Create necessary `.env` files
- Set up database configuration
- Create test scripts
- Provide setup instructions

### Step 2: Install Dependencies
```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../client
npm install
```

### Step 3: Choose Database Option

#### Option A: Local MongoDB (Recommended for Development)
1. Install MongoDB Community Edition
2. Start MongoDB service
3. The backend will automatically connect to `mongodb://localhost:27017/expense-tracker`

#### Option B: MongoDB Atlas (Cloud)
```bash
cd backend
npm run setup:atlas
```
Follow the instructions to set up MongoDB Atlas.

#### Option C: Mock Database (For Testing)
```bash
cd backend
npm run setup:mock
```

### Step 4: Start the Servers
```bash
# Terminal 1: Start Backend
cd backend
npm run dev

# Terminal 2: Start Frontend
cd client
npm start
```

### Step 5: Test Registration
```bash
node test-registration-fix.js
```

## Detailed Setup Instructions

### Backend Configuration

The backend requires these environment variables (automatically created by the fix script):

```env
NODE_ENV=development
PORT=5000
HOST=localhost
MONGODB_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000
```

### Frontend Configuration

The frontend requires these environment variables (automatically created by the fix script):

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENVIRONMENT=development
```

### Database Models

The user registration stores the following data in the database:

```typescript
interface User {
  name: string;
  email: string;
  password: string; // Hashed with bcrypt
  role: 'user' | 'admin' | 'superadmin';
  isActive: boolean;
  authProvider: 'local' | 'google';
  hasCompletedSetup: boolean;
  loginAttempts: number;
  lockUntil?: Date;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### API Endpoints

#### Registration
- **URL**: `POST /api/auth/register`
- **Body**: `{ name: string, email: string, password: string }`
- **Response**: `{ success: boolean, token: string, user: User }`

#### Login
- **URL**: `POST /api/auth/login`
- **Body**: `{ email: string, password: string }`
- **Response**: `{ success: boolean, token: string, user: User }`

## Troubleshooting

### Common Issues

#### 1. "Network Error" Message
**Cause**: Backend server is not running
**Solution**: 
```bash
cd backend
npm run dev
```

#### 2. "Database connection error"
**Cause**: MongoDB is not running or not accessible
**Solution**:
- Install and start MongoDB locally, OR
- Set up MongoDB Atlas, OR
- Use mock database for testing

#### 3. "User already exists"
**Cause**: Email is already registered
**Solution**: Use a different email or try logging in instead

#### 4. "Invalid registration data"
**Cause**: Missing required fields or invalid format
**Solution**: Ensure all fields are filled correctly

### Error Messages and Solutions

| Error Message | Cause | Solution |
|---------------|-------|----------|
| "Network error" | Backend not running | Start backend server |
| "Database connection error" | MongoDB not accessible | Setup database |
| "User already exists" | Email already registered | Use different email |
| "Invalid data" | Missing/incorrect fields | Check form data |
| "Server error" | Backend configuration issue | Check environment variables |

## Security Features

### Password Security
- Passwords are hashed using bcrypt with salt rounds of 12
- Minimum password length: 6 characters
- Passwords are never stored in plain text

### Account Protection
- Login attempt tracking
- Account locking after multiple failed attempts
- Automatic unlock after timeout
- JWT token-based authentication

### Data Validation
- Email format validation
- Required field validation
- Input sanitization
- CORS protection

## Testing

### Manual Testing
1. Open the application in browser
2. Navigate to registration page
3. Fill in the form with valid data
4. Submit and verify success
5. Try logging in with the created account

### Automated Testing
```bash
# Test registration and login
node test-registration-fix.js

# Test database connection
cd backend && npm run test:db

# Test all functionality
node test-database-connection.js
```

## Production Deployment

For production deployment:

1. **Environment Variables**: Update all environment variables for production
2. **Database**: Use MongoDB Atlas or production MongoDB instance
3. **Security**: Change JWT secret and use HTTPS
4. **CORS**: Update CORS origin to production domain
5. **Logging**: Configure proper logging for production

## Support

If you encounter issues:

1. Check the console logs for detailed error messages
2. Verify all services are running (backend, frontend, database)
3. Ensure environment variables are correctly set
4. Test with the provided test scripts
5. Check the troubleshooting section above

## Files Modified

The following files were modified to fix the registration issue:

- `backend/src/config/env.ts` - Added fallback MongoDB URI
- `backend/src/controllers/authController.ts` - Improved error handling
- `client/src/features/auth/Signup.tsx` - Enhanced error messages
- `backend/package.json` - Added setup scripts
- `backend/setup-dev.js` - Development setup script
- `fix-registration-network-error.js` - Comprehensive fix script
- `test-registration-fix.js` - Test script for verification

## Success Criteria

The registration is working correctly when:

✅ Users can create accounts without network errors  
✅ User data is stored in the database  
✅ Users can log in with their credentials  
✅ JWT tokens are generated and stored  
✅ Error messages are clear and helpful  
✅ Database connection is stable  

---

**Note**: This fix ensures that user registration works properly and user data is securely stored in the database for future verifications and logins.
