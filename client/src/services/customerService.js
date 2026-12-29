import api from './api';

export const customerService = {
  async getCustomers(params = {}) {
    const res = await api.get('/customers', { params });
    return res.data;
  },

  async getCustomerById(id) {
    const res = await api.get(`/customers/${id}`);
    return res.data;
  },
};
