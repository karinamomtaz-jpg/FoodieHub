
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://foodiehub-j7by.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Token যোগ করুন
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - 401 Error Handle
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = `${import.meta.env.BASE_URL}login`;
    }

    return Promise.reject(error);
  }
);

export default api;
