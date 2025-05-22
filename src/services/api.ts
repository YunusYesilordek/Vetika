import axios from 'axios';
import { apiInstance } from './auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getStoredToken } from './auth';

interface PetData {
  name: string;
  age?: number;
  gender: string;
  species: string;
  photo_url: string;
  allergies: string;
  health_info: string;
  general_info: string;
  birth_date?: string;
  sub_species?: string;
}

interface PetResponse {
  success: boolean;
  data: {
    id: number;
    user_id: number;
    name: string;
    age: number;
    gender: string;
    species: string;
    photo_url: string;
    allergies: string;
    health_info: string;
    general_info: string;
    birth_date?: string;
    sub_species?: string;
    created_at: string;
    updated_at: string;
  };
  message?: string;
}

export interface PetDetails {
  id: number;
  user_id: number;
  name: string;
  age: number;
  gender: string;
  species: string;
  photo_url: string;
  allergies: string;
  health_info: string;
  general_info: string;
  birth_date?: string;
  sub_species?: string;
  created_at: string;
  updated_at: string;
}

class ApiError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

const handleApiError = (error: unknown): never => {
  if (error instanceof Error) {
    console.error('API Hatası:', error.message);
    if (axios.isAxiosError(error)) {
      throw new ApiError(
        error.response?.data?.message || 'API isteği başarısız oldu',
        error.response?.status
      );
    }
    throw new Error(error.message);
  }
  console.error('API Hatası:', error);
  throw new Error('Beklenmeyen bir hata oluştu');
};

const API_URL = 'https://vet-hub-backend.onrender.com';

const DEFAULT_PET_IMAGES = {
  kedi: 'https://raw.githubusercontent.com/yunusemreyakisan/vetika-app/main/assets/cat_1998592.png',
  köpek: 'https://raw.githubusercontent.com/yunusemreyakisan/vetika-app/main/assets/dog_1998627.png'
};

