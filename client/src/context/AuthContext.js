/**
 * context/AuthContext.js — Authentication Context
 * Manages user state, JWT token, login/logout/register
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import toast from 'react-hot-toast';

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ─── Reducer ──────────────────────────────────────────────────────────────────
const initialState = {
  user:    null,
  token:   localStorage.getItem('token') || null,
  loading: true,   // true while we check for an existing session
  error:   null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_LOADING':
      return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, loading: false, user: action.payload.user, token: action.payload.token, error: null };
    case 'AUTH_FAIL':
      return { ...state, loading: false, error: action.payload };
    case 'AUTH_LOGOUT':
      return { ...initialState, loading: false, token: null };
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
};

// ─── Provider ─────────────────────────────────────────────────────────────────
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // ── On mount: load existing session from token ────────────────────────────
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        dispatch({ type: 'AUTH_FAIL', payload: null });
        return;
      }
      try {
        // Check if admin bypass user stored
        const adminUser = localStorage.getItem('adminUser');
        if (adminUser) {
          const user = JSON.parse(adminUser);
          dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });
          return;
        }
        const { data } = await authService.getMe();
        dispatch({ type: 'AUTH_SUCCESS', payload: { user: data.user, token } });
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('adminUser');
        dispatch({ type: 'AUTH_FAIL', payload: null });
      }
    };
    loadUser();
  }, []);

  // ── Register ──────────────────────────────────────────────────────────────
  const register = useCallback(async (formData, method = 'email') => {
    dispatch({ type: 'AUTH_LOADING' });
    try {
      let data;
      if (method === 'google') {
        ({ data } = await authService.loginWithGoogle());
      } else {
        ({ data } = await authService.register(formData));
      }
      localStorage.setItem('token', data.token);
      dispatch({ type: 'AUTH_SUCCESS', payload: { user: data.user, token: data.token } });
      toast.success(`Welcome, ${data.user.name}!`);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      dispatch({ type: 'AUTH_FAIL', payload: msg });
      toast.error(msg);
      return { success: false, message: msg };
    }
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password, method = 'email', bypassUser = null, bypassToken = null) => {
    dispatch({ type: 'AUTH_LOADING' });
    try {
      let data;

      // Admin bypass — no Firebase call needed
      if (method === 'bypass' && bypassUser && bypassToken) {
        data = { user: bypassUser, token: bypassToken };
      } else if (method === 'google') {
        ({ data } = await authService.loginWithGoogle());
      } else {
        ({ data } = await authService.login({ email, password }));
      }

      localStorage.setItem('token', data.token);
      dispatch({ type: 'AUTH_SUCCESS', payload: { user: data.user, token: data.token } });
      if (method !== 'bypass') toast.success(`Welcome back, ${data.user.name}!`);
      return { success: true, role: data.user.role };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      dispatch({ type: 'AUTH_FAIL', payload: msg });
      toast.error(msg);
      return { success: false, message: msg };
    }
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('uid');
    localStorage.removeItem('adminUser');
    dispatch({ type: 'AUTH_LOGOUT' });
    toast.success('Logged out successfully');
  }, []);

  // ── Update local user data (after profile edit) ───────────────────────────
  const updateUser = useCallback((userData) => {
    dispatch({ type: 'UPDATE_USER', payload: userData });
  }, []);

  // ── Refresh user from API ─────────────────────────────────────────────────
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authService.getMe();
      dispatch({ type: 'UPDATE_USER', payload: data.user });
    } catch { /* silent */ }
  }, []);

  const clearError = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []);

  const value = {
    user:         state.user,
    token:        state.token,
    loading:      state.loading,
    error:        state.error,
    isAuth:       !!state.user,
    isAdmin:      state.user?.role === 'admin',
    register,
    login,
    logout,
    updateUser,
    refreshUser,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
