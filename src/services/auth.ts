import axios, { AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { uploadImage } from './api'; // api.ts'den uploadImage'i import ediyoruz

// Proxy bypass için render.com'un direkt API adresini deneyelim 
const BASE_URL = 'https://vet-hub-backend.onrender.com/api';
const DIRECT_URL = 'https://vet-hub-backend.onrender.com/api';

interface AuthResponse {
  success: boolean;
  message?: string;
  data: {
    id: number;
    name: string;
    lastName: string;
    email: string;
    role: string;
    profilePhoto: string;
    token: string;
  };
}

interface RegisterData {
  name: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
  profilePhoto: string;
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

// Ağ durumunu kontrol eden yardımcı fonksiyon
const checkNetworkConnection = async () => {
  try {
    const response = await fetch('https://www.google.com');
    return response.ok;
  } catch (error) {
    return false;
  }
};

// API yapılandırması
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': `Vetika-App/${Platform.OS}`,
  },
  timeout: 15000,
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
      // İnternet bağlantısını kontrol et
      const isConnected = await checkNetworkConnection();
      if (!isConnected) {
        throw new Error('İnternet bağlantısı yok');
      }

      debugLog('REQUEST', 'Starting request', { url: config.url });
      
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
        debugLog('AUTH', 'Token attached to request');
      }

      // Emülatör için özel host ayarı
      if (__DEV__ && Platform.OS === 'android') {
        config.headers['Host'] = '10.0.2.2:3000';
      }

      return config;
    } catch (error) {
      debugLog('ERROR', 'Request interceptor error', error);
      return Promise.reject(error);
    }
  },
  (error) => {
    debugLog('ERROR', 'Request setup error', error);
    return Promise.reject(new Error('İstek oluşturulurken bir hata oluştu'));
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    debugLog('RESPONSE', 'Successful response', {
      url: response.config.url,
      status: response.status,
      data: response.data
    });
    return response;
  },
  async (error) => {
    if (error.message === 'Network Error') {
      // İnternet bağlantısını tekrar kontrol et
      const isConnected = await checkNetworkConnection();
      if (!isConnected) {
        throw new Error('İnternet bağlantınızı kontrol edin');
      }
      
      // Emülatör için özel hata mesajı
      if (__DEV__) {
        console.error('Emülatör bağlantı hatası. Lütfen kontrol edin:');
        console.error('1. Emülatör internet bağlantısını');
        console.error('2. Backend sunucusunun çalışır durumda olduğunu');
        console.error('3. API_URL ayarının doğru olduğunu');
        throw new Error('Emülatör bağlantı hatası. Detaylar için konsolu kontrol edin.');
      }
    }

    debugLog('ERROR', 'Response error', {
      url: error.config?.url,
      message: error.message,
      response: error.response?.data
    });

    throw error;
  }
);

// API'yi dışa aktar
export const apiInstance = api;

// Token'ı kaydeden yardımcı fonksiyon
const saveUserSession = async (userData: any) => {
  try {
    if (!userData || !userData.token) {
      console.error('Token kaydedilemiyor: geçersiz veri');
      return false;
    }
    
    const token = userData.token;
    console.log('Token kaydediliyor:', token ? `${token.substring(0, 15)}...` : 'Yok');
    
    // ProfilePhoto alanı kontrolü
    if (userData.profilePhoto === undefined) {
      console.warn('saveUserSession: profilePhoto undefined, boş string atanıyor');
      userData.profilePhoto = '';
    }
    
    // Kaydedilecek kullanıcı verisi
    console.log('Kaydedilecek kullanıcı verileri:', {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      profilePhoto: userData.profilePhoto || 'Yok'
    });
    
    // Token'ı AsyncStorage'a kaydet
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('userToken', token); // Alternatif key
    
    // Kullanıcı verilerini kaydet
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    
    // Doğrulama yap
    const savedToken = await AsyncStorage.getItem('token');
    const savedUserToken = await AsyncStorage.getItem('userToken');
    const savedUser = await AsyncStorage.getItem('user');
    
    console.log('Token kaydı kontrolü:', 
      savedToken ? '✓ token' : '✗ token',
      savedUserToken ? '✓ userToken' : '✗ userToken'
    );
    
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      console.log('Kaydedilen kullanıcı profil fotoğrafı:', parsedUser.profilePhoto || 'Yok');
    }
    
    // Başarılı mı?
    return !!(savedToken || savedUserToken);
  } catch (err) {
    console.error('Token kaydetme hatası:', err);
    return false;
  }
};

