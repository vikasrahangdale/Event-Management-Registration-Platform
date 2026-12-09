import { api } from './api';

export const adminService = {
  async getOverview() {
    const { data } = await api.get('/admin/overview');
    return data;
  },

  async toggleOrganizationStatus(orgId, status) {
    const { data } = await api.patch(`/admin/organizations/${orgId}/status`, { status });
    return data;
  },

  async takeDownEvent(eventId, reportId) {
    const { data } = await api.post(`/admin/events/${eventId}/takedown`, { reportId });
    return data;
  },

  async updateReportStatus(reportId, status) {
    const { data } = await api.patch(`/admin/reports/${reportId}`, { status });
    return data;
  },

  async updatePlatformSettings(settings) {
    const { data } = await api.patch('/admin/settings', settings);
    return data;
  },

  async resetDemoData() {
    const { data } = await api.post('/admin/reset');
    return data;
  },
};
