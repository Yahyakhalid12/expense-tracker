import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFormattedSettings } from '../hooks/useFormattedSettings';

const SettingsDemo: React.FC = () => {
  const { t } = useTranslation();
  const { settings, formatters } = useFormattedSettings();

  // Sample data to demonstrate formatting
  const sampleData = {
    amount: 1234.56,
    date: new Date(),
    number: 987654.32,
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        {t('settings.demo.title')}
      </h3>
      
      <p className="text-sm text-gray-600 mb-6">
        {t('settings.demo.description')}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Currency Demo */}
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">{t('settings.demo.currency')}</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-blue-700">{t('settings.demo.sampleAmount')}:</span>
              <span className="font-mono text-sm font-medium text-blue-900">
                {formatters.formatCurrency(sampleData.amount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-blue-700">{t('settings.demo.currency')}:</span>
              <span className="font-mono text-sm font-medium text-blue-900">
                {settings.currency} ({formatters.getCurrencySymbol()})
              </span>
            </div>
          </div>
        </div>

        {/* Date Demo */}
        <div className="bg-green-50 rounded-lg p-4">
          <h4 className="font-medium text-green-900 mb-2">{t('settings.demo.date')}</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-green-700">{t('settings.demo.sampleDate')}:</span>
              <span className="font-mono text-sm font-medium text-green-900">
                {formatters.formatDate(sampleData.date)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-green-700">{t('settings.demo.dateTime')}:</span>
              <span className="font-mono text-sm font-medium text-green-900">
                {formatters.formatDateTime(sampleData.date)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-green-700">{t('settings.demo.timezone')}:</span>
              <span className="font-mono text-sm font-medium text-green-900">
                {settings.timezone}
              </span>
            </div>
          </div>
        </div>

        {/* Number Demo */}
        <div className="bg-purple-50 rounded-lg p-4">
          <h4 className="font-medium text-purple-900 mb-2">{t('settings.demo.number')}</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-purple-700">{t('settings.demo.sampleNumber')}:</span>
              <span className="font-mono text-sm font-medium text-purple-900">
                {formatters.formatNumber(sampleData.number)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-purple-700">{t('settings.demo.format')}:</span>
              <span className="font-mono text-sm font-medium text-purple-900">
                {settings.displaySettings.numberFormat}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Current Settings Summary */}
      <div className="mt-6 bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-3">{t('settings.demo.currentSettings')}</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">{t('settings.demo.language')}:</span>
            <span className="ml-2 font-medium">{settings.language}</span>
          </div>
          <div>
            <span className="text-gray-600">{t('settings.demo.theme')}:</span>
            <span className="ml-2 font-medium">{settings.theme}</span>
          </div>
          <div>
            <span className="text-gray-600">{t('settings.demo.dateFormat')}:</span>
            <span className="ml-2 font-medium">{settings.displaySettings.dateFormat}</span>
          </div>
          <div>
            <span className="text-gray-600">{t('settings.demo.defaultView')}:</span>
            <span className="ml-2 font-medium">{settings.displaySettings.defaultView}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm text-yellow-800">
            {t('settings.demo.note')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SettingsDemo;
