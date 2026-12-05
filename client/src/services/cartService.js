import api from './api';

export const fetchCart = async () => {
  const { data } = await api.get('/cart');
  return data.data.cart;
};

export const addCartItem = async (payload) => {
  const { data } = await api.post('/cart/items', payload);
  return data.data.cart;
};

export const updateCartItemQty = async (itemId, quantity) => {
  const { data } = await api.patch(`/cart/items/${itemId}`, { quantity });
  return data.data.cart;
};

export const removeCartItem = async (itemId) => {
  const { data } = await api.delete(`/cart/items/${itemId}`);
  return data.data.cart;
};

export const clearUserCart = async () => {
  const { data } = await api.delete('/cart');
  return data.data.cart;
};
