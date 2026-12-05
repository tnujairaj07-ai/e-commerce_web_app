import api from './api';

export const fetchAdminDashboard = async () => {
  const { data } = await api.get('/admin/dashboard');
  return data.data;
};

export const fetchAdminProducts = async (params = {}) => {
  const { data } = await api.get('/admin/products', { params });
  return data.data;
};

export const createProduct = async (payload) => {
  const { data } = await api.post('/products', payload);
  return data.data.product;
};

export const updateProduct = async (id, payload) => {
  const { data } = await api.put(`/products/${id}`, payload);
  return data.data.product;
};

export const deleteProduct = async (id) => {
  const { data } = await api.delete(`/products/${id}`);
  return data;
};

export const createCategory = async (payload) => {
  const { data } = await api.post('/categories', payload);
  return data.data.category;
};

export const updateCategory = async (id, payload) => {
  const { data } = await api.put(`/categories/${id}`, payload);
  return data.data.category;
};

export const deleteCategory = async (id) => {
  const { data } = await api.delete(`/categories/${id}`);
  return data;
};

export const fetchAdminOrders = async (params = {}) => {
  const { data } = await api.get('/admin/orders', { params });
  return data.data;
};

export const updateAdminOrderStatus = async (orderId, payload) => {
  const { data } = await api.patch(`/admin/orders/${orderId}/status`, payload);
  return data.data.order;
};

export const fetchAdminUsers = async () => {
  const { data } = await api.get('/admin/users');
  return data.data.users;
};