export const login = async (data: LoginData): Promise<AuthResponse> => {
  try {
    console.log('=== GİRİŞ İSTEĞİ BAŞLIYOR ===');
    console.log('Email:', data.email);
    console.log('API URL:', `${BASE_URL}/users/login`);
    
    // Önce internet bağlantısını kontrol et
    try {
      const networkTest = await fetch('https://www.google.com');
      console.log('İnternet bağlantısı testi:', networkTest.ok ? 'Başarılı' : 'Başarısız');
    } catch (err) {
      console.error('İnternet bağlantısı yok!', err);
    }

    // Farklı URL'leri deneyelim
    const urls = [
      `${BASE_URL}/users/login`,
      `${DIRECT_URL}/users/login`,
      'https://vet-hub-backend.onrender.com/api/users/login',
      'https://vet-hub-backend.onrender.com/login'
    ];
    
    let lastError: any = null;
    let responseData: any = null;
    
    // Her URL'i sırayla deneyelim
    for (const url of urls) {
      try {
        console.log(`${url} deneniyor...`);
        
        // Fetch API ile deneyelim
        const fetchResponse = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'User-Agent': 'Vetika-Mobile-App',
            'Origin': 'https://vet-hub-backend.onrender.com'
          },
          body: JSON.stringify(data)
        });
        
        // Response türünü kontrol edelim
        console.log('Status:', fetchResponse.status);
        console.log('Headers:', JSON.stringify(fetchResponse.headers));
        const contentType = fetchResponse.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
          responseData = await fetchResponse.json();
          console.log(`✅ ${url} JSON yanıt:`, JSON.stringify(responseData));
          
          // Başarılı yanıtsa döndür
          if (responseData.success) {
            // Kullanıcı verisini kontrol et
            console.log('API Yanıtındaki Kullanıcı Verisi:');
            console.log('ID:', responseData.data.id);
            console.log('Name:', responseData.data.name);
            console.log('Email:', responseData.data.email);
            console.log('ProfilePhoto:', responseData.data.profilePhoto || 'Yok');
            
            const token = responseData.data.token;
            console.log('Login başarılı, token:', token ? token.substring(0, 15) + '...' : 'Yok');
            
            // ProfilePhoto alanının varlığını kontrol et
            if (responseData.data.profilePhoto === undefined) {
              console.warn('⚠️ API yanıtında profilePhoto alanı yok, boş string ekleniyor');
              responseData.data.profilePhoto = '';
            }
            
            // Yeni fonksiyonumuz ile token'ı ve kullanıcı verilerini kaydedelim
            console.log('Kaydedilecek kullanıcı verisi:', JSON.stringify(responseData.data));
            const saveSuccess = await saveUserSession(responseData.data);
            if (!saveSuccess) {
              console.error('⚠️ Token kaydedilemedi! Giriş başarılı olsa bile oturum sorunları yaşanabilir.');
            }
            
            return responseData;
          } else {
            console.error('⚠️ Login başarısız:', responseData.message || 'Bilinmeyen hata');
          }
        } else {
          // HTML yanıt gibi beklenmeyen yanıtlar için
          const text = await fetchResponse.text();
          console.log(`⚠️ ${url} JSON olmayan yanıt:`, text.substring(0, 200));
        }
      } catch (err) {
        lastError = err;
        console.error(`❌ ${url} hata:`, err);
      }
    }
    
    // Eğer yanıt alındıysa ama başarısızsa
    if (responseData) {
      console.error('Login başarısız. Sunucu yanıtı:', JSON.stringify(responseData));
      throw new Error(responseData.message || 'Giriş yapılırken bir hata oluştu');
    }
    
    // Hiçbir URL çalışmadıysa son hatayı fırlat
    if (lastError) {
      console.error('Hiçbir endpoint çalışmadı. Son hata:', lastError);
      throw new Error('Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edin');
    }
    
    throw new Error('Bilinmeyen bir hata oluştu');
  } catch (error) {
    console.error('=== LOGIN HATA DETAYLARI ===');
    if (error instanceof Error) {
      console.error('Hata mesajı:', error.message);
      console.error('Stack trace:', error.stack);
    } else {
      console.error('Bilinmeyen tipteki hata:', error);
    }
    console.error('=== HATA DETAYLARI SONU ===');
    throw error;
  } finally {
    console.log('=== GİRİŞ İSTEĞİ TAMAMLANDI ===');
  }
};

