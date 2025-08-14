// Currency conversion service using exchangerate.host API
// This service handles fetching exchange rates, caching, and currency conversion

export interface ExchangeRate {
  [currency: string]: number;
}

export interface ExchangeRateResponse {
  success: boolean;
  timestamp: number;
  base: string;
  date: string;
  rates: ExchangeRate;
}

interface CachedRates {
  rates: ExchangeRate;
  timestamp: number;
  baseCurrency: string;
}

class CurrencyService {
  private cache: Map<string, CachedRates> = new Map();
  private readonly CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds
  private readonly API_BASE_URL = 'https://api.exchangerate.host';
  private isLoading = false;
  private loadingPromises: Map<string, Promise<ExchangeRate>> = new Map();

  /**
   * Get exchange rates for a base currency
   */
  async getExchangeRates(baseCurrency: string = 'USD'): Promise<ExchangeRate> {
    const cacheKey = `rates_${baseCurrency}`;
    const cached = this.cache.get(cacheKey);

    // Check if we have valid cached rates
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.rates;
    }

    // Check if we're already loading rates for this currency
    if (this.loadingPromises.has(cacheKey)) {
      return this.loadingPromises.get(cacheKey)!;
    }

    // Fetch new rates
    const fetchPromise = this.fetchExchangeRates(baseCurrency);
    this.loadingPromises.set(cacheKey, fetchPromise);

    try {
      const rates = await fetchPromise;
      this.cache.set(cacheKey, {
        rates,
        timestamp: Date.now(),
        baseCurrency
      });
      return rates;
    } finally {
      this.loadingPromises.delete(cacheKey);
    }
  }

  /**
   * Fetch exchange rates from the API
   */
  private async fetchExchangeRates(baseCurrency: string): Promise<ExchangeRate> {
    try {
      const response = await fetch(`${this.API_BASE_URL}/latest?base=${baseCurrency}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ExchangeRateResponse = await response.json();
      
      if (!data.success) {
        throw new Error('Failed to fetch exchange rates');
      }

      return data.rates;
    } catch (error) {
      console.error('Error fetching exchange rates:', error);
      
      // Return fallback rates (1:1 conversion) if API fails
      const fallbackRates: ExchangeRate = {
        USD: 1,
        EUR: 1,
        GBP: 1,
        CAD: 1,
        AUD: 1,
        JPY: 1,
        INR: 1,
        PKR: 1,
        CHF: 1,
        CNY: 1,
      };
      
      return fallbackRates;
    }
  }

  /**
   * Convert amount from one currency to another
   */
  async convertCurrency(
    amount: number,
    fromCurrency: string,
    toCurrency: string
  ): Promise<number> {
    // If currencies are the same, return the original amount
    if (fromCurrency === toCurrency) {
      return amount;
    }

    try {
      const rates = await this.getExchangeRates(fromCurrency);
      const rate = rates[toCurrency];
      
      if (!rate) {
        console.warn(`Exchange rate not found for ${toCurrency}`);
        return amount; // Return original amount if rate not found
      }

      return amount * rate;
    } catch (error) {
      console.error('Error converting currency:', error);
      return amount; // Return original amount on error
    }
  }

  /**
   * Convert multiple amounts at once
   */
  async convertMultipleAmounts(
    amounts: Array<{ amount: number; fromCurrency: string; toCurrency: string }>
  ): Promise<number[]> {
    const results: number[] = [];
    
    for (const { amount, fromCurrency, toCurrency } of amounts) {
      const converted = await this.convertCurrency(amount, fromCurrency, toCurrency);
      results.push(converted);
    }
    
    return results;
  }

  /**
   * Clear the cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache status
   */
  getCacheStatus(): { size: number; entries: Array<{ key: string; age: number }> } {
    const entries = Array.from(this.cache.entries()).map(([key, value]) => ({
      key,
      age: Date.now() - value.timestamp
    }));

    return {
      size: this.cache.size,
      entries
    };
  }

  /**
   * Check if rates are being loaded
   */
  isLoadingRates(baseCurrency: string = 'USD'): boolean {
    return this.loadingPromises.has(`rates_${baseCurrency}`);
  }
}

// Export singleton instance
export const currencyService = new CurrencyService();
