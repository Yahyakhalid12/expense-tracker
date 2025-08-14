# 📁 Project Structure Documentation

This document provides a comprehensive overview of the Expense Tracker project structure, explaining the purpose and organization of each directory and file.

## 🏗️ Root Directory Structure

```
expense-tracker/
├── 📁 backend/                 # Node.js + Express API Server
├── 📁 client/                  # React Frontend Application
├── 📁 admin/                   # Next.js Admin Panel (Optional)
├── 📄 package.json             # Root package.json for project management
├── 📄 README.md                # Main project documentation
├── 📄 PROJECT_STRUCTURE.md     # This file
├── 📄 .gitignore               # Git ignore rules
├── 📄 setup-project.js         # Project setup script
├── 📄 start-all.js             # Full-stack startup script
└── 📄 tailwind.config.js       # Tailwind CSS configuration
```

## 🔧 Backend Structure (`/backend`)

```
backend/
├── 📁 src/                     # Source code
│   ├── 📁 config/              # Configuration files
│   │   ├── 📄 db.ts           # Database connection configuration
│   │   ├── 📄 env.ts          # Environment variables and configuration
│   │   └── 📄 passport.ts     # Passport.js authentication configuration
│   │
│   ├── 📁 controllers/         # Route controllers (MVC pattern)
│   │   ├── 📄 authController.ts    # Authentication logic
│   │   ├── 📄 expenseController.ts # Expense management
│   │   ├── 📄 categoryController.ts # Category management
│   │   ├── 📄 budgetController.ts   # Budget management
│   │   ├── 📄 settingsController.ts # User settings
│   │   ├── 📄 adminController.ts    # Admin functionality
│   │   ├── 📄 aiController.ts       # AI-powered features
│   │   └── 📄 userController.ts     # User management
│   │
│   ├── 📁 middlewares/         # Express middlewares
│   │   ├── 📄 authMiddleware.ts     # JWT authentication
│   │   ├── 📄 errorHandler.ts       # Error handling
│   │   └── 📄 validateRequest.ts    # Request validation
│   │
│   ├── 📁 models/              # MongoDB/Mongoose models
│   │   ├── 📄 user.ts              # User model
│   │   ├── 📄 Expense.ts           # Expense model
│   │   ├── 📄 Category.ts          # Category model
│   │   ├── 📄 Budget.ts            # Budget model
│   │   └── 📄 UserSettings.ts      # User settings model
│   │
│   ├── 📁 routes/              # API route definitions
│   │   ├── 📄 authRoutes.ts        # Authentication routes
│   │   ├── 📄 expenseRoutes.ts     # Expense routes
│   │   ├── 📄 categoryRoutes.ts    # Category routes
│   │   ├── 📄 budgetRoutes.ts      # Budget routes
│   │   ├── 📄 settingsRoutes.ts    # Settings routes
│   │   ├── 📄 adminRoutes.ts       # Admin routes
│   │   └── 📄 aiRoutes.ts          # AI feature routes
│   │
│   ├── 📁 services/            # Business logic layer
│   │   ├── 📄 authService.ts       # Authentication service
│   │   ├── 📄 expenseService.ts    # Expense business logic
│   │   ├── 📄 categoryService.ts   # Category business logic
│   │   └── 📄 aiService.ts         # AI feature service
│   │
│   ├── 📁 utils/               # Utility functions
│   │   ├── 📄 logger.ts            # Logging utility
│   │   ├── 📄 response.ts          # Response formatting
│   │   ├── 📄 userUtils.ts         # User-related utilities
│   │   ├── 📄 constants.ts         # Application constants
│   │   └── 📄 helpers.ts           # General helper functions
│   │
│   ├── 📁 types/               # TypeScript type definitions
│   │   └── 📄 index.d.ts           # Global type definitions
│   │
│   ├── 📄 app.ts              # Express application setup
│   └── 📄 server.ts           # Server entry point
│
├── 📁 dist/                   # Compiled JavaScript (production)
├── 📄 .env                    # Environment variables
├── 📄 package.json            # Backend dependencies
├── 📄 tsconfig.json           # TypeScript configuration
├── 📄 test-mongodb-atlas.js   # Database connection test
├── 📄 setup-mongodb-atlas.js  # MongoDB Atlas setup
└── 📄 start-server.js         # Server startup script
```

