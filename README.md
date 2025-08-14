# 💰 Expense Tracker - Full Stack Application

A modern, feature-rich expense tracking application built with React, Node.js, Express, and MongoDB Atlas.

## 🏗️ Project Structure

```
expense-tracker/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middlewares/    # Express middlewares
│   │   ├── models/         # MongoDB models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utility functions
│   │   ├── app.ts          # Express app setup
│   │   └── server.ts       # Server entry point
│   ├── .env                # Environment variables
│   └── package.json        # Backend dependencies
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── features/       # Redux slices and features
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── store/          # Redux store
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   ├── .env                # Frontend environment variables
│   └── package.json        # Frontend dependencies
├── admin/                   # Next.js admin panel (optional)
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account
- Google OAuth credentials (optional)

### 1. Setup Environment

```bash
# Clone the repository
git clone <repository-url>
cd expense-tracker

# Run the setup script to create .env files
node setup-project.js
```

### 2. Configure Environment Variables

Edit the `.env` files created in each directory:

#### Backend (.env)
```env
# MongoDB Atlas Connection String
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expense-tracker?retryWrites=true&w=majority

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

#### Client (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
```

### 3. Install Dependencies and Start

```bash
# Install all dependencies and start all services
node start-all.js
```

Or manually:

```bash
# Backend
cd backend
npm install
npm run dev

# Client (in new terminal)
cd client
npm install
npm start
```

## 🌐 Services

Once started, the application will be available at:

- **Backend API**: http://localhost:5000
- **Client App**: http://localhost:3000
- **Admin Panel**: http://localhost:3001 (if available)

## 📋 Features

### 🔐 Authentication
- JWT-based authentication
- Google OAuth integration
- Secure password hashing with bcrypt
- Session management

### 💰 Expense Management
- Add, edit, and delete expenses
- Categorize expenses
- Set budgets and track spending
- Export expense reports

### 📊 Analytics & Reports
- Interactive charts and graphs
- Monthly/yearly spending analysis
- Category-wise expense breakdown
- Budget vs actual spending

### ⚙️ User Settings
- Customizable categories
- Budget management
- Currency preferences
- Notification settings

### 👨‍💼 Admin Panel
- User management
- System analytics
- Database monitoring
- System logs

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/google` - Google OAuth
- `GET /api/auth/google/callback` - Google OAuth callback

### Expenses
- `GET /api/expenses` - Get user expenses
- `POST /api/expenses` - Create new expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Categories
- `GET /api/categories` - Get categories
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Budget
- `GET /api/budget` - Get user budget
- `POST /api/budget` - Set budget
- `PUT /api/budget/:id` - Update budget

### Settings
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update settings

## 🔧 Development

### Backend Development

```bash
cd backend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test

# Test database connection
npm run test:db
```

### Frontend Development

```bash
cd client

# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## 🗄️ Database Schema

### User Model
```typescript
{
  _id: ObjectId,
  email: string,
  password: string,
  name: string,
  role: 'user' | 'admin',
  hasCompletedSetup: boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Expense Model
```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  amount: number,
  description: string,
  category: string,
  date: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Category Model
```typescript
{
  _id: ObjectId,
  name: string,
  color: string,
  icon: string,
  isDefault: boolean,
  createdAt: Date
}
```

### Budget Model
```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  amount: number,
  period: 'monthly' | 'yearly',
  startDate: Date,
  endDate: Date,
  createdAt: Date
}
```

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- CORS protection
- Helmet.js security headers
- Rate limiting
- Input validation
- SQL injection protection (MongoDB)
- XSS protection

## 🚀 Deployment

### Backend Deployment

1. Set environment variables for production
2. Build the application: `npm run build`
3. Deploy to your preferred platform (Heroku, Vercel, AWS, etc.)

### Frontend Deployment

1. Set production environment variables
2. Build the application: `npm run build`
3. Deploy the `build` folder to your hosting platform

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Check your MongoDB Atlas connection string
   - Ensure your IP is whitelisted in MongoDB Atlas
   - Verify username and password

2. **Port Already in Use**
   - Change the port in the .env file
   - Kill the process using the port

3. **CORS Errors**
   - Check CORS_ORIGIN in backend .env
   - Ensure frontend URL is correct

4. **Google OAuth Issues**
   - Verify Google OAuth credentials
   - Check callback URL configuration

### Getting Help

- Check the logs in the terminal
- Review the error messages
- Ensure all environment variables are set correctly
- Verify all dependencies are installed

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the documentation

---

**Happy Expense Tracking! 💰** 