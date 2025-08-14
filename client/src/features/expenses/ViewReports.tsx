import React, { useMemo } from 'react';
import { useAppSelector } from '../../hooks/useAppSelector';
import { formatCurrency, calculateTotalExpenses } from '../../utils/helpers';
import Chart from '../../components/chart';
import { Category } from '../../types';
import { getExpenseDisplayName } from '../../utils/expenseUtils';

// Category icons as React components
const CategoryIcon: React.FC<{ category: string | Category }> = ({ category }) => {
  const getIcon = (category: string | Category): string => {
    if (typeof category === 'object' && category.icon) {
      return category.icon;
    }
    
    // Fallback to hardcoded icons
    const iconMap: Record<string, string> = {
      Food: '🍽️',
      Transport: '🚗',
      Entertainment: '🎬',
      Utilities: '⚡',
      Shopping: '🛍️',
      Healthcare: '🏥',
      Education: '📚',
      Other: '📦',
    };
    
    const categoryName = typeof category === 'string' ? category : category.name;
    return iconMap[categoryName] || iconMap.Other;
  };
  
  return <span className="text-lg">{getIcon(category)}</span>;
};

const ViewReports: React.FC = () => {
  const { expenses, categories } = useAppSelector((state) => state.expenses);
  const { settings } = useAppSelector((state) => state.settings);

  const totalExpenses = useMemo(() => calculateTotalExpenses(expenses), [expenses]);
  
  // Helper function to get category name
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
  
  // Group expenses by category
  const expensesByCategory = useMemo(() => {
    return expenses.reduce((acc, expense) => {
      const categoryName = getCategoryName(expense.category);
      if (!acc[categoryName]) {
        acc[categoryName] = 0;
      }
      acc[categoryName] += expense.amount;
      return acc;
    }, {} as Record<string, number>);
  }, [expenses, categories]);

  // Prepare chart data
  const chartData = useMemo(() => ({
    labels: Object.keys(expensesByCategory),
    datasets: [
      {
        data: Object.values(expensesByCategory),
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
        ],
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  }), [expensesByCategory]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
        },
      },
    },
  }), []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Expense Reports</h1>
          <p className="text-gray-600">Analyze your spending patterns and trends</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(totalExpenses, settings.currency)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                <p className="text-2xl font-bold text-gray-900">{expenses.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Categories Used</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Object.keys(expensesByCategory).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pie Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Expenses by Category</h3>
            <div className="h-80">
              <Chart type="doughnut" data={chartData} options={chartOptions} />
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Breakdown</h3>
            <div className="space-y-4">
              {Object.entries(expensesByCategory)
                .sort(([, a], [, b]) => b - a)
                .map(([categoryName, amount]) => {
                  const percentage = ((amount / totalExpenses) * 100).toFixed(1);
                  
                  return (
                    <div key={categoryName} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-lg">
                            {getCategoryIcon(categoryName)}
                          </span>
                        </div>
                        <span className="font-medium text-gray-900 capitalize">{categoryName}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {formatCurrency(amount, settings.currency)}
                        </p>
                        <p className="text-sm text-gray-500">{percentage}%</p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="mt-8 bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {expenses.slice(0, 10).map((expense) => (
                  <tr key={expense._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{getExpenseDisplayName(expense)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-lg mr-2">
                          {getCategoryIcon(expense.category)}
                        </span>
                        <span className="text-sm text-gray-900 capitalize">
                          {getCategoryName(expense.category)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(expense.amount, settings.currency)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(expense.date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewReports; 