## 🎨 Client Structure (`/client`)

```
client/
├── 📁 public/                 # Static assets
│   ├── 📄 index.html          # Main HTML file
│   ├── 📄 favicon.ico         # Favicon
│   ├── 📄 manifest.json       # PWA manifest
│   └── 📄 robots.txt          # SEO robots file
│
├── 📁 src/                    # Source code
│   ├── 📁 components/         # React components
│   │   ├── 📁 ui/             # Base UI components
│   │   │   ├── 📄 Button.tsx      # Reusable button component
│   │   │   ├── 📄 Navbar.tsx      # Navigation bar
│   │   │   ├── 📄 LoadingSpinner.tsx # Loading indicator
│   │   │   ├── 📄 Notification.tsx # Toast notifications
│   │   │   ├── 📄 ErrorBoundary.tsx # Error boundary
│   │   │   └── 📄 MinimalNavbar.tsx # Minimal navigation
│   │   │
│   │   ├── 📁 admin/          # Admin panel components
│   │   │   ├── 📄 AdminDashboard.tsx # Admin dashboard
│   │   │   ├── 📄 AdminStats.tsx    # Admin statistics
│   │   │   ├── 📄 SystemLogs.tsx    # System logs
│   │   │   └── 📄 UserManagement.tsx # User management
│   │   │
│   │   ├── 📄 BudgetManager.tsx     # Budget management
│   │   ├── 📄 BudgetOverview.tsx    # Budget overview
│   │   ├── 📄 chart.tsx             # Chart components
│   │   ├── 📄 FirstTimeSetup.tsx    # First-time setup
│   │   ├── 📄 ProtectedRoute.tsx    # Route protection
│   │   ├── 📄 Settings.tsx          # Settings component
│   │   ├── 📄 SettingsPage.tsx      # Settings page
│   │   └── 📄 UserDetailsModal.tsx  # User details modal
│   │
│   ├── 📁 features/           # Feature-based modules (Redux)
│   │   ├── 📁 admin/          # Admin features
│   │   │   └── 📄 adminSlice.ts     # Admin state management
│   │   │
│   │   ├── 📁 auth/           # Authentication features
│   │   │   ├── 📄 AuthCallback.tsx  # OAuth callback
│   │   │   ├── 📄 authSlice.ts      # Auth state management
│   │   │   ├── 📄 Login.tsx         # Login component
│   │   │   └── 📄 Signup.tsx        # Signup component
│   │   │
│   │   ├── 📁 budget/         # Budget features
│   │   │   └── 📄 budgetSlice.ts    # Budget state management
│   │   │
│   │   ├── 📁 expenses/       # Expense features
│   │   │   ├── 📄 ExpenseForm.tsx   # Expense form
│   │   │   ├── 📄 ExpenseList.tsx   # Expense list
│   │   │   ├── 📄 expenseSlice.ts   # Expense state management
│   │   │   └── 📄 ViewReports.tsx   # Reports view
│   │   │
│   │   └── 📁 settings/       # Settings features
│   │       ├── 📄 SettingsPage.tsx  # Settings page
│   │       └── 📄 settingsSlice.ts  # Settings state management
│   │
│   ├── 📁 hooks/              # Custom React hooks
│   │   ├── 📄 useAppDispatch.ts     # Typed Redux dispatch
│   │   ├── 📄 useAppSelector.ts     # Typed Redux selector
│   │   ├── 📄 useSyncBudgetExpenses.ts # Budget sync hook
│   │   └── 📄 useTheme.ts           # Theme management hook
│   │
│   ├── 📁 pages/              # Page components
│   │   ├── 📄 Home.tsx             # Home page
│   │   ├── 📄 AddExpense.tsx       # Add expense page
│   │   └── 📄 Settings.tsx         # Settings page
│   │
│   ├── 📁 services/           # API services
│   │   └── 📄 api.ts               # API client configuration
│   │
│   ├── 📁 store/              # Redux store configuration
│   │   └── 📄 index.ts             # Store setup
│   │
│   ├── 📁 types/              # TypeScript type definitions
│   │   └── 📄 index.ts             # Global types
│   │
│   ├── 📁 utils/              # Utility functions
│   │   ├── 📄 formatDate.ts        # Date formatting
│   │   └── 📄 helpers.ts           # Helper functions
│   │
│   ├── 📁 constants/          # Application constants
│   │   ├── 📄 categories.ts        # Category definitions
│   │   └── 📄 theme.ts             # Theme configuration
│   │
│   ├── 📄 App.tsx             # Main application component
│   ├── 📄 index.tsx           # Application entry point
│   ├── 📄 index.css           # Global styles
│   └── 📄 App.css             # App-specific styles
│
├── 📄 .env                    # Environment variables
├── 📄 package.json            # Frontend dependencies
├── 📄 tsconfig.json           # TypeScript configuration
├── 📄 tailwind.config.js      # Tailwind CSS configuration
└── 📄 postcss.config.js       # PostCSS configuration
```

