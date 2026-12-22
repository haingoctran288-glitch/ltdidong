import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const TOKEN_KEY = 'unistudent_mobile_token';
export const USER_KEY = 'unistudent_mobile_user';

export const API_BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:8080/api'
    : (process.env.EXPO_PUBLIC_API_URL || 'http://10.180.5.6:8080/api');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export function extractApiError(error, fallback = 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra lại mạng Wi-Fi và IP backend.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.response?.data?.errors) {
    const firstKey = Object.keys(error.response.data.errors)[0];
    if (firstKey) return error.response.data.errors[firstKey];
  }
  if (error?.message && error.message.includes('Network Error')) {
    return `Không kết nối được tới ${API_BASE_URL}. Hãy đảm bảo điện thoại và máy tính dùng chung Wi-Fi và backend đang chạy cổng 8080.`;
  }
  return fallback;
}

export default apiClient;
