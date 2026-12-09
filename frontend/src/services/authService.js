import { api, SESSION_STORAGE_KEY } from './api';

export const authService = {
  async loginOrganization(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(data));
    return data;
  },

  async signupOrganization(payload) {
    const { data } = await api.post('/auth/signup', payload);
    const session = { role: data.role, token: data.token, user: data.user };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    return data;
  },

  async loginAdmin(credentials) {
    const { data } = await api.post('/auth/admin/login', credentials);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(data));
    return data;
  },

  async requestPasswordReset(email) {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },

  async resetPassword(payload) {
    const { data } = await api.post('/auth/reset-password', payload);
    return data;
  },

  getStoredSession() {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveStoredSession(session) {
    if (!session) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  },

  logout() {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  },
};