## 👨‍💼 Admin Panel Structure (`/admin`)

```
admin/
├── 📁 app/                    # Next.js 13+ app directory
│   ├── 📁 globals.css         # Global styles
│   ├── 📁 layout.tsx          # Root layout
│   ├── 📁 page.tsx            # Home page
│   └── 📁 login/              # Login page
│       └── 📄 page.tsx        # Login component
│
├── 📁 components/             # Admin components
│   ├── 📁 ui/                 # UI components (shadcn/ui)
│   │   ├── 📄 button.tsx      # Button component
│   │   ├── 📄 card.tsx        # Card component
│   │   ├── 📄 dialog.tsx      # Dialog component
│   │   ├── 📄 form.tsx        # Form components
│   │   ├── 📄 input.tsx       # Input component
│   │   ├── 📄 table.tsx       # Table component
│   │   └── ...                # Other UI components
│   │
│   ├── 📄 reports-page.tsx    # Reports page
│   ├── 📄 theme-provider.tsx  # Theme provider
│   └── 📄 UserDetailsModal.tsx # User details modal
│
├── 📁 lib/                    # Utility libraries
│   ├── 📄 api.ts              # API client
│   └── 📄 utils.ts            # Utility functions
│
├── 📄 .env                    # Environment variables
├── 📄 package.json            # Admin dependencies
├── 📄 next.config.mjs         # Next.js configuration
├── 📄 tsconfig.json           # TypeScript configuration
└── 📄 tailwind.config.js      # Tailwind CSS configuration
```

## 🔧 Configuration Files

### Root Level
- **`package.json`**: Project management, scripts, and root dependencies
- **`.gitignore`**: Git ignore rules for the entire project
- **`README.md`**: Main project documentation
- **`PROJECT_STRUCTURE.md`**: This documentation file

### Backend Configuration
- **`backend/package.json`**: Backend dependencies and scripts
- **`backend/tsconfig.json`**: TypeScript configuration for backend
- **`backend/.env`**: Backend environment variables
- **`backend/src/config/`**: Application configuration files

### Frontend Configuration
- **`client/package.json`**: Frontend dependencies and scripts
- **`client/tsconfig.json`**: TypeScript configuration for frontend
- **`client/.env`**: Frontend environment variables
- **`client/tailwind.config.js`**: Tailwind CSS configuration
- **`client/postcss.config.js`**: PostCSS configuration

### Admin Configuration
- **`admin/package.json`**: Admin panel dependencies and scripts
- **`admin/tsconfig.json`**: TypeScript configuration for admin
- **`admin/.env`**: Admin environment variables
- **`admin/next.config.mjs`**: Next.js configuration
- **`admin/tailwind.config.js`**: Tailwind CSS configuration

