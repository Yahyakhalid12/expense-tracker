import React, { useState } from 'react';
import { Budget, UserSettings, Language, Currency } from '../types';
import { settingsAPI, budgetAPI } from '../services/api';
import { BudgetManager } from './BudgetManager';
import LoadingSpinner from './LoadingSpinner';
import Notification from './Notification';

interface FirstTimeSetupProps {
  onComplete: () => void;
  onSkip: () => void;
}

export const FirstTimeSetup: React.FC<FirstTimeSetupProps> = ({ 
  onComplete, 
  onSkip 
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [settings, setSettings] = useState<Partial<UserSettings>>({
    language: 'en',
    theme: 'light',
    currency: 'USD',
    timezone: 'UTC'
  });
  const [hasBudget, setHasBudget] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const totalSteps = 3;

  React.useEffect(() => {
    loadLanguages();
    loadCurrencies();
  }, []);

  const loadLanguages = async () => {
    try {
      const response = await settingsAPI.getLanguages();
      if (response.data.success) {
        setLanguages(response.data.languages);
      }
    } catch (error) {
      console.error('Failed to load languages:', error);
    }
  };

  const loadCurrencies = async () => {
    try {
      const response = await settingsAPI.getCurrencies();
      if (response.data.success) {
        setCurrencies(response.data.currencies);
      }
    } catch (error) {
      console.error('Failed to load currencies:', error);
    }
  };

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleBudgetCreated = (budget: Budget) => {
    setHasBudget(true);
    setCurrentStep(3);
  };

  const handleSkipBudget = () => {
    setHasBudget(false);
    setCurrentStep(3);
  };

  const handleComplete = async () => {
    try {
      setLoading(true);
      setError('');

      // Save settings
      await settingsAPI.update(settings);

      // Complete setup
      await settingsAPI.completeSetup({ hasBudget });

      onComplete();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to complete setup');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 mb-6">
              <svg className="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome to Expense Tracker!</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Let's get you set up with your preferences. This will only take a few minutes and you can always change these later.
            </p>
            <button
              onClick={() => setCurrentStep(2)}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Get Started
            </button>
          </div>
        );

      case 2:
        return (
          <div className="max-w-md mx-auto">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Preferences</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Language
                </label>
                <select
                  value={settings.language}
                  onChange={(e) => handleSettingChange('language', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {languages.map(lang => (
                    <option key={lang.code} value={lang.code}>
                      {lang.nativeName} ({lang.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Currency
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) => handleSettingChange('currency', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {currencies.map(currency => (
                    <option key={currency.code} value={currency.code}>
                      {currency.symbol} {currency.name} ({currency.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Theme
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'light', label: 'Light', icon: '☀️' },
                    { value: 'dark', label: 'Dark', icon: '🌙' },
                    { value: 'auto', label: 'Auto (System)', icon: '🖥️' }
                  ].map(theme => (
                    <label key={theme.value} className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="theme"
                        value={theme.value}
                        checked={settings.theme === theme.value}
                        onChange={(e) => handleSettingChange('theme', e.target.value)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-lg">{theme.icon}</span>
                      <span className="text-sm font-medium text-gray-900">{theme.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Back
                </button>
                <button
                  onClick={() => setCurrentStep(3)}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Budget Setup (Optional)</h2>
            <p className="text-gray-600 mb-6">
              Setting up a budget helps you track your spending and stay on top of your finances. 
              You can skip this for now and set it up later.
            </p>

            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Would you like to set up a budget?</h3>
              <div className="flex space-x-4">
                <button
                  onClick={() => setHasBudget(true)}
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Yes, set up budget
                </button>
                <button
                  onClick={handleSkipBudget}
                  className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Skip for now
                </button>
              </div>
            </div>

            {hasBudget && (
              <div className="mb-6">
                <BudgetManager 
                  onBudgetCreated={handleBudgetCreated}
                  onClose={() => setHasBudget(false)}
                />
              </div>
            )}

            <div className="flex justify-between">
              <button
                onClick={() => setCurrentStep(2)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Back
              </button>
              <button
                onClick={handleComplete}
                disabled={loading}
                className="px-6 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <LoadingSpinner size="sm" />
                    <span>Completing...</span>
                  </div>
                ) : (
                  'Complete Setup'
                )}
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {error && <Notification type="error" message={error} onClose={() => setError('')} />}
          
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">
                Step {currentStep} of {totalSteps}
              </span>
              <span className="text-sm text-gray-500">
                {Math.round((currentStep / totalSteps) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              />
            </div>
          </div>

          {/* Step Content */}
          {renderStep()}

          {/* Skip Button */}
          {currentStep === 1 && (
            <div className="mt-6 text-center">
              <button
                onClick={onSkip}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Skip setup for now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
