import React, { createContext, useContext, useState, useEffect } from 'react';
import { login, register, logout, getStoredToken, getStoredUser } from '../services/auth';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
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
        console.log('Login successful - Token set:', response.data.token);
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

  const handleRegister = async (name: string, email: string, password: string) => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await register({ name, email, password, role: 'user' });
      
      if (response.success) {
        setUser(response.data);
        setToken(response.data.token);
      } else {
        throw new Error('Registration failed');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Kayıt olurken bir hata oluştu');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setError(null);
      await logout();
      setUser(null);
      setToken(null);
    } catch (error: any) {
      setError(error.message || 'Çıkış yapılırken bir hata oluştu');
      throw error;
    }
  };

  const value = {
    user,
    token,
    isLoading,
    error,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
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