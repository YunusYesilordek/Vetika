import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ImageStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';
import { fetchUserProfile, updateProfile, uploadProfilePhoto } from '../services/auth';
import * as ImagePicker from 'expo-image-picker';

const AccountPrivacyScreen = () => {
  console.log('🔍 [AccountPrivacyScreen] Bileşen başlatıldı');
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Form durumları
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);

  // Varsayılan avatar
  const defaultAvatar = 'https://raw.githubusercontent.com/yunusemreyakisan/vetika-app/main/assets/avatar.png';

  // Kullanıcı verilerini yükle
  useEffect(() => {
    console.log('🔍 [AccountPrivacyScreen] useEffect çalıştı');
    loadUserData();
    return () => {
      console.log('🔍 [AccountPrivacyScreen] Bileşen kaldırıldı');
    };
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const data = await fetchUserProfile();
      setProfileData(data);
    } catch (error) {
      Alert.alert('Hata', 'Kullanıcı bilgileri yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  // Profil fotoğrafını değiştir
  const handleChangeProfilePhoto = async () => {
    Alert.alert(
      'Profil Fotoğrafı',
      'Profil fotoğrafınızı değiştirmek için bir seçenek belirleyin',
      [
        {
          text: 'Galeriden Seç',
          onPress: () => pickImage(),
        },
        {
          text: 'Kamera ile Çek',
          onPress: () => takePhoto(),
        },
        {
          text: 'İptal',
          style: 'cancel',
        },
      ]
    );
  };

  // Galeriden fotoğraf seç
  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Hata', 'Galeri erişim izni gerekiyor');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await uploadProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Hata', 'Fotoğraf seçilirken bir hata oluştu');
    }
  };

  // Kamerayla fotoğraf çek
  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Hata', 'Kamera erişim izni gerekiyor');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await uploadProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Hata', 'Fotoğraf çekilirken bir hata oluştu');
    }
  };

  // Fotoğrafı Cloudinary'ye yükle
  const uploadProfileImage = async (uri: string) => {
    try {
      setImageLoading(true);
      const photoUrl = await uploadProfilePhoto(uri);
      
      // Profil bilgilerini güncelle
      await updateProfile({ profilePhoto: photoUrl });
      
      // Profil verilerini yenile
      await loadUserData();
      
      Alert.alert('Başarılı', 'Profil fotoğrafınız güncellendi');
    } catch (error) {
      Alert.alert('Hata', 'Fotoğraf yüklenirken bir hata oluştu');
    } finally {
      setImageLoading(false);
    }
  };

  // Şifre değiştir
  const handleChangePassword = () => {
    setPasswordModalVisible(true);
  };

  // Şifre değiştirme işlemini tamamla
  const submitPasswordChange = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Hata', 'Yeni şifreler eşleşmiyor');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Hata', 'Şifre en az 6 karakter olmalıdır');
      return;
    }

    try {
      setLoading(true);
      await updateProfile({
        currentPassword,
        newPassword
      });
      setPasswordModalVisible(false);
      clearPasswordFields();
      Alert.alert('Başarılı', 'Şifreniz başarıyla değiştirildi');
    } catch (error) {
      Alert.alert('Hata', 'Şifre değiştirilemedi. Mevcut şifrenizi kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  const clearPasswordFields = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  // Profil fotoğrafı ve isim
  const profilePhoto = profileData?.profilephoto || profileData?.profilePhoto;
  const lastName = profileData?.lastname || profileData?.lastName;
  const fullName = profileData ? `${profileData.name} ${lastName || ''}` : 'İsimsiz Kullanıcı';
  const finalProfilePhoto = !profilePhoto || imageError ? defaultAvatar : profilePhoto;

  if (loading && !profileData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView}>
        {/* Profil Fotoğrafı ve İsim */}
        <View style={styles.profileSection}>
          <View style={styles.photoContainer}>
            {imageLoading ? (
              <View style={styles.loadingPhoto}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : (
              <Image
                source={{ uri: finalProfilePhoto }}
                style={styles.profilePhoto as ImageStyle}
                onError={() => setImageError(true)}
              />
            )}
            <TouchableOpacity
              style={styles.changePhotoButton}
              onPress={handleChangeProfilePhoto}
            >
              <Ionicons name="camera" size={18} color={COLORS.white} />
            </TouchableOpacity>
          </View>
          <Text style={styles.profileName}>{fullName}</Text>
          <Text style={styles.profileEmail}>{profileData?.email || ''}</Text>
        </View>

        {/* Ayarlar */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hesap Ayarları</Text>
          <TouchableOpacity style={styles.optionItem} onPress={handleChangePassword}>
            <View style={styles.optionIconContainer}>
              <Ionicons name="lock-closed" size={22} color={COLORS.primary} />
            </View>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Şifremi Değiştir</Text>
              <Text style={styles.optionDescription}>
                Hesap güvenliğiniz için düzenli olarak şifrenizi değiştirin
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionItem}>
            <View style={styles.optionIconContainer}>
              <Ionicons name="notifications" size={22} color={COLORS.primary} />
            </View>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Bildirim Tercihleri</Text>
              <Text style={styles.optionDescription}>
                Bildirim ayarlarınızı özelleştirin
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Veri ve Gizlilik</Text>
          <TouchableOpacity style={styles.optionItem}>
            <View style={styles.optionIconContainer}>
              <Ionicons name="shield-checkmark" size={22} color={COLORS.primary} />
            </View>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Veri Kullanımı</Text>
              <Text style={styles.optionDescription}>
                Verilerinizin nasıl kullanıldığını görüntüleyin
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionItem}>
            <View style={styles.optionIconContainer}>
              <Ionicons name="eye-off" size={22} color={COLORS.primary} />
            </View>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Gizlilik Tercihleri</Text>
              <Text style={styles.optionDescription}>
                Hesap gizlilik ayarlarınızı yönetin
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Şifre Değiştirme Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={passwordModalVisible}
        onRequestClose={() => {
          setPasswordModalVisible(false);
          clearPasswordFields();
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Şifremi Değiştir</Text>
              <TouchableOpacity
                onPress={() => {
                  setPasswordModalVisible(false);
                  clearPasswordFields();
                }}
              >
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.formContainer}>
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed" size={20} color={COLORS.primary} />
                <TextInput
                  style={styles.input}
                  placeholder="Mevcut Şifre"
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry={!showCurrentPassword}
                  placeholderTextColor={COLORS.textLight}
                />
                <TouchableOpacity
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  <Ionicons
                    name={showCurrentPassword ? 'eye-off' : 'eye'}
                    size={20}
                    color={COLORS.textLight}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed" size={20} color={COLORS.primary} />
                <TextInput
                  style={styles.input}
                  placeholder="Yeni Şifre"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showNewPassword}
                  placeholderTextColor={COLORS.textLight}
                />
                <TouchableOpacity
                  onPress={() => setShowNewPassword(!showNewPassword)}
                >
                  <Ionicons
                    name={showNewPassword ? 'eye-off' : 'eye'}
                    size={20}
                    color={COLORS.textLight}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed" size={20} color={COLORS.primary} />
                <TextInput
                  style={styles.input}
                  placeholder="Yeni Şifreyi Tekrarla"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  placeholderTextColor={COLORS.textLight}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Ionicons
                    name={showConfirmPassword ? 'eye-off' : 'eye'}
                    size={20}
                    color={COLORS.textLight}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.passwordHint}>
                *Şifreniz en az 6 karakter uzunluğunda olmalıdır.
              </Text>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={submitPasswordChange}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>Şifremi Güncelle</Text>
                )}
              </TouchableOpacity>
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
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.medium,
    marginTop: SIZES.medium,
    borderRadius: SIZES.radius,
    padding: SIZES.medium,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  sectionTitle: {
    fontSize: SIZES.medium,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SIZES.medium,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.medium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  optionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.medium,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: SIZES.medium,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 2,
  },
  optionDescription: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.medium,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.medium,
  },
  modalTitle: {
    fontSize: SIZES.large,
    fontWeight: '600',
    color: COLORS.text,
  },
  formContainer: {
    marginTop: SIZES.small,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius,
    paddingHorizontal: SIZES.small,
    marginBottom: SIZES.small,
    height: 50,
    backgroundColor: '#F9F9F9',
  },
  input: {
    flex: 1,
    marginLeft: SIZES.small,
    color: COLORS.text,
  },
  passwordHint: {
    fontSize: SIZES.small - 2,
    color: COLORS.textLight,
    marginBottom: SIZES.medium,
    marginTop: -5,
    marginLeft: 5,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SIZES.small,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: SIZES.medium,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: SIZES.large,
    marginBottom: SIZES.medium,
  },
  photoContainer: {
    position: 'relative',
    marginBottom: SIZES.medium,
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: COLORS.white,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  loadingPhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  changePhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  profileName: {
    fontSize: SIZES.large,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SIZES.small,
  },
  profileEmail: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    marginTop: SIZES.base / 2,
  },
});

export default AccountPrivacyScreen; 