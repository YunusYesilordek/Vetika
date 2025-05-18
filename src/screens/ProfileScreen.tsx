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
  const navigation = useNavigation<ProfileScreenNavigationProp>();

  // Profil fotoğrafı için varsayılan avatar
  const defaultAvatar = 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/defaultpp_f8wek0.png';

  // Profil verisini backend'den çek
  const getProfileFromBackend = async () => {
    try {
      console.log('🔄 [ProfileScreen] Profil verisi yükleniyor... Zaman:', new Date().toISOString());
      setLoading(true);
      setImageLoadError(false); // Fotoğraf hata durumunu sıfırla
      
      // 1. Token ve kullanıcı durumunu kontrol et
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');
      console.log('🔑 [ProfileScreen] Token durumu:', token ? 'Mevcut' : 'Yok');
      console.log('👤 [ProfileScreen] Saklanan kullanıcı:', userStr ? 'Mevcut' : 'Yok');
      
      if (userStr) {
        const savedUser = JSON.parse(userStr);
        console.log('🖼️ [ProfileScreen] AsyncStorage\'da kayıtlı profil fotoğrafı:', savedUser.profilePhoto || 'Bulunamadı');
      }
      
      // 2. API'den veri çek
      console.log('🌐 [ProfileScreen] fetchUserProfile() çağrılıyor...');
      const data = await fetchUserProfile();
      console.log('📊 [ProfileScreen] Backend yanıtı - RAW DATA:', JSON.stringify(data));
      
      // 3. Tüm mevcut alanları listele
      console.log('🔎 [ProfileScreen] Verideki tüm alanlar:');
      Object.keys(data).forEach(key => {
        console.log(`   - ${key}: ${typeof data[key] === 'object' ? JSON.stringify(data[key]) : data[key]}`);
      });
      
      // 4. Profil fotoğrafı alan adını kontrol et
      const hasProfilePhoto = 'profilePhoto' in data;
      const hasProfilephoto = 'profilephoto' in data;
      console.log('🖼️ [ProfileScreen] profilePhoto alanı mevcut mu?', hasProfilePhoto ? 'EVET' : 'HAYIR');
      console.log('🖼️ [ProfileScreen] profilephoto alanı mevcut mu?', hasProfilephoto ? 'EVET' : 'HAYIR');
      
      if (hasProfilePhoto) {
        console.log('🖼️ [ProfileScreen] profilePhoto değeri:', data.profilePhoto || 'Boş/null');
      }
      
      if (hasProfilephoto) {
        console.log('🖼️ [ProfileScreen] profilephoto değeri:', data.profilephoto || 'Boş/null');
      }
      
      // 5. Profil fotoğrafı kontrolü ve düzeltme
      let profilePhotoValue = null;
      
      if (hasProfilePhoto && data.profilePhoto) {
        profilePhotoValue = data.profilePhoto;
        console.log('✅ [ProfileScreen] profilePhoto alanı kullanılıyor');
      } else if (hasProfilephoto && data.profilephoto) {
        profilePhotoValue = data.profilephoto;
        console.log('✅ [ProfileScreen] profilephoto alanı kullanılıyor');
      } else {
        console.warn('⚠️ [ProfileScreen] Profil fotoğrafı bulunamadı, varsayılan kullanılacak');
        profilePhotoValue = defaultAvatar;
      }
      
      // 6. Profil fotoğrafı değerini objeye ekle
      data.profilePhoto = profilePhotoValue;
      console.log('🖼️ [ProfileScreen] Son profil fotoğrafı değeri:', data.profilePhoto);
      
      // 7. State'i güncelle
      console.log('🔄 [ProfileScreen] State güncelleniyor...');
      setProfileData(data);
      console.log('✅ [ProfileScreen] Profil verisi yüklendi ve state güncellendi');
    } catch (error) {
      console.error('❌ [ProfileScreen] Profil verisi alınamadı:', error);
      console.error('❌ [ProfileScreen] Hata detayları:', error instanceof Error ? error.message : String(error));
      
      if (error instanceof Error && error.stack) {
        console.error('🔍 [ProfileScreen] Hata stack:', error.stack);
      }
      
      Alert.alert('Hata', 'Profil verisi alınamadı!');
    } finally {
      setLoading(false);
      console.log('🏁 [ProfileScreen] Profil verisi yükleme işlemi tamamlandı');
    }
  };

  useEffect(() => {
    console.log('🔄 [ProfileScreen] useEffect çalıştı');
    getProfileFromBackend();
    
    // Ekran her odaklandığında profil verisini yenile
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔍 [ProfileScreen] Ekran odaklandı, profil verisi yenileniyor...');
      getProfileFromBackend();
    });
    
    // Komponent kaldırıldığında dinleyiciyi temizle
    return () => {
      console.log('🧹 [ProfileScreen] Komponent temizleniyor');
      unsubscribe();
    };
  }, [navigation]);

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
  const profilePhoto = profileData?.profilePhoto;
  const lastName = profileData?.lastname || profileData?.lastName;
  const fullName = profileData ? `${profileData.name} ${lastName || ''}` : 'İsimsiz Kullanıcı';

  // Profil fotoğrafı kontrolü ve loglama
  if (profileData) {
    console.log("🔍 [ProfileScreen] API'den alınan profil verisi:", JSON.stringify(profileData));
    console.log("🖼️ [ProfileScreen] Profil fotoğrafı değeri:", profilePhoto || "Bulunamadı");
  }

  // Profil fotoğrafı URL'sinin detaylı kontrolü
  const finalProfilePhoto = (() => {
    if (!profilePhoto || typeof profilePhoto !== 'string' || profilePhoto.trim() === '') {
      console.warn('⚠️ [ProfileScreen] Profil fotoğrafı boş veya geçersiz, varsayılan kullanılıyor');
      return defaultAvatar;
    }
    
    if (imageLoadError) {
      console.warn('⚠️ [ProfileScreen] Profil fotoğrafı yüklenmedi, varsayılan kullanılıyor');
      return defaultAvatar;
    }
    
    if (!profilePhoto.startsWith('http')) {
      console.warn('⚠️ [ProfileScreen] Profil fotoğrafı geçerli bir URL değil, varsayılan kullanılıyor');
      return defaultAvatar;
    }
    
    console.log('✅ [ProfileScreen] Profil fotoğrafı URL\'si geçerli:', profilePhoto);
    return profilePhoto;
  })();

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
              source={{ 
                uri: finalProfilePhoto,
                // Önbelleği tamamen devre dışı bırak
                cache: 'reload'
              }}
              style={styles.profileImage as ImageStyle}
              onError={(error) => {
                console.error('❌ [ProfileScreen] Profil resmi yükleme hatası:');
                console.error('❌ [ProfileScreen] Hata URL:', finalProfilePhoto);
                console.error('❌ [ProfileScreen] Hata detayı:', error.nativeEvent);
                setImageLoadError(true);
                
                // URL'yi test et - deneysel olarak görüntüyü kontrol et
                console.warn('🧪 [ProfileScreen] URL testi başlatılıyor:', finalProfilePhoto);
                fetch(finalProfilePhoto)
                  .then(response => {
                    console.log(`🧪 [ProfileScreen] URL testi yanıtı: ${response.status} ${response.statusText}`);
                    return response.blob();
                  })
                  .then(blob => {
                    console.log('🧪 [ProfileScreen] URL testi başarılı, görüntü boyutu:', blob.size);
                  })
                  .catch(err => {
                    console.error('🧪 [ProfileScreen] URL testi başarısız:', err);
                  });
              }}
              // Her render'da resmi yeniden yükle
              key={`profile_image_${Date.now()}_${Math.random()}`}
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
            onPress={() => {
              navigation.navigate('MyAppointments');
            }}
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