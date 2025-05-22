import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  Platform, 
  Alert, 
  FlatList,
  ActivityIndicator,
  Animated,
  StatusBar,
  ScrollView,
  Dimensions,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { COLORS, SHADOWS, FONT_STYLES } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';
import { AppNavigationProp } from '../navigation/types';
import { vetClinicService } from '../services/api';

const { width } = Dimensions.get('window');

interface LocationData {
  coords: {
    latitude: number;
    longitude: number;
  };
}

interface Veterinarian {
  id: number;
  name: string;
  rating: number;
  distance?: number;
  distanceText?: string;
  address: string;
  location: {
    latitude: number;
    longitude: number;
  };
  services: string[];
  isOpen: boolean;
  openingHours: string;
  imageUrl: string;
  price: string;
}

interface FilterOptions {
  sortBy: 'distance' | 'rating' | 'popularity';
  onlyOpen: boolean;
}

// Mock veteriner verileri
const mockVeterinarians: Veterinarian[] = [
  {
    id: 1,
    name: 'Merkez Veteriner Kliniği',
    rating: 4.7,
    address: 'Bağdat Caddesi No:123, Kadıköy',
    location: {
      latitude: 40.9856,
      longitude: 29.0304
    },
    services: ['Sağlık Kontrolleri', 'Aşılama', 'Cerrahi'],
    isOpen: true,
    openingHours: '09:00 - 21:00',
    imageUrl: 'https://images.unsplash.com/photo-1628009368716-38eacb1d8f7c?q=80&w=200',
    price: '₺₺'
  },
  {
    id: 2,
    name: 'Pet Care Veteriner',
    rating: 4.9,
    address: 'Teşvikiye Caddesi No:45, Nişantaşı',
    location: {
      latitude: 41.0484,
      longitude: 28.9909
    },
    services: ['Sağlık Kontrolleri', 'Acil Servis', 'Ultrason'],
    isOpen: true,
    openingHours: '08:00 - 20:00',
    imageUrl: 'https://images.unsplash.com/photo-1599443015574-f61d43c23763?q=80&w=200',
    price: '₺₺₺'
  },
  {
    id: 3,
    name: 'Animal Hospital',
    rating: 4.5,
    address: 'İstiklal Caddesi No:78, Beyoğlu',
    location: {
      latitude: 41.0359,
      longitude: 28.9770
    },
    services: ['Sağlık Kontrolleri', 'Cerrahi', 'Diş Bakımı'],
    isOpen: false,
    openingHours: '09:00 - 18:00 (Kapalı)',
    imageUrl: 'https://images.unsplash.com/photo-1584796353969-5ac9d37a206f?q=80&w=200',
    price: '₺₺'
  },
  {
    id: 4,
    name: 'Vetika Hayvan Hastanesi',
    rating: 4.8,
    address: 'Acıbadem Caddesi No:21, Kadıköy',
    location: {
      latitude: 40.9915,
      longitude: 29.0348
    },
    services: ['Sağlık Kontrolleri', 'Cerrahi', 'Laboratuvar'],
    isOpen: true,
    openingHours: '07:00 - 23:00',
    imageUrl: 'https://images.unsplash.com/photo-1612462766564-7c8bc21a0143?q=80&w=200',
    price: '₺₺'
  },
  {
    id: 5,
    name: 'Pati Veteriner Kliniği',
    rating: 4.6,
    address: 'Bağdat Caddesi No:223, Kadıköy',
    location: {
      latitude: 40.9912,
      longitude: 29.0355
    },
    services: ['Sağlık Kontrolleri', 'Aşılama', 'Pet Kuaförü'],
    isOpen: true,
    openingHours: '10:00 - 19:00',
    imageUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?q=80&w=200',
    price: '₺'
  }
];

// Haversine formülü kullanarak iki koordinat arasındaki mesafeyi hesaplar (km cinsinden)
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Dünya yarıçapı km cinsinden
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c;
  return d;
};

const toRad = (value: number): number => {
  return value * Math.PI / 180;
};

// Formatlanmış mesafe metni oluşturur
const formatDistance = (distance: number): string => {
  if (distance < 1) {
    return `${Math.round(distance * 1000)} m`;
  }
  return `${distance.toFixed(1)} km`;
};

