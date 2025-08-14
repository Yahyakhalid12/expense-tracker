import dotenv from 'dotenv';
dotenv.config();

interface Config {
  NODE_ENV: string;
  PORT: number;
  MONGODB_URI: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string | number; // Accepts "7d", "1h", 3600, etc.
  CORS_ORIGIN: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GOOGLE_CALLBACK_URL: string;
  FRONTEND_URL: string;
  BACKEND_URL: string;
}

// Determine the correct URLs based on environment
const getBackendUrl = (): string => {
  const port = process.env.PORT || '5000';
  const host = process.env.HOST || 'localhost';
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  return `${protocol}://${host}:${port}`;
};

const getFrontendUrl = (): string => {
  const frontendPort = process.env.FRONTEND_PORT || '3000';
  const host = process.env.HOST || 'localhost';
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  return `${protocol}://${host}:${frontendPort}`;
};

const getGoogleCallbackUrl = (): string => {
  const backendUrl = getBackendUrl();
  return `${backendUrl}/api/auth/google/callback`;
};

export const config: Config = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker',
  JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d', // Compatible with jsonwebtoken
  CORS_ORIGIN: process.env.CORS_ORIGIN || getFrontendUrl(),
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '50743366978-j5vb1382p3q2ob95smu32tpikrj71j6a.apps.googleusercontent.com',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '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',
  GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL || getGoogleCallbackUrl(),
  FRONTEND_URL: process.env.FRONTEND_URL || getFrontendUrl(),
  BACKEND_URL: process.env.BACKEND_URL || getBackendUrl(),
};

// Log configuration for debugging
if (config.NODE_ENV === 'development') {
  console.log('🔧 Configuration loaded:', {
    NODE_ENV: config.NODE_ENV,
    PORT: config.PORT,
    BACKEND_URL: config.BACKEND_URL,
    FRONTEND_URL: config.FRONTEND_URL,
    GOOGLE_CALLBACK_URL: config.GOOGLE_CALLBACK_URL,
    CORS_ORIGIN: config.CORS_ORIGIN
  });
}
