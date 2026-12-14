import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

// Fetch CSRF cookie before POST/PUT/DELETE requests using withCredentials
api.interceptors.request.use(async (config) => {
  if (config.method !== 'get' && !document.cookie.includes('XSRF-TOKEN=')) {
    await api.get('/health');
  }
  return config;
});

export default api;
