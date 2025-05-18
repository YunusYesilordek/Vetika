import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as ImagePicker from 'expo-image-picker';

// Cloudinary bilgileri
const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/dj2nuhlpz/upload';
const UPLOAD_PRESET = 'vethub-preset';

const RegisterScreen = () => {
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const navigation = useNavigation();
  const { register } = useAuth();

  // İzinleri kontrol et
  const checkPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Hata', 'Fotoğraf erişim izni gerekiyor');
      return false;
    }
    return true;
  };

  // Cloudinary'ye yükleme fonksiyonu
  const uploadToCloudinary = async (uri: string) => {
    try {
      setUploadingPhoto(true);
      
      console.log('📸 [RegisterScreen] Cloudinary yükleme başlıyor, URI:', uri.substring(0, 50) + '...');
      
      // Fotoğrafı formData olarak hazırla
      const formData = new FormData();
      const fileType = 'image/jpeg';
      const fileName = 'profile.jpg';
      
      // @ts-ignore - React Native'in FormData implementasyonu farklı
      formData.append('file', { uri, type: fileType, name: fileName });
      formData.append('upload_preset', UPLOAD_PRESET);

      console.log('📸 [RegisterScreen] Cloudinary API URL:', CLOUDINARY_URL);
      console.log('📸 [RegisterScreen] Upload Preset:', UPLOAD_PRESET);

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
      console.log('📸 [RegisterScreen] Cloudinary yanıtı:', data.secure_url ? `Başarılı: ${data.secure_url}` : 'Başarısız');
      
      if (!data.secure_url) {
        throw new Error('Fotoğraf yüklenemedi');
      }

      console.log('📸 [RegisterScreen] Cloudinary URL değeri:', data.secure_url);
      return data.secure_url; // HTTPS URL döner
    } catch (error) {
      console.error('❌ [RegisterScreen] Cloudinary yükleme hatası:', error);
      throw new Error('Fotoğraf yüklenirken bir hata oluştu');
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Fotoğraf seç
  const selectPhoto = async () => {
    const hasPermission = await checkPermissions();
    if (!hasPermission) return;

    try {
      console.log('📸 [RegisterScreen] Galeriden fotoğraf seçiliyor...');
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedPhoto = result.assets[0];
        console.log('📸 [RegisterScreen] Seçilen fotoğraf URI:', selectedPhoto.uri.substring(0, 50) + '...');
        
        try {
          // Cloudinary'ye yükle
          const cloudinaryUrl = await uploadToCloudinary(selectedPhoto.uri);
          console.log('📸 [RegisterScreen] ProfilePhoto state güncellemeden önceki değer:', profilePhoto || 'Boş');
          setProfilePhoto(cloudinaryUrl);
          console.log('📸 [RegisterScreen] ProfilePhoto state güncellendi:', cloudinaryUrl);
          Alert.alert('Başarılı', 'Profil fotoğrafı yüklendi');
        } catch (error) {
          console.error('❌ [RegisterScreen] Fotoğraf yükleme hatası:', error);
          Alert.alert('Hata', 'Fotoğraf yüklenemedi. Devam etmek için tekrar deneyin veya bu adımı atlayın.');
        }
      }
    } catch (error) {
      console.error('❌ [RegisterScreen] Fotoğraf seçme hatası:', error);
      Alert.alert('Hata', 'Fotoğraf seçilirken bir hata oluştu');
    }
  };

  // Kamerayla fotoğraf çek
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Hata', 'Kamera erişim izni gerekiyor');
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const cameraPhoto = result.assets[0];
        console.log('Çekilen fotoğraf:', cameraPhoto.uri);
        
        try {
          // Cloudinary'ye yükle
          const cloudinaryUrl = await uploadToCloudinary(cameraPhoto.uri);
          setProfilePhoto(cloudinaryUrl);
          Alert.alert('Başarılı', 'Profil fotoğrafı yüklendi');
        } catch (error) {
          console.error('Fotoğraf yükleme hatası:', error);
          Alert.alert('Hata', 'Fotoğraf yüklenemedi. Devam etmek için tekrar deneyin veya bu adımı atlayın.');
        }
      }
    } catch (error) {
      console.error('Kamera hatası:', error);
      Alert.alert('Hata', 'Fotoğraf çekilirken bir hata oluştu');
    }
  };

  // Fotoğrafı kaldır
  const removePhoto = () => {
    setProfilePhoto('');
  };

  const validateForm = () => {
    if (!name || !lastName || !email || !password || !confirmPassword) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun.');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Hata', 'Şifreler eşleşmiyor.');
      return false;
    }

    if (password.length < 6) {
      Alert.alert('Hata', 'Şifre en az 6 karakter olmalıdır.');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Hata', 'Geçerli bir e-posta adresi girin.');
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      
      console.log('🔐 [RegisterScreen] Kayıt işlemi başlıyor...');
      console.log('🔐 [RegisterScreen] Profil fotoğrafı URL:', profilePhoto || 'Yok');
      
      // Varsayılan profil fotoğrafı URL'si
      const defaultProfilePhoto = "https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/defaultpp_f8wek0.png";
      
      // API'ye gönderilecek verileri kontrol et
      const userData = {
        name, 
        lastName,
        email,
        password,
        role: 'user',
        profilePhoto: profilePhoto || defaultProfilePhoto // Fotoğraf seçilmediyse varsayılan fotoğrafı gönder
      };
      
      console.log('🔐 [RegisterScreen] Kayıt öncesi gönderilecek veriler:', {
        ...userData,
        password: '***' // Şifreyi loglarda gösterme
      });
      
      // Register fonksiyonunu çağır ve any tipinde döndür
      const response: any = await register(userData);
      
      console.log('🔐 [RegisterScreen] Kayıt sonrası API yanıtı:', JSON.stringify(response));
      
      // Success ve data alanını kontrol et
      if (response && response.success && response.data) {
        console.log('🔐 [RegisterScreen] Kaydedilen kullanıcı verisi:', JSON.stringify(response.data));
        console.log('🔐 [RegisterScreen] profilePhoto değeri:', response.data.profilePhoto || 'Yok');
        
        // Profil fotoğrafı obje içinde yoksa uyarı ver
        if (!response.data.hasOwnProperty('profilePhoto')) {
          console.warn('⚠️ [RegisterScreen] API yanıtı profilePhoto alanı içermiyor!');
        }
      } else {
        console.warn('⚠️ [RegisterScreen] API yanıtında success:false veya data alanı yok!');
      }
      
      // Kayıt başarılı olduğunda AuthContext token'ı set edecek
      // ve navigation stack otomatik olarak Main ekranına yönlendirecek
    } catch (error: any) {
      console.error('❌ [RegisterScreen] Kayıt hatası:', error);
      Alert.alert(
        'Kayıt Başarısız',
        error.message || 'Kayıt olurken bir hata oluştu.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Kayıt Ol</Text>
            <Text style={styles.subtitle}>
              Evcil hayvanlarınızı yönetmek için hesap oluşturun
            </Text>
          </View>

          <View style={styles.form}>
            {/* Profil Fotoğrafı Seçici */}
            <View style={styles.photoContainer}>
              <TouchableOpacity 
                style={styles.photoSelector}
                onPress={selectPhoto}
                disabled={uploadingPhoto}
              >
                {uploadingPhoto ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : profilePhoto ? (
                  <Image source={{ uri: profilePhoto }} style={styles.profilePhoto} />
                ) : (
                  <Ionicons name="person-circle-outline" size={80} color={COLORS.primary} />
                )}
              </TouchableOpacity>
              
              <Text style={styles.photoText}>
                {profilePhoto ? 'Profil Fotoğrafı' : 'Profil Fotoğrafı Ekle (İsteğe Bağlı)'}
              </Text>
              
              {/* Fotoğraf seçenekleri */}
              <View style={styles.photoButtonsContainer}>
                <TouchableOpacity 
                  style={styles.photoOptionButton}
                  onPress={selectPhoto}
                  disabled={uploadingPhoto}
                >
                  <Ionicons name="images-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.photoOptionText}>Galeriden Seç</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.photoOptionButton}
                  onPress={takePhoto}
                  disabled={uploadingPhoto}
                >
                  <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.photoOptionText}>Fotoğraf Çek</Text>
                </TouchableOpacity>
              </View>

              {profilePhoto && (
                <TouchableOpacity onPress={removePhoto} style={styles.removePhotoButton}>
                  <Text style={styles.removePhotoText}>Fotoğrafı Kaldır</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={24} color={COLORS.primary} />
              <TextInput
                style={styles.input}
                placeholder="Ad"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                placeholderTextColor={COLORS.textLight}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={24} color={COLORS.primary} />
              <TextInput
                style={styles.input}
                placeholder="Soyad"
                value={lastName}
                onChangeText={setLastName}
                autoCapitalize="words"
                placeholderTextColor={COLORS.textLight}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={24} color={COLORS.primary} />
              <TextInput
                style={styles.input}
                placeholder="E-posta"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor={COLORS.textLight}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={24} color={COLORS.primary} />
              <TextInput
                style={styles.input}
                placeholder="Şifre"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholderTextColor={COLORS.textLight}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={24}
                  color={COLORS.textLight}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={24} color={COLORS.primary} />
              <TextInput
                style={styles.input}
                placeholder="Şifre Tekrar"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                placeholderTextColor={COLORS.textLight}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={24}
                  color={COLORS.textLight}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.registerButton, isLoading && styles.registerButtonDisabled]}
              onPress={handleRegister}
              disabled={isLoading || uploadingPhoto}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.registerButtonText}>Kayıt Ol</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.loginButtonText}>
                Zaten hesabınız var mı? <Text style={styles.loginButtonTextBold}>Giriş Yapın</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
  },
  backButton: {
    padding: 20,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  form: {
    paddingHorizontal: 20,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  photoSelector: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  photoText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  photoButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
  },
  photoOptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    padding: 5,
  },
  photoOptionText: {
    fontSize: 12,
    color: COLORS.primary,
    marginLeft: 4,
  },
  removePhotoButton: {
    marginTop: 10,
  },
  removePhotoText: {
    fontSize: 14,
    color: COLORS.danger,
    textDecorationLine: 'underline',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    height: 56,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  eyeIcon: {
    padding: 4,
  },
  registerButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  registerButtonDisabled: {
    opacity: 0.7,
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  loginButton: {
    marginTop: 20,
    alignItems: 'center',
    marginBottom: 40,
  },
  loginButtonText: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  loginButtonTextBold: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});

export default RegisterScreen; 