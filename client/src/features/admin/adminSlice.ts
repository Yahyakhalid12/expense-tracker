import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { AdminState, AdminUser, AdminStats } from '../../types';
import { adminAPI } from '../../services/api';

const initialState: AdminState = {
  users: [],
  stats: null,
  loading: false,
  error: null,
  selectedUser: null,
};

// Async thunks
export const fetchAllUsers = createAsyncThunk(
  'admin/fetchAllUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await adminAPI.getAllUsers();
      return (response.data as any).users;
    } catch (error) {
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error.response as any)?.data?.message
        : undefined;
      return rejectWithValue(errorMessage || 'Failed to fetch users');
    }
  }
);

export const fetchAdminStats = createAsyncThunk(
  'admin/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await adminAPI.getStats();
      return (response.data as any).stats;
    } catch (error) {
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error.response as any)?.data?.message
        : undefined;
      return rejectWithValue(errorMessage || 'Failed to fetch stats');
    }
  }
);

export const updateUserRole = createAsyncThunk(
  'admin/updateUserRole',
  async ({ userId, role }: { userId: string; role: 'user' | 'admin' | 'superadmin' }, { rejectWithValue }) => {
    try {
      const response = await adminAPI.updateUserRole(userId, role);
      return { userId, role, user: (response.data as any).user };
    } catch (error) {
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error.response as any)?.data?.message
        : undefined;
      return rejectWithValue(errorMessage || 'Failed to update user role');
    }
  }
);

export const toggleUserStatus = createAsyncThunk(
  'admin/toggleUserStatus',
  async ({ userId, isActive }: { userId: string; isActive: boolean }, { rejectWithValue }) => {
    try {
      const response = await adminAPI.toggleUserStatus(userId, isActive);
      return { userId, isActive, user: (response.data as any).user };
    } catch (error) {
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error.response as any)?.data?.message
        : undefined;
      return rejectWithValue(errorMessage || 'Failed to toggle user status');
    }
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    setSelectedUser: (state, action: PayloadAction<AdminUser | null>) => {
      state.selectedUser = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all users
      .addCase(fetchAllUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch stats
      .addCase(fetchAdminStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchAdminStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update user role
      .addCase(updateUserRole.fulfilled, (state, action) => {
        const { userId, role, user } = action.payload;
        const userIndex = state.users.findIndex(u => u._id === userId);
        if (userIndex !== -1) {
          state.users[userIndex] = { ...state.users[userIndex], role };
        }
        if (state.selectedUser?._id === userId) {
          state.selectedUser = { ...state.selectedUser, role };
        }
      })
      
      // Toggle user status
      .addCase(toggleUserStatus.fulfilled, (state, action) => {
        const { userId, isActive, user } = action.payload;
        const userIndex = state.users.findIndex(u => u._id === userId);
        if (userIndex !== -1) {
          state.users[userIndex] = { ...state.users[userIndex], isActive };
        }
        if (state.selectedUser?._id === userId) {
          state.selectedUser = { ...state.selectedUser, isActive };
        }
      });
  },
});

export const { setSelectedUser, clearError } = adminSlice.actions;
export default adminSlice.reducer;
