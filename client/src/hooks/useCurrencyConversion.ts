import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAppSelector } from './useAppSelector';
import { currencyService, ExchangeRate } from '../services/currencyService';

interface UseCurrencyConversionOptions {
  baseCurrency?: string;
  autoFetch?: boolean;
}

interface CurrencyConversionState {
  rates: ExchangeRate;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

export const useCurrencyConversion = (options: UseCurrencyConversionOptions = {}) => {
  const { baseCurrency = 'USD', autoFetch = true } = options;
  const { settings } = useAppSelector((state) => state.settings);
  
  const [state, setState] = useState<CurrencyConversionState>({
    rates: {},
    loading: false,
    error: null,
    lastUpdated: null,
  });

  // Get user's preferred currency from settings
  const userCurrency = settings.currency || 'USD';

  // Fetch exchange rates
  const fetchRates = useCallback(async (currency: string = baseCurrency) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const rates = await currencyService.getExchangeRates(currency);
      
      setState(prev => ({
        ...prev,
        rates,
        loading: false,
        lastUpdated: new Date(),
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch exchange rates',
      }));
    }
  }, [baseCurrency]);

  // Convert amount from one currency to another
  const convertAmount = useCallback(async (
    amount: number,
    fromCurrency: string,
    toCurrency: string
  ): Promise<number> => {
    return currencyService.convertCurrency(amount, fromCurrency, toCurrency);
  }, []);

  // Convert amount to user's preferred currency
  const convertToUserCurrency = useCallback(async (
    amount: number,
    fromCurrency: string
  ): Promise<number> => {
    return currencyService.convertCurrency(amount, fromCurrency, userCurrency);
  }, [userCurrency]);

  // Convert amount from user's preferred currency to another currency
  const convertFromUserCurrency = useCallback(async (
    amount: number,
    toCurrency: string
  ): Promise<number> => {
    return currencyService.convertCurrency(amount, userCurrency, toCurrency);
  }, [userCurrency]);

  // Convert multiple amounts to user's preferred currency
  const convertMultipleToUserCurrency = useCallback(async (
    amounts: Array<{ amount: number; fromCurrency: string }>
  ): Promise<number[]> => {
    const conversions = amounts.map(({ amount, fromCurrency }) => ({
      amount,
      fromCurrency,
      toCurrency: userCurrency,
    }));
    
    return currencyService.convertMultipleAmounts(conversions);
  }, [userCurrency]);

  // Auto-fetch rates when component mounts or currency changes
  useEffect(() => {
    if (autoFetch) {
      fetchRates(baseCurrency);
    }
  }, [autoFetch, baseCurrency, fetchRates]);

  // Refresh rates manually
  const refreshRates = useCallback(() => {
    currencyService.clearCache();
    fetchRates(baseCurrency);
  }, [fetchRates, baseCurrency]);

  // Check if rates are being loaded
  const isLoadingRates = useMemo(() => {
    return currencyService.isLoadingRates(baseCurrency);
  }, [baseCurrency]);

  // Get cache status
  const cacheStatus = useMemo(() => {
    return currencyService.getCacheStatus();
  }, []);

  return {
    // State
    rates: state.rates,
    loading: state.loading || isLoadingRates,
    error: state.error,
    lastUpdated: state.lastUpdated,
    
    // Actions
    fetchRates,
    refreshRates,
    convertAmount,
    convertToUserCurrency,
    convertFromUserCurrency,
    convertMultipleToUserCurrency,
    
    // Utilities
    cacheStatus,
    userCurrency,
    baseCurrency,
  };
};
