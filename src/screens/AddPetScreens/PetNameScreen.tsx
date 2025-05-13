import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Platform, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AppNavigationProp, RootStackParamList } from '../../navigation/types';
import { COLORS } from '../../constants/theme';
import { usePetContext } from '../../context/PetContext';
import { updatePetDetails, getPetDetails } from '../../services/api';

const PetNameScreen = () => {
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PetName'>>();
  const { updatePetData } = usePetContext();
  const [isLoading, setIsLoading] = useState(false);
  const [petName, setPetName] = useState('');

  const isEditing = route.params?.isEditing;
  const petId = route.params?.petId;
  const onUpdate = route.params?.onUpdate;

  useEffect(() => {
    const loadPetDetails = async () => {
      if (isEditing && petId) {
        try {
          setIsLoading(true);
          const currentPetDetails = await getPetDetails(petId);
          setPetName(currentPetDetails.name);
        } catch (error) {
          console.error('Pet detayları yüklenirken hata:', error);
          Alert.alert('Hata', 'Bilgiler yüklenirken bir hata oluştu.');
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadPetDetails();
  }, [isEditing, petId]);

  const handleNext = async () => {
    if (petName.trim()) {
      if (isEditing && petId) {
        try {
          setIsLoading(true);
          
          // Önce mevcut pet detaylarını al
          const currentPetDetails = await getPetDetails(petId);
          
          // Tüm mevcut verileri ve yeni ismi gönder
          const updateData = {
            name: petName.trim(),
            species: currentPetDetails.species,
            gender: currentPetDetails.gender,
            age: currentPetDetails.age,
            photo_url: currentPetDetails.photo_url,
            allergies: currentPetDetails.allergies || '',
            health_info: currentPetDetails.health_info || '',
            general_info: currentPetDetails.general_info || ''
          };
          
          const response = await updatePetDetails(petId, updateData);
          
          if (response.success) {
            if (onUpdate) await onUpdate();
            navigation.goBack();
          } else {
            throw new Error('Güncelleme başarısız');
          }
        } catch (error) {
          console.error('İsim güncelleme hatası:', error);
          Alert.alert('Hata', 'İsim güncellenirken bir hata oluştu.');
        } finally {
          setIsLoading(false);
        }
      } else {
        updatePetData({ name: petName.trim() });
        navigation.navigate('PetSpecies', { isEditing: false });
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        {!isEditing && <Text style={styles.stepText}>1/5</Text>}
      </View>

      <Text style={styles.title}>
        {isEditing ? 'İsmi Güncelle' : 'Dostunuzun adı nedir?'}
      </Text>

      <View style={styles.card}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="İsim yazın"
            placeholderTextColor="#999999"
            value={petName}
            onChangeText={setPetName}
            autoFocus
            maxLength={50}
            editable={!isLoading}
          />
        </View>

        <TouchableOpacity 
          style={[
            styles.nextButton,
            (!petName.trim() || isLoading) && styles.nextButtonDisabled
          ]}
          disabled={!petName.trim() || isLoading}
          onPress={handleNext}
        >
          <Text style={styles.nextButtonText}>
            {isEditing ? 'Kaydet' : 'İleri'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16
  },
  backButton: {
    padding: 8
  },
  stepText: {
    fontSize: 16,
    color: COLORS.textLight
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 32,
    marginHorizontal: 16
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
  inputContainer: {
    marginBottom: 24
  },
  input: {
    fontSize: 18,
    color: COLORS.text,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 8
  },
  nextButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center'
  },
  nextButtonDisabled: {
    backgroundColor: COLORS.border
  },
  nextButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600'
  }
});

export default PetNameScreen; 