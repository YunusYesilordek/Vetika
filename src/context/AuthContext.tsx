import React, { createContext, useContext, useState, useEffect } from 'react';
import { login, register, logout, getStoredToken, getStoredUser, updateProfile, uploadProfilePhoto } from '../services/auth';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: number;
  name: string;
  lastName: string;
  email: string;
  role: string;
  profilePhoto: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  userRole: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<{ role: string }>;
  register: (userData: { 
    name: string;
    lastName: string;
    email: string;
    password: string;
    role: string;
    profilePhoto: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  uploadProfilePhoto: (imageUri: string) => Promise<string>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = await getStoredToken();
        const storedUser = await getStoredUser();
        
        console.log('Initializing auth - Token:', storedToken ? 'Exists' : 'Not found');
        console.log('Initializing auth - User:', storedUser);
        
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(storedUser);
          setUserRole(storedUser.role);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const handleLogin = async (email: string, password: string) => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await login({ email, password });
      
      console.log('Login response:', response);
      
      if (response.success) {
        setUser(response.data);
        setToken(response.data.token);
        setUserRole(response.data.role);
        console.log('Login successful - Token set:', response.data.token);
        await AsyncStorage.setItem('userToken', response.data.token);
        await AsyncStorage.setItem('userRole', response.data.role);
        return { role: response.data.role };
      } else {
        throw new Error('Login failed');
      }
    } catch (error: any) {
      console.error('Login error:', error.response?.data || error.message);
      setError(error.response?.data?.message || 'Giriş yapılırken bir hata oluştu');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (userData: { 
    name: string;
    lastName: string;
    email: string;
    password: string;
    role: string;
    profilePhoto: string;
  }) => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await register({ 
        ...userData,
        role: 'user'
      });
      
      if (response.success) {
        setUser(response.data);
        setToken(response.data.token);
        setUserRole(response.data.role);
        console.log('Kayıt başarılı - Token:', response.data.token);
        await AsyncStorage.setItem('userToken', response.data.token);
        await AsyncStorage.setItem('userRole', response.data.role);
      } else {
        throw new Error('Kayıt başarısız');
      }
    } catch (error: any) {
      console.error('Kayıt hatası:', error);
      setError(error.message || 'Kayıt olurken bir hata oluştu');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setError(null);
      setIsLoading(true);
      
      console.log('🔄 Logout işlemi başlatılıyor...');
      
      // Önce storage'ı temizle
      await logout();
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userRole');
      
      // Sonra state'leri temizle (sıralama önemli!)
      setUser(null);
      setToken(null);
      setUserRole(null);
      
      console.log('✅ Logout başarılı - Tüm veriler temizlendi');
    } catch (error: any) {
      console.error('❌ Logout hatası:', error);
      setError(error.message || 'Çıkış yapılırken bir hata oluştu');
      
      // Hata olsa bile state'leri temizle
      setUser(null);
      setToken(null);
      setUserRole(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async (data: Partial<User>) => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await updateProfile(data);
      
      if (response.success) {
        setUser(response.data);
      } else {
        throw new Error('Profil güncellenemedi');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Profil güncellenirken bir hata oluştu');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadProfilePhoto = async (imageUri: string) => {
    try {
      setError(null);
      setIsLoading(true);
      const photoUrl = await uploadProfilePhoto(imageUri);
      return photoUrl;
    } catch (error: any) {
      setError(error.message || 'Profil fotoğrafı yüklenirken bir hata oluştu');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    token,
    userRole,
    isLoading,
    error,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    updateProfile: handleUpdateProfile,
    uploadProfilePhoto: handleUploadProfilePhoto,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 