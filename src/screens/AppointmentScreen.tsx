import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Platform, Alert, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';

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
  distance?: string;
  address: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

const AppointmentScreen = () => {
  const navigation = useNavigation();
  const [location, setLocation] = useState<LocationData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVet, setSelectedVet] = useState<Veterinarian | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [veterinarians] = useState<Veterinarian[]>([
    {
      id: 1,
      name: 'Merkez Veteriner Kliniği',
      rating: 4.5,
      distance: '1.2 km',
      address: 'Bağdat Caddesi No:123, Kadıköy',
      location: {
        latitude: 41.0082,
        longitude: 28.9784
      }
    },
    {
      id: 2,
      name: 'Pet Care Veteriner',
      rating: 4.8,
      distance: '2.5 km',
      address: 'Teşvikiye Caddesi No:45, Nişantaşı',
      location: {
        latitude: 41.0122,
        longitude: 28.9744
      }
    },
    {
      id: 3,
      name: 'Animal Hospital',
      rating: 4.6,
      distance: '3.1 km',
      address: 'İstiklal Caddesi No:78, Beyoğlu',
      location: {
        latitude: 41.0136,
        longitude: 28.9764
      }
    }
  ]);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation);
      } else {
        Alert.alert(
          'Konum İzni Gerekli',
          'Yakınınızdaki veteriner kliniklerini görebilmek için konum izni vermeniz gerekmektedir.',
          [{ text: 'Tamam' }]
        );
      }
    } catch (error) {
      console.error('Konum izni alınırken hata:', error);
    }
  };

  const handleVetPress = (vet: Veterinarian) => {
    setSelectedVet(vet);
  };

  const handleAppointment = () => {
    if (selectedVet) {
      Alert.alert(
        'Randevu Onayı',
        `${selectedVet.name} kliniğinden randevu almak istediğinize emin misiniz?`,
        [
          { text: 'İptal', style: 'cancel' },
          { text: 'Randevu Al', onPress: () => console.log('Randevu alındı:', selectedVet) }
        ]
      );
    }
  };

  const renderVetItem = ({ item }: { item: Veterinarian }) => (
    <TouchableOpacity 
      style={styles.vetCard}
      onPress={() => handleVetPress(item)}
    >
      <View style={styles.vetMainInfo}>
        <Text style={styles.vetName}>{item.name}</Text>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={16} color="#FFC107" />
          <Text style={styles.ratingText}>{item.rating}</Text>
          <Text style={styles.distanceText}>{item.distance}</Text>
        </View>
        <Text style={styles.addressText}>{item.address}</Text>
      </View>
      <TouchableOpacity 
        style={styles.mapButton}
        onPress={() => {
          setSelectedVet(item);
          setShowMap(true);
        }}
      >
        <Ionicons name="map-outline" size={24} color={COLORS.primary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Veteriner Randevusu</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Konum veya klinik ara..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={veterinarians}
        renderItem={renderVetItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
      />

      {selectedVet && (
        <View style={styles.bottomSheet}>
          <View style={styles.vetInfo}>
            <Text style={styles.selectedVetName}>{selectedVet.name}</Text>
            <Text style={styles.selectedVetRating}>⭐️ {selectedVet.rating} • {selectedVet.distance}</Text>
            <Text style={styles.selectedVetAddress}>{selectedVet.address}</Text>
          </View>
          <TouchableOpacity style={styles.appointmentButton} onPress={handleAppointment}>
            <Text style={styles.appointmentButtonText}>Randevu Al</Text>
          </TouchableOpacity>
        </View>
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
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    height: 46,
    backgroundColor: COLORS.card,
    borderRadius: 23,
    paddingHorizontal: 20,
    fontSize: 16,
    ...SHADOWS.light,
  },
  searchButton: {
    width: 46,
    height: 46,
    backgroundColor: COLORS.card,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.light,
  },
  listContainer: {
    padding: 16,
  },
  vetCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.light,
  },
  vetMainInfo: {
    flex: 1,
  },
  vetName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingText: {
    marginLeft: 4,
    color: COLORS.text,
    fontSize: 14,
  },
  distanceText: {
    marginLeft: 12,
    color: COLORS.textLight,
    fontSize: 14,
  },
  addressText: {
    color: COLORS.textLight,
    fontSize: 14,
  },
  mapButton: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.background,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    ...SHADOWS.medium,
  },
  vetInfo: {
    marginBottom: 16,
  },
  selectedVetName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  selectedVetRating: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  selectedVetAddress: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  appointmentButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 25,
    padding: 16,
    alignItems: 'center',
  },
  appointmentButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AppointmentScreen; 