// Özel olarak kayıt isteği için bir fonksiyon oluşturalım
const postRegistration = async (data: RegisterData): Promise<any> => {
  try {
    // Tüm muhtemel sunucu adreslerini deneyelim
    const urls = [
      `${BASE_URL}/users/register`, 
      `${DIRECT_URL}/users/register`,
      'https://vet-hub-backend.onrender.com/api/users/register',
      // Backend'in farklı bir register endpointi varsa
      'https://vet-hub-backend.onrender.com/register'
    ];
    
    let lastError: any = null;
    let responseData: any = null;
    
    // Her URL'i sırayla deneyelim
    for (const url of urls) {
      try {
        console.log(`${url} deneniyor...`);
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'User-Agent': 'Vetika-Mobile-App',
            'Origin': 'https://vet-hub-backend.onrender.com'
          },
          body: JSON.stringify(data)
        });
        
        // Response türünü kontrol edelim
        const contentType = response.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
          responseData = await response.json();
          console.log(`✅ ${url} başarılı! Yanıt:`, responseData);
          
          // Başarılı yanıtsa döndür
          if (responseData.success) {
            return responseData;
          }
        } else {
          // HTML yanıt gibi beklenmeyen yanıtlar için
          const text = await response.text();
          console.log(`⚠️ ${url} JSON olmayan yanıt:`, text.substring(0, 200));
        }
      } catch (err) {
        lastError = err;
        console.error(`❌ ${url} başarısız:`, err);
      }
    }
    
    // Hiçbir URL çalışmadıysa son hatayı fırlat
    if (lastError) {
      throw lastError;
    }
    
    // Eğer yanıt alındıysa ama başarısızsa
    if (responseData) {
      return responseData;
    }
    
    throw new Error('Hiçbir sunucu adresi yanıt vermedi');
  } catch (error) {
    console.error('Registration request error:', error);
    throw error;
  }
};

export const register = async (data: RegisterData): Promise<AuthResponse> => {
  try {
    console.log('=== KAYIT İSTEĞİ BAŞLIYOR ===');
    console.log('Gönderilen veriler:', {
      ...data,
      password: '***' // Şifreyi gizle
    });
    
    // API yanıtına uyum sağlamak için profilePhoto alanının doğru gönderildiğinden emin olalım
    const userData = { ...data };
    
    // Özel fonksiyonumuzu kullanalım
    const response = await postRegistration(userData);
    
    // Success kontrolü
    if (response.success) {
      // API yanıtını kontrol et
      console.log('API Yanıtı:', JSON.stringify(response.data));
      
      // Kullanıcı verisini sakla
      await AsyncStorage.setItem('token', response.data.token);
      await AsyncStorage.setItem('user', JSON.stringify(response.data));
      console.log('✅ Kullanıcı başarıyla kaydedildi');
      return response;
    }
    
    // Success false ise
    console.error('❌ Kayıt başarısız! Yanıt:', response);
    throw new Error(response.message || 'Kayıt işlemi başarısız oldu');
    
  } catch (error) {
    console.error('Register error:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Beklenmeyen bir hata oluştu');
  }
};

