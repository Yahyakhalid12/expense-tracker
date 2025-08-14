import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { useAppSelector } from '../hooks/useAppSelector';
import { useSettings } from '../hooks/useSettings';
import { Settings } from '../types';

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

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettingsContext = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettingsContext must be used within a SettingsProvider');
  }
  return context;
};

interface SettingsProviderProps {
  children: React.ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const settingsHook = useSettings();
  const { settings, loading, error } = useAppSelector((state) => state.settings);

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    settings,
    loading,
    error,
    isSaving: settingsHook.isSaving,
    updateSetting: settingsHook.updateSetting,
    updateMultipleSettings: settingsHook.updateMultipleSettings,
    resetSettings: settingsHook.resetSettings,
    exportData: settingsHook.exportData,
    deleteAllData: settingsHook.deleteAllData,
  }), [settings, loading, error, settingsHook]);

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
};
