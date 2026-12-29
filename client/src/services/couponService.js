import api from './api';
import { FALLBACK_COUPONS } from '../data/catalog';

export const couponService = {
  async validateCoupon(code, subtotal) {
    try {
      const res = await api.post('/coupons/validate', { code, subtotal }, { timeout: 2500 });
      return res.data;
    } catch {
      const normalized = String(code || '').trim().toUpperCase();
      const match = FALLBACK_COUPONS.find((c) => c.code === normalized);
      if (!match) {
        throw new Error('Invalid coupon code. Try FRESH10 or WELCOME50.');
      }
      if (Number(subtotal) < match.minOrderAmount) {
        throw new Error(`Minimum order of ₹${match.minOrderAmount} required for ${match.code}.`);
      }
      return {
        success: true,
        message: `Coupon ${match.code} applied!`,
        data: match,
      };
    }
  },

  async getCoupons() {
    const res = await api.get('/coupons');
    return res.data;
  },

  async createCoupon(payload) {
    const res = await api.post('/coupons', payload);
    return res.data;
  },

  async updateCoupon(id, payload) {
    const res = await api.put(`/coupons/${id}`, payload);
    return res.data;
  },

  async deleteCoupon(id) {
    const res = await api.delete(`/coupons/${id}`);
    return res.data;
  },
};
