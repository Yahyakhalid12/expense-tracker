# Admin Panel Troubleshooting Guide

## Common Issues and Solutions

### 1. TypeScript Errors in .next directory

**Problem**: TypeScript errors in `.next/server/app/_not-found.html` or similar build files.

**Solution**:
```bash
# Clean the build directory
npm run clean

# Or manually remove .next directory
rm -rf .next

# Restart the development server
npm run dev
```

### 2. "No inputs were found in config file" Error

**Problem**: TypeScript can't find source files.

**Solution**:
- Make sure you're in the correct directory (`admin/`)
- Check that `tsconfig.json` has the correct include paths
- Run `npm install` to ensure all dependencies are installed

### 3. Build Errors

**Problem**: Next.js build fails with various errors.

**Solution**:
```bash
# Clean everything and reinstall
npm run clean
npm install
npm run dev
```

### 4. Connection Issues

**Problem**: Admin panel can't connect to backend.

**Solution**:
```bash
# Test the connection
npm run test-connection

# Make sure backend is running on port 5000
# Check if API_BASE_URL is correct in your environment
```

### 5. Authentication Issues

**Problem**: Can't log in to admin panel.

**Solution**:
- Ensure you have an admin user created in the backend
- Check that the backend authentication is working
- Verify JWT token configuration

### 6. CORS Errors

**Problem**: Browser shows CORS errors.

**Solution**:
- Check backend CORS configuration
- Ensure frontend and backend URLs match
- Verify environment variables

## Quick Fix Commands

### For Build Issues:
```bash
cd admin
npm run clean
npm install
npm run dev
```

### For Connection Issues:
```bash
cd admin
npm run test-connection
```

### For Complete Reset:
```bash
cd admin
rm -rf .next node_modules package-lock.json
npm install
npm run dev
```

## Environment Setup

Make sure you have a `.env.local` file in the admin directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Backend Requirements

Before using the admin panel, ensure:
1. Backend server is running on port 5000
2. Database is connected and accessible
3. Admin user exists in the database
4. CORS is properly configured

## Development Tips

1. **Use the startup script**: `npm run start-admin`
2. **Test connection first**: `npm run test-connection`
3. **Clean build when needed**: `npm run clean`
4. **Check browser console** for detailed error messages
5. **Verify backend logs** for API errors

## Still Having Issues?

1. Check the browser console for JavaScript errors
2. Verify backend server logs
3. Test API endpoints directly with tools like Postman
4. Ensure all environment variables are set correctly
5. Check if ports 3000 and 5000 are available
