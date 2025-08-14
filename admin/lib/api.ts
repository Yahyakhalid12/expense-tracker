const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiService {
  private baseURL: string;
  private token: string | null;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = this.getTokenFromStorage();
  }

  private getTokenFromStorage(): string | null {
    if (typeof window === 'undefined') return null;
    
    // Try to get from localStorage first
    const localToken = localStorage.getItem('token');
    if (localToken) return localToken;
    
    // Try to get from cookies as fallback
    const cookies = document.cookie.split(';');
    const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('token='));
    if (tokenCookie) {
      return tokenCookie.split('=')[1];
    }
    
    return null;
  }

  private setTokenInStorage(token: string): void {
    if (typeof window === 'undefined') return;
    
    // Store in localStorage
    localStorage.setItem('token', token);
    
    // Also store in cookies for better persistence
    document.cookie = `token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Strict`;
  }

  private removeTokenFromStorage(): void {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem('token');
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Admin Dashboard Stats
  async getAdminStats() {
    return this.request<{
      success: boolean;
      stats: {
        totalUsers: number;
        activeUsers: number;
        totalCategories: number;
        totalExpenses: number;
        recentUsers: any[];
        monthlyStats: {
          newUsers: number;
          newExpenses: number;
          totalExpenseAmount: number;
        };
      };
    }>('/admin/stats');
  }

  // User Management
  async getAllUsers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.status) searchParams.append('status', params.status);

    const queryString = searchParams.toString();
    const endpoint = `/admin/users${queryString ? `?${queryString}` : ''}`;

    return this.request<{
      success: boolean;
      users: Array<{
        _id: string;
        name: string;
        email: string;
        role: string;
        isActive: boolean;
        createdAt: string;
        expenseCount: number;
        totalAmount: number;
      }>;
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    }>(endpoint);
  }

  async getUserDetails(id: string) {
    return this.request<{
      success: boolean;
      user: {
        _id: string;
        name: string;
        email: string;
        role: string;
        isActive: boolean;
        createdAt: string;
        lastLogin?: string;
        expenseCount: number;
        totalAmount: number;
        recentExpenses: Array<{
          _id: string;
          description: string;
          amount: number;
          category: {
            name: string;
            color: string;
          };
          createdAt: string;
        }>;
        monthlyStats: {
          currentMonth: number;
          previousMonth: number;
          change: number;
        };
      };
    }>(`/admin/users/${id}`);
  }

  async createUser(userData: {
    name: string;
    email: string;
    password?: string;
    role?: string;
  }) {
    return this.request<{
      success: boolean;
      message: string;
      user: {
        _id: string;
        name: string;
        email: string;
        role: string;
        isActive: boolean;
        createdAt: string;
      };
    }>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async updateUser(id: string, userData: {
    name?: string;
    email?: string;
    role?: string;
    isActive?: boolean;
  }) {
    return this.request<{
      success: boolean;
      message: string;
      user: {
        _id: string;
        name: string;
        email: string;
        role: string;
        isActive: boolean;
        createdAt: string;
      };
    }>(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(id: string) {
    return this.request<{
      success: boolean;
      message: string;
    }>(`/admin/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Category Management
  async getAllCategories() {
    return this.request<{
      success: boolean;
      categories: Array<{
        _id: string;
        name: string;
        color: string;
        icon: string;
        isDefault: boolean;
        user?: {
          _id: string;
          name: string;
          email: string;
        };
        expenseCount: number;
        totalAmount: number;
        createdAt: string;
        updatedAt: string;
      }>;
    }>('/admin/categories');
  }

  async createGlobalCategory(categoryData: {
    name: string;
    color?: string;
    icon?: string;
  }) {
    return this.request<{
      success: boolean;
      message: string;
      category: {
        _id: string;
        name: string;
        color: string;
        icon: string;
        isDefault: boolean;
        createdAt: string;
        updatedAt: string;
      };
    }>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  }

  async updateGlobalCategory(id: string, categoryData: {
    name?: string;
    color?: string;
    icon?: string;
  }) {
    return this.request<{
      success: boolean;
      message: string;
      category: {
        _id: string;
        name: string;
        color: string;
        icon: string;
        isDefault: boolean;
        createdAt: string;
        updatedAt: string;
      };
    }>(`/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  }

  async deleteGlobalCategory(id: string) {
    return this.request<{
      success: boolean;
      message: string;
    }>(`/admin/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // Authentication
  async login(credentials: { email: string; password: string }) {
    const response = await this.request<{
      success: boolean;
      token: string;
      user: {
        _id: string;
        name: string;
        email: string;
        role: string;
      };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (response.success && response.token) {
      this.token = response.token;
      this.setTokenInStorage(response.token);
    }

    return response;
  }

  logout() {
    this.token = null;
    this.removeTokenFromStorage();
  }

  setToken(token: string) {
    this.token = token;
    this.setTokenInStorage(token);
  }
}

export const apiService = new ApiService();
