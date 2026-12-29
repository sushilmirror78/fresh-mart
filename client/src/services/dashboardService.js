import api from './api';

export const dashboardService = {
  async getStats() {
    const res = await api.get('/dashboard/stats');
    return res.data;
  },

  async getSales(days = 14) {
    const res = await api.get('/dashboard/sales', { params: { days } });
    return res.data;
  },

  async getRecentOrders() {
    const res = await api.get('/dashboard/recent-orders');
    return res.data;
  },
};
