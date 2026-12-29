import api from './api';
import { FALLBACK_PRODUCTS } from '../data/catalog';

const filterFallbackProducts = (params = {}) => {
  let list = [...FALLBACK_PRODUCTS];

  if (params.category) {
    const cat = String(params.category).toLowerCase();
    list = list.filter(
      (p) =>
        p.category?.slug?.toLowerCase() === cat ||
        p.category?._id?.toLowerCase() === cat ||
        p.category?.name?.toLowerCase() === cat
    );
  }

  if (params.search) {
    const q = String(params.search).trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.category?.name && p.category.name.toLowerCase().includes(q)) ||
        (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)))
    );
  }

  if (params.featured === 'true' || params.featured === true) {
    list = list.filter((p) => p.isFeatured);
  }
  if (params.bestSeller === 'true' || params.bestSeller === true) {
    list = list.filter((p) => p.isBestSeller);
  }
  if (params.trending === 'true' || params.trending === true) {
    list = list.filter((p) => p.isTrending);
  }

  if (params.minPrice !== undefined && params.minPrice !== '') {
    list = list.filter((p) => p.sellingPrice >= Number(params.minPrice));
  }
  if (params.maxPrice !== undefined && params.maxPrice !== '') {
    list = list.filter((p) => p.sellingPrice <= Number(params.maxPrice));
  }

  switch (params.sort) {
    case 'price_asc':
      list.sort((a, b) => a.sellingPrice - b.sellingPrice);
      break;
    case 'price_desc':
      list.sort((a, b) => b.sellingPrice - a.sellingPrice);
      break;
    case 'name_asc':
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'name_desc':
      list.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case 'best_selling':
      list.sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0));
      break;
    default:
      break;
  }

  const total = list.length;
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Number(params.limit) || total || 12;
  const start = (page - 1) * limit;
  const sliced = list.slice(start, start + limit);

  return {
    success: true,
    data: sliced,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const productService = {
  async getProducts(params = {}) {
    try {
      const res = await api.get('/products', { params, timeout: 2500 });
      if (res.data?.data?.length) return res.data;
      return filterFallbackProducts(params);
    } catch {
      return filterFallbackProducts(params);
    }
  },

  async getAdminProducts(params = {}) {
    const res = await api.get('/products/admin', { params });
    return res.data;
  },

  async getProductById(idOrSlug) {
    try {
      const res = await api.get(`/products/${idOrSlug}`, { timeout: 2500 });
      if (res.data?.data) return res.data;
    } catch {
      // fall through to local catalog
    }
    const found = FALLBACK_PRODUCTS.find(
      (p) => p._id === idOrSlug || p.slug === idOrSlug
    );
    if (!found) {
      throw new Error('Product not found.');
    }
    const related = FALLBACK_PRODUCTS.filter(
      (p) => p.category?.slug === found.category?.slug && p._id !== found._id
    ).slice(0, 4);
    return { success: true, data: found, related };
  },

  async createProduct(formData) {
    const res = await api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async updateProduct(id, formData) {
    const res = await api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async deleteProduct(id) {
    const res = await api.delete(`/products/${id}`);
    return res.data;
  },
};