export const logout = async () => {
  try {
    console.log('=== LOGOUT İŞLEMİ BAŞLIYOR ===');
    
    // Tüm token ve kullanıcı verilerini temizle
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('userRole');
    
    // Doğrulama
    const token = await AsyncStorage.getItem('token');
    const userToken = await AsyncStorage.getItem('userToken');
    const user = await AsyncStorage.getItem('user');
    const userRole = await AsyncStorage.getItem('userRole');
    
    console.log('Logout verification:');
    console.log('- Token:', token ? '❌ Hala mevcut' : '✅ Temizlendi');
    console.log('- UserToken:', userToken ? '❌ Hala mevcut' : '✅ Temizlendi');
    console.log('- User:', user ? '❌ Hala mevcut' : '✅ Temizlendi');
    console.log('- UserRole:', userRole ? '❌ Hala mevcut' : '✅ Temizlendi');
    
    console.log('=== LOGOUT İŞLEMİ TAMAMLANDI ===');
  } catch (error) {
    console.error('❌ Logout error:', error);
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
    if (!userStr) {
      console.warn('getStoredUser: User veri bulunamadı');
      return null;
    }
    
    const userData = JSON.parse(userStr);
    console.log('getStoredUser: Kullanıcı verisi yüklendi', {
      id: userData.id,
      email: userData.email,
      profilePhoto: userData.profilePhoto || 'yok'
    });
    
    // Eğer profilePhoto undefined ise boş string atayalım
    if (userData && userData.profilePhoto === undefined) {
      console.warn('getStoredUser: profilePhoto undefined, boş string atanıyor');
      userData.profilePhoto = '';
    }
    
    return userData;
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

export const uploadProfilePhoto = async (imageUri: string): Promise<string> => {
  try {
    console.log('Profil fotoğrafı yükleme başlatılıyor');
    
    // api.ts'deki uploadImage fonksiyonunu kullan
    // type parametresi olarak 'profile' gönderiyoruz
    const photoUrl = await uploadImage(imageUri, 'profile'); 
    
    if (photoUrl) {
      console.log('Profil fotoğrafı başarıyla yüklendi:', photoUrl);
      return photoUrl;
    } else {
      console.warn('Fotoğraf URL döndürülmedi');
      throw new Error('Profil fotoğrafı yüklenirken bir hata oluştu');
    }
  } catch (error) {
    console.error('Profil fotoğrafı yükleme hatası:', error);
    throw error;
  }
};

// Profil fotoğrafını güncelle (API'ye gönder)
export const updateProfilePhoto = async (photoUrl: string): Promise<any> => {
  try {
    console.log('=== PROFİL FOTOĞRAFI GÜNCELLEME İŞLEMİ BAŞLIYOR ===');
    console.log('Gönderilecek fotoğraf URL:', photoUrl);

    // URL formatını kontrol et ve düzelt
    let validPhotoUrl = photoUrl;
    
    // ui-avatars.com gibi test URL'lerini gerçek bir resim URL'si ile değiştir
    if (photoUrl.includes('ui-avatars.com') || !photoUrl.match(/\.(jpeg|jpg|gif|png)$/i)) {
      console.log('⚠️ URL formatı düzeltiliyor...');
      // Gerçek bir resim URL'si ile değiştir
      validPhotoUrl = 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/defaultpp_f8wek0.png';
    }
    
    console.log('Düzeltilmiş URL:', validPhotoUrl);

    // Token'ı al
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Oturum açık değil. Lütfen tekrar giriş yapın.');
    }

    // Farklı olası endpoint'leri deneyelim
    const urls = [
      `${BASE_URL}/users/profile-photo`,
      `${DIRECT_URL}/users/profile-photo`,
      'https://vet-hub-backend.onrender.com/api/users/profile-photo'
    ];

    let lastError: any = null;
    let responseData: any = null;

    // Her URL'i sırayla deneyelim
    for (const url of urls) {
      try {
        console.log(`${url} deneniyor...`);
        const response = await fetch(url, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
            'User-Agent': 'Vetika-Mobile-App'
          },
          body: JSON.stringify({ profilePhoto: validPhotoUrl })
        });

        // Response türünü kontrol edelim
        const contentType = response.headers.get('content-type');

        if (contentType && contentType.includes('application/json')) {
          responseData = await response.json();
          console.log(`✅ ${url} başarılı! Yanıt:`, responseData);

          // Başarılı yanıtsa döndür
          if (response.ok || responseData.success) {
            // Kullanıcı verisini güncelle
            const userData = await getStoredUser();
            if (userData) {
              userData.profilePhoto = validPhotoUrl;
              await AsyncStorage.setItem('user', JSON.stringify(userData));
              console.log('✅ Yerel kullanıcı verisi güncellendi');
            }
            return responseData;
          }
        } else {
          // HTML yanıt gibi beklenmeyen yanıtlar için
          const text = await response.text();
          console.log(`⚠️ ${url} JSON olmayan yanıt:`, text.substring(0, 200));
        }
      } catch (err) {
        lastError = err;
        console.error(`❌ ${url} başarısız:`, err);
      }
    }

    // Hiçbir URL çalışmadıysa ve geliştirme modundaysak
    if (__DEV__) {
      console.warn('⚠️ Geliştirme modunda başarılı kabul ediliyor');
      // Yerel kullanıcı verisini güncelle
      const userData = await getStoredUser();
      if (userData) {
        userData.profilePhoto = validPhotoUrl;
        await AsyncStorage.setItem('user', JSON.stringify(userData));
      }
      
      // Sahte başarılı yanıt
      return {
        success: true,
        message: 'Profil fotoğrafı başarıyla güncellendi (DEV modu)',
        data: userData
      };
    }

    // Hiçbir URL çalışmadıysa son hatayı fırlat
    if (lastError) {
      throw lastError;
    }

    // Eğer yanıt alındıysa ama başarısızsa
    if (responseData) {
      throw new Error(responseData.message || 'Profil fotoğrafı güncellenemedi.');
    }

    throw new Error('Sunucuya bağlanılamadı.');
  } catch (error) {
    console.error('Profil fotoğrafı güncelleme hatası:', error);
    throw error;
  } finally {
    console.log('=== PROFİL FOTOĞRAFI GÜNCELLEME İŞLEMİ TAMAMLANDI ===');
  }
};

