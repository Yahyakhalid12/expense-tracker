import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { addExpenseAsync, fetchCategories } from './expenseSlice';
import { Category } from '../../types';
import { categories as categorySubcategories } from '../../constants/categories';

interface ExpenseFormProps {
  onExpenseAdded?: () => void;
  onCancel?: () => void;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ 
  onExpenseAdded, 
  onCancel 
}) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { categories, loading } = useAppSelector(state => state.expenses);
  
  // Fetch categories when component mounts
  useEffect(() => {
    if (categories.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length]);

  // Retry fetching categories if they're not loaded after 3 seconds
  useEffect(() => {
    const retryTimer = setTimeout(() => {
      if (categories.length === 0 && !loading) {
        console.log('Retrying to fetch categories...');
        dispatch(fetchCategories());
      }
    }, 3000);

    return () => clearTimeout(retryTimer);
  }, [categories.length, loading, dispatch]);

  const handleRefreshCategories = () => {
    dispatch(fetchCategories());
  };

  // Use fallback categories if no categories are loaded after 5 seconds
  const [useFallback, setUseFallback] = useState(false);

  // Fallback categories if API fails
  const fallbackCategories: Category[] = [
    { _id: 'food', name: 'Food', color: '#EF4444', icon: '🍔', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { _id: 'transport', name: 'Transport', color: '#3B82F6', icon: '🚗', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { _id: 'shopping', name: 'Shopping', color: '#8B5CF6', icon: '🛍️', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { _id: 'entertainment', name: 'Entertainment', color: '#F59E0B', icon: '🎬', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { _id: 'bills', name: 'Bills', color: '#10B981', icon: '📄', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { _id: 'healthcare', name: 'Healthcare', color: '#EC4899', icon: '🏥', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { _id: 'other', name: 'Other', color: '#6B7280', icon: '💰', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  ];

  // Set fallback categories if no categories are loaded after 5 seconds
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      if (categories.length === 0 && !loading) {
        console.log('Using fallback categories');
        setUseFallback(true);
      }
    }, 5000);

    return () => clearTimeout(fallbackTimer);
  }, [categories.length, loading]);

  // Debug logging for categories
  useEffect(() => {
    console.log('ExpenseForm - Categories loaded:', categories.length, categories);
    // Reset fallback state if categories are loaded successfully
    if (categories.length > 0 && useFallback) {
      setUseFallback(false);
    }
  }, [categories, useFallback]);

  const displayCategories = useFallback ? fallbackCategories : categories;

  const [formData, setFormData] = useState({
    category: '',
    subcategory: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // If category changes, reset subcategory
    if (name === 'category') {
      setFormData(prev => ({
        ...prev,
        [name]: value,
        subcategory: '', // Reset subcategory when category changes
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!formData.date) {
      newErrors.date = 'Date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const expenseData = {
        title: formData.description || 'Expense',
        category: formData.category,
        subcategory: formData.subcategory,
        amount: parseFloat(formData.amount),
        description: formData.description.trim(),
        date: formData.date,
      };

      console.log('Submitting expense:', expenseData);

      // Use the new async thunk that handles both API call and budget updates
      const result = await dispatch(addExpenseAsync(expenseData));
      
      if (addExpenseAsync.fulfilled.match(result)) {
        console.log('✅ Expense added successfully with budget update');
        
        // Call callback if provided, otherwise navigate
        if (onExpenseAdded) {
          onExpenseAdded();
        } else {
          navigate('/home');
        }
      } else {
        console.error('Failed to add expense:', result.error);
        // You might want to show an error message to the user here
      }
    } catch (error) {
      console.error('Error adding expense:', error);
      // You might want to show an error message to the user here
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      navigate('/home');
    }
  };

  // Get subcategories for the selected category
  const getSubcategoriesForCategory = (categoryId: string): string[] => {
    if (!categoryId) return [];
    
    // Find the category name from the category ID
    const category = displayCategories.find(cat => cat._id === categoryId);
    if (!category) return [];
    
    // Get subcategories from the constants
    return categorySubcategories[category.name] || [];
  };

  const availableSubcategories = getSubcategoriesForCategory(formData.category);

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Category and Subcategory Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Category */}
        <div className="space-y-2">
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="category" className="block text-sm font-semibold text-gray-700 flex items-center">
              <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Category *
            </label>
            {categories.length === 0 && (
              <button
                type="button"
                onClick={handleRefreshCategories}
                className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center"
                title="Refresh categories"
              >
                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {useFallback ? 'Retry' : 'Refresh'}
              </button>
            )}
          </div>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
              errors.category ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400 bg-white'
            }`}
            disabled={loading}
          >
            <option value="">
              {loading ? 'Loading categories...' : 'Select a category'}
            </option>
            {displayCategories.map((category: Category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
          {categories.length === 0 && !loading && (
            <p className="mt-2 text-sm text-yellow-600 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {useFallback ? 'Using fallback categories. Some features may be limited.' : 'No categories available. Please refresh the page or contact support.'}
            </p>
          )}
          {errors.category && (
            <p className="mt-2 text-sm text-red-600 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.category}
            </p>
          )}
        </div>

        {/* Subcategory */}
        <div className="space-y-2">
          <label htmlFor="subcategory" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
            <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Subcategory
          </label>
          <select
            id="subcategory"
            name="subcategory"
            value={formData.subcategory}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
              errors.subcategory ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400 bg-white'
            }`}
            disabled={!formData.category || availableSubcategories.length === 0}
          >
            <option value="">
              {!formData.category 
                ? 'Select a category first' 
                : availableSubcategories.length === 0 
                  ? 'No subcategories available' 
                  : 'Select a subcategory (optional)'}
            </option>
            {availableSubcategories.map((subcategory: string) => (
              <option key={subcategory} value={subcategory}>
                {subcategory}
              </option>
            ))}
          </select>
          {!formData.category && (
            <p className="mt-2 text-sm text-gray-500 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              Please select a category to see available subcategories
            </p>
          )}
          {formData.category && availableSubcategories.length === 0 && (
            <p className="mt-2 text-sm text-yellow-600 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              No subcategories available for this category
            </p>
          )}
          {errors.subcategory && (
            <p className="mt-2 text-sm text-red-600 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.subcategory}
            </p>
          )}
        </div>
      </div>

      {/* Amount and Date Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Amount */}
        <div className="space-y-2">
          <label htmlFor="amount" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
            <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
            Amount *
          </label>
          <div className="relative">
            <span className="absolute left-4 top-3 text-gray-500 font-semibold">$</span>
            <input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              step="0.01"
              min="0"
              className={`w-full pl-8 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                errors.amount ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400 bg-white'
              }`}
              placeholder="0.00"
            />
          </div>
          {errors.amount && (
            <p className="mt-2 text-sm text-red-600 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.amount}
            </p>
          )}
        </div>

        {/* Date */}
        <div className="space-y-2">
          <label htmlFor="date" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
            <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Date *
          </label>
          <input
            type="date"
            id="date"
            name="date"
            value={formData.date}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
              errors.date ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400 bg-white'
            }`}
          />
          {errors.date && (
            <p className="mt-2 text-sm text-red-600 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.date}
            </p>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
          <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          rows={4}
          className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 resize-none ${
            errors.description ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-gray-400 bg-white'
          }`}
          placeholder="Enter a detailed description of your expense..."
        />
        {errors.description && (
          <p className="mt-2 text-sm text-red-600 flex items-center">
            <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {errors.description}
          </p>
        )}
      </div>

      {/* Buttons */}
      <div className="flex justify-end space-x-4 pt-8 border-t border-gray-200">
        <button
          type="button"
          onClick={handleCancel}
          className="px-8 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          <span className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Expense
          </span>
        </button>
      </div>
    </form>
  );
};

export default ExpenseForm; 