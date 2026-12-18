import axios from 'axios';

export const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

export const TOKEN_KEY = 'shortlist.token';
export const USER_KEY = 'shortlist.user';
export const AUTH_EXPIRED_EVENT = 'auth:expired';

/* ---------- session storage helpers (wrapped: storage can be blocked) ---------- */
export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* storage unavailable: the session just won't survive a refresh */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    /* ignore */
  }
}

/* ---------- axios instance ---------- */
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const PUBLIC_PATHS = ['/api/auth/login', '/api/auth/register'];

// A 401 on a protected call means the token is expired/invalid: drop the session
// and tell the app (AuthContext listens) so the user is sent back to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isPublicCall = PUBLIC_PATHS.some((p) => url.startsWith(p));
    if (status === 401 && !isPublicCall && getToken()) {
      clearSession();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  },
);

/**
 * Turns any Axios error into a message that is safe to show to a user.
 * The backend returns errors as { status, detail }.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error?.response) {
    if (error?.code === 'ECONNABORTED') {
      return 'The server took too long to respond. Please try again.';
    }
    if (error?.request) {
      return `Cannot reach the server at ${BASE_URL}. Check your internet connection and make sure the backend is running.`;
    }
    return fallback;
  }

  const { status, data } = error.response;
  const detail = typeof data?.detail === 'string' && data.detail.trim() ? data.detail : null;

  switch (status) {
    case 400:
      return detail ? `Invalid input: ${detail}` : 'Some of the information you entered is invalid.';
    case 401:
      return detail || 'Your session has expired. Please log in again.';
    case 403:
      return 'You do not have permission to do this.';
    case 404:
      return detail || 'The requested item was not found.';
    case 409:
      return detail || 'This action conflicts with the current data.';
    default:
      return status >= 500 ? 'The server ran into a problem. Please try again shortly.' : detail || fallback;
  }
}

export default api;