export const changePassword = async (credentials: {
  currentPassword: string;
  newPassword: string;
}): Promise<any> => {
  try {
    console.log('=== ŞİFRE DEĞİŞTİRME İŞLEMİ BAŞLIYOR ===');
    console.log('Gönderilen veriler:', {
      currentPassword: '***',
      newPassword: '***'
    });

    // Token'ı al
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Oturum açık değil. Lütfen tekrar giriş yapın.');
    }

    // Farklı olası endpoint'leri deneyelim
    const urls = [
      `${BASE_URL}/api/users/change-password`,
      `${DIRECT_URL}/api/users/change-password`,
      'https://vet-hub-backend.onrender.com/api/users/change-password'
    ];

    let lastError: any = null;
    let responseData: any = null;

    // Her URL'i sırayla deneyelim
    for (const url of urls) {
      try {
        console.log(`${url} deneniyor...`);
        const response = await fetch(url, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
            'User-Agent': 'Vetika-Mobile-App'
          },
          body: JSON.stringify(credentials)
        });

        // Response türünü kontrol edelim
        const contentType = response.headers.get('content-type');

        if (contentType && contentType.includes('application/json')) {
          responseData = await response.json();
          console.log(`✅ ${url} başarılı! Yanıt:`, responseData);

          // Başarılı yanıtsa döndür
          if (response.ok || responseData.success) {
            return responseData;
          }
        } else {
          // HTML yanıt gibi beklenmeyen yanıtlar için
          const text = await response.text();
          console.log(`⚠️ ${url} JSON olmayan yanıt:`, text.substring(0, 200));
        }
      } catch (err) {
        lastError = err;
        console.error(`❌ ${url} başarısız:`, err);
      }
    }

    // Hiçbir URL çalışmadıysa son hatayı fırlat
    if (lastError) {
      throw lastError;
    }

    // Eğer yanıt alındıysa ama başarısızsa
    if (responseData) {
      throw new Error(responseData.message || 'Şifre değiştirilemedi.');
    }

    throw new Error('Sunucuya bağlanılamadı.');
  } catch (error) {
    console.error('Şifre değiştirme hatası:', error);
    throw error;
  } finally {
    console.log('=== ŞİFRE DEĞİŞTİRME İŞLEMİ TAMAMLANDI ===');
  }
};

export const updateProfile = async (userData: {
  name?: string;
  lastName?: string;
  email?: string;
  profilePhoto?: string;
  currentPassword?: string;
  newPassword?: string;
}): Promise<AuthResponse> => {
  try {
    // Eğer şifre değiştirme verileri varsa, changePassword fonksiyonunu kullan
    if (userData.currentPassword && userData.newPassword) {
      const passwordChangeResult = await changePassword({
        currentPassword: userData.currentPassword,
        newPassword: userData.newPassword
      });
      
      // Profil güncellemesiyle aynı formata dönüştür
      return {
        success: true,
        message: passwordChangeResult.message || 'Şifre başarıyla değiştirildi',
        data: passwordChangeResult.data || await getStoredUser()
      };
    }
    
    // Şifre değişikliği yoksa normal profil güncellemesi
    const response = await api.put<AuthResponse>('/users/profile', userData);
    
    if (response.data.success) {
      // Kullanıcı bilgilerini güncelle
      await AsyncStorage.setItem('user', JSON.stringify(response.data.data));
    }
    
    return response.data;
  } catch (error) {
    console.error('Profil güncelleme hatası:', error);
    throw error;
  }
};

