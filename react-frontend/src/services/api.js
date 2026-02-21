import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE,
});

// Request interceptor to add token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
      toast.error('لطفا دوباره وارد شوید');
    }
    
    const message = error.response?.data?.detail || 
                   error.response?.data?.non_field_errors?.[0] ||
                   'خطایی رخ داد';
    
    toast.error(message);
    return Promise.reject(error);
  }
);

export const auth = {
  login: (username, password) => 
    api.post('/auth/token/', { username, password }),
    
  register: (userData) => 
    api.post('/auth/register/', userData),
    
  logout: () => 
    api.post('/auth/logout/'),
};

export const restaurants = {
  getAll: () => api.get('/restaurants/'),
  getOne: (id) => api.get(`/restaurants/${id}/`),
  create: (data) => api.post('/restaurants/', data),
  update: (id, data) => api.patch(`/restaurants/${id}/`, data),
};

export const foods = {
  getAll: (restaurantId) => 
    api.get('/foods/', { params: restaurantId ? { restaurant: restaurantId } : {} }),
  getOne: (id) => api.get(`/foods/${id}/`),
  create: (data) => api.post('/foods/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, data) => api.patch(`/foods/${id}/`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  remove: (id) => api.delete(`/foods/${id}/`),
};

export const categories = {
  getAll: () => api.get('/categories/'),
  create: (data) => api.post('/categories/', data),
};

export const restaurantManager = {
  getOrders: () => api.get('/restaurant/orders/'),
  changeOrderStatus: (id, status) => api.post(`/restaurant/orders/${id}/change_status/`, { status }),
};

export const orders = {
  create: (data) => api.post('/orders/', data),
  getAll: () => api.get('/orders/'),
  getOne: (id) => api.get(`/orders/${id}/`),
  cancel: (id) => api.post(`/orders/${id}/cancel/`),
};

export default api;
