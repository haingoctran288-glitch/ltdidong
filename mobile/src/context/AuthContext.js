import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient, { TOKEN_KEY, USER_KEY } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bootstrapSession();
  }, []);

  async function bootstrapSession() {
    try {
      const savedToken = await AsyncStorage.getItem(TOKEN_KEY);
      const savedUser = await AsyncStorage.getItem(USER_KEY);
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        try {
          const res = await apiClient.get('/auth/me');
          setUser(res.data);
          await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.data));
        } catch (err) {
          if (err?.response?.status === 401 || err?.response?.status === 403) {
            await clearSession();
          }
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function clearSession() {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
    setToken(null);
    setUser(null);
  }

  async function login(identifier, password) {
    const res = await apiClient.post('/auth/login', { identifier, password });
    const { accessToken, user: profile } = res.data;
    await AsyncStorage.setItem(TOKEN_KEY, accessToken);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(profile));
    setToken(accessToken);
    setUser(profile);
    return profile;
  }

  async function register(payload) {
    const res = await apiClient.post('/auth/register', payload);
    return res.data;
  }

  async function logout() {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    }
    await clearSession();
  }

  async function refreshProfile() {
    const res = await apiClient.get('/auth/me');
    setUser(res.data);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.data));
    return res.data;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
