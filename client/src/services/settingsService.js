import api from './api';

export const settingsService = {
  async getSettings() {
    const res = await api.get('/settings');
    return res.data;
  },

  async updateSettings(payload) {
    const isFormData = payload instanceof FormData;
    const res = await api.put(
      '/settings',
      payload,
      isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
    );
    return res.data;
  },
};
