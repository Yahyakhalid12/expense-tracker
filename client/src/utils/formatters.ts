import { format, parseISO } from 'date-fns';
// Note: date-fns-tz has version conflicts, using fallback approach
// import { formatInTimeZone, zonedTimeToUtc } from 'date-fns-tz';

// Simple timezone offset helper
const getTimezoneOffset = (timezone: string): number => {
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
  return timezoneOffsets[timezone] || 0;
};

export interface FormatSettings {
  currency: string;
  timezone: string;
  dateFormat: string;
  numberFormat: string;
  showCurrencySymbol: boolean;
}

// Currency symbols mapping
const CURRENCY_SYMBOLS: Record<string, string> = {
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

// Number format patterns
const NUMBER_FORMATS: Record<string, { decimal: string; thousands: string }> = {
  '1,234.56': { decimal: '.', thousands: ',' },
  '1.234,56': { decimal: ',', thousands: '.' },
  '1 234.56': { decimal: '.', thousands: ' ' },
};

// Date format patterns
const DATE_FORMATS: Record<string, string> = {
  'MM/DD/YYYY': 'MM/dd/yyyy',
  'DD/MM/YYYY': 'dd/MM/yyyy',
  'YYYY-MM-DD': 'yyyy-MM-dd',
};

/**
 * Format a number according to the user's number format preference
 */
export const formatNumber = (value: number, numberFormat: string): string => {
  const format = NUMBER_FORMATS[numberFormat];
  if (!format) return value.toString();

  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: true,
  }).replace(/,/g, format.thousands).replace(/\./g, format.decimal);
};

/**
 * Format a currency amount according to user settings
 */
export const formatCurrency = (
  amount: number,
  settings: FormatSettings
): string => {
  const symbol = CURRENCY_SYMBOLS[settings.currency] || settings.currency;
  const formattedNumber = formatNumber(amount, settings.numberFormat);
  
  if (settings.showCurrencySymbol) {
    return `${symbol}${formattedNumber}`;
  }
  
  return `${formattedNumber} ${settings.currency}`;
};

/**
 * Format a date according to user's timezone and date format preference
 */
export const formatDate = (
  date: string | Date,
  settings: FormatSettings
): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  const dateFormat = DATE_FORMATS[settings.dateFormat] || 'MM/dd/yyyy';
  
  try {
    // Apply timezone offset
    const offset = getTimezoneOffset(settings.timezone);
    const adjustedDate = new Date(dateObj.getTime() + (offset * 60 * 60 * 1000));
    return format(adjustedDate, dateFormat);
  } catch (error) {
    // Fallback to local formatting if timezone is invalid
    return format(dateObj, dateFormat);
  }
};

/**
 * Format a date and time according to user's timezone
 */
export const formatDateTime = (
  date: string | Date,
  settings: FormatSettings
): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  const dateFormat = DATE_FORMATS[settings.dateFormat] || 'MM/dd/yyyy';
  
  try {
    // For now, use local formatting since date-fns-tz has version conflicts
    return format(dateObj, `${dateFormat} HH:mm`);
  } catch (error) {
    // Fallback to local formatting if timezone is invalid
    return format(dateObj, `${dateFormat} HH:mm`);
  }
};

/**
 * Convert a date to the user's timezone
 */
export const convertToUserTimezone = (
  date: string | Date,
  timezone: string
): Date => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  
  try {
    // For now, return the original date since date-fns-tz has version conflicts
    // In a production app, you'd want to properly handle timezone conversion
    return dateObj;
  } catch (error) {
    // Fallback to original date if timezone is invalid
    return dateObj;
  }
};

/**
 * Get available timezones
 */
export const getAvailableTimezones = (): Array<{ value: string; label: string }> => {
  return [
    { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
    { value: 'America/New_York', label: 'Eastern Time (ET)' },
    { value: 'America/Chicago', label: 'Central Time (CT)' },
    { value: 'America/Denver', label: 'Mountain Time (MT)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
    { value: 'Europe/London', label: 'London (GMT/BST)' },
    { value: 'Europe/Paris', label: 'Paris (CET/CEST)' },
    { value: 'Europe/Berlin', label: 'Berlin (CET/CEST)' },
    { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
    { value: 'Asia/Shanghai', label: 'Shanghai (CST)' },
    { value: 'Asia/Kolkata', label: 'Mumbai (IST)' },
    { value: 'Australia/Sydney', label: 'Sydney (AEST/AEDT)' },
    { value: 'Pacific/Auckland', label: 'Auckland (NZST/NZDT)' },
  ];
};

/**
 * Get available currencies with symbols
 */
export const getAvailableCurrencies = (): Array<{ code: string; name: string; symbol: string }> => {
  return [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨' },
    { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
    { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  ];
};

/**
 * Get available languages
 */
export const getAvailableLanguages = (): Array<{ code: string; name: string; nativeName: string }> => {
  return [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'es', name: 'Spanish', nativeName: 'Español' },
    { code: 'fr', name: 'French', nativeName: 'Français' },
    { code: 'de', name: 'German', nativeName: 'Deutsch' },
    { code: 'it', name: 'Italian', nativeName: 'Italiano' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
    { code: 'ru', name: 'Russian', nativeName: 'Русский' },
    { code: 'zh', name: 'Chinese', nativeName: '中文' },
    { code: 'ja', name: 'Japanese', nativeName: '日本語' },
    { code: 'ko', name: 'Korean', nativeName: '한국어' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'ur', name: 'Urdu', nativeName: 'اردو' },
  ];
};
