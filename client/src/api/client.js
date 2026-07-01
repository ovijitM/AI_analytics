import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const connectionsApi = {
  list: () => api.get('/connections'),
  create: (data) => api.post('/connections', data),
  test: (id) => api.post(`/connections/${id}/test`),
  schema: (id) => api.get(`/connections/${id}/schema`),
  remove: (id) => api.delete(`/connections/${id}`),
};

export const analyticsApi = {
  ask: (data) => api.post('/analytics/ask', data),
  history: () => api.get('/analytics/history'),
  get: (id) => api.get(`/analytics/history/${id}`),
};

export default api;
