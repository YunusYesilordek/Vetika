import axios from 'axios';
import { apiInstance } from './auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

const handleApiError = (error: any): never => {
  console.error('API Hatası:', error.response?.data || error.message);
  
  if (axios.isAxiosError(error)) {
    throw new ApiError(
      error.response?.data?.message || 'API isteği başarısız oldu',
      error.response?.status
    );
  }
  
  throw new ApiError('Beklenmeyen bir hata oluştu');
};

const API_URL = 'https://vet-hub-backend.onrender.com';

const DEFAULT_PET_IMAGES = {
  kedi: 'https://raw.githubusercontent.com/yunusemreyakisan/vetika-app/main/assets/cat_1998592.png',
  köpek: 'https://raw.githubusercontent.com/yunusemreyakisan/vetika-app/main/assets/dog_1998627.png'
};

export const getToken = async () => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    return token;
  } catch (error) {
    console.error('getToken error:', error);
    return null;
  }
};

export const uploadImage = async (imageUri: string): Promise<string> => {
  try {
    // Dosya adını ve tipini ayarla
    const uriParts = imageUri.split('.');
    const fileType = uriParts[uriParts.length - 1];

    // FormData oluştur
    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      name: `photo.${fileType}`,
      type: `image/${fileType}`
    } as any);

    // API'ye gönder
    const response = await fetch(`${API_URL}/api/upload-photo`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${await getToken()}`,
      },
      body: formData
    });

    const data = await response.json();
    console.log('Fotoğraf yükleme yanıtı:', data);

    if (!response.ok) {
      throw new Error(data.message || 'Fotoğraf yüklenemedi');
    }

    return data.url;
  } catch (error) {
    console.error('Fotoğraf yükleme hatası:', error);
    // Hata durumunda varsayılan fotoğrafı kullan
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
  } catch (error) {
    console.error('API Hatası detayları:', error.response?.data || error);
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error('Beklenmeyen bir hata oluştu');
  }
};

export const getPets = async (): Promise<{success: boolean; data: PetResponse['data'][]}> => {
  try {
    const response = await apiInstance.get('/pets');
    console.log('getPets yanıtı:', response.data);
    return response.data;
  } catch (error) {
    console.error('getPets error:', error);
    return handleApiError(error);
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