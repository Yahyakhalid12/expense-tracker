import { Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import passport from 'passport';
import bcrypt from 'bcryptjs';
import User, { IUser } from '../models/user';
import { config } from '../config/env';
import { logger } from '../utils/logger';

// Utility function to generate JWT
const generateToken = (userId: string, email: string): string => {
  const options: SignOptions = {
    expiresIn: config.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  return jwt.sign({ id: userId, email }, config.JWT_SECRET as string, options);
};

// @desc Register new user
// @route POST /api/auth/register
// @access Public
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    logger.info(`🔍 Registration attempt for email: ${email}`);

    // Validate required fields
    if (!name || !email || !password) {
      logger.warn('❌ Registration failed: Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      logger.warn(`❌ Registration failed: User already exists for email: ${email}`);
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create new user (password will be hashed by the User model's pre-save hook)
    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password, // Plain password - will be hashed by pre-save hook
      authProvider: 'local'
    });

    const savedUser = await newUser.save();

    // Generate token
    const token = generateToken(savedUser._id.toString(), savedUser.email);

    logger.info(`✅ New user registered successfully: ${savedUser.email}`);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        avatar: savedUser.avatar,
        authProvider: savedUser.authProvider,
        hasCompletedSetup: savedUser.hasCompletedSetup
      }
    });
  } catch (error) {
    logger.error('❌ Registration error:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Internal server error during registration';
    
    if (error instanceof Error) {
      if (error.message.includes('MongoServerError')) {
        if (error.message.includes('duplicate key error')) {
          errorMessage = 'User with this email already exists';
        } else if (error.message.includes('connection')) {
          errorMessage = 'Database connection error. Please try again.';
        }
      } else if (error.message.includes('validation failed')) {
        errorMessage = 'Invalid user data provided';
      } else if (error.message.includes('MONGODB_URI')) {
        errorMessage = 'Database configuration error. Please check server setup.';
      }
    }
    
    res.status(500).json({
      success: false,
      message: errorMessage
    });
  }
};

