const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,16}$/;

export const isEmail = (v) => EMAIL_RE.test(String(v).trim());
export const isPhone = (v) => PHONE_RE.test(String(v).trim());

// Mirrors the backend: password must be 8 to 64 characters.
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 64;
