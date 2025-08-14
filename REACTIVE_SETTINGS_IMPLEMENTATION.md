# Reactive Settings Implementation

## Overview

This document describes the implementation of a fully reactive settings system that updates the entire application in real-time when user preferences change. The system provides instant UI updates without requiring page reloads, automatic backend persistence, and seamless integration across all components.

## Architecture

### 1. Global State Management (Redux)

**File**: `client/src/features/settings/settingsSlice.ts`

The Redux slice manages the global settings state:

```typescript
const initialState: SettingsState = {
  settings: {
    currency: 'USD',
    theme: 'light',
    notifications: { email: true, push: true, budgetAlerts: true, expenseReminders: true },
    language: 'en',
    timezone: 'UTC',
    displaySettings: {
      dateFormat: 'MM/DD/YYYY',
      numberFormat: 'en-US',
      showCurrencySymbol: true,
      defaultView: 'list'
    },
    privacySettings: { shareData: false, allowAnalytics: true }
  },
  loading: false,
  error: null,
};
```

### 2. Settings Context

**File**: `client/src/context/SettingsContext.tsx`

Provides a React Context wrapper around the Redux store for easier consumption:

```typescript
interface SettingsContextType {
  settings: Settings;
  loading: boolean;
  error: string | null;
  isSaving: boolean;
  updateSetting: (key: string, value: any) => Promise<void>;
  updateMultipleSettings: (updates: Partial<Settings>) => Promise<void>;
  resetSettings: () => Promise<void>;
  exportData: () => Promise<void>;
  deleteAllData: () => Promise<void>;
}
```

### 3. Formatted Settings Hook

**File**: `client/src/hooks/useFormattedSettings.ts`

Provides reactive formatting functions that automatically update when settings change:

```typescript
export const useFormattedSettings = () => {
  const { settings } = useSettingsContext();

  const formatters = useMemo(() => ({
    formatCurrency: (amount: number) => formatCurrency(amount, settings),
    formatDate: (date: string | Date) => formatDate(date, settings),
    formatDateTime: (date: string | Date) => formatDateTime(date, settings),
    formatNumber: (value: number) => formatNumber(value, settings.displaySettings.numberFormat),
    getCurrencySymbol: () => { /* ... */ },
    getTimezoneOffset: () => { /* ... */ },
  }), [settings]);

  return { settings, formatters };
};
```

### 4. Settings Hook

**File**: `client/src/hooks/useSettings.ts`

Manages settings operations with immediate UI updates and backend persistence:

```typescript
export const useSettings = () => {
  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      const response = await settingsAPI.get();
      dispatch(setSettings(response.data.settings));
      
      // Apply immediate effects
      if (response.data.settings.language) {
        i18n.changeLanguage(response.data.settings.language);
      }
      if (response.data.settings.theme) {
        applyTheme(response.data.settings.theme);
      }
    };
    loadSettings();
  }, []);

  // Update setting with immediate feedback
  const updateSetting = useCallback(async (key: string, value: any) => {
    // Update local state immediately
    dispatch(updateSettings({ [key]: value }));
    
    // Apply immediate effects
    if (key === 'language') {
      i18n.changeLanguage(value);
    } else if (key === 'theme') {
      applyTheme(value);
    }
    
    // Save to backend
    await settingsAPI.updateSpecific(key, value);
  }, []);
};
```

## Key Features

### 1. Instant UI Updates

- **Language Changes**: Immediately updates all text via i18n
- **Theme Changes**: Instantly applies to `document.documentElement`
- **Currency Changes**: All monetary values update in real-time
- **Date/Number Format Changes**: All formatted values update immediately

### 2. Automatic Backend Persistence

- Settings are automatically saved to the backend when changed
- No manual save button required
- Optimistic updates with error handling
- Settings persist across sessions

### 3. Reactive Components

**SettingsPage**: Uses `useSettingsContext` for immediate updates
**ExpenseList**: Uses `useFormattedSettings` for reactive formatting
**SettingsDemo**: Live preview of all settings changes

### 4. i18n Integration

- Language changes apply instantly across the entire application
- All text updates without page reload
- Supports 13 languages with native names

### 5. Theme System

- Light/Dark/Auto themes
- Instant application without flicker
- System preference detection for auto mode
- Persists across browser sessions

## Usage Examples

### 1. Using Settings in Components

```typescript
import { useSettingsContext } from '../context/SettingsContext';

const MyComponent = () => {
  const { settings, updateSetting } = useSettingsContext();
  
  const handleLanguageChange = (language: string) => {
    updateSetting('language', language); // Updates immediately
  };
  
  return (
    <div>
      <p>Current language: {settings.language}</p>
      <button onClick={() => handleLanguageChange('es')}>
        Switch to Spanish
      </button>
    </div>
  );
};
```

