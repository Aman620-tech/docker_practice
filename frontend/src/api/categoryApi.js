import api from './axios';

export const getCategoriesApi = () => api.get('/categories');
export const createCategoryApi = (data) => api.post('/categories', data);
export const deleteCategoryApi = (id) => api.delete(`/categories/${id}`);