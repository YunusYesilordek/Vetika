import axios, { AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const BASE_URL = 'https://vet-hub-backend.onrender.com/api';

interface AuthResponse {
  success: boolean;
  data: {
    id: number;
    name: string;
    email: string;
    role: string;
    token: string;
  };
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: string;
}

interface LoginData {
  email: string;
  password: string;
}

// Debug fonksiyonu
const debugLog = (type: string, message: string, data?: any) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${type}] ${message}`, data ? data : '');
};

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': `Vetika-App/${Platform.OS}`,
  },
  timeout: 30000,
  validateStatus: (status) => status >= 200 && status < 500,
  maxRedirects: 5,
});

// Development ortamında SSL ve güvenlik ayarları
if (__DEV__) {
  debugLog('CONFIG', 'Development mode enabled');
  // @ts-ignore
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
  axios.defaults.timeout = 30000;
  axios.defaults.timeoutErrorMessage = 'Request timeout';
}

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    try {
      debugLog('REQUEST', 'Starting request', { url: config.url });
      
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
        debugLog('AUTH', 'Token attached to request');
      } else {
        debugLog('AUTH', 'No token found');
      }

      // Platform bilgisi ekle
      config.headers['X-Platform'] = Platform.OS;
      config.headers['X-Platform-Version'] = Platform.Version;

      // Request detaylarını logla
      debugLog('REQUEST', 'Final request config', {
        url: `${config.baseURL}${config.url}`,
        method: config.method,
        headers: config.headers,
        data: config.data,
        timeout: config.timeout,
        timestamp: new Date().toISOString()
      });

      return config;
    } catch (error) {
      debugLog('ERROR', 'Request interceptor error', error);
      return config;
    }
  },
  (error) => {
    debugLog('ERROR', 'Request setup error', {
      message: error.message,
      code: error.code,
      stack: error.stack
    });
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    debugLog('RESPONSE', 'Successful response', {
      url: response.config.url,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      data: response.data,
      timestamp: new Date().toISOString()
    });
    return response;
  },
  (error: AxiosError) => {
    debugLog('ERROR', 'Response error occurred', {
      url: error.config?.url,
      status: error.response?.status,
      statusText: error.response?.statusText,
      headers: error.response?.headers,
      data: error.response?.data,
      message: error.message,
      code: error.code,
      timestamp: new Date().toISOString()
    });

    // Network hatası detayları
    if (error.message === 'Network Error') {
      debugLog('NETWORK_ERROR', 'Detailed network error info', {
        config: {
          url: error.config?.url,
          baseURL: error.config?.baseURL,
          method: error.config?.method,
          headers: error.config?.headers,
          timeout: error.config?.timeout
        },
        platform: {
          os: Platform.OS,
          version: Platform.Version,
          constants: Platform.constants
        },
        error: {
          name: error.name,
          message: error.message,
          code: error.code,
          stack: error.stack
        },
        timestamp: new Date().toISOString()
      });

      // Bağlantıyı test et
      fetch('https://www.google.com')
        .then(() => debugLog('NETWORK_TEST', 'Internet connection is working'))
        .catch(e => debugLog('NETWORK_TEST', 'Internet connection test failed', e));
    }

    return Promise.reject(error);
  }
);

// API'yi dışa aktar
export const apiInstance = api;

export const login = async (data: LoginData): Promise<AuthResponse> => {
  try {
    console.log('Attempting login with:', data.email);
    const response = await api.post<AuthResponse>('/users/login', data);
    
    if (response.data.success) {
      const token = response.data.data.token;
      console.log('Login successful, saving token:', token);
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(response.data.data));
      
      // Token'ın kaydedildiğini doğrula
      const savedToken = await AsyncStorage.getItem('token');
      console.log('Verified saved token:', savedToken);
    }
    
    return response.data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const register = async (data: RegisterData): Promise<AuthResponse> => {
  try {
    const response = await api.post<AuthResponse>('/users/register', data);
    if (response.data.success) {
      // Başarılı kayıttan sonra otomatik login
      await AsyncStorage.setItem('token', response.data.data.token);
      await AsyncStorage.setItem('user', JSON.stringify(response.data.data));
    }
    return response.data;
  } catch (error) {
    console.error('Register error:', error);
    throw error;
  }
};

export const logout = async () => {
  try {
    console.log('Logging out - Removing token and user data');
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    
    // Doğrulama
    const token = await AsyncStorage.getItem('token');
    const user = await AsyncStorage.getItem('user');
    console.log('Logout verification - Token:', token ? 'Still exists' : 'Removed');
    console.log('Logout verification - User:', user ? 'Still exists' : 'Removed');
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
};

export const getStoredToken = async () => {
  try {
    return await AsyncStorage.getItem('token');
  } catch (error) {
    console.error('Get token error:', error);
    return null;
  }
};

export const getStoredUser = async () => {
  try {
    const userStr = await AsyncStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error('Get user error:', error);
    return null;
  }
};

export const checkAuthStatus = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    const user = await AsyncStorage.getItem('user');
    console.log('Current auth status - Token:', token ? 'Exists' : 'Not found');
    console.log('Current auth status - User:', user ? JSON.parse(user) : 'Not found');
    return {
      isAuthenticated: !!token,
      token,
      user: user ? JSON.parse(user) : null
    };
  } catch (error) {
    console.error('Check auth status error:', error);
    return {
      isAuthenticated: false,
      token: null,
      user: null
    };
  }
}; 