const AppointmentScreen = () => {
  const navigation = useNavigation<AppNavigationProp>();
  const [location, setLocation] = useState<LocationData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [filteredVets, setFilteredVets] = useState<Veterinarian[]>([]);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    sortBy: 'distance',
    onlyOpen: false
  });
  const [error, setError] = useState<string | null>(null);
  
  const [showFilters, setShowFilters] = useState(false);
  const filtersHeight = useRef(new Animated.Value(0)).current;
  
  // API'dan veteriner klinikleri verisini çekme
  const fetchVeterinarianData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('🔄 Veteriner klinikleri yükleniyor...');
      const response = await vetClinicService.getAllClinics();
      
      if (response.success && response.data && response.data.length > 0) {
        console.log(`✅ ${response.data.length} veteriner kliniği yüklendi`);
        setVeterinarians(response.data);
        setFilteredVets(response.data);
      } else {
        // API başarısız olursa mock verileri göster
        console.warn('⚠️ API başarısız oldu, mock veriler kullanılıyor');
        setVeterinarians(mockVeterinarians);
        setFilteredVets(mockVeterinarians);
        setError('Gerçek veriler yüklenemedi, örnek veriler gösteriliyor');
      }
    } catch (error) {
      console.error('❌ Veri yükleme hatası:', error);
      setVeterinarians(mockVeterinarians);
      setFilteredVets(mockVeterinarians);
      setError('Veriler yüklenirken bir hata oluştu, örnek veriler gösteriliyor');
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    // Sayfa yüklendiğinde verileri çek
    fetchVeterinarianData();
  }, []);
  
  // Filtreleme ve arama işlemleri
  useEffect(() => {
    if (veterinarians.length === 0) return;
    
    let filtered = [...veterinarians];
    
    // Arama sorgusuna göre filtrele
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(vet => 
        vet.name.toLowerCase().includes(query) || 
        vet.address.toLowerCase().includes(query) ||
        vet.services.some(service => service.toLowerCase().includes(query))
      );
    }
    
    // Sadece açık olan veterinerleri göster
    if (filterOptions.onlyOpen) {
      filtered = filtered.filter(vet => vet.isOpen);
    }
    
    // Sıralama seçeneğine göre sırala
    if (filterOptions.sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (filterOptions.sortBy === 'distance' && location) {
      filtered.sort((a, b) => (a.distance || 999) - (b.distance || 999));
    }
    
    setFilteredVets(filtered);
  }, [searchQuery, filterOptions, veterinarians, location]);
  
  // Filtre menüsünü aç/kapat
  const toggleFilters = () => {
    setShowFilters(!showFilters);
    Animated.timing(filtersHeight, {
      toValue: showFilters ? 0 : 1,
      duration: 300,
      useNativeDriver: false
    }).start();
  };
  
  // Veteriner seçme işlemi
  const handleVetPress = (vet: Veterinarian) => {
    // Alt panel yerine yeni ekrana navigasyon yapıyoruz
    navigation.navigate('VetDetail', { vet });
  };
  
  // Klinik listesi öğesi
  const renderVetItem = ({ item }: { item: Veterinarian }) => (
    <TouchableOpacity 
      style={styles.vetCard}
      onPress={() => handleVetPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.vetMainInfo}>
        <View style={styles.vetImageContainer}>
          {item.imageUrl && (
            <Image 
              source={{ uri: item.imageUrl }}
              style={styles.vetImage}
              resizeMode="cover"
            />
          )}
        </View>
        
        <View style={styles.vetDetails}>
          <Text style={styles.vetName}>{item.name}</Text>
          
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFC107" />
            <Text style={styles.ratingText}>{item.rating}</Text>
            {item.distanceText && (
              <>
                <View style={styles.separator} />
                <Text style={styles.distanceText}>{item.distanceText}</Text>
              </>
            )}
            <View style={styles.separator} />
            <Text style={styles.priceText}>{item.price}</Text>
          </View>
          
          <Text style={styles.addressText} numberOfLines={1}>{item.address}</Text>
          
          <View style={styles.servicesContainer}>
            {item.services.slice(0, 2).map((service, index) => (
              <View key={index} style={styles.serviceTag}>
                <Text style={styles.serviceText}>{service}</Text>
              </View>
            ))}
            {item.services.length > 2 && (
              <Text style={styles.moreText}>+{item.services.length - 2}</Text>
            )}
          </View>
          
          <View style={styles.statusContainer}>
            <View 
              style={[
                styles.statusIndicator, 
                { backgroundColor: item.isOpen ? COLORS.success : COLORS.error }
              ]} 
            />
            <Text style={styles.openingHoursText}>{item.openingHours}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
  
  // Liste boşken veya arama sonucu bulunamadığında gösterilecek
  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="search-outline" size={64} color={COLORS.textLight} />
      <Text style={styles.emptyTitle}>Sonuç Bulunamadı</Text>
      <Text style={styles.emptyText}>
        Arama kriterlerinize uygun veteriner bulunamadı. Lütfen farklı bir arama yapmayı deneyin.
      </Text>
      {error && (
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={fetchVeterinarianData}
        >
          <Text style={styles.retryButtonText}>Yeniden Dene</Text>
        </TouchableOpacity>
      )}
    </View>
  );
  
  // Header componentini renderla
  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Veteriner Bul</Text>
      <TouchableOpacity 
        style={styles.mapButton}
        onPress={() => Alert.alert('Harita', 'Harita görünümü eklenecek!')}
      >
        <Ionicons name="map-outline" size={22} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
  
  // Arama ve filtre barı
  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchInputContainer}>
        <Ionicons name="search-outline" size={20} color={COLORS.textLight} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Klinik veya hizmet ara..."
          placeholderTextColor={COLORS.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity 
            onPress={() => setSearchQuery('')}
            style={styles.clearButton}
          >
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </TouchableOpacity>
        )}
      </View>
      
      <TouchableOpacity 
        style={styles.filterButton}
        onPress={toggleFilters}
      >
        <Ionicons 
          name={showFilters ? "options" : "options-outline"} 
          size={22} 
          color={showFilters ? COLORS.primary : COLORS.text} 
        />
      </TouchableOpacity>
    </View>
  );
  
  // Filtre seçenekleri
  const renderFilterOptions = () => (
    <Animated.View 
      style={[
        styles.filtersContainer,
        {
          height: filtersHeight.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 150]
          }),
          opacity: filtersHeight
        }
      ]}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortOptions}>
        <TouchableOpacity 
          style={[
            styles.sortButton, 
            filterOptions.sortBy === 'distance' && styles.activeSortButton
          ]}
          onPress={() => setFilterOptions({...filterOptions, sortBy: 'distance'})}
        >
          <Ionicons 
            name="location-outline" 
            size={16} 
            color={filterOptions.sortBy === 'distance' ? COLORS.white : COLORS.text} 
          />
          <Text 
            style={[
              styles.sortButtonText,
              filterOptions.sortBy === 'distance' && styles.activeSortButtonText
            ]}
          >
            Mesafeye Göre
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.sortButton, 
            filterOptions.sortBy === 'rating' && styles.activeSortButton
          ]}
          onPress={() => setFilterOptions({...filterOptions, sortBy: 'rating'})}
        >
          <Ionicons 
            name="star-outline" 
            size={16} 
            color={filterOptions.sortBy === 'rating' ? COLORS.white : COLORS.text} 
          />
          <Text 
            style={[
              styles.sortButtonText,
              filterOptions.sortBy === 'rating' && styles.activeSortButtonText
            ]}
          >
            Puana Göre
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.sortButton, 
            filterOptions.onlyOpen && styles.activeSortButton
          ]}
          onPress={() => setFilterOptions({...filterOptions, onlyOpen: !filterOptions.onlyOpen})}
        >
          <Ionicons 
            name="time-outline" 
            size={16} 
            color={filterOptions.onlyOpen ? COLORS.white : COLORS.text} 
          />
          <Text 
            style={[
              styles.sortButtonText,
              filterOptions.onlyOpen && styles.activeSortButtonText
            ]}
          >
            Sadece Açık Olanlar
          </Text>
        </TouchableOpacity>
      </ScrollView>
      
      <View style={styles.resultInfo}>
        <Text style={styles.resultCount}>
          {filteredVets.length} veteriner bulundu
        </Text>
      </View>
    </Animated.View>
  );
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      
      {renderHeader()}
      {renderSearchBar()}
      {renderFilterOptions()}
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Veterinerler yükleniyor...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredVets}
          renderItem={renderVetItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyComponent}
          onRefresh={fetchVeterinarianData}
          refreshing={isLoading}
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.background,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: COLORS.card,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  mapButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: COLORS.card,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    ...SHADOWS.small,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 46,
    fontSize: 16,
    color: COLORS.text,
  },
  clearButton: {
    padding: 6,
  },
  filterButton: {
    width: 46,
    height: 46,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.small,
  },
  filtersContainer: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
  sortOptions: {
    flexDirection: 'row',
    paddingVertical: 12,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  activeSortButton: {
    backgroundColor: COLORS.primary,
  },
  sortButtonText: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 4,
  },
  activeSortButtonText: {
    color: COLORS.white,
  },
  resultInfo: {
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  resultCount: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.textLight,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 120, // Bottom sheet için ekstra boşluk
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginVertical: 12,
    color: COLORS.text,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    color: COLORS.textLight,
  },
  vetCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...SHADOWS.small,
  },
  vetMainInfo: {
    flexDirection: 'row',
  },
  vetImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#e1e1e1',
    marginRight: 16,
    overflow: 'hidden',
  },
  vetDetails: {
    flex: 1,
  },
  vetName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: COLORS.text,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ratingText: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 4,
  },
  separator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textLight,
    marginHorizontal: 6,
  },
  distanceText: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  priceText: {
    fontSize: 14, 
    color: COLORS.textLight,
  },
  addressText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  servicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  serviceTag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  serviceText: {
    fontSize: 12,
    color: COLORS.primary,
  },
  moreText: {
    fontSize: 12,
    color: COLORS.textLight,
    alignSelf: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  openingHoursText: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  vetImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  retryButton: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
});

export default AppointmentScreen; 