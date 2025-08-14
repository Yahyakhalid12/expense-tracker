import passport from 'passport';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';
import User from '../models/user';
import { config } from './env';
import { logger } from '../utils/logger';

// Serialize user for session
passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Validate presence of Google credentials
const areGoogleCredsValid =
  config.GOOGLE_CLIENT_ID &&
  config.GOOGLE_CLIENT_SECRET &&
  config.GOOGLE_CALLBACK_URL;

if (areGoogleCredsValid) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: config.GOOGLE_CLIENT_ID,
        clientSecret: config.GOOGLE_CLIENT_SECRET,
        callbackURL: config.GOOGLE_CALLBACK_URL
      },
      async (_accessToken, _refreshToken, profile: Profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase() || '';
          const avatar = profile.photos?.[0]?.value || '';

          logger.info(`🔍 Google OAuth callback for user: ${email}`);

          // Check if user exists by Google ID
          let user = await User.findOne({ googleId: profile.id });

          if (user) {
            user.lastLogin = new Date();
            await user.save();
            logger.info(`✅ Existing Google user logged in: ${user.email}`);
            return done(null, user);
          }

          // If email exists, try linking
          if (email) {
            user = await User.findOne({ email });

            if (user) {
              user.googleId = profile.id;
              user.googleEmail = email;
              user.avatar = avatar;
              user.authProvider = 'google';
              user.lastLogin = new Date();
              await user.save();

              logger.info(`🔗 Google account linked to existing user: ${user.email}`);
              return done(null, user);
            }
          }

          // Create new user
          const newUser = new User({
            name: profile.displayName || 'Google User',
            email,
            googleId: profile.id,
            googleEmail: email,
            avatar,
            authProvider: 'google',
            lastLogin: new Date()
          });

          const savedUser = await newUser.save();
          logger.info(`✅ New Google user created: ${savedUser.email}`);
          return done(null, savedUser);

        } catch (error) {
          logger.error('❌ Google OAuth error:', error);
          return done(error, undefined);
        }
      }
    )
  );

  logger.info('✅ Google OAuth strategy configured');
} else {
  logger.warn('⚠️ Google OAuth credentials not fully configured. OAuth login will not work.');
}


export default passport;
