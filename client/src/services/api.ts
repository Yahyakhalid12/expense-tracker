import axios from 'axios';
import { 
  Expense, 
  Category, 
  User, 
  Budget, 
  UserSettings, 
  Language, 
  Currency,
  ApiResponse,
  BudgetResponse,
  SettingsResponse,
  BudgetHistoryResponse,
  LanguagesResponse,
  CurrenciesResponse
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<ApiResponse>('/auth/register', data),
  
  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse>('/auth/login', data),
  
  getProfile: () => api.get<ApiResponse>('/auth/profile'),
  
  updateProfile: (data: { name?: string; avatar?: string }) =>
    api.put<ApiResponse>('/auth/profile', data),
  
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put<ApiResponse>('/auth/change-password', data),
  
  unlockAccount: (data: { email: string }) =>
    api.post<ApiResponse>('/auth/unlock', data),
  
  testAuth: () => api.get<ApiResponse>('/auth/test'),
  
  listUsers: () => api.get<ApiResponse>('/auth/users'),
};

// Expenses API
export const expensesAPI = {
  getAll: () => api.get<{ success: boolean; expenses: Expense[]; pagination?: any }>('/expenses'),
  
  getById: (id: string) => api.get<{ success: boolean; expense: Expense }>(`/expenses/${id}`),
  
  create: (data: { title: string; amount: number; category: string; date: string; description?: string }) =>
    api.post<{ success: boolean; message?: string; expense: Expense }>('/expenses', data),
  
  update: (id: string, data: Partial<Expense>) =>
    api.put<{ success: boolean; message?: string; expense: Expense }>(`/expenses/${id}`, data),
  
  delete: (id: string) => api.delete<{ success: boolean; message?: string }>(`/expenses/${id}`),
  
  getByCategory: (category: string) => 
    api.get<{ success: boolean; expenses: Expense[] }>(`/expenses/category/${category}`),
  
  getByDateRange: (startDate: string, endDate: string) =>
    api.get<{ success: boolean; expenses: Expense[] }>(`/expenses/date-range?startDate=${startDate}&endDate=${endDate}`),
};

// Categories API
export const categoriesAPI = {
  getAll: () => api.get<{ success: boolean; categories: Category[] }>('/categories'),
  
  getById: (id: string) => api.get<{ success: boolean; category: Category }>(`/categories/${id}`),
  
  create: (data: { name: string; color: string; icon: string }) =>
    api.post<{ success: boolean; message?: string; category: Category }>('/categories', data),
  
  update: (id: string, data: Partial<Category>) =>
    api.put<{ success: boolean; message?: string; category: Category }>(`/categories/${id}`, data),
  
  delete: (id: string) => api.delete<{ success: boolean; message?: string }>(`/categories/${id}`),
};

// Budget API
export const budgetAPI = {
  getCurrent: () => api.get<BudgetResponse>('/budget'),
  
  createOrUpdate: (data: { monthlyBudget: number; currency?: string; categories?: any[] }) =>
    api.post<ApiResponse<Budget>>('/budget', data),
  
  updateCategoryAllocation: (data: { categoryId: string; allocatedAmount: number }) =>
    api.put<ApiResponse<Budget>>('/budget/categories', data),
  
  getHistory: (page?: number, limit?: number) =>
    api.get<BudgetHistoryResponse>(`/budget/history?page=${page || 1}&limit=${limit || 10}`),
  
  delete: (id: string) => api.delete<ApiResponse>(`/budget/${id}`),
  
  recalculate: () => api.post<ApiResponse>('/budget/recalculate'),
};

// Admin API
export const adminAPI = {
  getStats: () => api.get<ApiResponse>('/admin/stats'),
  
  getAllUsers: () => api.get<ApiResponse>('/admin/users'),
  
  getUserDetails: (id: string) => api.get<ApiResponse>(`/admin/users/${id}`),
  
  createUser: (data: { name: string; email: string; password: string; role?: string }) =>
    api.post<ApiResponse>('/admin/users', data),
  
    updateUser: (id: string, data: Partial<User>) =>
    api.put<ApiResponse>(`/admin/users/${id}`, data),

  updateUserRole: (userId: string, role: string) =>
    api.patch<ApiResponse>(`/admin/users/${userId}/role`, { role }),

  toggleUserStatus: (userId: string, isActive: boolean) =>
    api.patch<ApiResponse>(`/admin/users/${userId}/status`, { isActive }),

  deleteUser: (id: string) => api.delete<ApiResponse>(`/admin/users/${id}`),
  
  getAllCategories: () => api.get<ApiResponse>('/admin/categories'),
  
  createGlobalCategory: (data: { name: string; color: string; icon: string }) =>
    api.post<ApiResponse>('/admin/categories', data),
  
  updateGlobalCategory: (id: string, data: Partial<Category>) =>
    api.put<ApiResponse>(`/admin/categories/${id}`, data),
  
  deleteGlobalCategory: (id: string) => api.delete<ApiResponse>(`/admin/categories/${id}`),
  
  getSystemLogs: (page: number, limit: number) =>
    api.get<ApiResponse>(`/admin/logs?page=${page}&limit=${limit}`),
};

// Settings API
export const settingsAPI = {
  get: () => api.get<SettingsResponse>('/settings'),
  
  update: (data: Partial<UserSettings>) =>
    api.put<SettingsResponse>('/settings', data),
  
  updateSpecific: (setting: string, value: any) =>
    api.patch<SettingsResponse>(`/settings/${setting}`, { value }),
  
  completeSetup: (data: { hasBudget?: boolean }) =>
    api.post<ApiResponse>('/settings/complete-setup', data),
  
  reset: () => api.post<SettingsResponse>('/settings/reset'),
  
  getLanguages: () => api.get<LanguagesResponse>('/settings/languages'),
  
  getCurrencies: () => api.get<CurrenciesResponse>('/settings/currencies'),
};

// AI API
export const aiAPI = {
  analyzeExpenses: (data: { expenses: Expense[] }) =>
    api.post<ApiResponse>('/ai/analyze', data),
  
  getInsights: () => api.get<ApiResponse>('/ai/insights'),
  
  getRecommendations: () => api.get<ApiResponse>('/ai/recommendations'),
};

// Create a custom API service with additional methods
const apiService = {
  setToken: (token: string) => {
    localStorage.setItem('token', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  },
  getProfile: () => api.get<ApiResponse>('/auth/profile'),
  login: (data: { email: string; password: string }) => api.post<ApiResponse>('/auth/login', data),
  register: (data: { name: string; email: string; password: string }) => api.post<ApiResponse>('/auth/register', data),
  createExpense: (data: any) => api.post<{ success: boolean; message?: string; expense: any }>('/expenses', data),
};

export default apiService; 