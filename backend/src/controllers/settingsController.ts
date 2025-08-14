import { Request, Response } from 'express';
import UserSettings, { IUserSettings } from '../models/UserSettings';
import User from '../models/user';
import { logger } from '../utils/logger';

// @desc Get user settings
// @route GET /api/settings
// @access Private
export const getUserSettings = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;

    logger.info(`🔍 Fetching settings for user: ${userId}`);

    let settings = await UserSettings.findOne({ userId });

    // Create default settings if none exist
    if (!settings) {
      settings = new UserSettings({ userId });
      await settings.save();
      logger.info(`✅ Created default settings for user: ${userId}`);
    }

    logger.info(`✅ Settings retrieved for user: ${userId}`);

    res.json({
      success: true,
      settings
    });

  } catch (error) {
    logger.error('❌ Error fetching user settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching settings'
    });
  }
};

// @desc Update user settings
// @route PUT /api/settings
// @access Private
export const updateUserSettings = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const {
      language,
      theme,
      currency,
      timezone,
      notifications,
      displaySettings,
      privacySettings
    } = req.body;

    logger.info(`🔍 Updating settings for user: ${userId}`);

    const updateData: Partial<IUserSettings> = {};

    // Only update fields that are provided
    if (language !== undefined) updateData.language = language;
    if (theme !== undefined) updateData.theme = theme;
    if (currency !== undefined) updateData.currency = currency;
    if (timezone !== undefined) updateData.timezone = timezone;
    if (notifications !== undefined) updateData.notifications = notifications;
    if (displaySettings !== undefined) updateData.displaySettings = displaySettings;
    if (privacySettings !== undefined) updateData.privacySettings = privacySettings;

    const settings = await UserSettings.findOneAndUpdate(
      { userId },
      { $set: updateData },
      { new: true, upsert: true }
    );

    logger.info(`✅ Settings updated for user: ${userId}`);

    res.json({
      success: true,
      message: 'Settings updated successfully',
      settings
    });

  } catch (error) {
    logger.error('❌ Error updating user settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while updating settings'
    });
  }
};

// @desc Update specific setting
// @route PATCH /api/settings/:setting
// @access Private
export const updateSpecificSetting = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const { setting } = req.params;
    const { value } = req.body;

    logger.info(`🔍 Updating ${setting} for user: ${userId}`);

    if (value === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Value is required'
      });
    }

    const updateData: any = {};
    updateData[setting] = value;

    const settings = await UserSettings.findOneAndUpdate(
      { userId },
      { $set: updateData },
      { new: true, upsert: true }
    );

    logger.info(`✅ ${setting} updated for user: ${userId}`);

    res.json({
      success: true,
      message: `${setting} updated successfully`,
      settings
    });

  } catch (error) {
    logger.error('❌ Error updating specific setting:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while updating setting'
    });
  }
};

// @desc Complete user setup
// @route POST /api/settings/complete-setup
// @access Private
export const completeUserSetup = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const { hasBudget } = req.body;

    logger.info(`🔍 Completing setup for user: ${userId}`);

    // Update user's setup completion status
    await User.findByIdAndUpdate(userId, {
      hasCompletedSetup: true
    });

    // Create or update user settings
    await UserSettings.findOneAndUpdate(
      { userId },
      { $setOnInsert: { userId } },
      { upsert: true }
    );

    logger.info(`✅ Setup completed for user: ${userId}`);

    res.json({
      success: true,
      message: 'Setup completed successfully',
      hasCompletedSetup: true,
      hasBudget: hasBudget || false
    });

  } catch (error) {
    logger.error('❌ Error completing user setup:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while completing setup'
    });
  }
};

// @desc Get available languages
// @route GET /api/settings/languages
// @access Public
export const getAvailableLanguages = async (req: Request, res: Response) => {
  try {
    const languages = [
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
      { code: 'ur', name: 'Urdu', nativeName: 'اردو' }
    ];

    res.json({
      success: true,
      languages
    });

  } catch (error) {
    logger.error('❌ Error fetching languages:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching languages'
    });
  }
};

// @desc Get available currencies
// @route GET /api/settings/currencies
// @access Public
export const getAvailableCurrencies = async (req: Request, res: Response) => {
  try {
    const currencies = [
      { code: 'USD', name: 'US Dollar', symbol: '$' },
      { code: 'EUR', name: 'Euro', symbol: '€' },
      { code: 'GBP', name: 'British Pound', symbol: '£' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
      { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨' }
    ];

    res.json({
      success: true,
      currencies
    });

  } catch (error) {
    logger.error('❌ Error fetching currencies:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching currencies'
    });
  }
};

// @desc Reset settings to default
// @route POST /api/settings/reset
// @access Private
export const resetSettings = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;

    logger.info(`🔍 Resetting settings for user: ${userId}`);

    const defaultSettings = new UserSettings({ userId });
    await UserSettings.findOneAndUpdate(
      { userId },
      defaultSettings.toObject(),
      { upsert: true, new: true }
    );

    logger.info(`✅ Settings reset for user: ${userId}`);

    res.json({
      success: true,
      message: 'Settings reset to default successfully',
      settings: defaultSettings
    });

  } catch (error) {
    logger.error('❌ Error resetting settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while resetting settings'
    });
  }
};
