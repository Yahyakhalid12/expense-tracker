import { useMemo } from 'react';
import { useSettingsContext } from '../context/SettingsContext';
import { formatCurrency, formatDate, formatDateTime, formatNumber } from '../utils/formatters';

export const useFormattedSettings = () => {
  const { settings } = useSettingsContext();

  const formatters = useMemo(() => ({
    // Currency formatting
    formatCurrency: (amount: number) => formatCurrency(amount, {
      currency: settings.currency,
      timezone: settings.timezone,
      dateFormat: settings.displaySettings.dateFormat,
      numberFormat: settings.displaySettings.numberFormat,
      showCurrencySymbol: settings.displaySettings.showCurrencySymbol,
    }),

    // Date formatting
    formatDate: (date: string | Date) => formatDate(date, {
      currency: settings.currency,
      timezone: settings.timezone,
      dateFormat: settings.displaySettings.dateFormat,
      numberFormat: settings.displaySettings.numberFormat,
      showCurrencySymbol: settings.displaySettings.showCurrencySymbol,
    }),

    // DateTime formatting
    formatDateTime: (date: string | Date) => formatDateTime(date, {
      currency: settings.currency,
      timezone: settings.timezone,
      dateFormat: settings.displaySettings.dateFormat,
      numberFormat: settings.displaySettings.numberFormat,
      showCurrencySymbol: settings.displaySettings.showCurrencySymbol,
    }),

    // Number formatting
    formatNumber: (value: number) => formatNumber(value, settings.displaySettings.numberFormat),

    // Currency symbol
    getCurrencySymbol: () => {
      const currencySymbols: Record<string, string> = {
        USD: '$',
        EUR: '€',
        GBP: '£',
        CAD: 'C$',
        AUD: 'A$',
        JPY: '¥',
        INR: '₹',
        PKR: '₨',
        CHF: 'CHF',
        CNY: '¥',
      };
      return currencySymbols[settings.currency] || settings.currency;
    },

    // Timezone offset
    getTimezoneOffset: () => {
      const timezoneOffsets: Record<string, number> = {
        'UTC': 0,
        'America/New_York': -5,
        'America/Chicago': -6,
        'America/Denver': -7,
        'America/Los_Angeles': -8,
        'Europe/London': 0,
        'Europe/Paris': 1,
        'Europe/Berlin': 1,
        'Asia/Tokyo': 9,
        'Asia/Shanghai': 8,
        'Asia/Kolkata': 5.5,
        'Australia/Sydney': 10,
        'Pacific/Auckland': 12,
      };
      return timezoneOffsets[settings.timezone] || 0;
    },
  }), [settings]);

  return {
    settings,
    formatters,
  };
};
