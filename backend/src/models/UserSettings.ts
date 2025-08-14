import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IUserSettings extends Document {
  _id: string;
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
  createdAt: Date;
  updatedAt: Date;
}

const userSettingsSchema = new Schema<IUserSettings>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      unique: true,
      ref: 'User'
    },
    language: {
      type: String,
      default: 'en',
      enum: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko', 'ar', 'hi', 'ur']
    },
    theme: {
      type: String,
      default: 'light',
      enum: ['light', 'dark', 'auto']
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'INR', 'PKR']
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      },
      budgetAlerts: {
        type: Boolean,
        default: true
      },
      expenseReminders: {
        type: Boolean,
        default: true
      }
    },
    displaySettings: {
      dateFormat: {
        type: String,
        default: 'MM/DD/YYYY',
        enum: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']
      },
      numberFormat: {
        type: String,
        default: '1,234.56',
        enum: ['1,234.56', '1.234,56', '1 234.56']
      },
      showCurrencySymbol: {
        type: Boolean,
        default: true
      },
      defaultView: {
        type: String,
        default: 'list',
        enum: ['list', 'grid', 'chart']
      }
    },
    privacySettings: {
      shareData: {
        type: Boolean,
        default: false
      },
      allowAnalytics: {
        type: Boolean,
        default: true
      }
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Index for efficient queries
userSettingsSchema.index({ userId: 1 });

const UserSettings: Model<IUserSettings> = mongoose.model<IUserSettings>('UserSettings', userSettingsSchema);
export default UserSettings;
