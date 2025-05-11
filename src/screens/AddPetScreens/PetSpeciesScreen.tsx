import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Image, Modal, TextInput } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AppNavigationProp, RootStackParamList } from '../../navigation/types';
import { COLORS } from '../../constants/theme';

const petSpecies = [
  {
    id: 'cat',
    name: 'Kedi',
    image: require('../../../assets/cat_1998592.png'),
    backgroundColor: '#E8F3FF',
    hint: 'Örn: British Shorthair'
  },
  {
    id: 'dog',
    name: 'Köpek',
    image: require('../../../assets/dog_1998627.png'),
    backgroundColor: '#FFF8E8',
    hint: 'Örn: Golden'
  },
  {
    id: 'bird',
    name: 'Kuş',
    image: require('../../../assets/bird_1496830.png'),
    backgroundColor: '#E8FFE8',
    hint: 'Örn: Muhabbet Kuşu'
  },
  {
    id: 'other',
    name: 'Diğer',
    image: require('../../../assets/rabbit_1998765.png'),
    backgroundColor: '#FFE8E8',
    hint: 'Örn: Belçika Tavşanı'
  }
];

const PetSpeciesScreen = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedSpecies, setSelectedSpecies] = useState('');
  const [subSpecies, setSubSpecies] = useState('');
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PetSpecies'>>();
  const { petName } = route.params;

  const handleSpeciesSelect = (speciesId: string) => {
    setSelectedSpecies(speciesId);
    setShowModal(true);
  };

  const handleConfirm = () => {
    setShowModal(false);
    navigation.navigate('PetGender', {
      petName,
      species: selectedSpecies,
      subSpecies: subSpecies
    });
  };

  const selectedPet = petSpecies.find(species => species.id === selectedSpecies);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.stepText}>2/6</Text>
      </View>

      <Text style={styles.title}>Evcil hayvanınızın türünü seçin</Text>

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
      </View>

      <Modal
        visible={showModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Evcil hayvanınızın tam türü nedir?</Text>
            
            <TextInput
              style={styles.input}
              placeholder={selectedPet?.hint || ''}
              value={subSpecies}
              onChangeText={setSubSpecies}
              placeholderTextColor="#999999"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowModal(false);
                  setSubSpecies('');
                }}
              >
                <Text style={styles.cancelButtonText}>İptal</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton, !subSpecies && styles.confirmButtonDisabled]}
                onPress={handleConfirm}
                disabled={!subSpecies}
              >
                <Text style={styles.confirmButtonText}>Onayla</Text>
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
    backgroundColor: COLORS.primary,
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
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    color: '#333333',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  cancelButtonText: {
    color: '#333333',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PetSpeciesScreen; 