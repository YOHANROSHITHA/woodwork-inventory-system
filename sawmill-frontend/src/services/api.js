import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('sawmill_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// Wood
export const getAllWood = () => API.get('/wood');
export const getAllWoodAdmin = () => API.get('/wood/all');
export const addWood = (data) => API.post('/wood', data);
export const updateWood = (id, data) => API.put(`/wood/${id}`, data);
export const deleteWood = (id) => API.delete(`/wood/${id}`);

// Plan
export const uploadPlan = (formData) =>
  API.post('/plan/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// Orders
export const createOrder = (data) => API.post('/orders', data);
export const getMyOrders = () => API.get('/orders/my');
export const getAllOrders = () => API.get('/orders');
export const updateOrderStatus = (id, status) =>
  API.put(`/orders/${id}/status`, { status });

export default API;
