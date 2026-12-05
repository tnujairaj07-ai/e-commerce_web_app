import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
} from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
    } catch {
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = async (credentials) => {
    const { token, user: loggedInUser } = await loginUser(credentials);
    localStorage.setItem('token', token);
    setUser(loggedInUser);
    toast.success(`Welcome back, ${loggedInUser.name}!`);
    return loggedInUser;
  };

  const register = async (payload) => {
    const { token, user: newUser } = await registerUser(payload);
    localStorage.setItem('token', token);
    setUser(newUser);
    toast.success('Account created successfully!');
    return newUser;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Ignore logout network error when clearing client session
    } finally {
      localStorage.removeItem('token');
      setUser(null);
      toast.success('Signed out');
    }
  };

  const updateProfile = async (payload) => {
    const updated = await updateUserProfile(payload);
    setUser(updated);
    toast.success('Profile updated');
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
