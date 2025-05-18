import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Image, Modal, TextInput, Platform, ScrollView, KeyboardAvoidingView, StatusBar } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AppNavigationProp, RootStackParamList } from '../../navigation/types';
import { COLORS, FONT_STYLES } from '../../constants/theme';
import { usePetContext } from '../../context/PetContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  const { updatePetData } = usePetContext();

  const handleSpeciesSelect = (speciesId: string) => {
    const species = petSpecies.find(s => s.id === speciesId);
    if (species) {
      setSelectedSpecies(species.name);
      setShowModal(true);
    }
  };

  const handleConfirm = async () => {
    if (!selectedSpecies || !subSpecies.trim()) return;

    // API için species güncelle
    updatePetData({ species: selectedSpecies });

    // Yerel depolama için alt tür bilgisini kaydet
    try {
      const localData = {
        subSpecies: subSpecies.trim()
      };
      await AsyncStorage.setItem('pet_species_local', JSON.stringify(localData));
    } catch (error) {
      console.error('Alt tür bilgisi kaydedilemedi:', error);
    }

    setShowModal(false);
    navigation.navigate('PetGender', { isEditing: false });
  };

  const selectedPet = petSpecies.find(species => species.name === selectedSpecies);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Evcil hayvanınızın türünü seçin</Text>
        <Text style={styles.headerSubtitle}>2/5</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.card}>
          <View style={styles.speciesGrid}>
            {petSpecies.map((species) => (
              <TouchableOpacity
                key={species.id}
                style={styles.speciesCard}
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
      </ScrollView>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.nextButton, !selectedSpecies && styles.nextButtonDisabled]}
          onPress={handleConfirm}
          disabled={!selectedSpecies}
        >
          <Text style={styles.nextButtonText}>Devam Et</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showModal}
        transparent={true}
        animationType="slide"
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Alt Türü Belirtin</Text>
            
            <TextInput
              style={styles.input}
              placeholder={selectedPet?.hint || 'Alt tür yazın'}
              value={subSpecies}
              onChangeText={setSubSpecies}
              placeholderTextColor="#999999"
              maxLength={50}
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
                style={[styles.modalButton, styles.confirmButton, !subSpecies.trim() && styles.confirmButtonDisabled]}
                onPress={handleConfirm}
                disabled={!subSpecies.trim()}
              >
                <Text style={styles.confirmButtonText}>Devam Et</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    ...FONT_STYLES.h1,
    color: COLORS.white,
    marginBottom: 8,
  },
  headerSubtitle: {
    ...FONT_STYLES.body1,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    margin: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8
      },
      android: {
        elevation: 4
      }
    })
  },
  backButton: {
    padding: 8
  },
  speciesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  speciesCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  speciesCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },
  speciesImage: {
    width: '60%',
    height: '60%'
  },
  speciesName: {
    ...FONT_STYLES.body1,
    color: COLORS.text,
    textAlign: 'center',
  },
  buttonContainer: {
    marginTop: 'auto',
    paddingBottom: 20,
  },
  nextButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextButtonText: {
    ...FONT_STYLES.button,
    color: COLORS.white,
  },
  nextButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16
  },
  input: {
    fontSize: 16,
    color: COLORS.text,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 8,
    marginBottom: 24
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  modalButton: {
    flex: 1,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center'
  },
  cancelButton: {
    marginRight: 8,
    backgroundColor: COLORS.border
  },
  confirmButton: {
    marginLeft: 8,
    backgroundColor: COLORS.primary
  },
  confirmButtonDisabled: {
    backgroundColor: COLORS.border
  },
  cancelButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600'
  },
  confirmButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600'
  }
});

export default PetSpeciesScreen; 