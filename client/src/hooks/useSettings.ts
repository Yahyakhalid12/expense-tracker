import { useEffect, useState, useCallback } from 'react';
import { useAppDispatch } from './useAppDispatch';
import { useAppSelector } from './useAppSelector';
import { updateSettings, setSettings, setLoading, setError } from '../features/settings/settingsSlice';
import { settingsAPI } from '../services/api';
import { Settings } from '../types';
import { useTranslation } from 'react-i18next';

export const useSettings = () => {
  const dispatch = useAppDispatch();
  const { settings, loading, error } = useAppSelector((state) => state.settings);
  const { i18n } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);

  // Load settings from backend on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        dispatch(setLoading(true));
        const response = await settingsAPI.get();
        
        if (response.data.success) {
          dispatch(setSettings(response.data.settings));
          
          // Apply language setting
          if (response.data.settings.language) {
            i18n.changeLanguage(response.data.settings.language);
          }
          
          // Apply theme setting
          if (response.data.settings.theme) {
            applyTheme(response.data.settings.theme);
          }
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
        dispatch(setError('Failed to load settings'));
      } finally {
        dispatch(setLoading(false));
      }
    };

    loadSettings();
  }, [dispatch, i18n]);

  // Apply theme to document
  const applyTheme = useCallback((theme: 'light' | 'dark' | 'auto') => {
    const root = document.documentElement;
    
    if (theme === 'auto') {
      // Check system preference
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.toggle('dark', systemTheme === 'dark');
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
  }, []);

  // Update a single setting
  const updateSetting = useCallback(async (key: string, value: any) => {
    try {
      setIsSaving(true);
      
      // Update local state immediately for instant UI feedback
      dispatch(updateSettings({ [key]: value }));
      
      // Apply immediate effects
      if (key === 'language') {
        i18n.changeLanguage(value);
      } else if (key === 'theme') {
        applyTheme(value);
      }
      
      // Save to backend
      const response = await settingsAPI.updateSpecific(key, value);
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to save setting');
      }
      
    } catch (error) {
      console.error('Failed to update setting:', error);
      dispatch(setError('Failed to save setting'));
      
      // Revert local state on error
      // Note: In a real app, you might want to show a toast notification here
    } finally {
      setIsSaving(false);
    }
  }, [dispatch, i18n, applyTheme]);

  // Update multiple settings at once
  const updateMultipleSettings = useCallback(async (updates: Partial<Settings>) => {
    try {
      setIsSaving(true);
      
      // Update local state immediately
      dispatch(updateSettings(updates));
      
      // Apply immediate effects
      if (updates.language) {
        i18n.changeLanguage(updates.language);
      }
      if (updates.theme) {
        applyTheme(updates.theme);
      }
      
      // Save to backend
      const response = await settingsAPI.update(updates);
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to save settings');
      }
      
    } catch (error) {
      console.error('Failed to update settings:', error);
      dispatch(setError('Failed to save settings'));
    } finally {
      setIsSaving(false);
    }
  }, [dispatch, i18n, applyTheme]);

  // Reset settings to defaults
  const resetSettings = useCallback(async () => {
    try {
      setIsSaving(true);
      const response = await settingsAPI.reset();
      
      if (response.data.success) {
        dispatch(setSettings(response.data.settings));
        
        // Apply default settings
        if (response.data.settings.language) {
          i18n.changeLanguage(response.data.settings.language);
        }
        if (response.data.settings.theme) {
          applyTheme(response.data.settings.theme);
        }
      }
    } catch (error) {
      console.error('Failed to reset settings:', error);
      dispatch(setError('Failed to reset settings'));
    } finally {
      setIsSaving(false);
    }
  }, [dispatch, i18n, applyTheme]);

  // Export data
  const exportData = useCallback(async () => {
    try {
      // This would typically call an API endpoint to get the user's data
      // For now, we'll just show a placeholder
      console.log('Exporting data...');
      
      // In a real implementation, you would:
      // 1. Call API to get user's expense data
      // 2. Convert to CSV format
      // 3. Create and download a file
      
      alert('Export functionality would be implemented here');
    } catch (error) {
      console.error('Failed to export data:', error);
    }
  }, []);

  // Delete all data
  const deleteAllData = useCallback(async () => {
    try {
      // This would typically call an API endpoint to delete the user's data
      // For now, we'll just show a placeholder
      console.log('Deleting all data...');
      
      // In a real implementation, you would:
      // 1. Call API to delete user's data
      // 2. Clear local storage
      // 3. Redirect to login or registration
      
      alert('Delete functionality would be implemented here');
    } catch (error) {
      console.error('Failed to delete data:', error);
    }
  }, []);

  return {
    settings,
    loading,
    error,
    isSaving,
    updateSetting,
    updateMultipleSettings,
    resetSettings,
    exportData,
    deleteAllData,
  };
};
