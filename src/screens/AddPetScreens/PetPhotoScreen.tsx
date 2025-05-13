import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Image, Platform, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { RootStackNavigationProp, RootStackParamList } from '../../navigation/types';
import { COLORS } from '../../constants/theme';
import { usePetContext } from '../../context/PetContext';
import { addPet, getPetDetails, updatePetDetails } from '../../services/api';

// Cloudinary bilgileri
const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/dj2nuhlpz/upload';
const UPLOAD_PRESET = 'vethub-preset';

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
      // Fotoğrafı formData olarak hazırla
      const formData = new FormData();
      const fileType = 'image/jpeg';
      const fileName = 'photo.jpg';
      
      // @ts-ignore - React Native'in FormData implementasyonu farklı
      formData.append('file', { uri, type: fileType, name: fileName });
      formData.append('upload_preset', UPLOAD_PRESET);

      // Cloudinary'ye yükle
      const response = await fetch(CLOUDINARY_URL, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = await response.json();
      return data.secure_url; // HTTPS URL döner
    } catch (error) {
      console.error('Cloudinary yükleme hatası:', error);
      throw new Error('Fotoğraf yüklenirken bir hata oluştu');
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
        // Önce Cloudinary'ye yükle
        const cloudinaryUrl = await uploadToCloudinary(result.assets[0].uri);
        setImage(cloudinaryUrl);
      }
    } catch (error) {
      console.error(useCamera ? 'Kamera hatası:' : 'Fotoğraf seçme hatası:', error);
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
            <Image source={{ uri: image }} style={styles.photo} />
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
    backgroundColor: COLORS.background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16
  },
  backButton: {
    padding: 8
  },
  stepText: {
    fontSize: 16,
    color: COLORS.textLight
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 32,
    marginHorizontal: 16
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
        shadowRadius: 8
      },
      android: {
        elevation: 4
      }
    })
  },
  photoContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16
  },
  emptyPhotoContainer: {
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center'
  },
  photo: {
    width: '100%',
    height: '100%'
  },
  placeholderContainer: {
    alignItems: 'center'
  },
  placeholderText: {
    marginTop: 8,
    fontSize: 16,
    color: COLORS.textLight
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4
  },
  galleryButton: {
    backgroundColor: '#F5F5F5'
  },
  cameraButton: {
    backgroundColor: '#F5F5F5'
  },
  buttonText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.text
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center'
  },
  submitButtonDisabled: {
    opacity: 0.5
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600'
  }
});

export default PetPhotoScreen; 