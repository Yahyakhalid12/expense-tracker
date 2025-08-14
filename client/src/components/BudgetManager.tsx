import React, { useState, useEffect } from 'react';
import { Budget, Category, BudgetCategory } from '../types';
import { categoriesAPI } from '../services/api';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchBudget, createOrUpdateBudget } from '../features/budget/budgetSlice';
import LoadingSpinner from './LoadingSpinner';
import Notification from './Notification';

interface BudgetManagerProps {
  onBudgetCreated?: (budget: Budget) => void;
  onClose?: () => void;
}

export const BudgetManager: React.FC<BudgetManagerProps> = ({ 
  onBudgetCreated, 
  onClose 
}) => {
  const dispatch = useAppDispatch();
  const { categories } = useAppSelector(state => state.expenses);
  const { budget: currentBudget, loading: budgetLoading } = useAppSelector(state => state.budget);
  
  const [budget, setBudget] = useState<Budget | null>(null);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(0);
  const [currency, setCurrency] = useState<string>('USD');
  const [categoryAllocations, setCategoryAllocations] = useState<BudgetCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadCurrentBudget();
    loadCategories();
  }, []);

  useEffect(() => {
    if (currentBudget) {
      setBudget(currentBudget);
      setMonthlyBudget(currentBudget.monthlyBudget);
      setCurrency(currentBudget.currency);
      setCategoryAllocations(currentBudget.categories);
      setIsEditing(true);
    }
  }, [currentBudget]);

  const loadCurrentBudget = async () => {
    try {
      setLoading(true);
      await dispatch(fetchBudget());
    } catch (error: any) {
      setError('Failed to load budget');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      if (response.data.success) {
        // Categories are already in Redux store
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const handleCategoryAllocationChange = (categoryId: string, amount: number) => {
    setCategoryAllocations(prev => {
      const existing = prev.find(cat => cat.categoryId === categoryId);
      if (existing) {
        return prev.map(cat => 
          cat.categoryId === categoryId 
            ? { ...cat, allocatedAmount: amount }
            : cat
        );
      } else {
        return [...prev, { categoryId, allocatedAmount: amount, spentAmount: 0 }];
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (monthlyBudget <= 0) {
      setError('Monthly budget must be greater than 0');
      return;
    }

    const totalAllocated = categoryAllocations.reduce((sum, cat) => sum + cat.allocatedAmount, 0);
    if (totalAllocated > monthlyBudget) {
      setError('Total category allocations cannot exceed monthly budget');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const budgetData = {
        monthlyBudget,
        currency,
        categories: categoryAllocations
      };

      const result = await dispatch(createOrUpdateBudget(budgetData));
      
      if (createOrUpdateBudget.fulfilled.match(result)) {
        setBudget(result.payload.budget || null);
        setSuccess(isEditing ? 'Budget updated successfully!' : 'Budget created successfully!');
        setIsEditing(true);
        
        if (onBudgetCreated && result.payload.budget) {
          onBudgetCreated(result.payload.budget);
        }

        setTimeout(() => {
          setSuccess('');
          if (onClose) onClose();
        }, 2000);
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save budget');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(cat => cat._id === categoryId);
    return category?.name || 'Unknown Category';
  };

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find(cat => cat._id === categoryId);
    return category?.color || '#6B7280';
  };

  const totalAllocated = categoryAllocations.reduce((sum, cat) => sum + cat.allocatedAmount, 0);
  const remainingBudget = monthlyBudget - totalAllocated;

  if (loading && !budget) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Budget' : 'Create New Budget'}
        </h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {error && <Notification type="error" message={error} onClose={() => setError('')} />}
      {success && <Notification type="success" message={success} onClose={() => setSuccess('')} />}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Monthly Budget */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Monthly Budget
          </label>
          <div className="flex items-center space-x-2">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="PKR">PKR (₨)</option>
              <option value="INR">INR (₹)</option>
            </select>
            <input
              type="number"
              value={monthlyBudget}
              onChange={(e) => setMonthlyBudget(Number(e.target.value))}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter monthly budget"
              min="0"
              step="0.01"
              required
            />
          </div>
        </div>

        {/* Budget Summary */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Budget Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Total Budget</p>
              <p className="text-xl font-bold text-green-600">
                {currency} {monthlyBudget.toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Allocated</p>
              <p className="text-xl font-bold text-blue-600">
                {currency} {totalAllocated.toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Remaining</p>
              <p className={`text-xl font-bold ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {currency} {remainingBudget.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Category Allocations */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Category Allocations</h3>
          <div className="space-y-3">
            {categories.map(category => {
              const allocation = categoryAllocations.find(cat => cat.categoryId === category._id);
              const allocatedAmount = allocation?.allocatedAmount || 0;
              
              return (
                <div key={category._id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="flex-1 text-sm font-medium text-gray-900">
                    {category.name}
                  </span>
                  <input
                    type="number"
                    value={allocatedAmount}
                    onChange={(e) => handleCategoryAllocationChange(category._id, Number(e.target.value))}
                    className="w-24 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
                  <span className="text-sm text-gray-500 w-12">
                    {currency}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Progress Bar */}
        {monthlyBudget > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Allocation Progress</span>
              <span>{((totalAllocated / monthlyBudget) * 100).toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  totalAllocated > monthlyBudget ? 'bg-red-500' : 'bg-blue-500'
                }`}
                style={{ width: `${Math.min((totalAllocated / monthlyBudget) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end space-x-3">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <LoadingSpinner size="sm" />
                <span>{isEditing ? 'Updating...' : 'Creating...'}</span>
              </div>
            ) : (
              <span>{isEditing ? 'Update Budget' : 'Create Budget'}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
