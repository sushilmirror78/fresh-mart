import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Bearer token if stored (in addition to HTTP-only cookie)
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('fm_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please check your connection.'
        : error.message || 'An unexpected error occurred.');

    const enhanced = new Error(message);
    enhanced.status = error.response?.status;
    enhanced.errors = error.response?.data?.errors || null;
    enhanced.original = error;
    return Promise.reject(enhanced);
  }
);

export default api;
