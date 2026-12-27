import axios from 'axios';
import { secureStorage } from './secureStorage';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://context-api-6e8k.onrender.com/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Client-Type": "native",
    "X-Requested-With": "XMLHttpRequest"
  }
});

// Interceptor: attach Bearer token from SecureStore before every request
api.interceptors.request.use(
  async (config) => {
    const token = await secureStorage.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Global Response Interceptor for Server Errors and 401s
import { DeviceEventEmitter } from 'react-native';

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid
      DeviceEventEmitter.emit("auth-expired");
    }
    return Promise.reject(error);
  }
);
