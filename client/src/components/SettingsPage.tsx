import React, { useState, useEffect } from 'react';
import { UserSettings, Language, Currency } from '../types';
import { settingsAPI } from '../services/api';
import LoadingSpinner from './LoadingSpinner';
import Notification from './Notification';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  useEffect(() => {
    loadSettings();
    loadLanguages();
    loadCurrencies();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await settingsAPI.get();
      if (response.data.success) {
        setSettings(response.data.settings);
      }
    } catch (error: any) {
      setError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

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

  const handleSettingChange = async (key: string, value: any) => {
    if (!settings) return;

    try {
      setSaving(true);
      setError('');

      const response = await settingsAPI.updateSpecific(key, value);
      if (response.data.success) {
        setSettings(response.data.settings);
        setSuccess(`${key} updated successfully!`);
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error: any) {
      setError(error.response?.data?.message || `Failed to update ${key}`);
    } finally {
      setSaving(false);
    }
  };

  const handleNotificationChange = async (key: string, value: boolean) => {
    if (!settings) return;

    const updatedNotifications = {
      ...settings.notifications,
      [key]: value
    };

    try {
      setSaving(true);
      setError('');

      const response = await settingsAPI.update({ notifications: updatedNotifications });
      if (response.data.success) {
        setSettings(response.data.settings);
        setSuccess('Notification settings updated!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to update notification settings');
    } finally {
      setSaving(false);
    }
  };

  const handleDisplaySettingChange = async (key: string, value: any) => {
    if (!settings) return;

    const updatedDisplaySettings = {
      ...settings.displaySettings,
      [key]: value
    };

    try {
      setSaving(true);
      setError('');

      const response = await settingsAPI.update({ displaySettings: updatedDisplaySettings });
      if (response.data.success) {
        setSettings(response.data.settings);
        setSuccess('Display settings updated!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to update display settings');
    } finally {
      setSaving(false);
    }
  };

  const handlePrivacySettingChange = async (key: string, value: boolean) => {
    if (!settings) return;

    const updatedPrivacySettings = {
      ...settings.privacySettings,
      [key]: value
    };

    try {
      setSaving(true);
      setError('');

      const response = await settingsAPI.update({ privacySettings: updatedPrivacySettings });
      if (response.data.success) {
        setSettings(response.data.settings);
        setSuccess('Privacy settings updated!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to update privacy settings');
    } finally {
      setSaving(false);
    }
  };

  const resetSettings = async () => {
    if (!window.confirm('Are you sure you want to reset all settings to default?')) return;

    try {
      setSaving(true);
      setError('');

      const response = await settingsAPI.reset();
      if (response.data.success) {
        setSettings(response.data.settings);
        setSuccess('Settings reset to default!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to reset settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!settings) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Failed to load settings</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage your preferences and account settings</p>
      </div>

      {error && <Notification type="error" message={error} onClose={() => setError('')} />}
      {success && <Notification type="success" message={success} onClose={() => setSuccess('')} />}

      <div className="space-y-6">
        {/* Language Settings */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Language & Region</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Language
              </label>
              <select
                value={settings.language}
                onChange={(e) => handleSettingChange('language', e.target.value)}
                disabled={saving}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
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
                disabled={saving}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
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
                Timezone
              </label>
              <input
                type="text"
                value={settings.timezone}
                onChange={(e) => handleSettingChange('timezone', e.target.value)}
                disabled={saving}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                placeholder="UTC"
              />
            </div>
          </div>
        </div>

        {/* Theme Settings */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Appearance</h2>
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
                    disabled={saving}
                    className="text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                  />
                  <span className="text-lg">{theme.icon}</span>
                  <span className="text-sm font-medium text-gray-900">{theme.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Display Settings */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Display Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Format
              </label>
              <select
                value={settings.displaySettings.dateFormat}
                onChange={(e) => handleDisplaySettingChange('dateFormat', e.target.value)}
                disabled={saving}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number Format
              </label>
              <select
                value={settings.displaySettings.numberFormat}
                onChange={(e) => handleDisplaySettingChange('numberFormat', e.target.value)}
                disabled={saving}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="1,234.56">1,234.56 (US)</option>
                <option value="1.234,56">1.234,56 (EU)</option>
                <option value="1 234.56">1 234.56 (Space)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default View
              </label>
              <select
                value={settings.displaySettings.defaultView}
                onChange={(e) => handleDisplaySettingChange('defaultView', e.target.value)}
                disabled={saving}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="list">List View</option>
                <option value="grid">Grid View</option>
                <option value="chart">Chart View</option>
              </select>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="showCurrencySymbol"
                checked={settings.displaySettings.showCurrencySymbol}
                onChange={(e) => handleDisplaySettingChange('showCurrencySymbol', e.target.checked)}
                disabled={saving}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50"
              />
              <label htmlFor="showCurrencySymbol" className="ml-2 block text-sm text-gray-900">
                Show currency symbol
              </label>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Notifications</h2>
          <div className="space-y-3">
            {[
              { key: 'email', label: 'Email notifications', description: 'Receive notifications via email' },
              { key: 'push', label: 'Push notifications', description: 'Receive push notifications in browser' },
              { key: 'budgetAlerts', label: 'Budget alerts', description: 'Get notified when approaching budget limits' },
              { key: 'expenseReminders', label: 'Expense reminders', description: 'Reminders to log your expenses' }
            ].map(notification => (
              <div key={notification.key} className="flex items-start">
                <input
                  type="checkbox"
                  id={notification.key}
                  checked={settings.notifications[notification.key as keyof typeof settings.notifications]}
                  onChange={(e) => handleNotificationChange(notification.key, e.target.checked)}
                  disabled={saving}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1 disabled:opacity-50"
                />
                <div className="ml-3">
                  <label htmlFor={notification.key} className="text-sm font-medium text-gray-900">
                    {notification.label}
                  </label>
                  <p className="text-sm text-gray-500">{notification.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Privacy & Data</h2>
          <div className="space-y-3">
            {[
              { key: 'shareData', label: 'Share data for research', description: 'Help improve the app by sharing anonymous usage data' },
              { key: 'allowAnalytics', label: 'Allow analytics', description: 'Help us understand how you use the app' }
            ].map(privacy => (
              <div key={privacy.key} className="flex items-start">
                <input
                  type="checkbox"
                  id={privacy.key}
                  checked={settings.privacySettings[privacy.key as keyof typeof settings.privacySettings]}
                  onChange={(e) => handlePrivacySettingChange(privacy.key, e.target.checked)}
                  disabled={saving}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1 disabled:opacity-50"
                />
                <div className="ml-3">
                  <label htmlFor={privacy.key} className="text-sm font-medium text-gray-900">
                    {privacy.label}
                  </label>
                  <p className="text-sm text-gray-500">{privacy.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reset Settings */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Reset Settings</h2>
          <p className="text-sm text-gray-600 mb-4">
            Reset all settings to their default values. This action cannot be undone.
          </p>
          <button
            onClick={resetSettings}
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-300 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Resetting...' : 'Reset to Default'}
          </button>
        </div>
      </div>
    </div>
  );
};
