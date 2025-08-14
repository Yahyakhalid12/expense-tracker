import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Settings, SettingsState, NotificationSettings } from "../../types";

const initialState: SettingsState = {
  settings: {
    currency: 'USD',
    theme: 'light',
    notifications: {
      email: true,
      push: true,
      budgetAlerts: true,
      expenseReminders: true
    },
    language: 'en',
    timezone: 'UTC',
    displaySettings: {
      dateFormat: 'MM/DD/YYYY',
      numberFormat: 'en-US',
      showCurrencySymbol: true,
      defaultView: 'list'
    },
    privacySettings: {
      shareData: false,
      allowAnalytics: true
    }
  },
  loading: false,
  error: null,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    updateSettings: (state, action: PayloadAction<Partial<Settings>>) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    setSettings: (state, action: PayloadAction<Settings>) => {
      state.settings = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    resetSettings: (state) => {
      state.settings = initialState.settings;
    },
  },
});

export const { 
  updateSettings, 
  setSettings, 
  setLoading, 
  setError, 
  resetSettings 
} = settingsSlice.actions;

export default settingsSlice.reducer; 