import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchExpenses, fetchCategories } from '../features/expenses/expenseSlice';
import { fetchBudget } from '../features/budget/budgetSlice';
import ExpenseList from '../features/expenses/ExpenseList';
import ExpenseForm from '../features/expenses/ExpenseForm';
import { BudgetOverview } from '../components/BudgetOverview';
import { BudgetManager } from '../components/BudgetManager';
import LoadingSpinner from '../components/LoadingSpinner';
import Notification from '../components/Notification';

const Home: React.FC = () => {
  const dispatch = useAppDispatch();
  const { expenses, categories, loading, error } = useAppSelector(state => state.expenses);
  const { user } = useAppSelector(state => state.auth);
  
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showBudgetManager, setShowBudgetManager] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Single useEffect for initial data loading
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        await Promise.all([
          dispatch(fetchExpenses()),
          dispatch(fetchCategories()),
          dispatch(fetchBudget())
        ]);
      } catch (error) {
        console.error('Error loading initial data:', error);
      }
    };

    loadInitialData();
  }, [dispatch]); // Only run once on mount

  // Memoized calculations to prevent unnecessary re-renders
  const totalExpenses = useMemo(() => 
    expenses.reduce((sum, expense) => sum + expense.amount, 0), 
    [expenses]
  );

  const monthlyExpenses = useMemo(() => {
    const now = new Date();
    return expenses
      .filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getMonth() === now.getMonth() && 
               expenseDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum, expense) => sum + expense.amount, 0);
  }, [expenses]);

  const topCategories = useMemo(() => {
    return categories.slice(0, 5).map(category => {
      const categoryExpenses = expenses.filter(expense => expense.category === category._id);
      const totalAmount = categoryExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      
      return {
        ...category,
        totalAmount
      };
    }).sort((a, b) => b.totalAmount - a.totalAmount);
  }, [categories, expenses]);

  // Optimized handlers with useCallback
  const handleExpenseAdded = useCallback(() => {
    setShowAddExpense(false);
    setNotification({ type: 'success', message: 'Expense added successfully!' });
    setTimeout(() => setNotification(null), 3000);
    
    // Single refresh instead of multiple
    dispatch(fetchExpenses());
  }, [dispatch]);

  const handleBudgetCreated = useCallback(() => {
    setShowBudgetManager(false);
    setNotification({ type: 'success', message: 'Budget created successfully!' });
    setTimeout(() => setNotification(null), 3000);
    
    // Single refresh instead of multiple
    dispatch(fetchBudget());
  }, [dispatch]);

  const handleRefreshData = useCallback(() => {
    Promise.all([
      dispatch(fetchExpenses()),
      dispatch(fetchCategories()),
      dispatch(fetchBudget())
    ]);
    
    setNotification({ type: 'success', message: 'Data refreshed successfully!' });
    setTimeout(() => setNotification(null), 3000);
  }, [dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            Track your expenses and manage your budget
          </p>
        </div>

        {/* Notifications */}
        {notification && (
          <Notification 
            type={notification.type} 
            message={notification.message} 
            onClose={() => setNotification(null)} 
          />
        )}

        {/* Error Display */}
        {error && (
          <Notification 
            type="error" 
            message={error} 
            onClose={() => {}} 
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
                <button
                  onClick={handleRefreshData}
                  className="text-sm text-gray-500 hover:text-gray-700 flex items-center transition-colors"
                  title="Refresh data"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Refresh
                </button>
              </div>
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowAddExpense(true)}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                >
                  <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Add Expense
                </button>
                <button
                  onClick={() => setShowBudgetManager(true)}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                >
                  <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  Manage Budget
                </button>
              </div>
            </div>

            {/* Recent Expenses */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Recent Expenses</h2>
              </div>
              <div className="p-6">
                {expenses.length > 0 ? (
                  <ExpenseList expenses={expenses.slice(0, 5)} showViewAll={true} />
                ) : (
                  <div className="text-center py-8">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No expenses yet</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Get started by adding your first expense.
                    </p>
                    <div className="mt-6">
                      <button
                        onClick={() => setShowAddExpense(true)}
                        className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Add Expense
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - 1/3 width */}
          <div className="space-y-6">
            {/* Budget Overview */}
            <BudgetOverview 
              onEditBudget={() => setShowBudgetManager(true)}
              showCreateButton={true}
            />

            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Expenses</span>
                  <span className="text-sm font-medium text-gray-900">
                    ${totalExpenses.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">This Month</span>
                  <span className="text-sm font-medium text-gray-900">
                    ${monthlyExpenses.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Categories</span>
                  <span className="text-sm font-medium text-gray-900">
                    {categories.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            {categories.length > 0 ? (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Categories</h3>
                <div className="space-y-3">
                  {topCategories.map(category => (
                    <div key={category._id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        <span className="text-sm text-gray-900">{category.name}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        ${category.totalAmount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Categories</h3>
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500 mb-2">No categories available</p>
                  <button
                    onClick={() => dispatch(fetchCategories())}
                    className="text-sm text-blue-600 hover:text-blue-800 underline transition-colors"
                  >
                    Retry loading categories
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modals */}
        {showAddExpense && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <ExpenseForm 
                  onExpenseAdded={handleExpenseAdded}
                  onCancel={() => setShowAddExpense(false)}
                />
              </div>
            </div>
          </div>
        )}

        {showBudgetManager && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <BudgetManager 
                  onBudgetCreated={handleBudgetCreated}
                  onClose={() => setShowBudgetManager(false)}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home; 