// Kullanıcı profilini token ile backend'den çek
export const fetchUserProfile = async (): Promise<any> => {
  try {
    console.log('=== KULLANICI PROFİLİ ÇEKME İŞLEMİ BAŞLIYOR ===');
    console.log('Zaman damgası:', new Date().toISOString());
    
    const token = await AsyncStorage.getItem('token');
    console.log('🔑 Token durumu:', token ? 'Mevcut' : 'Bulunamadı');
    
    if (!token) {
      throw new Error('Token bulunamadı!');
    }

    // API URL'ini belirle - doğrudan çalışan URL'yi kullan
    const apiUrl = `${DIRECT_URL}/users/profile`;
    console.log('🌐 API URL:', apiUrl);
    
    // Header'ları hazırla
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      'Cache-Control': 'no-cache, no-store',
      'Pragma': 'no-cache',
      'Expires': '0'
    };
    console.log('📋 Headers:', JSON.stringify(headers));

    console.log('🔄 API isteği gönderiliyor...');
    // Direkt axios ile istek at
    const response = await axios.get(apiUrl, { 
      headers,
      // Önbelleği engelle
      params: { '_': Date.now() }
    });
    
    console.log('✅ API yanıtı alındı - HTTP Kodu:', response.status);
    console.log('📊 API yanıtı - RAW DATA:', JSON.stringify(response.data));
    
    // Yanıtı detaylı incele
    if (response.data && typeof response.data === 'object') {
      console.log('📋 Yanıt anahtarları:', Object.keys(response.data).join(', '));
      
      if ('data' in response.data) {
        const userData = response.data.data;
        console.log('👤 Kullanıcı verileri:', typeof userData === 'object' ? 'Nesne alındı' : typeof userData);
        
        if (userData && typeof userData === 'object') {
          console.log('📋 Kullanıcı veri anahtarları:', Object.keys(userData).join(', '));
          
          // Profil fotoğrafı alanını özellikle kontrol et
          const hasProfilePhoto = 'profilePhoto' in userData;
          const hasProfilephoto = 'profilephoto' in userData;
          
          console.log('🖼️ profilePhoto alanı var mı?', hasProfilePhoto ? 'EVET' : 'HAYIR');
          console.log('🖼️ profilephoto alanı var mı?', hasProfilephoto ? 'EVET' : 'HAYIR');
          
          if (hasProfilePhoto) {
            console.log('🖼️ profilePhoto değeri:', userData.profilePhoto || 'Boş/null');
          }
          
          if (hasProfilephoto) {
            console.log('🖼️ profilephoto değeri:', userData.profilephoto || 'Boş/null');
          }
          
          // Alanların standartlaştırılması
          if (hasProfilephoto && !hasProfilePhoto) {
            console.log('🔄 profilephoto → profilePhoto dönüşümü yapılıyor');
            userData.profilePhoto = userData.profilephoto;
          }
          
          if (userData.profilePhoto === undefined || userData.profilePhoto === null) {
            console.log('⚠️ Profil fotoğrafı tanımsız, varsayılan atanıyor');
            userData.profilePhoto = 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/defaultpp_f8wek0.png';
          }
        }
        
        console.log('✅ İşlem başarılı, kullanıcı verileri döndürülüyor');
        return userData;
      }
    }
    
    // Yanıtı kontrol et ve döndür
    if (response.data && response.data.success) {
      return response.data.data;
    } else {
      throw new Error(response.data?.message || 'Profil verisi alınamadı!');
    }
  } catch (error: any) {
    console.error('❌ Profil verisi alınırken hata:', error.message);
    
    // Hata detayları
    if (error.response) {
      console.error('❌ Sunucu yanıtı:', {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers
      });
    } else if (error.request) {
      console.error('❌ İstek gönderildi ama yanıt alınamadı:', error.request);
    } else {
      console.error('❌ Hata detayı:', error.stack || error);
    }
    
    throw error;
  } finally {
    console.log('=== KULLANICI PROFİLİ ÇEKME İŞLEMİ TAMAMLANDI ===');
  }
}; 