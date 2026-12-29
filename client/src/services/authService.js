import api from './api';

export const authService = {
  async login(credentials) {
    const res = await api.post('/auth/login', credentials);
    if (res.data?.data?.token) {
      sessionStorage.setItem('fm_admin_token', res.data.data.token);
    }
    return res.data;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      sessionStorage.removeItem('fm_admin_token');
    }
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },
};
