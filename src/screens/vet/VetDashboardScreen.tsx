import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';
import { vetClinicService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface ClinicData {
  id: number;
  name: string;
  rating?: number;
  rating_count?: number;
  working_hours?: string;
  address?: string;
  total_appointments?: number;
  new_reviews?: number;
  today_appointments?: number;
}

const VetDashboardScreen = () => {
  const [clinicData, setClinicData] = useState<ClinicData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation<NavigationProp>();
  const { logout } = useAuth();

  const handleLogout = async () => {
    Alert.alert(
      "Çıkış Yap",
      "Çıkış yapmak istediğinize emin misiniz?",
      [
        {
          text: "İptal",
          style: "cancel"
        },
        {
          text: "Çıkış Yap",
          style: "destructive",
          onPress: async () => {
            try {
              console.log('🔄 VetDashboard logout başlatılıyor...');
              await logout();
              console.log('✅ VetDashboard logout başarılı');
            } catch (error) {
              console.error('❌ VetDashboard logout hatası:', error);
              Alert.alert('Hata', 'Çıkış yapılırken bir hata oluştu.');
            }
          }
        }
      ]
    );
  };

  const handleAppointmentPress = () => {
    console.log('Randevular butonuna basıldı');
    // @ts-ignore
    navigation.getParent()?.navigate('AppointmentManagement');
  };

  const loadData = async () => {
    try {
      setIsLoading(true);
      const response = await vetClinicService.getMyClinic();
      
      if (response?.success && response?.data) {
        setClinicData({
          ...response.data,
          rating: 4.8,
          rating_count: 42,
          working_hours: response.data.working_hours || "09:00 - 21:00",
          address: response.data.location || "Konum bilgisi bulunamadı",
          total_appointments: 127,
          new_reviews: 3,
          today_appointments: 5
        });
      }
    } catch (error) {
      console.error('Veri yükleme hatası:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadData().finally(() => setRefreshing(false));
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const StatCard = ({ icon, value, label }: { icon: any; value: number; label: string }) => (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: icon.color }]}>
        <Ionicons name={icon.name} size={20} color="#FFF" />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const QuickAccessButton = ({ icon, label, onPress }: { icon: any; label: string; onPress?: () => void }) => (
    <TouchableOpacity style={styles.quickAccessButton} onPress={onPress}>
      <View style={[styles.quickAccessIcon, { backgroundColor: icon.bg }]}>
        <Ionicons name={icon.name} size={24} color={icon.color} />
      </View>
      <Text style={styles.quickAccessLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Modern Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Veteriner Paneli</Text>
            <Text style={styles.headerSubtitle}>Hoş geldiniz, {clinicData?.name || 'Veteriner'}</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* Klinik Bilgi Kartı */}
        <View style={styles.clinicCard}>
          <View style={styles.clinicProfile}>
            <Image 
              source={{ uri: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/defaultpp_f8wek0.png' }}
              style={styles.clinicImage}
            />
            <View style={styles.clinicInfo}>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={16} color="#FFD700" />
                <Text style={styles.ratingText}>{clinicData?.rating}</Text>
                <Text style={styles.ratingCount}>({clinicData?.rating_count} yorum)</Text>
              </View>
              <View style={styles.workingHours}>
                <View style={styles.statusDot} />
                <Text style={styles.workingHoursText}>Açık • {clinicData?.working_hours}</Text>
              </View>
              <View style={styles.addressContainer}>
                <Ionicons name="location-outline" size={16} color="#666" />
                <Text style={styles.addressText}>{clinicData?.address}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.closeButton}>
              <Text style={styles.closeButtonText}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* İstatistikler */}
        <View style={styles.statsContainer}>
          <StatCard 
            icon={{ name: 'calendar-outline', color: '#20C997' }}
            value={clinicData?.today_appointments || 0}
            label="Bugünkü Randevu"
          />
          <StatCard 
            icon={{ name: 'calendar', color: '#845EF7' }}
            value={clinicData?.total_appointments || 0}
            label="Toplam Randevu"
          />
          <StatCard 
            icon={{ name: 'chatbubble-outline', color: '#FF6B6B' }}
            value={clinicData?.new_reviews || 0}
            label="Yeni Yorum"
          />
        </View>

        {/* Hızlı Erişim */}
        <View style={styles.quickAccessSection}>
          <Text style={styles.sectionTitle}>Hızlı Erişim</Text>
          <View style={styles.quickAccessGrid}>
            <TouchableOpacity 
              style={styles.quickAccessButton}
              // @ts-ignore
              onPress={() => navigation.navigate('AppointmentManagement')}
            >
              <View style={[styles.quickAccessIcon, { backgroundColor: '#E3FAEF' }]}>
                <Ionicons name="calendar-outline" size={24} color="#20C997" />
              </View>
              <Text style={styles.quickAccessLabel}>Randevularım</Text>
            </TouchableOpacity>
            <QuickAccessButton
              icon={{ name: 'time-outline', color: '#845EF7', bg: '#F3F0FF' }}
              label="Müsaitlik"
              onPress={() => navigation.navigate('Availability')}
            />
            <QuickAccessButton
              icon={{ name: 'medical-outline', color: '#FF6B6B', bg: '#FFF5F5' }}
              label="Hizmetler"
              onPress={() => navigation.navigate('Services')}
            />
            <QuickAccessButton
              icon={{ name: 'images-outline', color: '#FFB144', bg: '#FFF4E6' }}
              label="Fotoğraflar"
              onPress={() => navigation.navigate('ClinicPhotos')}
            />
          </View>
        </View>

        {/* Bugünün Randevuları */}
        <View style={styles.appointmentsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bugünün Randevuları</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Tümünü Gör</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Alt Menü */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="medical" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="calendar-outline" size={24} color="#666" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="person-outline" size={24} color="#666" />
        </TouchableOpacity>
      </View>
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
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 40, // Adjust for safe area
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  logoutButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100, // Increased padding to fix bottom visual error
  },
  clinicCard: {
    backgroundColor: '#FFF',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  clinicProfile: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  clinicImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  clinicInfo: {
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
    color: '#333',
  },
  ratingCount: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  workingHours: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 6,
  },
  workingHoursText: {
    fontSize: 14,
    color: '#333',
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
    flex: 1,
  },
  closeButton: {
    backgroundColor: '#FFE5E5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  closeButtonText: {
    color: '#FF4444',
    fontSize: 12,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    marginHorizontal: 4,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  quickAccessSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  quickAccessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickAccessButton: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  quickAccessIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickAccessLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  appointmentsSection: {
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  navItem: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
  },
});

export default VetDashboardScreen; 