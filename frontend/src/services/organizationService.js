import { api } from './api';

export const organizationService = {
  async getDashboard() {
    const { data } = await api.get('/organization/dashboard');
    return data;
  },

  async updateProfile(payload) {
    const { data } = await api.patch('/organization/profile', payload);
    return data;
  },
};
