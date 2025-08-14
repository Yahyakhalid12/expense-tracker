// Global types for the expense tracker application

export interface Expense {
  _id: string;
  id?: string; // Add id property for compatibility
  title: string;
  amount: number;
  category: string | Category; // Can be either string (ID) or populated Category object
  subcategory?: string; // Add subcategory property
  date: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  color: string;
  icon: string;
  userId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  authProvider: 'local' | 'google';
  hasCompletedSetup: boolean;
  role?: 'user' | 'admin' | 'superadmin';
  createdAt: string;
  lastLogin?: string;
}

// New Budget Types
export interface Budget {
  _id: string;
  userId: string;
  monthlyBudget: number;
  currency: string;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  categories: BudgetCategory[];
  createdAt: string;
  updatedAt: string;
  statistics?: BudgetStatistics;
}

export interface BudgetCategory {
  categoryId: string;
  allocatedAmount: number;
  spentAmount: number;
  category?: Category; // Add populated category data
}

export interface BudgetStatistics {
  totalAllocated: number;
  totalSpent: number;
  remainingBudget: number;
  budgetUtilization: number;
}

// New Settings Types
export interface UserSettings {
  _id: string;
  userId: string;
  language: string;
  theme: 'light' | 'dark' | 'auto';
  currency: string;
  timezone: string;
  notifications: NotificationSettings;
  displaySettings: DisplaySettings;
  privacySettings: PrivacySettings;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  budgetAlerts: boolean;
  expenseReminders: boolean;
}

export interface DisplaySettings {
  dateFormat: string;
  numberFormat: string;
  showCurrencySymbol: boolean;
  defaultView: 'list' | 'grid' | 'chart';
}

export interface PrivacySettings {
  shareData: boolean;
  allowAnalytics: boolean;
}

export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  token?: string;
  user?: User;
  budget?: Budget;
  settings?: UserSettings;
  hasBudget?: boolean;
  hasCompletedSetup?: boolean;
}

export interface BudgetResponse extends ApiResponse {
  budget: Budget;
  hasBudget: boolean;
}

export interface SettingsResponse extends ApiResponse {
  settings: UserSettings;
}

export interface BudgetHistoryResponse extends ApiResponse {
  budgets: Budget[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalBudgets: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface LanguagesResponse extends ApiResponse {
  languages: Language[];
}

export interface CurrenciesResponse extends ApiResponse {
  currencies: Currency[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface ExpenseState {
  expenses: Expense[];
  categories: Category[]; // Add categories property
  loading: boolean;
  error: string | null;
  filters: {
    category: string;
    dateRange: {
      start: string;
      end: string;
    };
    minAmount: number;
    maxAmount: number;
  };
}

export interface SettingsState {
  settings: Settings;
  loading: boolean;
  error: string | null;
}

export interface RootState {
  auth: AuthState;
  expenses: ExpenseState;
  settings: SettingsState;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
  }[];
}

export interface Settings {
  language: string;
  theme: 'light' | 'dark' | 'auto';
  currency: string;
  timezone: string;
  notifications: NotificationSettings;
  displaySettings: DisplaySettings;
  privacySettings: PrivacySettings;
}

// Admin Types
export interface AdminUser extends User {
  role: 'user' | 'admin' | 'superadmin';
  isActive: boolean;
  lastLogin: string;
  totalExpenses: number;
  totalBudget: number;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalExpenses: number;
  totalBudgets: number;
  averageExpensePerUser: number;
  topCategories: Array<{
    name: string;
    totalAmount: number;
    count: number;
  }>;
  monthlyGrowth: Array<{
    month: string;
    expenses: number;
    users: number;
  }>;
}

export interface AdminState {
  users: AdminUser[];
  stats: AdminStats | null;
  loading: boolean;
  error: string | null;
  selectedUser: AdminUser | null;
} 