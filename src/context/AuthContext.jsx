import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import {
  AUTH_EXPIRED_EVENT,
  clearSession,
  getStoredUser,
  getToken,
  saveSession,
} from '../services/api';
import { getTokenExpiry } from '../utils/jwt';

const AuthContext = createContext(null);

const EXPIRED_MESSAGE = 'Your session has expired. Please log in again.';

function loadStoredSession() {
  const token = getToken();
  const user = getStoredUser();
  if (!token || !user) return { user: null, expired: false };

  const exp = getTokenExpiry(token);
  if (exp && exp <= Date.now()) {
    clearSession();
    return { user: null, expired: true };
  }
  return { user, expired: false };
}

export function AuthProvider({ children }) {
  const [initial] = useState(loadStoredSession);
  const [user, setUser] = useState(initial.user);
  // While a stored session is being re-checked with the backend, routes wait.
  const [checking, setChecking] = useState(Boolean(initial.user));
  const [notice, setNotice] = useState(initial.expired ? EXPIRED_MESSAGE : '');

  const expireSession = useCallback(() => {
    clearSession();
    setUser(null);
    setNotice(EXPIRED_MESSAGE);
  }, []);

  // The Axios interceptor fires this when any protected call returns 401.
  useEffect(() => {
    window.addEventListener(AUTH_EXPIRED_EVENT, expireSession);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, expireSession);
  }, [expireSession]);

  // Re-validate a stored session on page load (role is read fresh from the database).
  useEffect(() => {
    if (!initial.user) return undefined;
    let cancelled = false;
    authService
      .me()
      .then((fresh) => {
        if (cancelled) return;
        saveSession(getToken(), fresh);
        setUser(fresh);
      })
      .catch(() => {
        /* 401 is handled by the interceptor; on a network error we keep the stored session */
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initial.user]);

  // Log out automatically at the moment the token expires.
  useEffect(() => {
    if (!user) return undefined;
    const exp = getTokenExpiry(getToken() || '');
    if (!exp) return undefined;
    const delay = Math.min(Math.max(exp - Date.now(), 0), 2 ** 31 - 1);
    const timer = setTimeout(expireSession, delay);
    return () => clearTimeout(timer);
  }, [user, expireSession]);

  const startSession = useCallback((data) => {
    saveSession(data.token, data.user);
    setNotice('');
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback(
    async (email, password) => startSession(await authService.login({ email, password })),
    [startSession],
  );

  const register = useCallback(
    async (name, email, password) => startSession(await authService.register({ name, email, password })),
    [startSession],
  );

  const logout = useCallback(() => {
    clearSession();
    setNotice('');
    setUser(null);
  }, []);

  const clearNotice = useCallback(() => setNotice(''), []);

  const value = useMemo(
    () => ({ user, checking, notice, clearNotice, login, register, logout }),
    [user, checking, notice, clearNotice, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
