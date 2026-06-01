import api from './axios';

export const getSummaryApi = () => api.get('/analytics/summary');
export const getByCategoryApi = (params) => api.get('/analytics/by-category', { params });
export const getMonthlyTrendApi = () => api.get('/analytics/trend');
export const getRecentApi = (limit) => api.get('/analytics/recent', { params: { limit } });