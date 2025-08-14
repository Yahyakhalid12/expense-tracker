import mongoose, { Document, Schema, Model } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  password?: string;
  isActive: boolean;
  lastLogin?: Date;
  loginAttempts: number;
  lockUntil?: Date;
  googleId?: string;
  googleEmail?: string;
  avatar?: string;
  authProvider: 'local' | 'google';
  hasCompletedSetup: boolean;
  role?: 'user' | 'admin' | 'superadmin';
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  incLoginAttempts(): Promise<void>;
  resetLoginAttempts(): Promise<void>;
  isLocked?: boolean;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email',
      ],
    },
    password: {
      type: String,
      required: function () {
        return this.authProvider === 'local';
      },
      minlength: [6, 'Password must be at least 6 characters long'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
    },
    googleId: {
      type: String,
      sparse: true,
      unique: true,
    },
    googleEmail: {
      type: String,
      lowercase: true,
      trim: true,
    },
    avatar: {
      type: String,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    hasCompletedSetup: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin', 'superadmin'],
      default: 'user',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.password;
        delete ret.loginAttempts;
        delete ret.lockUntil;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Only add indexes that aren't already defined in the schema
userSchema.index({ isActive: 1 });
userSchema.index({ authProvider: 1 });
userSchema.index({ hasCompletedSetup: 1 });

userSchema.pre<IUser>('save', async function (next) {
  if (!this.isModified('password') || this.authProvider !== 'local') {
    return next();
  }

  try {
    const saltRounds = 12;
    this.password = await bcrypt.hash(this.password!, saltRounds);
    next();
  } catch (err) {
    next(err as Error);
  }
});

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  if (this.authProvider !== 'local' || !this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.incLoginAttempts = async function (): Promise<void> {
  if (this.authProvider !== 'local') return;

  const isLockExpired = this.lockUntil && this.lockUntil < new Date();

  if (isLockExpired) {
    await this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 },
    });
  } else {
    const updates: any = { $inc: { loginAttempts: 1 } };

    if ((this.loginAttempts || 0) + 1 >= 10 && !this.isLocked) {
      updates.$set = {
        lockUntil: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes instead of 2 hours
      };
    }

    await this.updateOne(updates);
  }
};

userSchema.methods.resetLoginAttempts = async function (): Promise<void> {
  await this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 },
  });
};

userSchema.virtual('isLocked').get(function (this: IUser) {
  return !!(this.lockUntil && this.lockUntil > new Date());
});

const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);
export default User;
