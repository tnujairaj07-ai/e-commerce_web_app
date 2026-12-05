import api from './api';

export const createOrder = async (payload) => {
  const { data } = await api.post('/orders', payload);
  return data.data.order;
};

export const processMockPayment = async (orderId, payload) => {
  const { data } = await api.post(`/orders/${orderId}/pay`, payload);
  return data.data.order;
};

export const fetchMyOrders = async (params = {}) => {
  const { data } = await api.get('/orders/my', { params });
  return data.data;
};

export const fetchOrderById = async (orderId) => {
  const { data } = await api.get(`/orders/${orderId}`);
  return data.data.order;
};

export const cancelOrder = async (orderId, reason = '') => {
  const { data } = await api.patch(`/orders/${orderId}/cancel`, { reason });
  return data.data.order;
};
