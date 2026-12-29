import api from './api';

export const inventoryService = {
  async getOverview(filter = 'all') {
    const res = await api.get('/inventory', { params: { filter } });
    return res.data;
  },

  async adjustStock(productId, payload) {
    const res = await api.patch(`/inventory/${productId}`, payload);
    return res.data;
  },
};
