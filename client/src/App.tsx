import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAppDispatch } from './hooks/useAppDispatch';
import { useAppSelector } from './hooks/useAppSelector';
import { loginSuccess, logout, setAuthLoading } from './features/auth/authSlice';
import { SettingsProvider } from './context/SettingsContext';

// Initialize i18n
import './i18n';

// Components
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import { FirstTimeSetup } from './components/FirstTimeSetup';
import Navbar from './components/ui/Navbar';

// Pages
import Home from './pages/Home';
import Login from './features/auth/Login';
import Signup from './features/auth/Signup';
import AuthCallback from './features/auth/AuthCallback';
import { SettingsPage } from './components/SettingsPage';
import AddExpense from './pages/AddExpense';
import AllExpenses from './pages/AllExpenses';
import ViewReports from './features/expenses/ViewReports';
import AdminDashboard from './components/admin/AdminDashboard';

// Styles
import './App.css';

function App() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading } = useAppSelector(state => state.auth);
  const [showFirstTimeSetup, setShowFirstTimeSetup] = useState(false);

  useEffect(() => {
    // Check for stored token on app load
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    console.log('🔍 App: Checking stored authentication data');
    console.log('🔍 App: storedToken:', storedToken ? 'exists' : 'not found');
    console.log('🔍 App: storedUser:', storedUser ? 'exists' : 'not found');

    if (storedToken && storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        console.log('🔍 App: Parsed user data:', userData);
        dispatch(loginSuccess(userData));

        // Check if user needs first-time setup
        if (userData && !userData.hasCompletedSetup) {
          setShowFirstTimeSetup(true);
        }
      } catch (error) {
        console.error('Failed to parse stored user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    } else {
      console.log('🔍 App: No stored authentication data found');
    }
    
    // Set loading to false after authentication check is complete
    dispatch(setAuthLoading(false));
  }, [dispatch]);

  useEffect(() => {
    // Check if user needs first-time setup
    if (user && !user.hasCompletedSetup) {
      setShowFirstTimeSetup(true);
    } else {
      setShowFirstTimeSetup(false);
    }
  }, [user]);

  const handleFirstTimeSetupComplete = () => {
    setShowFirstTimeSetup(false);
    // Refresh user data to get updated hasCompletedSetup status
    if (user) {
      const updatedUser = { ...user, hasCompletedSetup: true };
      dispatch(loginSuccess(updatedUser));
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const handleFirstTimeSetupSkip = () => {
      setShowFirstTimeSetup(false);
      // Mark setup as complete even if skipped
      if (user) {
        const updatedUser = { ...user, hasCompletedSetup: true };
        dispatch(loginSuccess(updatedUser));
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // Show first-time setup if user hasn't completed it
  if (showFirstTimeSetup && user) {
    return (
      <FirstTimeSetup
        onComplete={handleFirstTimeSetupComplete}
        onSkip={handleFirstTimeSetupSkip}
      />
    );
  }

  return (
    <ErrorBoundary>
      <SettingsProvider>
        <div className="App">
          <main className="min-h-screen bg-gray-50">
            {/* Show navbar only for authenticated users */}
            {user && <Navbar />}
            <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={user ? <Navigate to="/" replace /> : <Login onSwitchToSignup={() => navigate('/signup')} />} 
            />
            <Route 
              path="/signup" 
              element={user ? <Navigate to="/" replace /> : <Signup onSwitchToLogin={() => navigate('/login')} />} 
            />
            <Route 
              path="/auth/callback" 
              element={<AuthCallback />} 
            />

            {/* Protected Routes */}
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/home" 
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/add-expense" 
              element={
                <ProtectedRoute>
                  <AddExpense />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/expenses" 
              element={
                <ProtectedRoute>
                  <AllExpenses />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/view-reports" 
              element={
                <ProtectedRoute>
                  <ViewReports />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/settings" 
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
      </div>
      </SettingsProvider>
    </ErrorBoundary>
  );
}

export default App;
