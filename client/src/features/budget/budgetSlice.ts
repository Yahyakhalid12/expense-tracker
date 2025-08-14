import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import { Budget, BudgetCategory } from "../../types";
import { budgetAPI } from "../../services/api";

// Async thunks
export const fetchBudget = createAsyncThunk(
  'budget/fetchBudget',
  async (_, { rejectWithValue }) => {
    try {
      console.log('🔄 Fetching budget...');
      const response = await budgetAPI.getCurrent();
      console.log('✅ Budget fetched:', response.data.budget ? 'Found' : 'Not found');
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching budget:', error);
      // Type guard to safely access error properties
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error.response as any)?.data?.message
        : undefined;
      return rejectWithValue(errorMessage || 'Failed to fetch budget');
    }
  }
);

export const recalculateBudget = createAsyncThunk(
  'budget/recalculateBudget',
  async () => {
    const response = await budgetAPI.recalculate();
    return response.data;
  }
);

export const createOrUpdateBudget = createAsyncThunk(
  'budget/createOrUpdateBudget',
  async (data: { monthlyBudget: number; currency?: string; categories?: any[] }) => {
    const response = await budgetAPI.createOrUpdate(data);
    return response.data;
  }
);

export const updateCategoryAllocation = createAsyncThunk(
  'budget/updateCategoryAllocation',
  async (data: { categoryId: string; allocatedAmount: number }) => {
    const response = await budgetAPI.updateCategoryAllocation(data);
    return response.data;
  }
);

interface BudgetState {
  budget: Budget | null;
  hasBudget: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: BudgetState = {
  budget: null,
  hasBudget: false,
  loading: false,
  error: null,
};

const budgetSlice = createSlice({
  name: "budget",
  initialState,
  reducers: {
    setBudget: (state, action: PayloadAction<Budget>) => {
      state.budget = action.payload;
      state.hasBudget = true;
    },
    clearBudget: (state) => {
      state.budget = null;
      state.hasBudget = false;
    },
    updateBudgetCategorySpent: (state, action: PayloadAction<{ categoryId: string; amount: number }>) => {
      if (state.budget) {
        const category = state.budget.categories.find(cat => cat.categoryId === action.payload.categoryId);
        if (category) {
          category.spentAmount += action.payload.amount;
        }
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudget.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBudget.fulfilled, (state, action) => {
        state.loading = false;
        state.budget = action.payload.budget || null;
        state.hasBudget = action.payload.hasBudget || false;
      })
      .addCase(fetchBudget.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch budget';
      })
      .addCase(recalculateBudget.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(recalculateBudget.fulfilled, (state, action) => {
        state.loading = false;
        state.budget = action.payload.budget || null;
        state.hasBudget = true;
      })
      .addCase(recalculateBudget.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to recalculate budget';
      })
      .addCase(createOrUpdateBudget.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrUpdateBudget.fulfilled, (state, action) => {
        state.loading = false;
        state.budget = action.payload.budget || null;
        state.hasBudget = true;
      })
      .addCase(createOrUpdateBudget.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to create/update budget';
      })
      .addCase(updateCategoryAllocation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCategoryAllocation.fulfilled, (state, action) => {
        state.loading = false;
        state.budget = action.payload.budget || state.budget;
      })
      .addCase(updateCategoryAllocation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to update category allocation';
      });
  },
});

export const { 
  setBudget, 
  clearBudget, 
  updateBudgetCategorySpent,
  setLoading,
  setError,
} = budgetSlice.actions;

export default budgetSlice.reducer;
