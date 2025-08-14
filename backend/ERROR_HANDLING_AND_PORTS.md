# Error Handling and Port Configuration Guide

## 🛡️ Global Error Handler

The application now includes a comprehensive global error handling system that provides:

### Features
- **Centralized Error Handling**: All errors are caught and processed consistently
- **Detailed Logging**: Errors are logged with context (URL, method, user, timestamp)
- **Custom Error Classes**: `OperationalError` for business logic errors
- **Async Error Wrapper**: `asyncHandler` to catch async errors automatically
- **Environment-Specific Responses**: Stack traces only in development
- **Structured Error Responses**: Consistent error response format

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/categories",
  "code": "MISSING_NAME"
}
```

### Using the Error Handler

#### 1. With asyncHandler (Recommended)
```typescript
import { asyncHandler, OperationalError } from '../middlewares/errorHandler';

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const { name } = req.body;
  
  if (!name) {
    throw new OperationalError('Category name is required', 400, 'MISSING_NAME');
  }
  
  // Your logic here
  res.json({ success: true, data });
});
```

#### 2. Manual Error Handling
```typescript
export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Your logic here
  } catch (error) {
    next(error); // Pass to global error handler
  }
};
```

### Error Types Handled
- **Validation Errors** (400): Mongoose validation failures
- **Duplicate Key Errors** (409): MongoDB duplicate key violations
- **Cast Errors** (400): Invalid ObjectId format
- **JWT Errors** (401): Invalid or expired tokens
- **Authentication Errors** (401): Passport authentication failures
- **Rate Limiting** (429): Too many requests
- **File Upload Errors** (400): Multer errors
- **Network Errors** (503): Connection issues
- **Database Errors** (503): MongoDB connection problems

## 🌐 Port Configuration and Google Auth

### Default Configuration
- **Backend**: Port 5000
- **Frontend**: Port 3000
- **Google Callback**: `http://localhost:5000/api/auth/google/callback`

### Running on Different Ports

#### Scenario 1: Backend on 8080, Frontend on 3000
```bash
# Backend
PORT=8080 npm start

# Frontend (in client directory)
npm start  # Will run on 3000
```

#### Scenario 2: Backend on 5000, Frontend on 8080
```bash
# Backend
npm start  # Will run on 5000

# Frontend (in client directory)
PORT=8080 npm start
```

### Environment Variables

#### Backend (.env)
```env
PORT=8080                    # Backend port
FRONTEND_PORT=3000          # Frontend port (for CORS)
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=your-secret-key
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

#### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:8080  # Backend URL
PORT=3000                                # Frontend port
```

### Google OAuth Configuration

#### 1. Google Console Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to "APIs & Services" > "Credentials"
3. Edit your OAuth 2.0 Client ID
4. Add authorized redirect URIs:
   ```
   http://localhost:5000/api/auth/google/callback  # Default
   http://localhost:8080/api/auth/google/callback  # If using port 8080
   ```

#### 2. Testing Different Ports
Run the test script to verify configuration:
```bash
cd backend
npm run build
node test-ports.js
```

### CORS Configuration
The application automatically configures CORS based on the frontend URL:
```typescript
app.use(cors({
  origin: config.CORS_ORIGIN,  // Automatically set based on FRONTEND_PORT
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
```

## 🔧 Troubleshooting

### Common Issues

#### 1. CORS Errors
**Problem**: Frontend can't connect to backend
**Solution**: 
- Check `CORS_ORIGIN` in backend config
- Ensure frontend URL matches CORS origin
- Verify both servers are running

#### 2. Google Auth Redirect Issues
**Problem**: Google redirects to wrong URL
**Solution**:
- Update Google Console redirect URIs
- Check `GOOGLE_CALLBACK_URL` in backend config
- Ensure backend URL matches callback URL

#### 3. Port Already in Use
**Problem**: Server won't start
**Solution**:
```bash
# Find process using port
lsof -i :5000  # Linux/Mac
netstat -ano | findstr :5000  # Windows

# Kill process
kill -9 <PID>  # Linux/Mac
taskkill /PID <PID> /F  # Windows
```

### Testing Checklist
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Health check endpoint responds: `http://localhost:5000/health`
- [ ] CORS allows frontend requests
- [ ] Google OAuth redirects correctly
- [ ] Error responses are consistent
- [ ] Logs show proper error information

## 📝 Best Practices

### Error Handling
1. Use `asyncHandler` for all async route handlers
2. Throw `OperationalError` for business logic errors
3. Let unexpected errors bubble up to global handler
4. Include error codes for client-side handling
5. Log errors with sufficient context

### Port Configuration
1. Use environment variables for port configuration
2. Test both development and production scenarios
3. Update Google Console when changing ports
4. Document port requirements in README
5. Use consistent port naming conventions

### Security
1. Never expose sensitive information in error responses
2. Use HTTPS in production
3. Validate all input data
4. Implement rate limiting for API endpoints
5. Use secure session configuration
