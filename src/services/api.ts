import axios from 'axios';
import { apiInstance } from './auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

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

// Fotoğraf yükleme fonksiyonu (hayvan veya profil fotoğrafı için kullanılabilir)
export const uploadImage = async (
  imageUri: string, 
  type: 'pet' | 'profile' = 'pet'
): Promise<string> => {
  try {
    console.log(`${type === 'profile' ? 'Profil' : 'Hayvan'} fotoğrafı yükleniyor:`, imageUri);
    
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
    }
    
    console.log('Fotoğraf yükleme isteği başlıyor...');
    console.log('Hedef URL:', `${API_URL}/api/upload-photo`);
    
    // API'ye gönder
    const response = await fetch(`${API_URL}/api/upload-photo`, {
      method: 'POST',
      headers: headers,
      body: formData
    });

    // Response kontrolü
    console.log('Fotoğraf yükleme yanıt durumu:', response.status);

    // HTML yanıt mı?
    const contentType = response.headers.get('content-type');
    if (contentType && !contentType.includes('application/json')) {
      const text = await response.text();
      console.log('HTML yanıt:', text.substring(0, 200));
      throw new Error('Sunucu beklenmeyen bir yanıt döndürdü');
    }

    const data = await response.json();
    console.log('Fotoğraf yükleme yanıtı:', data);

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Fotoğraf yüklenemedi');
    }

    return data.url;
  } catch (error) {
    console.error('Fotoğraf yükleme hatası:', error);
    
    // Geliştirme modundaysa varsayılan görsel döndür
    if (__DEV__) {
      console.warn('DEV modunda varsayılan fotoğraf döndürülüyor');
      
      // Profil mi yoksa hayvan fotoğrafı mı?
      if (type === 'profile') {
        return 'https://ui-avatars.com/api/?name=User&background=random';
      } else {
        // Kedi mi köpek mi olduğunu bilemeyiz, varsayılan kedi döndürelim
        return DEFAULT_PET_IMAGES.kedi;
      }
    }
    
    // Hata durumunda boş string döndürmeyi tercih ediyoruz
    return '';
  }
};

export const addPet = async (petData: PetData): Promise<PetResponse> => {
  try {
    // Varsayılan fotoğraf URL'sini ayarla
    const defaultPhotoUrl = petData.species.toLowerCase().includes('kedi')
      ? DEFAULT_PET_IMAGES.kedi
      : DEFAULT_PET_IMAGES.köpek;

    const transformedData = {
      ...petData,
      photo_url: petData.photo_url || defaultPhotoUrl,
      gender: petData.gender.toLowerCase()
    };

    console.log('API isteği gönderiliyor:', transformedData);
    const response = await apiInstance.post<PetResponse>('/pets', transformedData);
    console.log('API yanıtı:', response.data);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getPetDetails = async (id: string): Promise<PetResponse['data']> => {
  try {
    const response = await apiInstance.get<PetResponse>(`/pets/${id}`);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(response.data.message || 'Pet detayları alınamadı');
    }
  } catch (error) {
    console.error('Pet detayları alınırken hata:', error);
    throw error;
  }
};

export const addPetNote = async (petId: string, noteData: {
  text: string;
  type: 'general' | 'medical' | 'allergy';
}) => {
  try {
    const response = await apiInstance.post(`/pets/${petId}/notes`, noteData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updatePetDetails = async (id: string, petData: Partial<PetData>): Promise<PetResponse> => {
  try {
    console.log('API isteği gönderiliyor:', { id, data: petData });

    // Veri doğrulama ve normalizasyon
    const normalizedData = { ...petData };

    // Cinsiyet kontrolü ve normalizasyonu
    if (normalizedData.gender) {
      console.log('Gelen cinsiyet değeri:', normalizedData.gender);
      const validGenders = ['erkek', 'kız', 'bilmiyorum'];
      
      // Türkçe karakter düzeltmesi
      let normalizedGender = normalizedData.gender;
      if (normalizedGender === 'kiz') {
        normalizedGender = 'kız';
      }
      console.log('Normalize edilmiş cinsiyet:', normalizedGender);

      if (!validGenders.includes(normalizedGender)) {
        throw new Error('Geçersiz cinsiyet değeri. Geçerli değerler: erkek, kız, bilmiyorum');
      }
      normalizedData.gender = normalizedGender;
    }

    // Yaş kontrolü
    if (normalizedData.age !== undefined) {
      if (isNaN(normalizedData.age) || normalizedData.age < 0 || normalizedData.age > 30) {
        throw new Error('Geçersiz yaş değeri. Yaş 0-30 arasında olmalıdır.');
      }
    }

    // Doğum tarihi kontrolü
    if (normalizedData.birth_date) {
      const birthDate = new Date(normalizedData.birth_date);
      if (isNaN(birthDate.getTime())) {
        throw new Error('Geçersiz doğum tarihi formatı');
      }
    }

    // API isteği
    const response = await apiInstance.put<PetResponse>(`/pets/${id}`, normalizedData);
    console.log('API yanıtı:', response.data);
    
    if (!response.data.success) {
      console.error('API başarısız yanıt:', response.data);
      throw new Error(response.data.message || 'Güncelleme başarısız oldu');
    }

    return response.data;
  } catch (err) {
    console.error('API Hatası detayları:', err);
    if (err instanceof Error) {
      throw new Error(err.message);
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
    const response = await apiInstance.delete<PetResponse>(`/pets/${id}`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export default apiInstance; 