import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

// Pehli POST/PUT/DELETE se pehle CSRF cookie le lete hain. Header axios khud lagata hai.
api.interceptors.request.use(async (config) => {
  if (config.method !== 'get' && !document.cookie.includes('XSRF-TOKEN=')) await axios.get('/api/health');
  return config;
});

export default api;
