import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { loginSuccess } from './authSlice';
import apiService from '../../services/api';

// Simple JWT decoder (for client-side use only)
const decodeJWT = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    console.log('🔍 AuthCallback: Starting OAuth callback processing');
    console.log('🔍 AuthCallback: Search params:', Object.fromEntries(searchParams.entries()));
    
    const token = searchParams.get('token');
    const provider = searchParams.get('provider');
    const error = searchParams.get('error');

    console.log('🔍 AuthCallback: Token:', token ? 'Present' : 'Missing');
    console.log('🔍 AuthCallback: Provider:', provider);
    console.log('🔍 AuthCallback: Error:', error);

    if (error) {
      console.error('❌ OAuth error:', error);
      navigate('/login?error=oauth_failed');
      return;
    }

    if (token && provider) {
      console.log('✅ AuthCallback: Token and provider found, proceeding with authentication');
      
      // Store the token
      localStorage.setItem('token', token);
      console.log('✅ AuthCallback: Token stored in localStorage');
      
      // Set the token in the API service
      apiService.setToken(token);
      console.log('✅ AuthCallback: Token set in API service');
      
      // Try to decode token first to get basic user info
      const decodedToken = decodeJWT(token);
      console.log('🔍 AuthCallback: Decoded token:', decodedToken);
      
      // Fetch user profile from backend
      const fetchUserProfile = async () => {
        try {
          console.log('🔄 AuthCallback: Fetching user profile with token:', token);
          const response = await apiService.getProfile();
          console.log('✅ AuthCallback: Profile response:', response);
          
          if (response.data.success && response.data.user) {
            console.log('✅ AuthCallback: Profile fetch successful, dispatching login success');
            
            // Dispatch login success with user data
            dispatch(loginSuccess(response.data.user));
            console.log('✅ AuthCallback: Login success dispatched');
            
            // Store user in localStorage
            localStorage.setItem('user', JSON.stringify(response.data.user));
            console.log('✅ AuthCallback: User stored in localStorage');
            
            // Navigate to home
            console.log('🔄 AuthCallback: Navigating to /home');
            navigate('/home');
            console.log('✅ AuthCallback: Navigation to /home completed');
          } else {
            console.error('❌ AuthCallback: Profile fetch failed - no success or user data');
            console.error('❌ AuthCallback: Response details:', response);
            throw new Error('Failed to fetch user profile - no user data in response');
          }
        } catch (error: any) {
          console.error('❌ AuthCallback: Error fetching user profile:', error);
          console.error('❌ AuthCallback: Error details:', {
            message: error.message,
            stack: error.stack
          });
          
          // Fallback: Use decoded token data if available
          if (decodedToken && decodedToken.email) {
            console.log('🔄 AuthCallback: Using fallback user data from token');
            console.log('🔍 AuthCallback: Decoded token data:', decodedToken);
            
            const fallbackUser = {
              _id: decodedToken.id || 'temp-id',
              email: decodedToken.email,
              name: decodedToken.name || 'Google User',
              authProvider: 'google' as const,
              hasCompletedSetup: false,
              avatar: undefined,
              createdAt: new Date().toISOString(),
              lastLogin: new Date().toISOString()
            };
            
            console.log('🔍 AuthCallback: Fallback user object:', fallbackUser);
            
            // Dispatch login success with fallback user data
            dispatch(loginSuccess(fallbackUser));
            console.log('✅ AuthCallback: Fallback login success dispatched');
            
            // Store user in localStorage
            localStorage.setItem('user', JSON.stringify(fallbackUser));
            console.log('✅ AuthCallback: Fallback user stored in localStorage');
            
            // Navigate to home
            console.log('🔄 AuthCallback: Navigating to /home with fallback data');
            navigate('/home');
            console.log('✅ AuthCallback: Navigation to /home completed with fallback');
          } else {
            console.error('❌ AuthCallback: No fallback data available');
            console.error('❌ AuthCallback: Decoded token:', decodedToken);
            // Clear token if profile fetch fails
            localStorage.removeItem('token');
            navigate('/login?error=profile_fetch_failed');
          }
        }
      };

      fetchUserProfile();
    } else {
      console.error('❌ AuthCallback: No token or provider received');
      console.log('🔍 AuthCallback: Token present:', !!token);
      console.log('🔍 AuthCallback: Provider present:', !!provider);
      // No token received, redirect to login
      navigate('/login?error=oauth_failed');
    }
  }, [searchParams, navigate, dispatch]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Completing Sign In
          </h2>
          <p className="text-gray-600">
            Please wait while we complete your authentication...
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthCallback; 