import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Live cloud backend URL on Render for mobile APK and Web
const getDefaultBaseURL = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  return 'https://cr-connect-api.onrender.com/api';
};

export const API_BASE_URL = getDefaultBaseURL();
export const SERVER_URL = API_BASE_URL.replace(/\/api\/?$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token and handle upload timeouts
api.interceptors.request.async = true;
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('cr_connect_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.error('Error fetching token from storage:', e);
    }

    // Use a much longer timeout for file uploads (multipart/form-data)
    if (config.headers['Content-Type'] === 'multipart/form-data') {
      config.timeout = 120000; // 2 minutes for file uploads
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.warn('Unauthorized request - session may have expired.');
    }
    return Promise.reject(error);
  }
);

export default api;