### 2. Using Formatted Values

```typescript
import { useFormattedSettings } from '../hooks/useFormattedSettings';

const ExpenseDisplay = ({ expense }) => {
  const { formatters } = useFormattedSettings();
  
  return (
    <div>
      <p>Amount: {formatters.formatCurrency(expense.amount)}</p>
      <p>Date: {formatters.formatDate(expense.date)}</p>
      <p>Number: {formatters.formatNumber(expense.quantity)}</p>
    </div>
  );
};
```

### 3. Settings Demo Component

The `SettingsDemo` component shows live preview of all settings:

```typescript
const SettingsDemo = () => {
  const { settings, formatters } = useFormattedSettings();
  
  return (
    <div>
      <h3>Live Settings Preview</h3>
      <div>
        <p>Currency: {formatters.formatCurrency(1234.56)}</p>
        <p>Date: {formatters.formatDate(new Date())}</p>
        <p>Number: {formatters.formatNumber(987654.32)}</p>
      </div>
    </div>
  );
};
```

## File Structure

```
client/src/
├── context/
│   └── SettingsContext.tsx          # Settings context provider
├── hooks/
│   ├── useSettings.ts               # Settings management hook
│   └── useFormattedSettings.ts      # Reactive formatting hook
├── features/settings/
│   ├── SettingsPage.tsx             # Main settings UI
│   └── settingsSlice.ts             # Redux slice
├── components/
│   └── SettingsDemo.tsx             # Live settings preview
├── utils/
│   └── formatters.ts                # Formatting utilities
├── i18n/
│   └── locales/                     # Translation files
└── App.tsx                          # App with SettingsProvider
```

## Backend Integration

### Settings API Endpoints

- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update multiple settings
- `PATCH /api/settings/:setting` - Update specific setting
- `POST /api/settings/reset` - Reset to defaults
- `GET /api/settings/languages` - Get available languages
- `GET /api/settings/currencies` - Get available currencies

### Database Schema

```typescript
interface UserSettings {
  userId: string;
  language: string;
  theme: 'light' | 'dark' | 'auto';
  currency: string;
  timezone: string;
  notifications: {
    email: boolean;
    push: boolean;
    budgetAlerts: boolean;
    expenseReminders: boolean;
  };
  displaySettings: {
    dateFormat: string;
    numberFormat: string;
    showCurrencySymbol: boolean;
    defaultView: 'list' | 'grid' | 'chart';
  };
  privacySettings: {
    shareData: boolean;
    allowAnalytics: boolean;
  };
}
```

## Testing the Reactive Features

1. **Start the application**:
   ```bash
   cd backend && npm start
   cd client && npm start
   ```

2. **Navigate to Settings**:
   - Go to `/settings` in the browser

3. **Test Language Changes**:
   - Change the language dropdown
   - Watch all text update instantly
   - Navigate to other pages to see changes persist

4. **Test Currency Changes**:
   - Change the currency setting
   - Watch the SettingsDemo component update
   - Check expense lists for updated formatting

5. **Test Theme Changes**:
   - Switch between Light/Dark/Auto themes
   - Notice instant application without flicker
   - Refresh page to verify persistence

6. **Test Date/Number Formats**:
   - Change date format (MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD)
   - Change number format (1,234.56, 1.234,56, 1 234.56)
   - Watch all formatted values update immediately

## Performance Optimizations

1. **Memoized Formatters**: The `useFormattedSettings` hook memoizes formatting functions to prevent unnecessary re-renders
2. **Optimistic Updates**: Settings are updated in the UI immediately, then persisted to the backend
3. **Selective Re-renders**: Only components that consume specific settings re-render when those settings change
4. **Efficient State Management**: Redux provides efficient state updates and subscriptions

## Error Handling

1. **Network Errors**: Failed API calls revert the optimistic UI updates
2. **Validation Errors**: Backend validates settings before saving
3. **Fallback Values**: Default settings are used if loading fails
4. **User Feedback**: Loading states and error messages inform users of operation status

## Future Enhancements

1. **Advanced Timezone Support**: Full timezone conversion with daylight saving time
2. **Custom Themes**: User-defined color schemes
3. **Settings Import/Export**: Backup and restore settings
4. **Settings Sync**: Cross-device settings synchronization
5. **Performance Monitoring**: Track settings usage and performance impact

## Conclusion

The reactive settings system provides a seamless user experience with instant feedback and automatic persistence. The modular architecture makes it easy to add new settings and ensures all components stay in sync with user preferences.
