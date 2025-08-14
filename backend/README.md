# Expense Tracker Backend

A robust Node.js/Express backend for the Expense Tracker application with TypeScript, MongoDB, and JWT authentication.

## Features

- 🔐 JWT Authentication
- 💰 Expense Management (CRUD operations)
- 📊 Category Management
- 🤖 AI-powered expense categorization and insights
- 📈 Expense analytics and reporting
- 🔒 Secure middleware and error handling
- 📝 Comprehensive logging
- 🎯 TypeScript support

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── db.ts         # MongoDB connection
│   │   └── env.ts        # Environment variables
│   ├── controllers/      # Request/response handlers
│   │   ├── authController.ts
│   │   ├── expenseController.ts
│   │   ├── categoryController.ts
│   │   └── aiController.ts
│   ├── models/          # Mongoose schemas
│   │   ├── User.ts
│   │   ├── Expense.ts
│   │   └── Category.ts
│   ├── routes/          # API routes
│   │   ├── authRoutes.ts
│   │   ├── expenseRoutes.ts
│   │   ├── categoryRoutes.ts
│   │   └── aiRoutes.ts
│   ├── middlewares/     # Custom middlewares
│   │   ├── authMiddleware.ts
│   │   ├── errorHandler.ts
│   │   └── validateRequest.ts
│   ├── services/        # Business logic
│   │   ├── authService.ts
│   │   ├── expenseService.ts
│   │   ├── categoryService.ts
│   │   └── aiService.ts
│   ├── utils/           # Utility functions
│   │   ├── logger.ts
│   │   ├── response.ts
│   │   └── constants.ts
│   ├── app.ts           # Express app setup
│   ├── server.ts        # Entry point
│   └── types/           # TypeScript types
│       └── index.d.ts
├── tsconfig.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Expenses
- `POST /api/expenses` - Create new expense (protected)
- `GET /api/expenses` - Get all expenses (protected)
- `GET /api/expenses/:id` - Get expense by ID (protected)
- `PUT /api/expenses/:id` - Update expense (protected)
- `DELETE /api/expenses/:id` - Delete expense (protected)

### Categories
- `GET /api/categories` - Get all categories (protected)
- `POST /api/categories` - Create new category (protected)
- `PUT /api/categories/:id` - Update category (protected)
- `DELETE /api/categories/:id` - Delete category (protected)

### AI Features
- `POST /api/ai/predict-category` - Predict expense category (protected)
- `GET /api/ai/insights` - Get expense insights (protected)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the backend directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
LOG_LEVEL=info
```

3. Start the development server:
```bash
npm run dev
```

## Environment Variables

- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT secret key
- `JWT_EXPIRES_IN` - JWT token expiration
- `CORS_ORIGIN` - Allowed CORS origin
- `LOG_LEVEL` - Logging level (error/warn/info/debug)

## Technologies Used

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP request logger

## Development

### Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run tests

### Code Style
- Follow TypeScript best practices
- Use meaningful variable and function names
- Add JSDoc comments for complex functions
- Handle errors appropriately
- Use proper HTTP status codes

## Security Features

- JWT authentication
- Password hashing with bcrypt
- Helmet security headers
- CORS configuration
- Input validation
- Error handling
- Rate limiting (configurable)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License 