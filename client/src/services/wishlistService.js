import api from './api';

export const fetchWishlist = async () => {
  const { data } = await api.get('/wishlist');
  return data.data.products;
};

export const toggleWishlistItem = async (productId) => {
  const { data } = await api.post('/wishlist/toggle', { productId });
  return data.data;
};
