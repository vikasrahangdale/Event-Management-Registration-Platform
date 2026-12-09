import { api } from './api';

export const eventService = {
  async listPublicEvents() {
    const { data } = await api.get('/public/events');
    return data;
  },

  async getPublicEventBySlug(slug) {
    const { data } = await api.get(`/public/events/${slug}`);
    return data;
  },

  async registerParticipant(eventId, payload) {
    const { data } = await api.post(`/public/events/${eventId}/register`, payload);
    return data;
  },

  async getRegistrationConfirmation(registrationId) {
    const { data } = await api.get(`/public/registrations/${registrationId}`);
    return data;
  },

  async reportEvent(eventId, payload) {
    const { data } = await api.post(`/public/events/${eventId}/report`, payload);
    return data;
  },

  async createEvent(payload) {
    const { data } = await api.post('/events', payload);
    return data;
  },

  async updateEvent(id, payload) {
    const { data } = await api.patch(`/events/${id}`, payload);
    return data;
  },

  async deleteEvent(id) {
    await api.delete(`/events/${id}`);
  },
};
