import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { deleteExpenseAsync } from './expenseSlice';
import { useFormattedSettings } from '../../hooks/useFormattedSettings';
import { categoryIcons } from '../../constants/theme';
import { Expense, Category } from '../../types';
import { getExpenseDisplayName } from '../../utils/expenseUtils';

interface ExpenseListProps {
  expenses?: Expense[];
  showViewAll?: boolean;
}

const ExpenseList: React.FC<ExpenseListProps> = ({ 
  expenses: propExpenses, 
  showViewAll = false 
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { expenses: storeExpenses, categories, loading } = useAppSelector((state) => state.expenses);
  const { formatters } = useFormattedSettings();
  
  // Use prop expenses if provided, otherwise use store expenses
  const expenses = propExpenses || storeExpenses;
  
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  // Helper function to get category name by ID or from populated data
  const getCategoryName = (category: string | Category): string => {
    if (typeof category === 'object' && category.name) {
      return category.name;
    }
    
    // Fallback to finding category by ID
    const categoryObj = categories.find((cat: Category) => cat._id === category);
    return categoryObj ? categoryObj.name : (typeof category === 'string' ? category : 'Unknown');
  };

  // Helper function to get category icon
  const getCategoryIcon = (category: string | Category): string => {
    if (typeof category === 'object' && category.icon) {
      return category.icon;
    }
    
    // Fallback to finding category by ID
    const categoryObj = categories.find((cat: Category) => cat._id === category);
    return categoryObj ? categoryObj.icon : '📦';
  };

  // Helper function to get category color
  const getCategoryColor = (category: string | Category): string => {
    if (typeof category === 'object' && category.color) {
      return category.color;
    }
    
    // Fallback to finding category by ID
    const categoryObj = categories.find((cat: Category) => cat._id === category);
    return categoryObj ? categoryObj.color : '#6B7280';
  };

  const handleDeleteExpense = (id: string) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      dispatch(deleteExpenseAsync(id));
    }
  };

  const filteredExpenses = selectedCategory
    ? expenses.filter(expense => {
        const categoryId = typeof expense.category === 'string' ? expense.category : expense.category._id;
        return categoryId === selectedCategory;
      })
    : expenses;

  const sortedExpenses = [...filteredExpenses].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400 text-6xl mb-4">📊</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses yet</h3>
        <p className="text-gray-500">Start tracking your expenses by adding your first one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters and Summary */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Expenses</h2>
            <p className="text-sm text-gray-500">
              {filteredExpenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''} • 
              Total: {formatters.formatCurrency(totalAmount)}
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              {Array.from(new Set(expenses.map(e => {
                const categoryId = typeof e.category === 'string' ? e.category : e.category._id;
                return categoryId;
              }))).map(categoryId => {
                const categoryName = getCategoryName(categoryId);
                return (
                  <option key={categoryId} value={categoryId}>{categoryName}</option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {/* Expenses List */}
      <div className="space-y-4">
        {sortedExpenses.map((expense) => (
          <div
            key={expense._id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${getCategoryColor(expense.category)}20` }}
                >
                  <span className="text-lg">{getCategoryIcon(expense.category)}</span>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-medium text-gray-900">{getExpenseDisplayName(expense)}</h3>
                    <span 
                      className="text-xs px-2 py-1 rounded-full"
                      style={{ 
                        backgroundColor: `${getCategoryColor(expense.category)}20`,
                        color: getCategoryColor(expense.category)
                      }}
                    >
                      {getCategoryName(expense.category)}
                    </span>
                    {expense.subcategory && (
                      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
                        {expense.subcategory}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatters.formatDate(expense.date)}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {formatters.formatCurrency(expense.amount)}
                  </p>
                </div>
                
                <button
                  onClick={() => handleDeleteExpense(expense._id)}
                  className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors"
                  title="Delete expense"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* View All Button */}
      {showViewAll && (
        <div className="text-center pt-4">
          <button
            onClick={() => navigate('/expenses')}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            View All Expenses →
          </button>
        </div>
      )}

      {/* Empty State for Filtered Results */}
      {filteredExpenses.length === 0 && expenses.length > 0 && (
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-4">🔍</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses found</h3>
          <p className="text-gray-500">
            No expenses match the selected category. Try changing your filter.
          </p>
        </div>
      )}
    </div>
  );
};

export default ExpenseList; 