## 🚀 Scripts and Automation

### Root Level Scripts
- **`setup-project.js`**: Creates .env files and initial setup
- **`start-all.js`**: Installs dependencies and starts all services
- **`package.json` scripts**: Project management commands

### Backend Scripts
- **`npm run dev`**: Start development server with hot reload
- **`npm run build`**: Build for production
- **`npm start`**: Start production server
- **`npm test`**: Run tests
- **`npm run test:db`**: Test database connection

### Frontend Scripts
- **`npm start`**: Start development server
- **`npm run build`**: Build for production
- **`npm test`**: Run tests
- **`npm run eject`**: Eject from Create React App

### Admin Scripts
- **`npm run dev`**: Start development server
- **`npm run build`**: Build for production
- **`npm start`**: Start production server

## 📁 Key Architectural Decisions

### 1. Feature-Based Structure (Client)
- **Benefits**: Scalability, maintainability, team collaboration
- **Organization**: Each feature has its own components, state, and logic
- **Example**: `/features/auth/` contains all authentication-related code

### 2. MVC Pattern (Backend)
- **Models**: Data structure and database interactions
- **Views**: API responses (JSON)
- **Controllers**: Business logic and request handling

### 3. Service Layer (Backend)
- **Purpose**: Separate business logic from controllers
- **Benefits**: Reusability, testability, maintainability
- **Location**: `/src/services/`

### 4. Middleware Architecture (Backend)
- **Authentication**: JWT token validation
- **Error Handling**: Centralized error management
- **Validation**: Request data validation
- **Location**: `/src/middlewares/`

### 5. Type Safety (Full Stack)
- **Backend**: TypeScript with strict configuration
- **Frontend**: TypeScript with Redux Toolkit
- **Benefits**: Better development experience, fewer runtime errors

## 🔄 Data Flow

### Frontend to Backend
1. **API Service** (`/client/src/services/api.ts`)
2. **Redux Actions** (`/client/src/features/*/slice.ts`)
3. **Components** (`/client/src/components/` and `/client/src/pages/`)

### Backend Request Flow
1. **Routes** (`/backend/src/routes/`)
2. **Middleware** (`/backend/src/middlewares/`)
3. **Controllers** (`/backend/src/controllers/`)
4. **Services** (`/backend/src/services/`)
5. **Models** (`/backend/src/models/`)

## 🛠️ Development Workflow

1. **Setup**: Run `node setup-project.js`
2. **Install**: Run `npm run install-all`
3. **Configure**: Edit .env files with your credentials
4. **Start**: Run `npm run start-all`
5. **Develop**: Make changes in respective directories
6. **Test**: Run tests in each directory
7. **Build**: Run `npm run build` for production

## 📝 File Naming Conventions

- **Components**: PascalCase (e.g., `UserProfile.tsx`)
- **Hooks**: camelCase with `use` prefix (e.g., `useAuth.ts`)
- **Services**: camelCase (e.g., `authService.ts`)
- **Models**: PascalCase (e.g., `User.ts`)
- **Controllers**: camelCase with `Controller` suffix (e.g., `authController.ts`)
- **Routes**: camelCase with `Routes` suffix (e.g., `authRoutes.ts`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_ENDPOINTS.ts`)

## 🔍 Key Files to Understand

### Backend
- `src/server.ts`: Application entry point
- `src/app.ts`: Express application setup
- `src/config/db.ts`: Database connection
- `src/middlewares/authMiddleware.ts`: Authentication logic

### Frontend
- `src/App.tsx`: Main application component
- `src/store/index.ts`: Redux store configuration
- `src/services/api.ts`: API client setup
- `src/components/ui/`: Reusable UI components

### Admin
- `app/layout.tsx`: Root layout component
- `components/ui/`: UI component library
- `lib/api.ts`: API client for admin panel

---

This structure provides a solid foundation for a scalable, maintainable, and feature-rich expense tracking application.
