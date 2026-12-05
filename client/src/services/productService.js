import api from './api';

export const fetchProducts = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
  const { data } = await api.get('/products', { params: cleanParams });
  return data.data;
};

export const fetchProductById = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return data.data;
};

export const fetchCategories = async () => {
  const { data } = await api.get('/categories');
  return data.data.categories;
};

export const submitProductReview = async (productId, payload) => {
  const { data } = await api.post(`/products/${productId}/reviews`, payload);
  return data.data.review;
};

export const deleteProductReview = async (reviewId) => {
  const { data } = await api.delete(`/reviews/${reviewId}`);
  return data;
};
