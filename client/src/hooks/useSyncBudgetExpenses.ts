import { useEffect, useCallback } from 'react';
import { useAppDispatch } from './useAppDispatch';
import { useAppSelector } from './useAppSelector';
import { fetchBudget } from '../features/budget/budgetSlice';
import { fetchExpenses } from '../features/expenses/expenseSlice';

export const useSyncBudgetExpenses = () => {
  const dispatch = useAppDispatch();
  const { expenses, loading } = useAppSelector(state => state.expenses);
  const { budget } = useAppSelector(state => state.budget);

  // Sync function that refreshes both budget and expenses
  const syncData = useCallback(() => {
    dispatch(fetchExpenses());
    dispatch(fetchBudget());
  }, [dispatch]);

  // Enhanced sync function that fetches expenses first, then updates budget
  const syncFromDatabase = useCallback(async () => {
    // First fetch fresh expenses from database
    await dispatch(fetchExpenses());
    // Then update budget with the latest expense data
    dispatch(fetchBudget());
  }, [dispatch]);

  // Auto-sync when expenses change (for budget calculations)
  useEffect(() => {
    if (expenses.length > 0 && !loading) {
      // Refresh budget when expenses change, as budget depends on expenses
      dispatch(fetchBudget());
    }
  }, [expenses.length, loading, dispatch]);

  // Auto-sync when expenses are fetched from database
  useEffect(() => {
    if (expenses.length > 0 && !loading) {
      // When expenses are loaded from database, update budget
      dispatch(fetchBudget());
    }
  }, [expenses, loading, dispatch]);

  // Enhanced sync that triggers budget refresh when expenses change
  useEffect(() => {
    const syncBudgetWithExpenses = () => {
      if (expenses.length > 0 && !loading) {
        dispatch(fetchBudget());
      }
    };

    // Sync immediately when expenses change
    syncBudgetWithExpenses();

    // Set up periodic sync to ensure budget stays updated
    const interval = setInterval(syncBudgetWithExpenses, 20000); // Every 20 seconds

    return () => clearInterval(interval);
  }, [expenses, loading, dispatch]);

  return { syncData, syncFromDatabase };
};
