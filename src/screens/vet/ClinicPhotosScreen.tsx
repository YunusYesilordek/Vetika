import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  Dimensions,
  ActivityIndicator,
  Modal,
  TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../../constants/theme';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

interface ClinicPhoto {
  id: string;
  url: string;
  title: string;
  description?: string;
  uploadedAt: string;
}

interface PhotoFormData {
  title: string;
  description: string;
}

const ClinicPhotosScreen = () => {
  const navigation = useNavigation();
  const [photos, setPhotos] = useState<ClinicPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<ClinicPhoto | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isFormModalVisible, setIsFormModalVisible] = useState(false);
  const [selectedImageUri, setSelectedImageUri] = useState<string>('');
  const [formData, setFormData] = useState<PhotoFormData>({
    title: '',
    description: ''
  });

  // Örnek fotoğraflar (gerçek uygulamada API'den gelecek)
  const samplePhotos: ClinicPhoto[] = [
    {
      id: '1',
      url: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/klinik1_f8wek0.jpg',
      title: 'Klinik Giriş',
      description: 'Modern ve temiz klinik giriş alanı',
      uploadedAt: '2024-01-15'
    },
    {
      id: '2',
      url: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/klinik2_f8wek0.jpg',
      title: 'Muayene Odası',
      description: 'Tam donanımlı muayene odası',
      uploadedAt: '2024-01-10'
    },
    {
      id: '3',
      url: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/klinik3_f8wek0.jpg',
      title: 'Bekleme Salonu',
      description: 'Rahat ve konforlu bekleme alanı',
      uploadedAt: '2024-01-05'
    }
  ];

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      setIsLoading(true);
      // Simüle edilmiş API çağrısı
      await new Promise(resolve => setTimeout(resolve, 1000));
      setPhotos(samplePhotos);
    } catch (error) {
      console.error('Fotoğraflar yüklenirken hata:', error);
      Alert.alert('Hata', 'Fotoğraflar yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'İzin Gerekli',
        'Fotoğraf eklemek için galeri izni gereklidir.',
        [{ text: 'Tamam' }]
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImageUri(result.assets[0].uri);
        setFormData({ title: '', description: '' });
        setIsFormModalVisible(true);
      }
    } catch (error) {
      console.error('Fotoğraf seçme hatası:', error);
      Alert.alert('Hata', 'Fotoğraf seçilirken bir hata oluştu.');
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'İzin Gerekli',
        'Fotoğraf çekmek için kamera izni gereklidir.',
        [{ text: 'Tamam' }]
      );
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImageUri(result.assets[0].uri);
        setFormData({ title: '', description: '' });
        setIsFormModalVisible(true);
      }
    } catch (error) {
      console.error('Fotoğraf çekme hatası:', error);
      Alert.alert('Hata', 'Fotoğraf çekilirken bir hata oluştu.');
    }
  };

  const savePhoto = () => {
    if (!formData.title.trim()) {
      Alert.alert('Hata', 'Lütfen fotoğraf başlığı girin.');
      return;
    }

    const newPhoto: ClinicPhoto = {
      id: Date.now().toString(),
      url: selectedImageUri,
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      uploadedAt: new Date().toISOString().split('T')[0]
    };

    setPhotos(prev => [newPhoto, ...prev]);
    setIsFormModalVisible(false);
    setSelectedImageUri('');
    setFormData({ title: '', description: '' });
    Alert.alert('Başarılı', 'Fotoğraf başarıyla eklendi!');
  };

  const cancelPhoto = () => {
    setIsFormModalVisible(false);
    setSelectedImageUri('');
    setFormData({ title: '', description: '' });
  };

  const deletePhoto = (photoId: string) => {
    Alert.alert(
      'Fotoğrafı Sil',
      'Bu fotoğrafı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => {
            setPhotos(prev => prev.filter(photo => photo.id !== photoId));
            Alert.alert('Başarılı', 'Fotoğraf silindi.');
          }
        }
      ]
    );
  };

  const openPhotoModal = (photo: ClinicPhoto) => {
    setSelectedPhoto(photo);
    setIsModalVisible(true);
  };

  const PhotoCard = ({ photo }: { photo: ClinicPhoto }) => (
    <View style={styles.photoCard}>
      <TouchableOpacity 
        style={styles.photoContainer}
        onPress={() => openPhotoModal(photo)}
        activeOpacity={0.8}
      >
        <Image source={{ uri: photo.url }} style={styles.photo} />
        <View style={styles.photoOverlay}>
          <Ionicons name="eye-outline" size={20} color="#FFF" />
        </View>
      </TouchableOpacity>
      
      <View style={styles.photoInfo}>
        <View style={styles.photoHeader}>
          <Text style={styles.photoTitle}>{photo.title}</Text>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => deletePhoto(photo.id)}
          >
            <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
          </TouchableOpacity>
        </View>
        
        {photo.description && (
          <Text style={styles.photoDescription}>{photo.description}</Text>
        )}
        
        <Text style={styles.photoDate}>{photo.uploadedAt}</Text>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Fotoğraflar yükleniyor...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Modern Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Klinik Fotoğrafları</Text>
            <Text style={styles.headerSubtitle}>{photos.length} fotoğraf</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={pickImage}>
            <Ionicons name="add" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Fotoğraf Ekleme Seçenekleri */}
        <View style={styles.addOptionsSection}>
          <Text style={styles.sectionTitle}>Fotoğraf Ekle</Text>
          <View style={styles.addOptionsGrid}>
            <TouchableOpacity style={styles.addOption} onPress={pickImage}>
              <View style={[styles.addOptionIcon, { backgroundColor: '#E3FAEF' }]}>
                <Ionicons name="images-outline" size={24} color="#20C997" />
              </View>
              <Text style={styles.addOptionText}>Galeriden Seç</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.addOption} onPress={takePhoto}>
              <View style={[styles.addOptionIcon, { backgroundColor: '#F3F0FF' }]}>
                <Ionicons name="camera-outline" size={24} color="#845EF7" />
              </View>
              <Text style={styles.addOptionText}>Fotoğraf Çek</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Fotoğraflar Grid */}
        <View style={styles.photosSection}>
          <Text style={styles.sectionTitle}>Tüm Fotoğraflar</Text>
          
          {photos.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="images-outline" size={64} color="#CCC" />
              <Text style={styles.emptyStateTitle}>Henüz fotoğraf yok</Text>
              <Text style={styles.emptyStateText}>
                Klinik fotoğraflarınızı ekleyerek müşterilerinize daha iyi bir deneyim sunun.
              </Text>
              <TouchableOpacity style={styles.emptyStateButton} onPress={pickImage}>
                <Text style={styles.emptyStateButtonText}>İlk Fotoğrafı Ekle</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.photosGrid}>
              {photos.map((photo) => (
                <PhotoCard key={photo.id} photo={photo} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Fotoğraf Detay Modal */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity 
                style={styles.closeModalButton}
                onPress={() => setIsModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>
            
            {selectedPhoto && (
              <View style={styles.modalBody}>
                <Image source={{ uri: selectedPhoto.url }} style={styles.modalPhoto} />
                <View style={styles.modalInfo}>
                  <Text style={styles.modalTitle}>{selectedPhoto.title}</Text>
                  {selectedPhoto.description && (
                    <Text style={styles.modalDescription}>{selectedPhoto.description}</Text>
                  )}
                  <Text style={styles.modalDate}>{selectedPhoto.uploadedAt}</Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Fotoğraf Ekleme Form Modal */}
      <Modal
        visible={isFormModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={cancelPhoto}
      >
        <View style={styles.formModalOverlay}>
          <View style={styles.formModalContent}>
            <View style={styles.formModalHeader}>
              <TouchableOpacity onPress={cancelPhoto}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.formModalTitle}>Fotoğraf Bilgileri</Text>
              <TouchableOpacity onPress={savePhoto}>
                <Text style={styles.saveButtonText}>Kaydet</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formModalBody}>
              {/* Seçilen Fotoğraf Önizlemesi */}
              {selectedImageUri && (
                <View style={styles.imagePreviewContainer}>
                  <Image source={{ uri: selectedImageUri }} style={styles.imagePreview} />
                </View>
              )}

              {/* Form Alanları */}
              <View style={styles.formFields}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Fotoğraf Başlığı *</Text>
                  <TextInput
                    style={styles.textInput}
                    value={formData.title}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
                    placeholder="Örn: Klinik Giriş, Muayene Odası..."
                    placeholderTextColor="#999"
                    maxLength={50}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Açıklama (İsteğe Bağlı)</Text>
                  <TextInput
                    style={[styles.textInput, styles.textArea]}
                    value={formData.description}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                    placeholder="Fotoğraf hakkında kısa açıklama..."
                    placeholderTextColor="#999"
                    multiline
                    numberOfLines={3}
                    maxLength={200}
                  />
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 8,
    paddingBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 22,
    marginRight: 12,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
    marginTop: 2,
    textAlign: 'center',
  },
  addButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 22,
    marginLeft: 12,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100, // Increased padding to fix bottom visual error
  },
  addOptionsSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  addOptionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  addOption: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
  },
  addOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  addOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  photosSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  emptyStateButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  emptyStateButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '500',
  },
  photosGrid: {
    gap: 16,
  },
  photoCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    marginBottom: 8,
  },
  photoContainer: {
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  photoOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoInfo: {
    padding: 16,
  },
  photoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  photoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE5E5',
  },
  photoDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  photoDate: {
    fontSize: 12,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
  },
  closeModalButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  modalPhoto: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 16,
  },
  modalInfo: {
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalDate: {
    fontSize: 12,
    color: '#999',
  },
  // Form Modal Styles
  formModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  formModalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    minHeight: '50%',
  },
  formModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  formModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  formModalBody: {
    padding: 20,
  },
  imagePreviewContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  imagePreview: {
    width: 200,
    height: 150,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  formFields: {
    gap: 16,
  },
  inputContainer: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#FFF',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
});

export default ClinicPhotosScreen;