// @desc Login user
// @route POST /api/auth/login
// @access Public
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    logger.info(`🔍 Login attempt for email: ${email}`);

    // Validate required fields
    if (!email || !password) {
      logger.warn('❌ Login failed: Missing email or password');
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      logger.warn(`❌ Login failed: User not found for email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    logger.info(`🔍 User found: ${user.email}, authProvider: ${user.authProvider}`);

    // Check if user has password (for OAuth users)
    if (!user.password) {
      logger.warn(`❌ Login failed: User ${user.email} has no password (OAuth user)`);
      return res.status(401).json({
        success: false,
        message: 'Please sign in with Google'
      });
    }

    // Check if account is locked
    if (user.isLocked) {
      logger.warn(`❌ Login failed: Account locked for user: ${user.email}`);
      
      // Calculate remaining lock time
      const lockTime = user.lockUntil ? new Date(user.lockUntil) : new Date();
      const now = new Date();
      const remainingMinutes = Math.ceil((lockTime.getTime() - now.getTime()) / (1000 * 60));
      
      return res.status(423).json({
        success: false,
        message: `Account is temporarily locked. Please try again in ${remainingMinutes} minutes or use the unlock feature.`
      });
    }

    // Verify password using the model's method
    logger.info(`🔍 Verifying password for user: ${user.email}`);
    const isPasswordValid = await user.comparePassword(password);
    logger.info(`🔍 Password verification result: ${isPasswordValid}`);
    
    if (!isPasswordValid) {
      logger.warn(`❌ Login failed: Invalid password for user: ${user.email}`);
      
      // Increment login attempts
      await user.incLoginAttempts();
      
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    logger.info(`✅ Password verified successfully for user: ${user.email}`);

    // Reset login attempts on successful login
    await user.resetLoginAttempts();

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id.toString(), user.email);

    logger.info(`✅ User logged in successfully: ${user.email}`);

    // Return complete user data
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      authProvider: user.authProvider,
      hasCompletedSetup: user.hasCompletedSetup,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin
    };

    logger.info(`✅ Returning user data:`, userData);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userData
    });
  } catch (error) {
    logger.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during login'
    });
  }
};

// @desc Google OAuth initiation
// @route GET /api/auth/google
// @access Public
export const googleAuth = passport.authenticate('google', {
  scope: ['profile', 'email']
});

// @desc Google OAuth callback
// @route GET /api/auth/google/callback
// @access Public
export const googleAuthCallback = passport.authenticate('google', {
  failureRedirect: `${config.CORS_ORIGIN}/login?error=oauth_failed`,
  session: false
}, (req: Request, res: Response) => {
  logger.info('🔍 Google OAuth callback handler started');
  logger.info('🔍 Request user:', req.user);
  
  const user = req.user as IUser;

  if (!user) {
    logger.error('❌ Google callback failed: No user found');
    return res.redirect(`${config.CORS_ORIGIN}/login?error=oauth_failed`);
  }

  logger.info(`✅ Google callback successful for user: ${user.email}`);
  logger.info(`✅ User ID: ${user._id}`);
  logger.info(`✅ User authProvider: ${user.authProvider}`);
  logger.info(`✅ User googleId: ${user.googleId}`);

  const token = generateToken(user._id.toString(), user.email);
  logger.info(`✅ Token generated for user: ${user.email}`);
  logger.info(`✅ Token length: ${token.length}`);

  // Redirect to frontend with token and setup status
  const redirectUrl = `${config.CORS_ORIGIN}/auth/callback?token=${token}&provider=google&hasCompletedSetup=${user.hasCompletedSetup}`;
  logger.info(`🔄 Redirecting to: ${redirectUrl}`);
  
  res.redirect(redirectUrl);
});

// @desc List all users (for debugging only - remove in production)
// @route GET /api/auth/users
// @access Public (for development only)
export const listUsers = async (req: Request, res: Response) => {
  try {
    logger.info('🔍 Listing all users for debugging');
    
    const users = await User.find({}).select('-password -loginAttempts -lockUntil');
    
    logger.info(`✅ Found ${users.length} users in database`);
    
    res.json({
      success: true,
      count: users.length,
      users: users.map(user => ({
        id: user._id,
        name: user.name,
        email: user.email,
        authProvider: user.authProvider,
        googleId: user.googleId,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }))
    });
  } catch (error) {
    logger.error('❌ Error listing users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// @desc Unlock user account (for development/testing)
// @route POST /api/auth/unlock
// @access Public (for development only)
export const unlockAccount = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Reset login attempts and unlock account
    await user.resetLoginAttempts();
    
    logger.info(`✅ Account unlocked for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Account unlocked successfully'
    });
  } catch (error) {
    logger.error('❌ Error unlocking account:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// @desc Test endpoint (no auth required)
// @route GET /api/auth/test
// @access Public
export const testAuth = async (req: Request, res: Response) => {
  try {
    logger.info('🔍 Test endpoint called');
    res.json({
      success: true,
      message: 'Backend is working correctly',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('❌ Test endpoint error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// @desc Get user profile
// @route GET /api/auth/profile
// @access Private
export const getProfile = async (req: Request, res: Response) => {
  try {
    logger.info('🔍 getProfile: Request received');
    logger.info('🔍 getProfile: Headers:', req.headers);
    
    const user = req.user as IUser;
    logger.info('🔍 getProfile: User from request:', user ? 'Present' : 'Missing');
    
    if (!user) {
      logger.error('❌ getProfile: No user found in request');
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    logger.info(`✅ getProfile: User found - ${user.email}, ID: ${user._id}`);

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        authProvider: user.authProvider,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }
    });
    
    logger.info('✅ getProfile: Response sent successfully');
  } catch (error) {
    logger.error('❌ Error fetching profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// @desc Update user profile
// @route PUT /api/auth/profile
// @access Private
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { name, avatar } = req.body;
    const user = req.user as IUser;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // Update fields
    if (name) user.name = name;
    if (avatar) user.avatar = avatar;

    await user.save();

    logger.info(`✅ Profile updated for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        authProvider: user.authProvider
      }
    });
  } catch (error) {
    logger.error('❌ Error updating profile:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// @desc Change password
// @route PUT /api/auth/change-password
// @access Private
export const changePassword = async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = req.user as IUser;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    // Check if user has password (for OAuth users)
    if (!user.password) {
      return res.status(400).json({
        success: false,
        message: 'Password change not available for OAuth users'
      });
    }

    // Validate current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    user.password = hashedNewPassword;
    await user.save();

    logger.info(`✅ Password changed for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    logger.error('❌ Error changing password:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// @desc Get Current Logged-in User (alias for getProfile)
// @route GET /api/auth/me
// @access Private
export const getMe = async (req: Request, res: Response) => {
  return getProfile(req, res);
};
