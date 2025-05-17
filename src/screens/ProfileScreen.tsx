import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Platform,
  ImageStyle,
  Dimensions,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES, FONT_STYLES } from '../constants/theme';
import { getStoredUser, getStoredToken, checkAuthStatus, fetchUserProfile } from '../services/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

const { width } = Dimensions.get('window');

type ProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ProfileOption = ({ 
  icon, 
  title, 
  onPress 
}: { 
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  onPress: () => void;
}) => (
  <TouchableOpacity style={styles.optionButton} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.optionIconContainer}>
      <Ionicons name={icon} size={22} color={COLORS.primary} />
    </View>
    <View style={styles.optionTextContainer}>
      <Text style={styles.optionTitle}>{title}</Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
  </TouchableOpacity>
);

const ProfileScreen = () => {
  console.log('👤 [ProfileScreen] Component render başladı');
  
  const { logout, user } = useAuth();
  console.log('👤 [ProfileScreen] useAuth hook çalıştı, user:', user ? JSON.stringify(user) : 'null');
  
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [isPersonalInfoModalVisible, setIsPersonalInfoModalVisible] = useState(false);

  // Profil fotoğrafı için varsayılan avatar
  const defaultAvatar = 'https://raw.githubusercontent.com/yunusemreyakisan/vetika-app/main/assets/avatar.png';

  // Profil verisini backend'den çek
  const getProfileFromBackend = async () => {
    try {
      setLoading(true);
      const data = await fetchUserProfile();
      setProfileData(data);
    } catch (error) {
      Alert.alert('Hata', 'Profil verisi alınamadı!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfileFromBackend();
  }, []);

  const handleRefresh = () => {
    getProfileFromBackend();
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('❌ [ProfileScreen] Logout hatası:', error);
    }
  };

  // Backend'den gelen verilerde case-sensitive farklılıklarını ele al
  const profilePhoto = profileData?.profilephoto || profileData?.profilePhoto;
  const lastName = profileData?.lastname || profileData?.lastName;
  const fullName = profileData ? `${profileData.name} ${lastName || ''}` : 'İsimsiz Kullanıcı';

  const finalProfilePhoto = !profilePhoto || imageLoadError ? defaultAvatar : profilePhoto;

  const navigation = useNavigation<ProfileScreenNavigationProp>();

  const handlePersonalInfo = () => {
    setIsPersonalInfoModalVisible(true);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profil Başlığı */}
        <View style={styles.header}>
          <View style={styles.profileImageContainer}>
            <Image
              source={{ uri: finalProfilePhoto }}
              style={styles.profileImage as ImageStyle}
              onError={() => setImageLoadError(true)}
            />
            {finalProfilePhoto === defaultAvatar && (
              <View style={styles.placeholderBadge}>
                <Text style={styles.placeholderText}>Avatar</Text>
              </View>
            )}
          </View>
          <Text style={styles.name}>{fullName}</Text>
          <Text style={styles.email}>{profileData?.email || 'email@example.com'}</Text>
        </View>
        {/* Seçenekler */}
        <View style={styles.optionsContainer}>
          <ProfileOption
            icon="calendar"
            title="Randevularım"
            onPress={() => {}}
          />
          <ProfileOption
            icon="notifications"
            title="Bildirimler"
            onPress={() => {}}
          />
          <ProfileOption
            icon="person"
            title="Kişisel Bilgilerim"
            onPress={handlePersonalInfo}
          />
          <ProfileOption
            icon="shield-checkmark"
            title="Hesap ve Gizlilik"
            onPress={() => {
              console.log('📱 [ProfileScreen] Hesap ve Gizlilik butonuna tıklandı');
              navigation.navigate('AccountPrivacy');
            }}
          />
          <ProfileOption
            icon="log-out"
            title="Çıkış Yap"
            onPress={handleLogout}
          />
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>VetHub ile sağlıklı günler!</Text>
        </View>
      </ScrollView>

      {/* Kişisel Bilgiler Modalı */}
      <Modal
        visible={isPersonalInfoModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsPersonalInfoModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Kişisel Bilgilerim</Text>
              <TouchableOpacity
                onPress={() => setIsPersonalInfoModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Ad Soyad</Text>
                <Text style={styles.infoValue}>{fullName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>E-posta</Text>
                <Text style={styles.infoValue}>{profileData?.email || 'Belirtilmemiş'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Telefon</Text>
                <Text style={styles.infoValue}>{profileData?.phone || 'Belirtilmemiş'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Adres</Text>
                <Text style={styles.infoValue}>{profileData?.address || 'Belirtilmemiş'}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.editButton}
              onPress={() => {
                setIsPersonalInfoModalVisible(false);
                // TODO: Düzenleme sayfasına yönlendirme eklenecek
              }}
            >
              <Text style={styles.editButtonText}>Bilgilerimi Düzenle</Text>
            </TouchableOpacity>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    paddingVertical: SIZES.extraLarge,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: SIZES.medium,
  },
  profileImage: {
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
  placeholderBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.white,
  },
  placeholderText: {
    ...FONT_STYLES.caption,
    color: COLORS.white,
  },
  name: {
    ...FONT_STYLES.h1,
    color: COLORS.text,
    marginBottom: SIZES.base / 2,
  },
  email: {
    ...FONT_STYLES.body1,
    color: COLORS.textLight,
    marginBottom: SIZES.large,
  },
  optionsContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    marginHorizontal: SIZES.medium,
    padding: SIZES.medium,
    marginTop: SIZES.medium,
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
  optionButton: {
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
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    ...FONT_STYLES.body1,
    color: COLORS.text,
  },
  footer: {
    alignItems: 'center',
    padding: SIZES.large,
  },
  footerText: {
    ...FONT_STYLES.caption,
    color: COLORS.textLight,
    fontStyle: 'italic',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: SIZES.medium,
  },
  modalContent: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.medium,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.medium,
    paddingBottom: SIZES.small,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    ...FONT_STYLES.h2,
    color: COLORS.text,
  },
  closeButton: {
    padding: SIZES.base,
  },
  modalBody: {
    marginTop: SIZES.small,
  },
  infoRow: {
    marginBottom: SIZES.medium,
  },
  infoLabel: {
    ...FONT_STYLES.caption,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  infoValue: {
    ...FONT_STYLES.body1,
    color: COLORS.text,
  },
  editButton: {
    backgroundColor: COLORS.primary,
    padding: SIZES.medium,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginTop: SIZES.medium,
  },
  editButtonText: {
    ...FONT_STYLES.button,
    color: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 90, // Navbar'ın yüksekliği (70) + ekstra boşluk (20)
  },
});

export default ProfileScreen; 