# Expense Tracker Admin Panel

A comprehensive admin dashboard for managing users, categories, and monitoring expense tracking application statistics.

## Features

### 🎯 Dashboard
- **Real-time Statistics**: View total users, active users, categories, and expenses
- **Monthly Analytics**: Track new users, expenses, and total amounts
- **Recent Activity**: Monitor latest user registrations and popular categories
- **Export Functionality**: Download user data, categories, and reports in CSV format

### 👥 User Management
- **User List**: View all registered users with pagination and search
- **User Details**: Detailed user profiles with expense history and statistics
- **User Actions**: Create, update, and delete user accounts
- **Role Management**: Assign admin or user roles
- **Status Control**: Activate/deactivate user accounts

### 🏷️ Category Management
- **Global Categories**: Create and manage expense categories for all users
- **Category Analytics**: View usage statistics and total amounts per category
- **Visual Management**: Color-coded categories with icons

### 📊 Reports
- **User Activity Reports**: Track user engagement and spending patterns
- **Expense Reports**: Analyze spending by category and time period
- **Export Capabilities**: Download comprehensive reports in CSV format

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- Backend server running (see backend README)
- MongoDB database connected
- Admin user account created

### Installation

1. **Navigate to admin directory**:
   ```bash
   cd admin
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment**:
   Create a `.env.local` file in the admin directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Access the admin panel**:
   Open [http://localhost:3000](http://localhost:3000)

### Creating an Admin User

Before accessing the admin panel, you need to create an admin user:

1. **Start the backend server** (see backend README)
2. **Run the admin user creation script**:
   ```bash
   cd backend
   node add-admin-user.js
   ```
3. **Follow the prompts** to create your admin account

## Usage Guide

### Login
1. Navigate to the admin panel
2. Enter your admin credentials
3. You'll be redirected to the dashboard upon successful login

### Managing Users
1. **View Users**: Click on "Users" in the sidebar
2. **Search Users**: Use the search bar to find specific users
3. **View Details**: Click "View Details" in the user actions menu
4. **Add User**: Click "Add User" button to create new accounts
5. **Edit User**: Use the actions menu to modify user information
6. **Delete User**: Remove users (with confirmation)

### Managing Categories
1. **View Categories**: Click on "Categories" in the sidebar
2. **Add Category**: Click "Add Category" to create global categories
3. **Edit Category**: Modify category name, color, or icon
4. **Delete Category**: Remove unused categories (if no expenses exist)

### Exporting Data
1. **Dashboard Exports**: Use the export buttons on the dashboard
2. **User Exports**: Export user data from the Users page
3. **Category Exports**: Export category data from the Categories page
4. **Reports**: Generate and download various reports

## API Endpoints

The admin panel uses the following backend endpoints:

### Authentication
- `POST /api/auth/login` - Admin login

### Dashboard
- `GET /api/admin/stats` - Dashboard statistics

### User Management
- `GET /api/admin/users` - List all users (with pagination)
- `GET /api/admin/users/:id` - Get user details
- `POST /api/admin/users` - Create new user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user

### Category Management
- `GET /api/admin/categories` - List all categories
- `POST /api/admin/categories` - Create global category
- `PUT /api/admin/categories/:id` - Update category
- `DELETE /api/admin/categories/:id` - Delete category

## Security Features

- **Authentication Required**: All admin routes require valid admin credentials
- **Role-based Access**: Only admin and superadmin users can access the panel
- **Token-based Auth**: JWT tokens for secure session management
- **CSRF Protection**: Built-in protection against cross-site request forgery
- **Input Validation**: Server-side validation for all user inputs

## Troubleshooting

### Common Issues

1. **Can't access admin panel**:
   - Ensure backend server is running
   - Check if admin user exists
   - Verify API URL configuration

2. **Database connection issues**:
   - Check MongoDB connection string
   - Ensure database is running
   - Verify network connectivity

3. **Authentication errors**:
   - Clear browser cache and cookies
   - Check if JWT token is valid
   - Verify admin credentials

4. **CORS errors**:
   - Check backend CORS configuration
   - Ensure frontend URL is allowed
   - Verify API base URL

### Testing Connection

Run the connection test script:
```bash
cd admin
node test-admin-connection.js
```

This will verify:
- Backend server connectivity
- Admin endpoint accessibility
- API base URL configuration

## Development

### Project Structure
```
admin/
├── app/                    # Next.js app directory
│   ├── login/             # Login page
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main admin dashboard
├── components/            # React components
│   ├── ui/               # UI components (shadcn/ui)
│   ├── UserDetailsModal.tsx
│   └── reports-page.tsx
├── lib/                  # Utilities and services
│   └── api.ts           # API service
├── middleware.ts         # Next.js middleware
└── README.md            # This file
```

### Adding New Features

1. **New API Endpoints**: Add to `lib/api.ts`
2. **New Components**: Create in `components/` directory
3. **New Pages**: Add to `app/` directory
4. **Styling**: Use Tailwind CSS and shadcn/ui components

### Building for Production

```bash
npm run build
npm start
```

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review backend logs for errors
3. Verify database connectivity
4. Test API endpoints directly

## License

This admin panel is part of the Expense Tracker application.
