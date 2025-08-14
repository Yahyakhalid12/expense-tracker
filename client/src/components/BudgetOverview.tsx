import React, { useEffect, useMemo, useCallback } from 'react';
import { Budget, BudgetCategory } from '../types';
import { useAppSelector } from '../hooks/useAppSelector';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { fetchBudget, setError } from '../features/budget/budgetSlice';
import LoadingSpinner from './LoadingSpinner';
import Notification from './Notification';

interface BudgetOverviewProps {
  onEditBudget?: () => void;
  showCreateButton?: boolean;
}

export const BudgetOverview: React.FC<BudgetOverviewProps> = ({ 
  onEditBudget, 
  showCreateButton = false 
}) => {
  const dispatch = useAppDispatch();
  const { categories } = useAppSelector(state => state.expenses);
  const { expenses } = useAppSelector(state => state.expenses);
  const { budget, hasBudget, loading, error } = useAppSelector(state => state.budget);

  // Single useEffect for budget refresh - only when expenses change significantly
  useEffect(() => {
    if (expenses.length > 0 && budget) {
      // Only refresh if we have a budget and expenses
      dispatch(fetchBudget());
    }
  }, [dispatch, expenses.length]); // Only depend on expenses.length, not the entire expenses array

  // Memoized helper functions to prevent unnecessary recalculations
  const getCategoryName = useCallback((categoryId: string) => {
    // First try to get from populated budget data
    const budgetCategory = budget?.categories.find(cat => cat.categoryId === categoryId);
    if (budgetCategory?.category?.name) {
      return budgetCategory.category.name;
    }
    // Fallback to Redux store
    const category = categories.find(cat => cat._id === categoryId);
    return category?.name || 'Unknown Category';
  }, [budget?.categories, categories]);

  const getCategoryColor = useCallback((categoryId: string) => {
    // First try to get from populated budget data
    const budgetCategory = budget?.categories.find(cat => cat.categoryId === categoryId);
    if (budgetCategory?.category?.color) {
      return budgetCategory.category.color;
    }
    // Fallback to Redux store
    const category = categories.find(cat => cat._id === categoryId);
    return category?.color || '#6B7280';
  }, [budget?.categories, categories]);

  const getCategorySpent = useCallback((categoryId: string) => {
    // Use the spent amount from budget data
    const budgetCategory = budget?.categories.find(cat => cat.categoryId === categoryId);
    if (budgetCategory?.spentAmount !== undefined) {
      return budgetCategory.spentAmount;
    }
    // Fallback to calculating from expenses
    return expenses
      .filter(expense => expense.category === categoryId)
      .reduce((sum, expense) => sum + expense.amount, 0);
  }, [budget?.categories, expenses]);

  const getCurrencySymbol = useCallback((currency: string) => {
    const symbols: { [key: string]: string } = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      PKR: '₨',
      INR: '₹',
      CAD: 'C$',
      AUD: 'A$',
      JPY: '¥'
    };
    return symbols[currency] || currency;
  }, []);

  // Memoized budget statistics to prevent recalculation on every render
  const budgetStats = useMemo(() => {
    if (!budget) return null;
    
    const currencySymbol = getCurrencySymbol(budget.currency);
    const totalSpent = budget.statistics?.totalSpent || 0;
    const remainingBudget = budget.statistics?.remainingBudget || 0;
    const utilizationPercentage = budget.statistics?.budgetUtilization || 0;

    return {
      currencySymbol,
      totalSpent,
      remainingBudget,
      utilizationPercentage
    };
  }, [budget, getCurrencySymbol]);

  // Memoized category breakdown to prevent recalculation
  const categoryBreakdown = useMemo(() => {
    if (!budget) return [];
    
    return budget.categories.map(categoryAllocation => {
      const categoryName = getCategoryName(categoryAllocation.categoryId);
      const categoryColor = getCategoryColor(categoryAllocation.categoryId);
      const spent = getCategorySpent(categoryAllocation.categoryId);
      const allocated = categoryAllocation.allocatedAmount;
      const percentage = allocated > 0 ? (spent / allocated) * 100 : 0;
      const isOverBudget = spent > allocated;

      return {
        categoryId: categoryAllocation.categoryId,
        categoryName,
        categoryColor,
        spent,
        allocated,
        percentage,
        isOverBudget
      };
    });
  }, [budget, getCategoryName, getCategoryColor, getCategorySpent]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
          <span className="text-gray-600">Updating budget...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <Notification type="error" message={error} onClose={() => dispatch(setError(null))} />
      </div>
    );
  }

  if (!budget) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 mb-4">
            <svg className="h-6 w-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Budget Set</h3>
          <p className="text-gray-500 mb-4">
            Create a budget to start tracking your spending and stay on top of your finances.
          </p>
          {showCreateButton && onEditBudget && (
            <button
              onClick={onEditBudget}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              Create Budget
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!budgetStats) return null;

  const { currencySymbol, totalSpent, remainingBudget, utilizationPercentage } = budgetStats;

  return (
    <div className="bg-white rounded-lg shadow">
      {error && <Notification type="error" message={error} onClose={() => dispatch(setError(null))} />}
      
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Budget Overview</h2>
            <p className="text-sm text-gray-500">
              {new Date(budget.startDate).toLocaleDateString()} - Current
            </p>
          </div>
          {loading && (
            <div className="flex items-center text-xs text-blue-600">
              <div className="animate-spin rounded-full h-3 w-3 border-b border-blue-600 mr-1"></div>
              Updating...
            </div>
          )}
          {onEditBudget && (
            <button
              onClick={onEditBudget}
              className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit
            </button>
          )}
        </div>
      </div>

      {/* Budget Summary */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Monthly Budget</p>
            <p className="text-2xl font-bold text-green-600">
              {currencySymbol}{budget.monthlyBudget.toLocaleString()}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Spent</p>
            <p className="text-2xl font-bold text-red-600">
              {currencySymbol}{totalSpent.toLocaleString()}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Remaining</p>
            <p className={`text-2xl font-bold ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {currencySymbol}{remainingBudget.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
            <span className="text-sm text-gray-500">{utilizationPercentage.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ease-out ${
                utilizationPercentage > 100 ? 'bg-red-500' : 
                utilizationPercentage > 80 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(utilizationPercentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Category Breakdown */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Category Breakdown</h3>
          <div className="space-y-4">
            {categoryBreakdown.map(category => (
              <div key={category.categoryId} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: category.categoryColor }}
                    />
                    <span className="text-sm font-medium text-gray-900">{category.categoryName}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-900">
                      {currencySymbol}{category.spent.toLocaleString()} / {currencySymbol}{category.allocated.toLocaleString()}
                    </p>
                    <p className={`text-xs ${category.isOverBudget ? 'text-red-600' : 'text-gray-500'}`}>
                      {category.percentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      category.isOverBudget ? 'bg-red-500' : 
                      category.percentage > 80 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ 
                      width: `${Math.min(category.percentage, 100)}%`,
                      backgroundColor: category.isOverBudget ? '#EF4444' : category.categoryColor
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Budget Status */}
        <div className="mt-6 p-4 rounded-lg bg-gray-50">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {remainingBudget < 0 ? (
                <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div className="ml-3">
              <p className={`text-sm font-medium ${
                remainingBudget < 0 ? 'text-red-800' : 'text-green-800'
              }`}>
                {remainingBudget < 0 
                  ? `You're ${currencySymbol}${Math.abs(remainingBudget).toLocaleString()} over budget`
                  : `You have ${currencySymbol}${remainingBudget.toLocaleString()} remaining`
                }
              </p>
              <p className="text-sm text-gray-600">
                {remainingBudget < 0 
                  ? 'Consider reducing spending in over-budget categories'
                  : 'Great job staying within your budget!'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
