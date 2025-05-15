import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, ActivityIndicator, RefreshControl, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { RootStackNavigationProp } from '../navigation/types';
import { COLORS, SHADOWS } from '../constants/theme';
import { getPets } from '../services/api';

interface Pet {
  id: number;
  name: string;
  species: string;
  age: number;
  photo_url: string;
  gender: string;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.85;

const PetsScreen = () => {
  const navigation = useNavigation<RootStackNavigationProp>();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPets = async () => {
    try {
      setError(null);
      setLoading(true);

      // İnternet bağlantısını kontrol et
      const response = await getPets();
      
      if (!response) {
        setError('Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edin.');
        return;
      }

      if (response.success && Array.isArray(response.data)) {
        setPets(response.data);
      } else {
        setError('Veriler beklenmeyen formatta geldi.');
        console.error('Unexpected data format:', response);
      }
    } catch (error) {
      if (error instanceof Error) {
        // Network hatası kontrolü
        if (error.message.includes('Network Error') || error.message.includes('bağlantı')) {
          setError('İnternet bağlantınızı kontrol edin ve tekrar deneyin.');
        } else {
          setError(`Evcil hayvanlar yüklenirken hata oluştu: ${error.message}`);
        }
      } else {
        setError('Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.');
      }
      console.error('Evcil hayvanlar yüklenirken hata:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchPets();
  }, []);

  const getDefaultImage = (species: string) => {
    return species.toLowerCase().includes('kedi') 
      ? require('../../assets/cat_1998592.png')
      : require('../../assets/dog_1998627.png');
  };

  const getImageSource = (pet: Pet) => {
    if (pet.photo_url && pet.photo_url.startsWith('http')) {
      return { uri: pet.photo_url };
    }
    return getDefaultImage(pet.species);
  };

  const getGenderIcon = (gender: string) => {
    switch(gender.toLowerCase()) {
      case 'erkek':
        return 'male-outline';
      case 'kız':
      case 'kiz':
        return 'female-outline';
      default:
        return 'help-circle-outline';
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dostlarım</Text>
        <Text style={styles.headerSubtitle}>
          {pets.length > 0 
            ? `${pets.length} dostun seninle` 
            : 'Henüz dost eklemedin'}
        </Text>
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        }
      >
        {error ? (
          <View style={styles.messageContainer}>
            <Ionicons name="alert-circle-outline" size={64} color={COLORS.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchPets}>
              <Text style={styles.retryButtonText}>Tekrar Dene</Text>
            </TouchableOpacity>
          </View>
        ) : pets.length === 0 ? (
          <View style={styles.messageContainer}>
            <Ionicons name="paw-outline" size={64} color={COLORS.primary} />
            <Text style={styles.emptyText}>Henüz evcil hayvan eklemediniz</Text>
            <Text style={styles.emptySubText}>İlk dostunu ekleyerek başla!</Text>
            <TouchableOpacity 
              style={styles.addFirstPetButton}
              onPress={() => navigation.navigate('PetName', {})}
            >
              <Ionicons name="add-circle-outline" size={24} color="#FFFFFF" />
              <Text style={styles.addFirstPetButtonText}>İlk Dostunu Ekle</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.petsContainer}>
            {pets.map((pet) => (
              <TouchableOpacity 
                key={pet.id}
                style={styles.petCard}
                onPress={() => navigation.navigate('PetDetails', { petId: String(pet.id) })}
              >
                <View style={styles.petImageContainer}>
                  <Image 
                    source={getImageSource(pet)}
                    style={styles.petPhoto}
                    defaultSource={getDefaultImage(pet.species)}
                  />
                  <View style={styles.genderBadge}>
                    <Ionicons name={getGenderIcon(pet.gender)} size={16} color={COLORS.white} />
                  </View>
                </View>
                <View style={styles.petInfo}>
                  <Text style={styles.petName}>{pet.name}</Text>
                  <View style={styles.petDetailsContainer}>
                    <View style={styles.detailItem}>
                      <Ionicons name="paw" size={16} color={COLORS.primary} />
                      <Text style={styles.detailText}>{pet.species}</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Ionicons name="calendar" size={16} color={COLORS.primary} />
                      <Text style={styles.detailText}>{pet.age} yaş</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {!error && pets.length > 0 && (
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('PetName', {})}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    ...SHADOWS.medium,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  messageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    minHeight: 400,
  },
  petsContainer: {
    paddingBottom: 100, // FAB için boşluk
  },
  petCard: {
    width: CARD_WIDTH,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    marginBottom: 16,
    padding: 16,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  petImageContainer: {
    position: 'relative',
  },
  petPhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  genderBadge: {
    position: 'absolute',
    bottom: 0,
    right: 12,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  petInfo: {
    flex: 1,
  },
  petName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  petDetailsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  detailText: {
    fontSize: 14,
    color: COLORS.primaryDark,
    marginLeft: 4,
    fontWeight: '500',
  },
  addButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: COLORS.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.large,
  },
  errorText: {
    color: COLORS.danger,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 16,
    fontSize: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.primaryDark,
    marginTop: 24,
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 32,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  retryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  addFirstPetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    ...SHADOWS.medium,
  },
  addFirstPetButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default PetsScreen; 