import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsContext } from '../../context/SettingsContext';
import { getAvailableLanguages, getAvailableCurrencies, getAvailableTimezones } from '../../utils/formatters';
import SettingsDemo from '../../components/SettingsDemo';

const SettingsPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    settings,
    loading,
    error,
    isSaving,
    updateSetting,
    updateMultipleSettings,
    resetSettings,
    exportData,
    deleteAllData,
  } = useSettingsContext();

  const handleSettingChange = async (key: string, value: any) => {
    await updateSetting(key, value);
  };

  const handleNestedSettingChange = async (parentKey: string, childKey: string, value: any) => {
    const currentParent = settings[parentKey as keyof typeof settings] as Record<string, any>;
    const updatedParent = {
      ...currentParent,
      [childKey]: value
    };
    await updateSetting(parentKey, updatedParent);
  };

  const handleReset = async () => {
    if (window.confirm(t('settings.reset.confirmMessage'))) {
      await resetSettings();
    }
  };

  const handleExport = async () => {
    await exportData();
  };

  const handleDeleteAllData = async () => {
    if (window.confirm(t('settings.dataManagement.dangerZone.confirmMessage'))) {
      await deleteAllData();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <span className="ml-2 text-gray-600">{t('common.loading')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">{t('common.error')}</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header with Save Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('settings.title')}</h1>
          <p className="text-gray-600">{t('settings.subtitle')}</p>
        </div>
        <div className="flex space-x-3">
          {isSaving && (
            <div className="flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-lg">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600 mr-2"></div>
              {t('settings.save.saving')}
            </div>
          )}
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
          >
            {t('settings.reset.button')}
          </button>
        </div>
      </div>

      {/* Language Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
            </svg>
            {t('settings.sections.language')}
          </h3>
        </div>
        <div className="p-6">
          <div>
            <label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-2">
              {t('settings.language.label')}
            </label>
            <p className="text-sm text-gray-500 mb-4">{t('settings.language.description')}</p>
            <select
              id="language"
              value={settings.language}
              onChange={(e) => handleSettingChange('language', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            >
              {getAvailableLanguages().map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Currency Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
            {t('settings.sections.currency')}
          </h3>
        </div>
        <div className="p-6">
          <div>
            <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-2">
              {t('settings.currency.label')}
            </label>
            <p className="text-sm text-gray-500 mb-4">{t('settings.currency.description')}</p>
            <select
              id="currency"
              value={settings.currency}
              onChange={(e) => handleSettingChange('currency', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            >
              {getAvailableCurrencies().map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.symbol} {currency.name} ({currency.code})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Timezone Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t('settings.sections.timezone')}
          </h3>
        </div>
        <div className="p-6">
          <div>
            <label htmlFor="timezone" className="block text-sm font-medium text-gray-700 mb-2">
              {t('settings.timezone.label')}
            </label>
            <p className="text-sm text-gray-500 mb-4">{t('settings.timezone.description')}</p>
            <select
              id="timezone"
              value={settings.timezone}
              onChange={(e) => handleSettingChange('timezone', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            >
              {getAvailableTimezones().map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Appearance Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
            </svg>
            {t('settings.sections.appearance')}
          </h3>
        </div>
        <div className="p-6">
          <div>
            <label htmlFor="theme" className="block text-sm font-medium text-gray-700 mb-2">
              {t('settings.appearance.label')}
            </label>
            <p className="text-sm text-gray-500 mb-4">{t('settings.appearance.description')}</p>
            <select
              id="theme"
              value={settings.theme}
              onChange={(e) => handleSettingChange('theme', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            >
              <option value="light">{t('settings.appearance.options.light')}</option>
              <option value="dark">{t('settings.appearance.options.dark')}</option>
              <option value="auto">{t('settings.appearance.options.auto')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Date Format Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {t('settings.sections.dateFormat')}
          </h3>
        </div>
        <div className="p-6">
          <div>
            <label htmlFor="dateFormat" className="block text-sm font-medium text-gray-700 mb-2">
              {t('settings.dateFormat.label')}
            </label>
            <p className="text-sm text-gray-500 mb-4">{t('settings.dateFormat.description')}</p>
            <select
              id="dateFormat"
              value={settings.displaySettings.dateFormat}
              onChange={(e) => handleNestedSettingChange('displaySettings', 'dateFormat', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            >
              <option value="MM/DD/YYYY">{t('settings.dateFormat.options.MM/DD/YYYY')}</option>
              <option value="DD/MM/YYYY">{t('settings.dateFormat.options.DD/MM/YYYY')}</option>
              <option value="YYYY-MM-DD">{t('settings.dateFormat.options.YYYY-MM-DD')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Number Format Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            {t('settings.sections.numberFormat')}
          </h3>
        </div>
        <div className="p-6">
          <div>
            <label htmlFor="numberFormat" className="block text-sm font-medium text-gray-700 mb-2">
              {t('settings.numberFormat.label')}
            </label>
            <p className="text-sm text-gray-500 mb-4">{t('settings.numberFormat.description')}</p>
            <select
              id="numberFormat"
              value={settings.displaySettings.numberFormat}
              onChange={(e) => handleNestedSettingChange('displaySettings', 'numberFormat', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            >
              <option value="1,234.56">{t('settings.numberFormat.options.1,234.56')}</option>
              <option value="1.234,56">{t('settings.numberFormat.options.1.234,56')}</option>
              <option value="1 234.56">{t('settings.numberFormat.options.1 234.56')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Default View Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            {t('settings.sections.defaultView')}
          </h3>
        </div>
        <div className="p-6">
          <div>
            <label htmlFor="defaultView" className="block text-sm font-medium text-gray-700 mb-2">
              {t('settings.defaultView.label')}
            </label>
            <p className="text-sm text-gray-500 mb-4">{t('settings.defaultView.description')}</p>
            <select
              id="defaultView"
              value={settings.displaySettings.defaultView}
              onChange={(e) => handleNestedSettingChange('displaySettings', 'defaultView', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            >
              <option value="list">{t('settings.defaultView.options.list')}</option>
              <option value="grid">{t('settings.defaultView.options.grid')}</option>
              <option value="chart">{t('settings.defaultView.options.chart')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notifications Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.19 4.19A2 2 0 006 3h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2z" />
            </svg>
            {t('settings.notifications.title')}
          </h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">{t('settings.notifications.email.label')}</label>
              <p className="text-sm text-gray-500">{t('settings.notifications.email.description')}</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications.email}
              onChange={(e) => handleNestedSettingChange('notifications', 'email', e.target.checked)}
              className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-colors"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">{t('settings.notifications.push.label')}</label>
              <p className="text-sm text-gray-500">{t('settings.notifications.push.description')}</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications.push}
              onChange={(e) => handleNestedSettingChange('notifications', 'push', e.target.checked)}
              className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-colors"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">{t('settings.notifications.budgetAlerts.label')}</label>
              <p className="text-sm text-gray-500">{t('settings.notifications.budgetAlerts.description')}</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications.budgetAlerts}
              onChange={(e) => handleNestedSettingChange('notifications', 'budgetAlerts', e.target.checked)}
              className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-colors"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">{t('settings.notifications.expenseReminders.label')}</label>
              <p className="text-sm text-gray-500">{t('settings.notifications.expenseReminders.description')}</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications.expenseReminders}
              onChange={(e) => handleNestedSettingChange('notifications', 'expenseReminders', e.target.checked)}
              className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Privacy Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            {t('settings.privacy.title')}
          </h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">{t('settings.privacy.shareData.label')}</label>
              <p className="text-sm text-gray-500">{t('settings.privacy.shareData.description')}</p>
            </div>
            <input
              type="checkbox"
              checked={settings.privacySettings.shareData}
              onChange={(e) => handleNestedSettingChange('privacySettings', 'shareData', e.target.checked)}
              className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-colors"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">{t('settings.privacy.allowAnalytics.label')}</label>
              <p className="text-sm text-gray-500">{t('settings.privacy.allowAnalytics.description')}</p>
            </div>
            <input
              type="checkbox"
              checked={settings.privacySettings.allowAnalytics}
              onChange={(e) => handleNestedSettingChange('privacySettings', 'allowAnalytics', e.target.checked)}
              className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
            </svg>
            {t('settings.sections.dataManagement')}
          </h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h4 className="text-sm font-medium text-blue-900 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {t('settings.dataManagement.export.title')}
            </h4>
            <p className="text-sm text-blue-700 mb-3">{t('settings.dataManagement.export.description')}</p>
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors font-medium"
            >
              {t('settings.dataManagement.export.button')}
            </button>
          </div>

          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
            <h4 className="text-sm font-medium text-red-900 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              {t('settings.dataManagement.dangerZone.title')}
            </h4>
            <p className="text-sm text-red-700 mb-3">{t('settings.dataManagement.dangerZone.description')}</p>
            <button
              onClick={handleDeleteAllData}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors font-medium"
            >
              {t('settings.dataManagement.dangerZone.button')}
            </button>
          </div>
        </div>
      </div>

      {/* Settings Demo */}
      <SettingsDemo />

      {/* About */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {t('settings.sections.about')}
          </h3>
        </div>
        <div className="p-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Version</span>
              <span className="text-sm font-medium text-gray-900">1.0.0</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Build Date</span>
              <span className="text-sm font-medium text-gray-900">{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">License</span>
              <span className="text-sm font-medium text-gray-900">MIT</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage; 