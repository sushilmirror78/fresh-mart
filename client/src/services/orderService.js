import api from './api';

export const orderService = {
  async createOrder(payload) {
    const res = await api.post('/orders', payload);
    return res.data;
  },

  async trackOrder(payload) {
    const res = await api.post('/orders/track', payload);
    return res.data;
  },

  async getOrders(params = {}) {
    const res = await api.get('/orders', { params });
    return res.data;
  },

  async getOrderById(id) {
    const res = await api.get(`/orders/${id}`);
    return res.data;
  },

  async updateOrderStatus(id, payload) {
    const res = await api.patch(`/orders/${id}/status`, payload);
    return res.data;
  },
};
