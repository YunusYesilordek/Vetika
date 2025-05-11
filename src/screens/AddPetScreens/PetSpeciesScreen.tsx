import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Image } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AppNavigationProp, RootStackParamList } from '../../navigation/types';

const petSpecies = [
  {
    id: 'cat',
    name: 'Kedi',
    image: require('../../../assets/cat_1998592.png'),
    backgroundColor: '#E8F3FF'
  },
  {
    id: 'dog',
    name: 'Köpek',
    image: require('../../../assets/dog_1998627.png'),
    backgroundColor: '#FFF8E8'
  },
  {
    id: 'bird',
    name: 'Kuş',
    image: require('../../../assets/bird_1496830.png'),
    backgroundColor: '#E8FFE8'
  },
  {
    id: 'other',
    name: 'Diğer',
    image: require('../../../assets/rabbit_1998765.png'),
    backgroundColor: '#FFE8E8'
  }
];

const PetSpeciesScreen = () => {
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PetSpecies'>>();
  const { petName } = route.params;

  const handleSpeciesSelect = (speciesId: string) => {
    navigation.navigate('PetGender', {
      petName,
      species: speciesId
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#00B69B" />
        </TouchableOpacity>
        <Text style={styles.stepText}>2/6</Text>
      </View>

      <Text style={styles.title}>Evcil hayvanınızın{'\n'}türünü seçin</Text>

      <View style={styles.card}>
        <View style={styles.speciesGrid}>
          {petSpecies.map((species) => (
            <TouchableOpacity
              key={species.id}
              style={styles.speciesItem}
              onPress={() => handleSpeciesSelect(species.id)}
            >
              <View style={[styles.imageContainer, { backgroundColor: species.backgroundColor }]}>
                <Image source={species.image} style={styles.speciesImage} resizeMode="contain" />
              </View>
              <Text style={styles.speciesName}>{species.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          style={styles.nextButton}
          onPress={() => handleSpeciesSelect('other')}
        >
          <Text style={styles.nextButtonText}>İleri</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00B69B',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    paddingHorizontal: 20,
    marginBottom: 30,
    lineHeight: 36,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
  },
  speciesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingTop: 20,
  },
  speciesItem: {
    width: '45%',
    alignItems: 'center',
    marginBottom: 20,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    padding: 20,
  },
  speciesImage: {
    width: '100%',
    height: '100%',
  },
  speciesName: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '500',
  },
  nextButton: {
    backgroundColor: '#FFE5E5',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 20,
  },
  nextButtonText: {
    color: '#333333',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PetSpeciesScreen; 