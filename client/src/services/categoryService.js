import api from './api';
import { FALLBACK_CATEGORIES } from '../data/catalog';

export const categoryService = {
  async getCategories() {
    try {
      const res = await api.get('/categories', { timeout: 2500 });
      if (res.data?.data?.length) return res.data;
      return { success: true, data: FALLBACK_CATEGORIES };
    } catch {
      return { success: true, data: FALLBACK_CATEGORIES };
    }
  },

  async getAdminCategories() {
    const res = await api.get('/categories/admin');
    return res.data;
  },

  async createCategory(formData) {
    const res = await api.post('/categories', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async updateCategory(id, formData) {
    const res = await api.put(`/categories/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async deleteCategory(id, reassignTo = '') {
    const res = await api.delete(`/categories/${id}`, {
      params: reassignTo ? { reassignTo } : undefined,
    });
    return res.data;
  },
};
