import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Image, Platform, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { RootStackNavigationProp, RootStackParamList } from '../../navigation/types';
import { COLORS, FONT_STYLES } from '../../constants/theme';
import { usePetContext } from '../../context/PetContext';
import { addPet, getPetDetails, updatePetDetails } from '../../services/api';

// Cloudinary bilgileri
const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/dj2nuhlpz/upload';
const UPLOAD_PRESET = 'vethub-preset';

// Geçici hata durumunda kullanmak için varsayılan hayvan fotoğrafları
const DEFAULT_PET_IMAGES = {
  kedi: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1700000000/defaults/cat.jpg',
  köpek: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1700000000/defaults/dog.jpg',
  kuş: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1700000000/defaults/bird.jpg',
  balık: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1700000000/defaults/fish.jpg',
  diğer: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1700000000/defaults/other.jpg',
};

const PetPhotoScreen = () => {
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation<RootStackNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PetPhoto'>>();
  const { petData, resetPetData } = usePetContext();
  
  const isEditing = route.params?.isEditing;
  const petId = route.params?.petId;
  const onUpdate = route.params?.onUpdate;

  const uploadToCloudinary = async (uri: string) => {
    try {
      console.log('📸 [PetPhotoScreen] Cloudinary yükleme başlıyor, URI:', uri.substring(0, 50) + '...');
      console.log('📸 [PetPhotoScreen] Cloudinary API URL:', CLOUDINARY_URL);
      console.log('📸 [PetPhotoScreen] Upload Preset:', UPLOAD_PRESET);
      
      // Dosya bilgisini kontrol et
      let fileInfo = '';
      try {
        // React Native'de dosya bilgisi alınabiliyorsa
        if (Platform.OS === 'ios' || Platform.OS === 'android') {
          const uriParts = uri.split('.');
          const fileType = uriParts[uriParts.length - 1];
          fileInfo = `Dosya tipi: ${fileType}, Tahmini MIME: image/${fileType}`;
        }
        console.log('📁 [PetPhotoScreen] Dosya bilgisi:', fileInfo || 'Bilgi alınamadı');
      } catch (fileErr) {
        console.warn('⚠️ [PetPhotoScreen] Dosya bilgisi alınamadı:', fileErr);
      }
      
      // Fotoğrafı formData olarak hazırla
      const formData = new FormData();
      const fileType = 'image/jpeg';
      const fileName = 'photo.jpg';
      
      // @ts-ignore - React Native'in FormData implementasyonu farklı
      formData.append('file', { uri, type: fileType, name: fileName });
      formData.append('upload_preset', UPLOAD_PRESET);
      
      // FormData içeriğini logla (debug için)
      console.log('📦 [PetPhotoScreen] FormData hazırlandı:', 
        JSON.stringify({
          file: { uri: uri.substring(0, 30) + '...', type: fileType, name: fileName },
          upload_preset: UPLOAD_PRESET
        })
      );
      
      console.log('🔄 [PetPhotoScreen] Cloudinary API isteği gönderiliyor...');
      
      // Network durumunu kontrol et (opsiyonel, varsa)
      if (typeof navigator !== 'undefined' && 'connection' in navigator) {
        // @ts-ignore - Browser/bazı RN ortamlarında bulunabilir
        console.log('🌐 [PetPhotoScreen] Ağ durumu:', 
          // @ts-ignore
          navigator.connection?.effectiveType || 'Bilinmiyor');
      }
      
      // İstek zamanını kaydet
      const requestStartTime = Date.now();

      // Cloudinary'ye yükle
      const response = await fetch(CLOUDINARY_URL, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // İstek süresini hesapla
      const requestDuration = Date.now() - requestStartTime;
      console.log(`⏱️ [PetPhotoScreen] İstek süresi: ${requestDuration}ms`);

      // HTTP durumunu ve header'ları kontrol et
      console.log('📤 [PetPhotoScreen] Cloudinary HTTP durum kodu:', response.status);
      console.log('📤 [PetPhotoScreen] Cloudinary HTTP durum mesajı:', response.statusText);
      
      // Tüm response header'larını logla
      const headers: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        headers[key] = value;
      });
      console.log('📤 [PetPhotoScreen] Cloudinary yanıt başlıkları:', JSON.stringify(headers));
      
      // HTML yanıt mı diye kontrol et (hata durumunda)
      const contentType = response.headers.get('content-type');
      console.log('📤 [PetPhotoScreen] Yanıt içerik tipi:', contentType);
      
      if (contentType && contentType.includes('text/html')) {
        const errorHtml = await response.text();
        console.error('❌ [PetPhotoScreen] Cloudinary HTML hata yanıtı:', errorHtml);
        
        // HTML hata kodunu analiz et
        if (errorHtml.includes('403 Forbidden')) {
          console.error('🚫 [PetPhotoScreen] Cloudinary 403 Forbidden hatası - API anahtarı veya izin problemi olabilir');
        } else if (errorHtml.includes('404 Not Found')) {
          console.error('🔍 [PetPhotoScreen] Cloudinary 404 Not Found hatası - URL yanlış olabilir');
        } else if (errorHtml.includes('429 Too Many Requests')) {
          console.error('⏱️ [PetPhotoScreen] Cloudinary 429 Too Many Requests hatası - İstek limiti aşıldı');
        }
        
        // Geliştirme modundaysa, geçici bir çözüm olarak varsayılan resim kullan
        if (__DEV__) {
          console.warn('⚠️ [PetPhotoScreen] DEV modunda varsayılan hayvan fotoğrafı döndürülüyor');
          return DEFAULT_PET_IMAGES.diğer; // Varsayılan hayvan fotoğrafı döndür
        }
        
        throw new Error('Cloudinary sunucusu şu anda erişilemez. Lütfen daha sonra tekrar deneyin.');
      }

      // JSON yanıtı alma deneyin
      let data;
      let rawResponseText = '';
      try {
        // Önce ham yanıtı clone'layıp text olarak alalım (debug için)
        const clonedResponse = response.clone();
        rawResponseText = await clonedResponse.text();
        console.log('📥 [PetPhotoScreen] Cloudinary ham yanıt:', 
          rawResponseText.length > 1000 
            ? rawResponseText.substring(0, 1000) + '... (kesildi)' 
            : rawResponseText
        );
        
        // Sonra JSON olarak parse edelim
        data = JSON.parse(rawResponseText);
      } catch (jsonError) {
        console.error('❌ [PetPhotoScreen] JSON parse hatası:', jsonError);
        console.error('❌ [PetPhotoScreen] Hatalı ham yanıt:', rawResponseText);
        throw new Error('Sunucu yanıtı işlenirken hata oluştu');
      }
      
      // Yanıt içeriğini kontrol et
      if (!data || typeof data !== 'object') {
        console.error('❌ [PetPhotoScreen] Geçersiz yanıt formatı:', data);
        throw new Error('Sunucudan geçersiz yanıt formatı alındı');
      }
      
      console.log('📥 [PetPhotoScreen] Cloudinary işlenmiş yanıt:', JSON.stringify(data, null, 2));
      
      if (!data.secure_url) {
        console.error('❌ [PetPhotoScreen] Cloudinary başarısız yanıt - Secure URL yok:', data);
        
        // Hata mesajlarını kontrol et
        if (data.error) {
          console.error('❌ [PetPhotoScreen] Cloudinary hata mesajı:', data.error.message || data.error);
        }
        
        // Olası hata nedenlerini kontrol et
        if (data.error && data.error.message) {
          if (data.error.message.includes('Invalid API Key')) {
            console.error('🔑 [PetPhotoScreen] API anahtarı geçersiz');
          } else if (data.error.message.includes('Resource not found')) {
            console.error('🔍 [PetPhotoScreen] Upload preset bulunamadı');
          }
        }
        
        throw new Error('Fotoğraf yüklenemedi: ' + (data.error?.message || 'Bilinmeyen hata'));
      }
      
      console.log('✅ [PetPhotoScreen] Cloudinary başarılı yanıt - Secure URL:', data.secure_url);
      return data.secure_url; // HTTPS URL döner
    } catch (error) {
      console.error('❌ [PetPhotoScreen] Cloudinary yükleme hatası:', error);
      console.error('❌ [PetPhotoScreen] Hata stack:', (error as Error).stack);
      
      // Ağ hatası mı kontrol et
      if (error instanceof TypeError && (error.message.includes('Network request failed') || error.message.includes('failed to fetch'))) {
        console.error('🌐 [PetPhotoScreen] Ağ bağlantı hatası - İnternet bağlantısı veya CORS problemi olabilir');
      }
      
      // Geliştirici modundaysa, hata ekranı göstermek yerine varsayılan bir URL döndür
      if (__DEV__) {
        Alert.alert(
          'Geliştirici Modu', 
          'Cloudinary yükleme hatası oluştu, ancak geliştirici modunda olduğunuz için varsayılan bir görsel kullanılacak. Gerçek bir kullanıcı bu hatayı görecektir.',
          [{ text: 'Anladım' }]
        );
        return DEFAULT_PET_IMAGES.diğer;
      }
      
      throw new Error('Fotoğraf yüklenirken bir hata oluştu. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.');
    }
  };

  const handleImageSelection = async (useCamera: boolean) => {
    try {
      // İzin kontrolü
      const { status } = useCamera 
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'İzin Gerekli', 
          useCamera 
            ? 'Fotoğraf çekebilmek için kamera izni vermeniz gerekmektedir.'
            : 'Fotoğraf seçebilmek için izin vermeniz gerekmektedir.'
        );
        return;
      }

      // Fotoğraf seçme/çekme
      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });

      if (!result.canceled && result.assets[0].uri) {
        try {
          // Önce Cloudinary'ye yükle
          const cloudinaryUrl = await uploadToCloudinary(result.assets[0].uri);
          setImage(cloudinaryUrl);
          console.log('📸 [PetPhotoScreen] Fotoğraf URL state değeri güncellendi:', cloudinaryUrl);
        } catch (error) {
          console.error('❌ [PetPhotoScreen] Fotoğraf yükleme hatası:', error);
          Alert.alert(
            'Yükleme Hatası', 
            'Fotoğraf sunucuya yüklenemedi. Evcil hayvanınızı fotoğrafsız olarak eklemek ister misiniz?',
            [
              { 
                text: 'İptal', 
                style: 'cancel' 
              },
              { 
                text: 'Fotoğrafsız Devam Et', 
                onPress: () => {
                  // Kullanıcı fotoğrafsız devam etmek istiyorsa, boş string olarak ayarla
                  setImage('');
                }
              }
            ]
          );
        }
      }
    } catch (error) {
      console.error(useCamera ? '❌ [PetPhotoScreen] Kamera hatası:' : '❌ [PetPhotoScreen] Fotoğraf seçme hatası:', error);
      Alert.alert('Hata', 'Fotoğraf işlenirken bir hata oluştu.');
    }
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);

      if (isEditing && petId) {
        // Önce mevcut pet detaylarını al
        const currentPetDetails = await getPetDetails(petId);
        
        // Tüm mevcut verileri ve yeni fotoğrafı gönder
        const updateData = {
          name: currentPetDetails.name,
          species: currentPetDetails.species,
          gender: currentPetDetails.gender,
          age: currentPetDetails.age,
          photo_url: image || currentPetDetails.photo_url,
          allergies: currentPetDetails.allergies || '',
          health_info: currentPetDetails.health_info || '',
          general_info: currentPetDetails.general_info || ''
        };
        
        const response = await updatePetDetails(petId, updateData);
        
        if (response.success) {
          if (onUpdate) await onUpdate();
          navigation.goBack();
        } else {
          throw new Error('Güncelleme başarısız');
        }
      } else {
        // Gerekli alanların dolu olduğunu kontrol et
        if (!petData.name || !petData.species || !petData.gender) {
          Alert.alert('Hata', 'Lütfen tüm zorunlu alanları doldurun.');
          return;
        }

        const finalPetData = {
          ...petData,
          photo_url: image || '',
          allergies: '',
          health_info: '',
          general_info: ''
        };

        const response = await addPet(finalPetData);

        if (response && response.success) {
          resetPetData();
          Alert.alert('Başarılı', 'Evcil hayvanınız başarıyla eklendi!', [
            { 
              text: 'Tamam', 
              onPress: () => navigation.navigate('MainTabs', { screen: 'Pets' })
            }
          ]);
        } else {
          throw new Error('API yanıtı başarısız');
        }
      }
    } catch (error) {
      console.error('Hata detayı:', error);
      Alert.alert(
        'Hata',
        isEditing ? 'Fotoğraf güncellenirken bir hata oluştu.' : 'Evcil hayvan eklenirken bir hata oluştu. Lütfen tüm bilgileri kontrol edip tekrar deneyin.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.stepText}>5/5</Text>
      </View>

      <Text style={styles.title}>Evcil hayvanınızın fotoğrafını ekleyin</Text>

      <View style={styles.card}>
        <TouchableOpacity 
          style={[styles.photoContainer, !image && styles.emptyPhotoContainer]}
          onPress={() => handleImageSelection(false)}
        >
          {image ? (
            <Image source={{ uri: image }} style={styles.photo} resizeMode="cover" />
          ) : (
            <View style={styles.placeholderContainer}>
              <Ionicons name="camera" size={40} color={COLORS.primary} />
              <Text style={styles.placeholderText}>Fotoğraf Ekle</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.galleryButton]}
            onPress={() => handleImageSelection(false)}
          >
            <Ionicons name="images-outline" size={24} color={COLORS.text} />
            <Text style={styles.buttonText}>Galeriden Seç</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, styles.cameraButton]}
            onPress={() => handleImageSelection(true)}
          >
            <Ionicons name="camera-outline" size={24} color={COLORS.text} />
            <Text style={styles.buttonText}>Fotoğraf Çek</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Text style={styles.submitButtonText}>
            {isLoading ? 'Ekleniyor...' : 'Kaydet'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    ...FONT_STYLES.h1,
    color: COLORS.white,
    marginBottom: 8,
  },
  headerSubtitle: {
    ...FONT_STYLES.body1,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  photoContainer: {
    width: 240,
    height: 240,
    borderRadius: 120,
    alignSelf: 'center',
    overflow: 'hidden',
    marginVertical: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  emptyPhotoContainer: {
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: 120,
  },
  placeholderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  placeholderText: {
    marginTop: 8,
    fontSize: 16,
    color: COLORS.textLight,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 20,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  galleryButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cameraButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  buttonText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    padding: 8,
  },
  stepText: {
    fontSize: 16,
    color: COLORS.white,
    fontWeight: '500',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 32,
    marginHorizontal: 16,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    margin: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      }
    })
  },
});

export default PetPhotoScreen; 