// axios.init.service.ts

/**
 * Method to initialize axios for consistent use across all services.
 * It automatically checks for a token and sets the necessary headers
 * for each request.
 * 
 * It also sets the baseURL so that requests can be made like this:
 * 
 * axios.get('/user/pepe')
 */

import axios from 'axios';

axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${JSON.parse(token)}`;
  }
  config.headers['Content-Type'] = 'application/json';
  return config;
});

const baseURL = import.meta.env.VITE_API_URL;
axios.defaults.baseURL = baseURL;

export default axios;

 