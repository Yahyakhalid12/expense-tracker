import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import { Expense, ExpenseState, Category } from "../../types";
import { expensesAPI, categoriesAPI } from "../../services/api";

// Async thunks
export const fetchExpenses = createAsyncThunk(
  'expenses/fetchExpenses',
  async () => {
    const response = await expensesAPI.getAll();
    return response.data.expenses || [];
  }
);

// Enhanced thunk that fetches expenses and triggers budget update
export const fetchExpensesAndUpdateBudget = createAsyncThunk(
  'expenses/fetchExpensesAndUpdateBudget',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      console.log('🔄 Fetching expenses and updating budget...');
      const response = await expensesAPI.getAll();
      const expenses = response.data.expenses || [];
      console.log('✅ Expenses fetched:', expenses.length);
      
      // Import here to avoid circular dependency
      const { fetchBudget, recalculateBudget } = await import('../budget/budgetSlice');
      
      // First recalculate budget to ensure spent amounts are updated
      console.log('🔄 Recalculating budget...');
      await dispatch(recalculateBudget());
      
      // Then fetch the updated budget
      console.log('🔄 Fetching updated budget...');
      await dispatch(fetchBudget());
      
      return expenses;
    } catch (error: any) {
      console.error('❌ Error in fetchExpensesAndUpdateBudget:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch expenses and update budget');
    }
  }
);

// New async thunk for deleting expenses with budget update
export const deleteExpenseAsync = createAsyncThunk(
  'expenses/deleteExpenseAsync',
  async (expenseId: string, { dispatch, rejectWithValue }) => {
    try {
      console.log('🔄 Deleting expense:', expenseId);
      
      // Delete expense from backend
      const response = await expensesAPI.delete(expenseId);
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to delete expense');
      }
      
      console.log('✅ Expense deleted from backend');
      
      // Import budget actions to avoid circular dependency
      const { fetchBudget, recalculateBudget } = await import('../budget/budgetSlice');
      
      // Update budget after expense deletion
      console.log('🔄 Updating budget after expense deletion...');
      await dispatch(recalculateBudget());
      await dispatch(fetchBudget());
      
      // Fetch fresh expenses to ensure sync
      await dispatch(fetchExpensesAndUpdateBudget());
      
      return expenseId;
    } catch (error: any) {
      console.error('❌ Error deleting expense:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to delete expense');
    }
  }
);

// New async thunk for adding expenses with budget update
export const addExpenseAsync = createAsyncThunk(
  'expenses/addExpenseAsync',
  async (expenseData: { title: string; amount: number; category: string; date: string; description?: string }, { dispatch, rejectWithValue }) => {
    try {
      console.log('🔄 Adding expense:', expenseData);
      
      // Add expense to backend
      const response = await expensesAPI.create(expenseData);
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to add expense');
      }
      
      console.log('✅ Expense added to backend');
      
      // Import budget actions to avoid circular dependency
      const { fetchBudget, recalculateBudget } = await import('../budget/budgetSlice');
      
      // Update budget after expense addition
      console.log('🔄 Updating budget after expense addition...');
      await dispatch(recalculateBudget());
      await dispatch(fetchBudget());
      
      // Fetch fresh expenses to ensure sync
      await dispatch(fetchExpensesAndUpdateBudget());
      
      return response.data.expense;
    } catch (error: any) {
      console.error('❌ Error adding expense:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to add expense');
    }
  }
);

// New async thunk for updating expenses with budget update
export const updateExpenseAsync = createAsyncThunk(
  'expenses/updateExpenseAsync',
  async ({ id, data }: { id: string; data: Partial<Expense> }, { dispatch, rejectWithValue }) => {
    try {
      console.log('🔄 Updating expense:', id);
      
      // Update expense in backend
      const response = await expensesAPI.update(id, data);
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to update expense');
      }
      
      console.log('✅ Expense updated in backend');
      
      // Import budget actions to avoid circular dependency
      const { fetchBudget, recalculateBudget } = await import('../budget/budgetSlice');
      
      // Update budget after expense update
      console.log('🔄 Updating budget after expense update...');
      await dispatch(recalculateBudget());
      await dispatch(fetchBudget());
      
      // Fetch fresh expenses to ensure sync
      await dispatch(fetchExpensesAndUpdateBudget());
      
      return response.data.expense;
    } catch (error: any) {
      console.error('❌ Error updating expense:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to update expense');
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'expenses/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      console.log('🔄 Fetching categories...');
      const response = await categoriesAPI.getAll();
      console.log('✅ Categories fetched:', response.data.categories?.length || 0);
      return response.data.categories || [];
    } catch (error: any) {
      console.error('❌ Error fetching categories:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

const initialState: ExpenseState = {
  expenses: [],
  categories: [],
  loading: false,
  error: null,
  filters: {
    category: '',
    dateRange: {
      start: '',
      end: '',
    },
    minAmount: 0,
    maxAmount: 0,
  },
};

const expenseSlice = createSlice({
  name: "expenses",
  initialState,
  reducers: {
    addExpense: (state, action: PayloadAction<Expense>) => {
      state.expenses.push(action.payload);
    },
    deleteExpense: (state, action: PayloadAction<string>) => {
      state.expenses = state.expenses.filter((expense) => expense._id !== action.payload);
    },
    updateExpense: (state, action: PayloadAction<Expense>) => {
      const index = state.expenses.findIndex(expense => expense._id === action.payload._id);
      if (index !== -1) {
        state.expenses[index] = action.payload;
      }
    },
    clearExpenses: (state) => {
      state.expenses = [];
    },
    setExpenses: (state, action: PayloadAction<Expense[]>) => {
      state.expenses = action.payload;
    },
    setCategories: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<ExpenseState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.expenses = action.payload;
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch expenses';
      })
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch categories';
      })
      .addCase(fetchExpensesAndUpdateBudget.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExpensesAndUpdateBudget.fulfilled, (state, action) => {
        state.loading = false;
        state.expenses = action.payload;
      })
      .addCase(fetchExpensesAndUpdateBudget.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch expenses and update budget';
      })
      .addCase(deleteExpenseAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteExpenseAsync.fulfilled, (state, action) => {
        state.loading = false;
        // Remove the deleted expense from state
        state.expenses = state.expenses.filter((expense) => expense._id !== action.payload);
      })
      .addCase(deleteExpenseAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to delete expense';
      })
      .addCase(updateExpenseAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateExpenseAsync.fulfilled, (state, action) => {
        state.loading = false;
        // Update the expense in state
        const index = state.expenses.findIndex(expense => expense._id === action.payload._id);
        if (index !== -1) {
          state.expenses[index] = action.payload;
        }
      })
      .addCase(updateExpenseAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to update expense';
      })
      .addCase(addExpenseAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addExpenseAsync.fulfilled, (state, action) => {
        state.loading = false;
        // Add the new expense to state
        state.expenses.unshift(action.payload);
      })
      .addCase(addExpenseAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to add expense';
      });
  },
});

export const { 
  addExpense, 
  deleteExpense, 
  updateExpense,
  clearExpenses, 
  setExpenses,
  setCategories,
  setLoading,
  setError,
  setFilters,
  clearFilters,
} = expenseSlice.actions;

export default expenseSlice.reducer; 