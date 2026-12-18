import api from './api';

// Both register and login return { token, user: { id, name, email, role } }.
export const authService = {
  // The backend has no role field on register: it always creates a RECRUITER.
  async register({ name, email, password }) {
    const { data } = await api.post('/api/auth/register', { name, email, password });
    return data;
  },

  async login({ email, password }) {
    const { data } = await api.post('/api/auth/login', { email, password });
    return data;
  },

  // Returns the user object { id, name, email, role }.
  async me() {
    const { data } = await api.get('/api/auth/me');
    return data;
  },
};
