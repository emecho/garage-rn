import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, clearSessionToken, readSessionToken, saveSessionToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const acceptSession = useCallback(async (session) => {
    if (!session.user || session.user.role !== 'garage') {
      try {
        await apiRequest('/api/auth/logout', session.token, { method: 'POST' });
      } catch (error) {
        throw new Error(`Only garage accounts can access the workshop app. The rejected session could not be revoked: ${error.message}`);
      }
      throw new Error('Only garage accounts can access the workshop app.');
    }
    await saveSessionToken(session.token);
    setToken(session.token);
    setUser(session.user);
    setLoadError('');
    return session.user;
  }, []);

  useEffect(() => {
    let active = true;
    readSessionToken()
      .then(async (savedToken) => {
        if (!savedToken) {
          try {
            const session = await apiRequest('/api/auth/dev-session?role=garage', null);
            if (active) await acceptSession(session);
          } catch (error) {
            if (error.status !== 404) throw error;
          }
          return;
        }
        const profile = await apiRequest('/api/auth/me', savedToken);
        if (profile.role !== 'garage') throw new Error('Only garage accounts can access the workshop app.');
        if (active) {
          setToken(savedToken);
          setUser(profile);
        }
      })
      .catch(async (error) => {
        if (error.status === 401 || error.message === 'Only garage accounts can access the workshop app.') {
          await clearSessionToken();
        } else if (active) {
          setLoadError(error.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [acceptSession]);

  const signIn = useCallback(async (email, password) => {
    const session = await apiRequest('/api/auth/login', null, {
      method: 'POST',
      body: { email, password },
    });
    return acceptSession(session);
  }, [acceptSession]);

  const refreshProfile = useCallback(async () => {
    if (!token) return null;
    const profile = await apiRequest('/api/auth/me', token);
    setUser(profile);
    return profile;
  }, [token]);

  const registerGarage = useCallback(async (details) => {
    const session = await apiRequest('/api/auth/register/garage', null, {
      method: 'POST',
      body: details,
    });
    return acceptSession(session);
  }, [acceptSession]);

  const signOut = useCallback(async () => {
    const currentToken = token;
    try {
      if (currentToken) await apiRequest('/api/auth/logout', currentToken, { method: 'POST' });
    } finally {
      await clearSessionToken();
      setToken(null);
      setUser(null);
      setLoadError('');
    }
  }, [token]);

  const value = useMemo(() => ({
    user,
    token,
    loading,
    loadError,
    signIn,
    registerGarage,
    signOut,
    refreshProfile,
  }), [user, token, loading, loadError, signIn, registerGarage, signOut, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
