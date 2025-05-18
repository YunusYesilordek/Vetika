import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Image,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, FONT_STYLES } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

interface Appointment {
  id: string;
  clinicName: string;
  petName: string;
  date: string;
  time: string;
  status: 'completed' | 'upcoming';
  type: string;
  petImage: string;
}

// Örnek randevu verisi
const DUMMY_APPOINTMENTS: Appointment[] = [
  {
    id: '1',
    clinicName: 'Vetika Veteriner Kliniği',
    petName: 'Çakıl',
    date: '2023-06-15',
    time: '14:30',
    status: 'completed',
    type: 'Rutin Kontrol',
    petImage: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/defaultpp_f8wek0.png',
  },
  {
    id: '2',
    clinicName: 'Hayvan Dostları Kliniği',
    petName: 'Paşa',
    date: '2023-08-20',
    time: '10:00',
    status: 'completed',
    type: 'Aşı',
    petImage: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/defaultpp_f8wek0.png',
  },
  {
    id: '3',
    clinicName: 'Vetika Veteriner Kliniği',
    petName: 'Çakıl',
    date: '2023-11-05',
    time: '16:45',
    status: 'upcoming',
    type: 'Diş Kontrolü',
    petImage: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/defaultpp_f8wek0.png',
  },
  {
    id: '4',
    clinicName: 'PetCare Veteriner',
    petName: 'Maviş',
    date: '2023-11-10',
    time: '09:15',
    status: 'upcoming',
    type: 'Yıllık Kontrol',
    petImage: 'https://res.cloudinary.com/dj2nuhlpz/image/upload/v1747560969/defaultpp_f8wek0.png',
  },
];

const AppointmentItem = ({ item }: { item: Appointment }) => {
  // Tarih formatını Türkçeye çevir
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Statüsüne göre randevu kartına stil uygula
  const getStatusStyle = () => {
    return item.status === 'completed' 
      ? styles.pastAppointment 
      : styles.upcomingAppointment;
  };

  // Statüsüne göre metin belirle
  const getStatusText = () => {
    return item.status === 'completed' ? 'Tamamlandı' : 'Yaklaşan';
  };

  // Statüsüne göre renk belirle
  const getStatusColor = () => {
    return item.status === 'completed' ? COLORS.success : COLORS.primary;
  };

  return (
    <View style={[styles.appointmentCard, getStatusStyle()]}>
      <View style={styles.appointmentHeader}>
        <View style={styles.petImageContainer}>
          <Image 
            source={{ uri: item.petImage }}
            style={styles.petImage}
          />
        </View>
        <View style={styles.appointmentInfo}>
          <Text style={styles.clinicName}>{item.clinicName}</Text>
          <Text style={styles.petName}>{item.petName}</Text>
          <View style={styles.typeContainer}>
            <Text style={styles.appointmentType}>{item.type}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.appointmentDetails}>
        <View style={styles.appointmentDetail}>
          <Ionicons name="calendar-outline" size={16} color={COLORS.textLight} />
          <Text style={styles.detailText}>{formatDate(item.date)}</Text>
        </View>
        <View style={styles.appointmentDetail}>
          <Ionicons name="time-outline" size={16} color={COLORS.textLight} />
          <Text style={styles.detailText}>{item.time}</Text>
        </View>
        <View style={[styles.statusContainer, { backgroundColor: getStatusColor() + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor() }]}>{getStatusText()}</Text>
        </View>
      </View>
    </View>
  );
};

const MyAppointments = () => {
  console.log('📋 [MyAppointments] Komponent render edildi');
  
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'past'>('all');
  const [loading, setLoading] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>(DUMMY_APPOINTMENTS);
  const navigation = useNavigation();

  console.log('📋 [MyAppointments] Navigation tipi:', navigation.constructor.name);
  
  // Filtrelenmiş randevuları al
  const getFilteredAppointments = () => {
    switch (activeTab) {
      case 'upcoming':
        return appointments.filter(app => app.status === 'upcoming');
      case 'past':
        return appointments.filter(app => app.status === 'completed');
      default:
        return appointments;
    }
  };

  // Gerçek bir API'den randevuları yüklerken kullanılabilecek fonksiyon
  const fetchAppointments = async () => {
    setLoading(true);
    // Burada gerçek bir API çağrısı yapılabilir
    // const response = await api.getAppointments();
    // setAppointments(response.data);
    
    // Simülasyon için setTimeout kullanıyoruz
    setTimeout(() => {
      setAppointments(DUMMY_APPOINTMENTS);
      setLoading(false);
    }, 800);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Randevularım</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'all' && styles.activeTabButton]} 
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
            Tüm Randevularım
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'upcoming' && styles.activeTabButton]} 
          onPress={() => setActiveTab('upcoming')}
        >
          <Text style={[styles.tabText, activeTab === 'upcoming' && styles.activeTabText]}>
            Yaklaşan Randevular
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'past' && styles.activeTabButton]} 
          onPress={() => setActiveTab('past')}
        >
          <Text style={[styles.tabText, activeTab === 'past' && styles.activeTabText]}>
            Geçmiş Randevular
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={getFilteredAppointments()}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <AppointmentItem item={item} />}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar" size={64} color={COLORS.primary + '40'} />
              <Text style={styles.emptyText}>Hiç randevunuz bulunmuyor</Text>
            </View>
          }
        />
      )}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.medium,
    paddingVertical: SIZES.medium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    ...FONT_STYLES.h2,
    color: COLORS.text,
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SIZES.small,
  },
  tabButton: {
    flex: 1,
    paddingVertical: SIZES.small,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabButton: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    ...FONT_STYLES.body2,
    color: COLORS.textLight,
  },
  activeTabText: {
    ...FONT_STYLES.body2,
    color: COLORS.primary,
    fontWeight: '600',
  },
  listContainer: {
    padding: SIZES.medium,
    paddingBottom: 100, // Alt navigasyon çubuğu için ekstra boşluk
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appointmentCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    marginBottom: SIZES.medium,
    padding: SIZES.medium,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  upcomingAppointment: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  pastAppointment: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
  },
  appointmentHeader: {
    flexDirection: 'row',
    marginBottom: SIZES.small,
  },
  petImageContainer: {
    marginRight: SIZES.small,
  },
  petImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.border,
  },
  appointmentInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  clinicName: {
    ...FONT_STYLES.body1,
    color: COLORS.text,
    fontWeight: '600',
  },
  petName: {
    ...FONT_STYLES.body2,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  typeContainer: {
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radius,
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  appointmentType: {
    ...FONT_STYLES.caption,
    color: COLORS.text,
  },
  appointmentDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: SIZES.small,
  },
  appointmentDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SIZES.medium,
    marginBottom: 4,
  },
  detailText: {
    ...FONT_STYLES.body2,
    color: COLORS.textLight,
    marginLeft: 4,
  },
  statusContainer: {
    paddingHorizontal: SIZES.small,
    paddingVertical: 4,
    borderRadius: SIZES.radius,
    marginLeft: 'auto',
  },
  statusText: {
    ...FONT_STYLES.caption,
    fontWeight: '600',
  },
  emptyContainer: {
    marginTop: width * 0.2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    ...FONT_STYLES.body1,
    color: COLORS.textLight,
    marginTop: SIZES.medium,
  },
});

export default MyAppointments; 