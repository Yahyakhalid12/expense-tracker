# Google OAuth Setup Guide

This guide will help you set up Google OAuth authentication for the Expense Tracker application.

## Prerequisites

1. A Google account
2. Access to Google Cloud Console

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API (if not already enabled)

## Step 2: Configure OAuth Consent Screen

1. In Google Cloud Console, go to "APIs & Services" > "OAuth consent screen"
2. Choose "External" user type
3. Fill in the required information:
   - App name: "Expense Tracker"
   - User support email: Your email
   - Developer contact information: Your email
4. Add scopes:
   - `https://www.googleapis.com/auth/userinfo.profile`
   - `https://www.googleapis.com/auth/userinfo.email`
5. Add test users (your email) if in testing mode

## Step 3: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Choose "Web application"
4. Set the following:
   - Name: "Expense Tracker Web Client"
   - Authorized JavaScript origins:
     - `http://localhost:3000` (for development)
     - `https://yourdomain.com` (for production)
   - Authorized redirect URIs:
     - `http://localhost:5000/api/auth/google/callback` (for development)
     - `https://yourdomain.com/api/auth/google/callback` (for production)
5. Click "Create"
6. Copy the Client ID and Client Secret

## Step 4: Configure Environment Variables

Add the following to your `.env` file:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

## Step 5: Test the Integration

1. Start your backend server
2. Navigate to `http://localhost:5000/api/auth/google`
3. You should be redirected to Google's OAuth consent screen
4. After authorization, you'll be redirected back to your application

## Security Notes

- Keep your Client Secret secure and never commit it to version control
- Use environment variables for all sensitive configuration
- In production, use HTTPS for all OAuth endpoints
- Regularly rotate your OAuth credentials

## Troubleshooting

### Common Issues:

1. **"redirect_uri_mismatch" error**
   - Ensure the redirect URI in Google Console matches exactly with your callback URL
   - Check for trailing slashes or protocol mismatches

2. **"invalid_client" error**
   - Verify your Client ID and Client Secret are correct
   - Ensure the credentials are for a Web application, not other types

3. **"access_denied" error**
   - Check if the Google+ API is enabled
   - Verify the OAuth consent screen is properly configured

### Development vs Production:

- For development: Use `http://localhost:3000` and `http://localhost:5000`
- For production: Use your actual domain with HTTPS
- Update the redirect URIs in Google Console accordingly

## API Endpoints

- `GET /api/auth/google` - Initiate Google OAuth flow
- `GET /api/auth/google/callback` - Handle OAuth callback (automatically configured)

The OAuth flow will:
1. Redirect users to Google for authentication
2. Create or link user accounts automatically
3. Return a JWT token for API access
4. Redirect to your frontend with the token 