const BASE_URL = 'https://vet-hub-backend.onrender.com/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - her istekte token ekle
api.interceptors.request.use(
  async (config) => {
    const token = await getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const getToken = async () => {
  try {
    // İlk olarak normal token'ı kontrol et
    let token = await AsyncStorage.getItem('token');
    
    // Eğer bulunamadıysa, alternatif anahtarı kontrol et
    if (!token) {
      token = await AsyncStorage.getItem('userToken');
      if (token) {
        console.log('Token "userToken" anahtarında bulundu');
      }
    } else {
      console.log('Token "token" anahtarında bulundu');
    }
    
    if (!token) {
      console.warn('⚠️ Token bulunamadı! Kullanıcı giriş yapmamış olabilir');
    } else {
      console.log('Token bulundu:', token.substring(0, 15) + '...');
    }
    
    return token;
  } catch (error) {
    console.error('getToken error:', error);
    return null;
  }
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

// Cloudinary'ye doğrudan yükleme yapan fonksiyon
export const uploadToCloudinary = async (
  imageUri: string,
  folder: string = 'profile_photos'
): Promise<string> => {
  try {
    console.log('📸 Cloudinary yükleme işlemi başlıyor:', imageUri);
    console.log('📁 Hedef klasör:', folder);
    
    // Cloudinary bilgileri - gerçekte bunlar .env içerisinde olmalı
    const cloudName = 'dj2nuhlpz';
    const uploadPreset = 'vethub-preset';
    const apiUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
    
    console.log('🔗 Cloudinary URL:', apiUrl);
    
    // URI'den veri tipini öğren
    const uriParts = imageUri.split('.');
    const fileType = uriParts[uriParts.length - 1];
    
    // FormData oluştur
    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      type: `image/${fileType}`,
      name: `upload_${Date.now()}.${fileType}`
    } as any);
    
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', folder);
    
    console.log('🔄 Cloudinary isteği gönderiliyor...');
    
    const startTime = Date.now();
    const response = await fetch(apiUrl, {
      method: 'POST',
      body: formData
    });
    
    const duration = Date.now() - startTime;
    console.log(`⏱️ Cloudinary yanıt süresi: ${duration}ms`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Cloudinary hata yanıtı:', errorText);
      throw new Error(`Cloudinary yükleme hatası: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ Cloudinary yanıtı alındı:', {
      public_id: data.public_id,
      format: data.format,
      width: data.width,
      height: data.height,
      bytes: data.bytes,
      url: data.url,
      secure_url: data.secure_url
    });
    
    // Güvenli URL'i döndür
    return data.secure_url;
  } catch (error) {
    console.error('❌ Cloudinary yükleme hatası:', error);
    throw error;
  }
};

// Fotoğraf yükleme fonksiyonu (hayvan veya profil fotoğrafı için kullanılabilir)
export const uploadImage = async (
  imageUri: string, 
  type: 'pet' | 'profile' = 'pet'
): Promise<string> => {
  try {
    console.log(`📸 ${type === 'profile' ? 'Profil' : 'Hayvan'} fotoğrafı yükleniyor:`, imageUri);
    
    // Önce Cloudinary'ye yüklemeyi dene
    try {
      console.log('🔄 Cloudinary yükleme deneniyor...');
      const folder = type === 'profile' ? 'profile_photos' : 'pet_photos';
      const cloudinaryUrl = await uploadToCloudinary(imageUri, folder);
      
      if (cloudinaryUrl) {
        console.log('✅ Cloudinary yüklemesi başarılı:', cloudinaryUrl);
        return cloudinaryUrl;
      }
    } catch (cloudinaryError) {
      console.error('❌ Cloudinary yüklemesi başarısız:', cloudinaryError);
      console.log('⚠️ Backend API ile devam ediliyor...');
    }
    
    // Cloudinary başarısız olursa backend API'yi dene
    console.log('🔄 Backend API ile yükleme deneniyor...');
    
    // Dosya adını ve tipini ayarla
    const uriParts = imageUri.split('.');
    const fileType = uriParts[uriParts.length - 1];

    // FormData oluştur
    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      name: `${type}_photo.${fileType}`,
      type: `image/${fileType}`
    } as any);

    // Headers'ı oluştur
    const headers: any = {
      'Content-Type': 'multipart/form-data',
    };
    
    // Token ekle
    const token = await getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
      console.log('🔑 Yetkilendirme: Token eklendi');
    } else {
      console.warn('⚠️ Token bulunamadı!');
    }
    
    // API URL'leri deneyelim
    const apiUrls = [
      `${API_URL}/api/upload-photo`,
      `${API_URL}/upload-photo`,
      'https://vet-hub-backend.onrender.com/api/upload-photo'
    ];
    
    let lastError = null;
    
    for (const url of apiUrls) {
      try {
        console.log('🔄 Backend yükleme deneniyor:', url);
        
        // API'ye gönder
        const response = await fetch(url, {
          method: 'POST',
          headers: headers,
          body: formData
        });

        // Response kontrolü
        console.log(`📊 ${url} yanıt durumu:`, response.status);

        // HTML yanıt mı?
        const contentType = response.headers.get('content-type');
        if (contentType && !contentType.includes('application/json')) {
          const text = await response.text();
          console.log('⚠️ JSON olmayan yanıt:', text.substring(0, 200));
          continue;
        }

        const data = await response.json();
        console.log('📄 Yanıt içeriği:', data);

        if (response.ok && data.success) {
          console.log('✅ Backend API yüklemesi başarılı:', data.url);
          return data.url;
        } else {
          console.error('❌ API başarısız:', data.message);
          lastError = new Error(data.message || 'Fotoğraf yüklenemedi');
        }
      } catch (err) {
        console.error(`❌ ${url} hatası:`, err);
        lastError = err;
      }
    }
    
    throw lastError || new Error('Tüm API endpoint denemeleri başarısız');
  } catch (error) {
    console.error('❌ Fotoğraf yükleme ana hatası:', error);
    
    // Geliştirme modundaysa varsayılan görsel döndür
    if (__DEV__) {
      console.warn('⚠️ DEV modunda varsayılan fotoğraf döndürülüyor');
      
      // GitHub'da barındırılan gerçek resim URL'leri döndürelim
      // Bunlar backend tarafından kabul edilebilir URL'ler
      if (type === 'profile') {
        const avatarUrl = 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/defaultpp_f8wek0.png';
        console.log('👤 Dev modu profil resmi:', avatarUrl);
        return avatarUrl;
      } else {
        const petUrl = DEFAULT_PET_IMAGES.kedi;
        console.log('🐱 Dev modu hayvan resmi:', petUrl); 
        return petUrl;
      }
    }
    
    // Hata durumunda boş string döndürmeyi tercih ediyoruz
    return '';
  }
};

export const addPet = async (petData: PetData): Promise<PetResponse> => {
  try {
    console.log('===== EVCİL HAYVAN EKLEME İŞLEMİ BAŞLADI =====');
    
    // Varsayılan fotoğraf URL'sini ayarla
    const defaultPhotoUrl = petData.species.toLowerCase().includes('kedi')
      ? DEFAULT_PET_IMAGES.kedi
      : DEFAULT_PET_IMAGES.köpek;

    const transformedData = {
      ...petData,
      photo_url: petData.photo_url || defaultPhotoUrl,
      gender: petData.gender.toLowerCase()
    };

    console.log('📊 [addPet] İşlenmiş veri:', JSON.stringify(transformedData, null, 2));
    
    // 1. Token kontrolü - en güncel token'ı al
    const token = await getToken();
    console.log('🔑 [addPet] Token durumu:', token ? 'Token mevcut' : 'Token bulunamadı!');
    if (token) {
      console.log('🔑 [addPet] Token (ilk 30 karakter):', token.substring(0, 30));
      
      // Token formatı JWT ise (Bearer token) kontrol et
      const parts = token.split('.');
      if (parts.length === 3) {
        try {
          // Header kısmını decode et
          const header = JSON.parse(atob(parts[0]));
          console.log('🔑 [addPet] Token header:', JSON.stringify(header));
          
          // Payload (body) kısmını decode et
          const payload = JSON.parse(atob(parts[1]));
          console.log('🔑 [addPet] Token payload:', JSON.stringify(payload));
          
          // Token süresini kontrol et
          if (payload.exp) {
            const expiryDate = new Date(payload.exp * 1000);
            const now = new Date();
            const isExpired = expiryDate < now;
            console.log('🔑 [addPet] Token süresi:', isExpired ? 'SÜRESİ DOLMUŞ! ⚠️' : 'Geçerli ✓');
            console.log('🔑 [addPet] Token bitiş tarihi:', expiryDate.toLocaleString());
          }
        } catch (e) {
          console.log('🔑 [addPet] Token decode edilemedi. JWT formatında olmayabilir.');
        }
      } else {
        console.log('🔑 [addPet] Token JWT formatında değil');
      }
    } else {
      console.error('🔑 [addPet] Token bulunamadı! Oturum açık olmayabilir.');
    }
    
    // 2. Network durumu kontrolü
    console.log('🌐 [addPet] Ağ durumu kontrolü yapılıyor...');
    try {
      const networkTestResponse = await fetch('https://www.google.com', { method: 'HEAD' });
      console.log('🌐 [addPet] İnternet bağlantısı:', networkTestResponse.ok ? 'Aktif ✅' : 'Sorun var ❌');
    } catch (netErr) {
      console.error('🌐 [addPet] İnternet bağlantısında sorun tespit edildi:', netErr);
    }
    
    // 3. Farklı endpoint'leri ve yöntemleri deneyelim
    const endpointsToTry = [
      { url: `${API_URL}/api/pets`, method: 'POST' },
      { url: `${API_URL}/pets`, method: 'POST' },
      { url: 'https://vet-hub-backend.onrender.com/api/pets', method: 'POST' }
    ];
    
    let lastError = null;
    let successData = null;
    
    for (const endpoint of endpointsToTry) {
      try {
        console.log(`\n🔄 [addPet] Endpoint deneniyor: ${endpoint.url} (${endpoint.method})`);
        
        // Headers hazırla (farklı kombinasyonlar)
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        };
        
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        console.log('📋 [addPet] İstek başlıkları:', JSON.stringify(headers));
        console.log('📦 [addPet] İstek gövdesi:', JSON.stringify(transformedData));
        
        // İstek zamanını kaydet
        const requestStartTime = Date.now();
        
        // İsteği gönder
        const response = await fetch(endpoint.url, {
          method: endpoint.method,
          headers: headers,
          body: JSON.stringify(transformedData)
        });
        
        // İstek süresini ölç
        const requestDuration = Date.now() - requestStartTime;
        console.log(`⏱️ [addPet] İstek süresi: ${requestDuration}ms`);
        
        // Yanıt başlıklarını logla
        const responseHeaders: Record<string, string> = {};
        response.headers.forEach((value, key) => {
          responseHeaders[key] = value;
        });
        console.log('📋 [addPet] Yanıt başlıkları:', JSON.stringify(responseHeaders));
        
        // Yanıt durumunu kontrol et
        console.log('📊 [addPet] Yanıt durumu:', response.status, response.statusText);
        
        // Yanıt içeriği
        const contentType = response.headers.get('content-type');
        console.log('📊 [addPet] Yanıt içerik tipi:', contentType);
        
        // Yanıtı önce ham metin olarak al, sonra JSON olarak parse et (eğer mümkünse)
        let responseText = '';
        try {
          responseText = await response.text();
          console.log('📄 [addPet] Ham yanıt:', responseText.length > 500 ? 
                      responseText.substring(0, 500) + '... (kesildi)' : 
                      responseText);
          
          // Eğer HTML yanıt geldiyse, Cloudflare veya başka bir sorun olabilir
          if (responseText.includes('cloudflare') || responseText.includes('<html')) {
            console.error('🚫 [addPet] Cloudflare veya HTML yanıtı tespit edildi!');
            
            // Cloudflare hatası ise, IP/CORS kısıtlaması olabilir
            if (responseText.includes('403 Forbidden') && responseText.includes('cloudflare')) {
              console.error('🚫 [addPet] Cloudflare 403 Forbidden hatası! IP adresi engellenmiş olabilir.');
            }
            
            // Basit HTML parser ile daha fazla bilgi çıkar
            const titleMatch = responseText.match(/<title>(.*?)<\/title>/);
            if (titleMatch && titleMatch[1]) {
              console.error('🚫 [addPet] HTML Başlık:', titleMatch[1]);
            }
            
            // Devam et ve JSON olarak parse etmeyi deneme
            lastError = new Error(`API yanıtı HTML içeriyor: ${titleMatch?.[1] || 'Bilinmeyen HTML yanıtı'}`);
            continue;
          }
            
          // JSON olarak parse et
          if (contentType && contentType.includes('application/json')) {
            const data = JSON.parse(responseText);
            console.log('📊 [addPet] JSON yanıtı:', JSON.stringify(data, null, 2));
            
            if (response.ok && data.success) {
              console.log('✅ [addPet] Başarılı yanıt alındı');
              successData = data;
              break;
            } else {
              console.error('❌ [addPet] Başarısız yanıt:', data.message || 'Bilinmeyen hata');
              lastError = new Error(data.message || 'API yanıtı başarısız');
            }
          } else {
            console.error('❌ [addPet] Yanıt JSON formatında değil');
            lastError = new Error('API yanıtı JSON formatında değil');
          }
          
        } catch (parseError) {
          console.error('❌ [addPet] Yanıt işlenirken hata:', parseError);
          console.error('❌ [addPet] Ham yanıt:', responseText);
          lastError = parseError;
        }
        
      } catch (endpointError: any) {
        console.error(`❌ [addPet] ${endpoint.url} için hata:`, endpointError);
        console.error('❌ [addPet] Hata detayı:', endpointError.stack || endpointError);
        lastError = endpointError;
      }
    }
    
    // 4. Sonuçları değerlendir
    if (successData) {
      console.log('✅ [addPet] Evcil hayvan başarıyla eklendi:', successData);
      console.log('===== EVCİL HAYVAN EKLEME İŞLEMİ BAŞARIYLA TAMAMLANDI =====');
      return successData;
    } else {
      console.error('❌ [addPet] Tüm endpoint denemeleri başarısız oldu');
      
      // Geliştirici modunda mock yanıt döndür
      if (__DEV__) {
        console.warn('⚠️ [addPet] DEV modunda mock yanıt döndürülüyor');
        return {
          success: true,
          message: 'DEV modunda mock başarı yanıtı',
          data: {
            id: Math.floor(Math.random() * 1000),
            user_id: 1,
            name: transformedData.name,
            age: transformedData.age || 0,
            gender: transformedData.gender,
            species: transformedData.species,
            photo_url: transformedData.photo_url,
            allergies: transformedData.allergies || '',
            health_info: transformedData.health_info || '',
            general_info: transformedData.general_info || '',
            birth_date: undefined,
            sub_species: undefined,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        };
      }
      
      throw lastError || new Error('Evcil hayvan eklenirken bir hata oluştu');
    }
    
  } catch (error: any) {
    console.error('❌ [addPet] Ana hata yakalayıcısı:', error);
    console.error('❌ [addPet] Hata mesajı:', error.message);
    console.error('❌ [addPet] Hata stack:', error.stack);
    console.log('===== EVCİL HAYVAN EKLEME İŞLEMİ BAŞARISIZ OLDU =====');
    return handleApiError(error);
  }
};

export const getPetDetails = async (id: string): Promise<PetDetails> => {
  try {
    console.log('=== PET DETAYLARI İSTEĞİ BAŞLADI ===');
    console.log('Pet ID:', id);

    const token = await getToken();
    if (!token) {
      console.error('❌ Token bulunamadı');
      throw new Error('Oturum açık değil. Lütfen tekrar giriş yapın.');
    }

    console.log('🔑 Token alındı:', token.substring(0, 15) + '...');

    // API URL'lerini deneyelim
    const urls = [
      `${API_URL}/api/pets/${id}`,
      `${API_URL}/pets/${id}`,
      'https://vet-hub-backend.onrender.com/api/pets/' + id,
      'https://vet-hub-backend.onrender.com/pets/' + id
    ];

    let lastError: any = null;
    let responseData: any = null;

    for (const url of urls) {
      try {
        console.log(`\n🔄 ${url} deneniyor...`);

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
        });

        console.log('📡 Yanıt durumu:', response.status);
        console.log('📋 Content-Type:', response.headers.get('content-type'));

        const contentType = response.headers.get('content-type');
        if (contentType && !contentType.includes('application/json')) {
          const text = await response.text();
          console.log('⚠️ JSON olmayan yanıt:', text.substring(0, 200));
          continue;
        }

        const data = await response.json();
        console.log('📦 API yanıtı:', JSON.stringify(data).substring(0, 200));

        if (response.ok && data.success) {
          console.log('✅ Başarılı yanıt alındı');
          responseData = data;
          break;
        } else {
          console.log('❌ Başarısız yanıt:', data.message || 'Bilinmeyen hata');
          lastError = new Error(data.message || 'Pet detayları alınamadı');
        }
      } catch (err) {
        console.error(`❌ ${url} için hata:`, err);
        lastError = err;
      }
    }

    if (!responseData) {
      console.error('❌ Hiçbir endpoint başarılı yanıt vermedi');
      
      // Geliştirme modunda mock veri döndür
      if (__DEV__) {
        console.warn('⚠️ DEV MODUNDA MOCK VERİ DÖNDÜRÜLÜYOR!');
        return {
          id: Number(id),
          user_id: 1,
          name: "Örnek Pet",
          age: 3,
          gender: "erkek",
          species: "Kedi",
          photo_url: "https://raw.githubusercontent.com/yunusemreyakisan/vetika-app/main/assets/cat_1998592.png",
          allergies: "Yok",
          health_info: "Sağlıklı",
          general_info: "Oyun oynamayı sever",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
      }
      
      throw lastError || new Error('Pet detayları alınamadı');
    }

    if (!responseData.data) {
      console.error('❌ API yanıtında data yok:', responseData);
      throw new Error('Pet detayları bulunamadı');
    }

    // API'den gelen veriyi dönüştür
    const petData = {
      id: Number(responseData.data.id),
      user_id: Number(responseData.data.user_id),
      name: responseData.data.name,
      age: Number(responseData.data.age),
      gender: responseData.data.gender,
      species: responseData.data.species,
      photo_url: responseData.data.photo_url,
      allergies: responseData.data.allergies || '',
      health_info: responseData.data.health_info || '',
      general_info: responseData.data.general_info || '',
      birth_date: responseData.data.birth_date,
      sub_species: responseData.data.sub_species,
      created_at: responseData.data.created_at,
      updated_at: responseData.data.updated_at
    };

    console.log('✅ Dönüştürülmüş pet verisi:', petData);
    console.log('=== PET DETAYLARI İSTEĞİ TAMAMLANDI ===\n');

    return petData;
  } catch (error) {
    console.error('❌ getPetDetails hatası:', error);
    
    // Geliştirme modunda mock veri döndür
    if (__DEV__) {
      console.warn('⚠️ DEV MODUNDA MOCK VERİ DÖNDÜRÜLÜYOR!');
      return {
        id: Number(id),
        user_id: 1,
        name: "Örnek Pet",
        age: 3,
        gender: "erkek",
        species: "Kedi",
        photo_url: "https://raw.githubusercontent.com/yunusemreyakisan/vetika-app/main/assets/cat_1998592.png",
        allergies: "Yok",
        health_info: "Sağlıklı",
        general_info: "Oyun oynamayı sever",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }

    if (error instanceof Error) {
      throw new ApiError(error.message);
    }
    
    throw new ApiError('Pet detayları alınırken beklenmeyen bir hata oluştu');
  }
};

export const addPetNote = async (petId: string, noteData: {
  text: string;
  type: 'general' | 'medical' | 'allergy';
}) => {
  try {
    console.log('===== EVCİL HAYVAN NOTU EKLEME İŞLEMİ BAŞLADI =====');
    console.log('📝 [addPetNote] Notun ekleneceği pet ID:', petId);
    console.log('📋 [addPetNote] Eklenecek not verisi:', JSON.stringify(noteData, null, 2));
    
    // Veri doğrulama
    if (!noteData.text) {
      console.error('❌ [addPetNote] Not metni boş olamaz');
      throw new Error('Not metni gereklidir');
    }
    
    if (!noteData.type || !['general', 'medical', 'allergy'].includes(noteData.type)) {
      console.error('❌ [addPetNote] Geçersiz not tipi:', noteData.type);
      throw new Error('Geçerli bir not tipi seçin: general, medical, allergy');
    }
    
    // Token kontrolü
    const token = await getToken();
    console.log('🔑 [addPetNote] Token durumu:', token ? 'Token mevcut' : 'Token bulunamadı!');
    if (!token) {
      console.error('❌ [addPetNote] Token bulunamadı! İşlem yapılamaz.');
      throw new Error('Oturum açık değil. Lütfen tekrar giriş yapın.');
    }
    
    // Farklı endpoint'leri deneyelim
    const endpointsToTry = [
      { url: `${API_URL}/api/pets/${petId}/notes`, method: 'POST' },
      { url: `${API_URL}/pets/${petId}/notes`, method: 'POST' },
      { url: 'https://vet-hub-backend.onrender.com/api/pets/' + petId + '/notes', method: 'POST' }
    ];
    
    let lastError = null;
    let successData = null;
    
    for (const endpoint of endpointsToTry) {
      try {
        console.log(`\n🔄 [addPetNote] Endpoint deneniyor: ${endpoint.url} (${endpoint.method})`);
        
        // Headers hazırla
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        };
        
        console.log('📋 [addPetNote] İstek başlıkları:', JSON.stringify(headers));
        console.log('📦 [addPetNote] İstek gövdesi:', JSON.stringify(noteData));
        
        // İstek zamanını kaydet
        const requestStartTime = Date.now();
        
        // İsteği gönder
        const response = await fetch(endpoint.url, {
          method: endpoint.method,
          headers: headers,
          body: JSON.stringify(noteData)
        });
        
        // İstek süresini ölç
        const requestDuration = Date.now() - requestStartTime;
        console.log(`⏱️ [addPetNote] İstek süresi: ${requestDuration}ms`);
        
        // Yanıt durumunu kontrol et
        console.log('📊 [addPetNote] Yanıt durumu:', response.status, response.statusText);
        
        // Yanıt içeriği
        const contentType = response.headers.get('content-type');
        console.log('📊 [addPetNote] Yanıt içerik tipi:', contentType);
        
        // Yanıtı önce ham metin olarak al
        let responseText = '';
        try {
          responseText = await response.text();
          console.log('📄 [addPetNote] Ham yanıt:', responseText.length > 500 ? 
                      responseText.substring(0, 500) + '... (kesildi)' : 
                      responseText);
          
          // HTML yanıt kontrolü
          if (responseText.includes('cloudflare') || responseText.includes('<html')) {
            console.error('🚫 [addPetNote] Cloudflare veya HTML yanıtı tespit edildi!');
            
            if (responseText.includes('403 Forbidden')) {
              console.error('🚫 [addPetNote] 403 Forbidden hatası! Yetkilendirme sorunu olabilir.');
            }
            
            const titleMatch = responseText.match(/<title>(.*?)<\/title>/);
            if (titleMatch && titleMatch[1]) {
              console.error('🚫 [addPetNote] HTML Başlık:', titleMatch[1]);
            }
            
            lastError = new Error(`API yanıtı HTML içeriyor: ${titleMatch?.[1] || 'Bilinmeyen HTML yanıtı'}`);
            continue;
          }
            
          // JSON olarak parse et
          if (contentType && contentType.includes('application/json')) {
            const data = JSON.parse(responseText);
            console.log('📊 [addPetNote] JSON yanıtı:', JSON.stringify(data, null, 2));
            
            if (response.ok && data.success) {
              console.log('✅ [addPetNote] Başarılı yanıt alındı');
              successData = data;
              break;
            } else {
              console.error('❌ [addPetNote] Başarısız yanıt:', data.message || 'Bilinmeyen hata');
              lastError = new Error(data.message || 'API yanıtı başarısız');
            }
          } else {
            console.error('❌ [addPetNote] Yanıt JSON formatında değil');
            lastError = new Error('API yanıtı JSON formatında değil');
          }
          
        } catch (parseError) {
          console.error('❌ [addPetNote] Yanıt işlenirken hata:', parseError);
          console.error('❌ [addPetNote] Ham yanıt:', responseText);
          lastError = parseError;
        }
        
      } catch (endpointError: any) {
        console.error(`❌ [addPetNote] ${endpoint.url} için hata:`, endpointError);
        console.error('❌ [addPetNote] Hata detayı:', endpointError.stack || endpointError);
        lastError = endpointError;
      }
    }
    
    // Sonuçları değerlendir
    if (successData) {
      console.log('✅ [addPetNote] Not başarıyla eklendi:', successData);
      console.log('===== EVCİL HAYVAN NOTU EKLEME İŞLEMİ BAŞARIYLA TAMAMLANDI =====');
      return successData;
    } else {
      console.error('❌ [addPetNote] Tüm endpoint denemeleri başarısız oldu');
      
      // Geliştirici modunda mock yanıt döndür
      if (__DEV__) {
        console.warn('⚠️ [addPetNote] DEV modunda mock yanıt döndürülüyor');
        const mockResponse = {
          success: true,
          message: 'DEV modunda: Not başarıyla eklendi',
          data: {
            id: Math.floor(Math.random() * 1000),
            pet_id: Number(petId),
            text: noteData.text,
            type: noteData.type,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        };
        console.log('✅ [addPetNote] Mock yanıt:', mockResponse);
        return mockResponse;
      }
      
      throw lastError || new Error('Not eklenirken bir hata oluştu');
    }
    
  } catch (error: any) {
    console.error('❌ [addPetNote] Ana hata yakalayıcısı:', error);
    console.error('❌ [addPetNote] Hata mesajı:', error.message);
    console.error('❌ [addPetNote] Hata stack:', error.stack);
    console.log('===== EVCİL HAYVAN NOTU EKLEME İŞLEMİ BAŞARISIZ OLDU =====');
    
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error('Not eklenirken beklenmeyen bir hata oluştu');
  }
};

export const updatePetDetails = async (id: string, petData: Partial<PetData>): Promise<PetResponse> => {
  try {
    console.log('===== EVCİL HAYVAN GÜNCELLEME İŞLEMİ BAŞLADI =====');
    console.log('🔄 [updatePet] Güncellenecek pet ID:', id);
    console.log('📝 [updatePet] Güncellenecek veriler:', JSON.stringify(petData, null, 2));

    // 1. Token kontrolü
    const token = await getToken();
    console.log('🔑 [updatePet] Token durumu:', token ? 'Token mevcut' : 'Token bulunamadı!');
    if (!token) {
      console.error('❌ [updatePet] Token bulunamadı! İşlem yapılamaz.');
      throw new Error('Oturum açık değil. Lütfen tekrar giriş yapın.');
    }
    
    // 2. Önce mevcut pet bilgilerini al
    console.log('🔍 [updatePet] Mevcut pet bilgileri alınıyor...');
    let currentPetDetails: PetDetails;
    
    try {
      currentPetDetails = await getPetDetails(id);
      console.log('✅ [updatePet] Mevcut pet bilgileri alındı:', JSON.stringify(currentPetDetails, null, 2));
    } catch (fetchError) {
      console.error('❌ [updatePet] Mevcut pet bilgileri alınamadı:', fetchError);
      throw new Error('Mevcut pet bilgileri alınamadı: ' + (fetchError instanceof Error ? fetchError.message : 'Bilinmeyen hata'));
    }
    
    // 3. Mevcut veri ile güncellenecek veriyi birleştir
    const updatedData = {
      name: currentPetDetails.name,  // Özellikle name alanı API tarafından zorunlu
      age: currentPetDetails.age,
      gender: currentPetDetails.gender,
      species: currentPetDetails.species,
      photo_url: currentPetDetails.photo_url,
      allergies: currentPetDetails.allergies,
      health_info: currentPetDetails.health_info,
      general_info: currentPetDetails.general_info,
      // Varsa birth_date ve sub_species de eklenebilir
      ...petData // Güncellenecek alanları üzerine yaz
    };
    
    console.log('📋 [updatePet] Birleştirilmiş güncelleme verisi:', JSON.stringify(updatedData, null, 2));

    // Veri doğrulama ve normalizasyon
    const normalizedData = { ...updatedData };

    // Cinsiyet kontrolü ve normalizasyonu
    if (normalizedData.gender) {
      console.log('📊 [updatePet] Gelen cinsiyet değeri:', normalizedData.gender);
      const validGenders = ['erkek', 'kız', 'bilmiyorum'];
      
      // Türkçe karakter düzeltmesi
      let normalizedGender = normalizedData.gender;
      if (normalizedGender === 'kiz') {
        normalizedGender = 'kız';
      }
      console.log('📊 [updatePet] Normalize edilmiş cinsiyet:', normalizedGender);

      if (!validGenders.includes(normalizedGender)) {
        throw new Error('Geçersiz cinsiyet değeri. Geçerli değerler: erkek, kız, bilmiyorum');
      }
      normalizedData.gender = normalizedGender;
    }

    // Yaş kontrolü
    if (normalizedData.age !== undefined) {
      console.log('📊 [updatePet] Gelen yaş değeri:', normalizedData.age);
      if (isNaN(normalizedData.age) || normalizedData.age < 0 || normalizedData.age > 30) {
        throw new Error('Geçersiz yaş değeri. Yaş 0-30 arasında olmalıdır.');
      }
    }

    // Doğum tarihi kontrolü
    if (normalizedData.birth_date) {
      console.log('📊 [updatePet] Gelen doğum tarihi:', normalizedData.birth_date);
      const birthDate = new Date(normalizedData.birth_date);
      if (isNaN(birthDate.getTime())) {
        throw new Error('Geçersiz doğum tarihi formatı');
      }
    }
    
    // 4. Farklı endpoint'leri ve yöntemleri deneyelim
    const endpointsToTry = [
      { url: `${API_URL}/api/pets/${id}`, method: 'PUT' },
      { url: `${API_URL}/pets/${id}`, method: 'PUT' },
      { url: 'https://vet-hub-backend.onrender.com/api/pets/' + id, method: 'PUT' }
    ];
    
    let lastError = null;
    let successData = null;
    
    for (const endpoint of endpointsToTry) {
      try {
        console.log(`\n🔄 [updatePet] Endpoint deneniyor: ${endpoint.url} (${endpoint.method})`);
        
        // Headers hazırla
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        };
        
        console.log('📋 [updatePet] İstek başlıkları:', JSON.stringify(headers));
        console.log('📦 [updatePet] İstek gövdesi:', JSON.stringify(normalizedData));
        
        // İstek zamanını kaydet
        const requestStartTime = Date.now();
        
        // İsteği gönder
        const response = await fetch(endpoint.url, {
          method: endpoint.method,
          headers: headers,
          body: JSON.stringify(normalizedData)
        });
        
        // İstek süresini ölç
        const requestDuration = Date.now() - requestStartTime;
        console.log(`⏱️ [updatePet] İstek süresi: ${requestDuration}ms`);
        
        // Yanıt başlıklarını logla
        const responseHeaders: Record<string, string> = {};
        response.headers.forEach((value, key) => {
          responseHeaders[key] = value;
        });
        console.log('📋 [updatePet] Yanıt başlıkları:', JSON.stringify(responseHeaders));
        
        // Yanıt durumunu kontrol et
        console.log('📊 [updatePet] Yanıt durumu:', response.status, response.statusText);
        
        // Yanıt içeriği
        const contentType = response.headers.get('content-type');
        console.log('📊 [updatePet] Yanıt içerik tipi:', contentType);
        
        // Yanıtı önce ham metin olarak al, sonra JSON olarak parse et
        let responseText = '';
        try {
          responseText = await response.text();
          console.log('📄 [updatePet] Ham yanıt:', responseText.length > 500 ? 
                     responseText.substring(0, 500) + '... (kesildi)' : 
                     responseText);
          
          // Eğer HTML yanıt geldiyse, Cloudflare veya başka bir sorun olabilir
          if (responseText.includes('cloudflare') || responseText.includes('<html')) {
            console.error('🚫 [updatePet] Cloudflare veya HTML yanıtı tespit edildi!');
            
            // Cloudflare hatası ise, IP/CORS kısıtlaması olabilir
            if (responseText.includes('403 Forbidden') && responseText.includes('cloudflare')) {
              console.error('🚫 [updatePet] Cloudflare 403 Forbidden hatası! IP adresi engellenmiş olabilir.');
            }
            
            // Basit HTML parser ile daha fazla bilgi çıkar
            const titleMatch = responseText.match(/<title>(.*?)<\/title>/);
            if (titleMatch && titleMatch[1]) {
              console.error('🚫 [updatePet] HTML Başlık:', titleMatch[1]);
            }
            
            // Devam et ve JSON olarak parse etmeyi deneme
            lastError = new Error(`API yanıtı HTML içeriyor: ${titleMatch?.[1] || 'Bilinmeyen HTML yanıtı'}`);
            continue;
          }
            
          // JSON olarak parse et
          if (contentType && contentType.includes('application/json')) {
            const data = JSON.parse(responseText);
            console.log('📊 [updatePet] JSON yanıtı:', JSON.stringify(data, null, 2));
            
            if (response.ok && data.success) {
              console.log('✅ [updatePet] Başarılı yanıt alındı');
              successData = data;
              break;
            } else {
              // Daha detaylı hata mesajı
              let errorMessage = 'API yanıtı başarısız';
              if (data.message) {
                errorMessage = data.message;
              } else if (data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
                errorMessage = data.errors.map((err: any) => err.msg || err.message || JSON.stringify(err)).join(', ');
              }
              
              console.error('❌ [updatePet] Başarısız yanıt:', errorMessage);
              lastError = new Error(errorMessage);
            }
          } else {
            console.error('❌ [updatePet] Yanıt JSON formatında değil');
            lastError = new Error('API yanıtı JSON formatında değil');
          }
          
        } catch (parseError) {
          console.error('❌ [updatePet] Yanıt işlenirken hata:', parseError);
          console.error('❌ [updatePet] Ham yanıt:', responseText);
          lastError = parseError;
        }
        
      } catch (endpointError: any) {
        console.error(`❌ [updatePet] ${endpoint.url} için hata:`, endpointError);
        console.error('❌ [updatePet] Hata detayı:', endpointError.stack || endpointError);
        lastError = endpointError;
      }
    }
    
    // Sonuçları değerlendir
    if (successData) {
      console.log('✅ [updatePet] Evcil hayvan başarıyla güncellendi:', successData);
      console.log('===== EVCİL HAYVAN GÜNCELLEME İŞLEMİ BAŞARIYLA TAMAMLANDI =====');
      return successData;
    } else {
      console.error('❌ [updatePet] Tüm endpoint denemeleri başarısız oldu');
      
      // Geliştirici modunda mock yanıt döndür
      if (__DEV__) {
        console.warn('⚠️ [updatePet] DEV modunda mock yanıt döndürülüyor');
        return {
          success: true,
          message: 'DEV modunda: Evcil hayvan başarıyla güncellendi',
          data: {
            id: Number(id),
            user_id: currentPetDetails.user_id,
            name: normalizedData.name,
            age: normalizedData.age,
            gender: normalizedData.gender,
            species: normalizedData.species,
            photo_url: normalizedData.photo_url,
            allergies: normalizedData.allergies,
            health_info: normalizedData.health_info,
            general_info: normalizedData.general_info,
            created_at: currentPetDetails.created_at,
            updated_at: new Date().toISOString()
          }
        };
      }
      
      throw lastError || new Error('Evcil hayvan güncellenirken bir hata oluştu');
    }
    
  } catch (error: any) {
    console.error('❌ [updatePet] Ana hata yakalayıcısı:', error);
    console.error('❌ [updatePet] Hata mesajı:', error.message);
    console.error('❌ [updatePet] Hata stack:', error.stack);
    console.log('===== EVCİL HAYVAN GÜNCELLEME İŞLEMİ BAŞARISIZ OLDU =====');
    
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error('Beklenmeyen bir hata oluştu');
  }
};

export const getPets = async (): Promise<{success: boolean; data: PetResponse['data'][]}> => {
  try {
    console.log('=== EVCİL HAYVANLAR LİSTESİ İSTEĞİ ===');

    // Token'ı önce kontrol edelim
    const token = await getToken();
    console.log('Token kontrolü:', token ? 'Token var ✓' : 'Token yok ✗');
    
    if (!token) {
      console.warn('⚠️ Oturum açık değil veya token bulunamadı!');
    }

    // Farklı URL'leri deneyelim
    const urls = [
      `${API_URL}/api/pets`,
      'https://vet-hub-backend.onrender.com/api/pets'
    ];
    
    let lastError: any = null;
    let responseData: any = null;
    
    // Her URL'i sırayla deneyelim
    for (const url of urls) {
      try {
        console.log(`${url} deneniyor...`);
        
        // Headers'ı doğru şekilde hazırlayalım
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        };
        
        // Token'ı MUTLAKA ekle
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
          console.log('Auth header eklendi:', `Bearer ${token.substring(0, 15)}...`);
        }
        
        console.log('Headers:', JSON.stringify(headers));
        
        // Fetch API ile deneyelim
        const fetchResponse = await fetch(url, {
          method: 'GET',
          headers: headers
        });
        
        // Response bilgileri
        console.log(`${url} - Status:`, fetchResponse.status);
        const contentType = fetchResponse.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
          responseData = await fetchResponse.json();
          console.log(`${url} - JSON yanıt:`, JSON.stringify(responseData).substring(0, 200));
          
          // Doğru formatta yanıt mı?
          if (responseData?.success === true && Array.isArray(responseData.data)) {
            console.log(`✅ ${url} başarılı! ${responseData.data.length} hayvan bulundu.`);
            return responseData;
          } else {
            console.log(`⚠️ ${url} başarısız yanıt:`, responseData.message || 'Bilinmeyen hata');
          }
        } else {
          // HTML vs. yanıt
          const text = await fetchResponse.text();
          console.log(`⚠️ ${url} HTML/Text yanıt:`, text.substring(0, 200));
        }
      } catch (err) {
        lastError = err;
        console.error(`❌ ${url} hata:`, err);
      }
    }
    
    // Hiçbir URL çalışmadıysa
    if (lastError) {
      console.error('Hiçbir endpoint çalışmadı. Son hata:', lastError);
      throw new Error('Evcil hayvanlar yüklenirken hata: Sunucuya erişilemiyor');
    }
    
    // Eğer yanıt alındıysa ama başarısızsa
    if (responseData) {
      console.error('Pets başarısız. Sunucu yanıtı:', JSON.stringify(responseData).substring(0, 200));
      
      // Backend mesajını göster
      if (responseData.message && responseData.message.includes('tokken')) {
        throw new Error('Oturum hatası: Yeniden giriş yapmalısınız');
      }
      
      throw new Error(responseData.message || 'Evcil hayvan bilgileri alınamadı');
    }
    
    throw new Error('Evcil hayvanlar yüklenirken beklenmeyen bir hata oluştu');
  } catch (error) {
    console.error('getPets error:', error);
    
    // Mock veri döndür (sadece geliştirme sırasında)
    if (__DEV__) {
      console.warn('⚠️ DEV MODUNDA MOCK VERİ DÖNDÜRÜLÜYOR!');
      return {
        success: true,
        data: [
          {
            id: 1,
            user_id: 1,
            name: "Örnek Kedi",
            age: 3,
            gender: "erkek",
            species: "Kedi",
            photo_url: "https://raw.githubusercontent.com/yunusemreyakisan/vetika-app/main/assets/cat_1998592.png",
            allergies: "Yok",
            health_info: "Sağlıklı",
            general_info: "Oyun oynamayı sever",
            created_at: "2025-05-14T14:34:19.451Z",
            updated_at: "2025-05-14T14:34:19.451Z"
          }
        ]
      };
    }
    
    if (error instanceof Error) {
      throw new ApiError(error.message);
    }
    
    throw new ApiError('Evcil hayvanlar yüklenirken bir hata oluştu');
  } finally {
    console.log('=== EVCİL HAYVANLAR LİSTESİ İSTEĞİ TAMAMLANDI ===');
  }
};

export const deletePet = async (id: string): Promise<PetResponse> => {
  try {
    console.log('===== EVCİL HAYVAN SİLME İŞLEMİ BAŞLADI =====');
    console.log('🗑️ [deletePet] Silinecek pet ID:', id);
    
    // 1. Token kontrolü
    const token = await getToken();
    console.log('🔑 [deletePet] Token durumu:', token ? 'Token mevcut' : 'Token bulunamadı!');
    if (!token) {
      console.error('❌ [deletePet] Token bulunamadı! İşlem yapılamaz.');
      throw new Error('Oturum açık değil. Lütfen tekrar giriş yapın.');
    }
    
    // 2. Farklı endpoint'leri deneyelim
    const endpointsToTry = [
      { url: `${API_URL}/api/pets/${id}`, method: 'DELETE' },
      { url: `${API_URL}/pets/${id}`, method: 'DELETE' },
      { url: 'https://vet-hub-backend.onrender.com/api/pets/' + id, method: 'DELETE' }
    ];
    
    let lastError = null;
    let successData = null;
    
    for (const endpoint of endpointsToTry) {
      try {
        console.log(`\n🔄 [deletePet] Endpoint deneniyor: ${endpoint.url} (${endpoint.method})`);
        
        // Headers hazırla
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        };
        
        console.log('📋 [deletePet] İstek başlıkları:', JSON.stringify(headers));
        
        // İsteği gönder
        const response = await fetch(endpoint.url, {
          method: endpoint.method,
          headers: headers
        });
        
        console.log('📊 [deletePet] Yanıt durumu:', response.status, response.statusText);
        
        // Yanıt içeriği
        const contentType = response.headers.get('content-type');
        console.log('📊 [deletePet] Yanıt içerik tipi:', contentType);
        
        let responseText = '';
        try {
          responseText = await response.text();
          console.log('📄 [deletePet] Ham yanıt:', responseText.length > 500 ? 
                     responseText.substring(0, 500) + '... (kesildi)' : 
                     responseText);
          
          // HTML yanıt kontrolü
          if (responseText.includes('cloudflare') || responseText.includes('<html')) {
            console.error('🚫 [deletePet] Cloudflare veya HTML yanıtı tespit edildi!');
            
            if (responseText.includes('403 Forbidden')) {
              console.error('🚫 [deletePet] 403 Forbidden hatası! Yetkilendirme sorunu olabilir.');
            }
            
            const titleMatch = responseText.match(/<title>(.*?)<\/title>/);
            if (titleMatch && titleMatch[1]) {
              console.error('🚫 [deletePet] HTML Başlık:', titleMatch[1]);
            }
            
            lastError = new Error(`API yanıtı HTML içeriyor: ${titleMatch?.[1] || 'Bilinmeyen HTML yanıtı'}`);
            continue;
          }
            
          // JSON yanıt kontrolü
          if (contentType && contentType.includes('application/json')) {
            const data = JSON.parse(responseText);
            console.log('📊 [deletePet] JSON yanıtı:', JSON.stringify(data, null, 2));
            
            if (response.ok && data.success) {
              console.log('✅ [deletePet] Başarılı yanıt alındı');
              successData = data;
              break;
            } else {
              console.error('❌ [deletePet] Başarısız yanıt:', data.message || 'Bilinmeyen hata');
              lastError = new Error(data.message || 'API yanıtı başarısız');
            }
          } else {
            console.error('❌ [deletePet] Yanıt JSON formatında değil');
            lastError = new Error('API yanıtı JSON formatında değil');
          }
          
        } catch (parseError) {
          console.error('❌ [deletePet] Yanıt işlenirken hata:', parseError);
          console.error('❌ [deletePet] Ham yanıt:', responseText);
          lastError = parseError;
        }
        
      } catch (endpointError: any) {
        console.error(`❌ [deletePet] ${endpoint.url} için hata:`, endpointError);
        lastError = endpointError;
      }
    }
    
    // Sonuçları değerlendir
    if (successData) {
      console.log('✅ [deletePet] Evcil hayvan başarıyla silindi:', successData);
      console.log('===== EVCİL HAYVAN SİLME İŞLEMİ BAŞARIYLA TAMAMLANDI =====');
      return successData;
    } else {
      console.error('❌ [deletePet] Tüm endpoint denemeleri başarısız oldu');
      
      // Geliştirici modunda mock yanıt döndür
      if (__DEV__) {
        console.warn('⚠️ [deletePet] DEV modunda mock yanıt döndürülüyor');
        return {
          success: true,
          message: 'DEV modunda: Evcil hayvan başarıyla silindi',
          data: {
            id: Number(id),
            user_id: 1,
            name: "Silinmiş Hayvan",
            age: 0,
            gender: "erkek",
            species: "Bilinmiyor",
            photo_url: "",
            allergies: "",
            health_info: "",
            general_info: "",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        };
      }
      
      throw lastError || new Error('Evcil hayvan silinirken bir hata oluştu');
    }
    
  } catch (error: any) {
    console.error('❌ [deletePet] Ana hata yakalayıcısı:', error);
    console.error('❌ [deletePet] Hata mesajı:', error.message);
    console.log('===== EVCİL HAYVAN SİLME İŞLEMİ BAŞARISIZ OLDU =====');
    return handleApiError(error);
  }
};

// Veteriner Klinik Servisleri
export const vetClinicService = {
  // Tüm veteriner kliniklerini getir
  getAllClinics: async () => {
    try {
      console.log('🔄 Veteriner klinikleri alınıyor...');
      const token = await getToken();
      
      if (!token) {
        console.error('Token bulunamadı!');
        return {
          success: false,
          message: 'Oturum açık değil'
        };
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      };

      // Doğru endpoint'i kullan
      const endpoints = [
        `${API_URL}/api/vet-clinics`,
        `${API_URL}/vet-clinics`,
        'https://vet-hub-backend.onrender.com/api/vet-clinics'
      ];

      let lastError = null;
      for (const endpoint of endpoints) {
        try {
          console.log(`Endpoint deneniyor: ${endpoint}`);
          const response = await fetch(endpoint, { headers });
          
          const contentType = response.headers.get('content-type');
          if (!contentType || !contentType.includes('application/json')) {
            console.warn(`${endpoint} için geçersiz content-type:`, contentType);
            continue;
          }

          const data = await response.json();
          
          if (!response.ok) {
            console.warn(`${endpoint} için ${response.status} hatası alındı:`, data);
            throw new Error(data.message || `HTTP error! status: ${response.status}`);
          }

          console.log('✅ Klinik bilgileri başarıyla alındı:', data);
          
          if (!data.success) {
            throw new Error('API yanıtı başarısız');
          }

          // API'den gelen verileri dönüştür
          const clinics = data.data || [];
          console.log(`📊 ${clinics.length} klinik bulundu:`, clinics);
          
          // Her klinik için veri dönüşümü
          const processedClinics = clinics.map((clinic: any) => ({
            id: clinic.id,
            name: clinic.name,
            rating: parseFloat((4 + Math.random()).toFixed(1)), // 4.0-5.0 arası rating
            rating_count: Math.floor(Math.random() * 100) + 10,
            address: clinic.location || 'Konum bilgisi bulunamadı',
            location: {
              latitude: 40.9856 + (Math.random() - 0.5) * 0.1,
              longitude: 29.0304 + (Math.random() - 0.5) * 0.1
            },
            services: ['Sağlık Kontrolleri', 'Aşılama', 'Cerrahi'].slice(0, Math.floor(Math.random() * 3) + 1),
            isOpen: Math.random() > 0.2, // %80 ihtimalle açık
            openingHours: clinic.working_hours || '09:00 - 18:00',
            imageUrl: clinic.photos && clinic.photos.length > 0 
              ? clinic.photos[0] 
              : 'https://images.unsplash.com/photo-1584796353969-5ac9d37a206f?q=80&w=200',
            price: ['₺', '₺₺', '₺₺₺'][Math.floor(Math.random() * 3)]
          }));

          return {
            success: true,
            count: processedClinics.length,
            data: processedClinics
          };
        } catch (error) {
          console.error(`❌ ${endpoint} ile istek hatası:`, error);
          lastError = error;
        }
      }

      // Tüm endpointler başarısız oldu
      console.error('❌ Tüm endpointler başarısız oldu!');
      throw lastError || new Error('Veteriner klinikleri alınamadı');
    } catch (error) {
      console.error('❌ Klinik verileri alınamadı:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Bilinmeyen hata'
      };
    }
  },

  // Veterinerin kendi kliniğini getir
  getMyClinic: async () => {
    try {
      console.log('🔄 Klinik bilgileri alınıyor...');
      const token = await getToken();
      
      if (!token) {
        console.error('Token bulunamadı!');
        throw new Error('Oturum açık değil');
      }

      console.log('Token "token" anahtarında bulundu');
      console.log('Token bulundu:', token.substring(0, 15) + '...');

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      };

      // Doğru endpoint'leri kullan
      const endpoints = [
        `${API_URL}/api/vet-clinics/my-clinic`,
        `${API_URL}/vet-clinics/my-clinic`,
        'https://vet-hub-backend.onrender.com/api/vet-clinics/my-clinic'
      ];

      let lastError: Error | null = null;
      for (const endpoint of endpoints) {
        try {
          console.log(`Endpoint deneniyor: ${endpoint}`);
          const response = await fetch(endpoint, { headers });
          
          const contentType = response.headers.get('content-type');
          if (!contentType || !contentType.includes('application/json')) {
            console.warn(`${endpoint} için geçersiz content-type:`, contentType);
            continue;
          }

          const data = await response.json();
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          console.log('✅ Klinik bilgileri başarıyla alındı:', data);
          
          if (!data.success || !data.data) {
            throw new Error('API yanıtı geçersiz format');
          }

          // API'den gelen verileri dönüştür
          return {
            success: true,
            data: {
              ...data.data,
              rating: data.data.rating || 4.8,
              rating_count: data.data.rating_count || 42,
              working_hours: data.data.working_hours || "09:00 - 21:00",
              address: data.data.location || "Konum bilgisi bulunamadı",
              total_appointments: data.data.total_appointments || 127,
              new_reviews: data.data.new_reviews || 3,
              today_appointments: data.data.today_appointments || 5
            }
          };
        } catch (err) {
          console.error(`${endpoint} için hata:`, err);
          if (err instanceof Error) {
            lastError = err;
          } else {
            lastError = new Error(String(err));
          }
          
          // Son endpoint denemesinde ve hala başarısızsa
          if (endpoint === endpoints[endpoints.length - 1]) {
            if (__DEV__) {
              console.warn('⚠️ DEV modunda mock veri döndürülüyor');
              return {
                success: true,
                data: {
                  id: 1,
                  name: "Vetika Veteriner Kliniği",
                  rating: 4.8,
                  rating_count: 42,
                  working_hours: "09:00 - 21:00",
                  address: "Konum bilgisi bulunamadı",
                  total_appointments: 127,
                  new_reviews: 3,
                  today_appointments: 5
                }
              };
            } else {
              throw new Error('Klinik bilgileri alınamadı: ' + lastError.message);
            }
          }
        }
      }
    } catch (error) {
      console.error('Klinik bilgileri alınamadı:', error);
      
      if (__DEV__) {
        return {
          success: true,
          data: {
            id: 1,
            name: "Vetika Veteriner Kliniği",
            rating: 4.8,
            rating_count: 42,
            working_hours: "09:00 - 21:00",
            address: "Konum bilgisi bulunamadı",
            total_appointments: 127,
            new_reviews: 3,
            today_appointments: 5
          }
        };
      }
      
      throw error;
    }
  },

  // Klinik bilgilerini güncelle
  updateClinic: async (clinicData: any) => {
    try {
      const response = await api.put('/vet-clinics/my-clinic', clinicData);
      return response.data;
    } catch (error) {
      console.error('Klinik bilgileri güncellenemedi:', error);
      throw error;
    }
  },

  // Klinik randevularını getir
  getClinicAppointments: async () => {
    try {
      console.log('🔄 Randevu bilgileri alınıyor...');
      const token = await getToken();
      
      if (!token) {
        console.error('Token bulunamadı!');
        throw new Error('Oturum açık değil');
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // Farklı endpoint'leri dene
      const endpoints = [
        `${API_URL}/api/vet-clinics/appointments`,
        `${API_URL}/vet-clinics/appointments`,
        'https://vet-hub-backend.onrender.com/api/vet-clinics/appointments'
      ];

      let lastError = null;
      for (const endpoint of endpoints) {
        try {
          console.log(`Endpoint deneniyor: ${endpoint}`);
          const response = await fetch(endpoint, { headers });
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          
          const data = await response.json();
          console.log('✅ Randevu bilgileri başarıyla alındı');
          return { success: true, data };
        } catch (err) {
          console.error(`${endpoint} için hata:`, err);
          lastError = err;
        }
      }

      // Geliştirme modunda mock veri döndür
      if (__DEV__) {
        console.log('⚠️ DEV modunda mock veri döndürülüyor');
        return {
          success: true,
          data: [
            {
              id: 1,
              petName: "Max",
              ownerName: "Ahmet Yılmaz",
              time: "14:30",
              type: "Rutin Kontrol",
              status: "pending"
            },
            {
              id: 2,
              petName: "Luna",
              ownerName: "Ayşe Demir",
              time: "15:45",
              type: "Aşı",
              status: "confirmed"
            }
          ]
        };
      }

      throw lastError || new Error('Randevu bilgileri alınamadı');
    } catch (error) {
      console.error('Randevu bilgileri alınamadı:', error);
      throw error;
    }
  },

  // Randevu durumunu güncelle
  updateAppointmentStatus: async (appointmentId: number, status: string) => {
    try {
      const response = await api.put(`/vet-clinics/appointments/${appointmentId}`, { status });
      return response.data;
    } catch (error) {
      console.error('Randevu durumu güncellenemedi:', error);
      throw error;
    }
  }
};

export default api; 