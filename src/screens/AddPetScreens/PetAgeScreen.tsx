import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AppNavigationProp, RootStackParamList } from '../../navigation/types';
import { COLORS, FONT_STYLES } from '../../constants/theme';
import { usePetContext } from '../../context/PetContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { updatePetDetails, getPetDetails } from '../../services/api';

const PetAgeScreen = () => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [birthDate, setBirthDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PetAge'>>();
  const { updatePetData } = usePetContext();

  const isEditing = route.params?.isEditing;
  const petId = route.params?.petId;
  const onUpdate = route.params?.onUpdate;

  const calculateAge = (date: Date): number => {
    const today = new Date();
    let age = today.getFullYear() - date.getFullYear();
    const monthDiff = today.getMonth() - date.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
      age--;
    }
    
    return age;
  };

  const handleDateChange = async (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setBirthDate(selectedDate);
      const age = calculateAge(selectedDate);

      if (isEditing && petId) {
        try {
          setIsLoading(true);
          
          // Önce mevcut pet detaylarını al
          const currentPetDetails = await getPetDetails(petId);
          
          // Tüm mevcut verileri ve yeni yaşı gönder
          const updateData = {
            name: currentPetDetails.name,
            species: currentPetDetails.species,
            gender: currentPetDetails.gender,
            age: age,
            photo_url: currentPetDetails.photo_url,
            allergies: currentPetDetails.allergies || '',
            health_info: currentPetDetails.health_info || '',
            general_info: currentPetDetails.general_info || '',
            birth_date: selectedDate.toISOString()
          };

          const response = await updatePetDetails(petId, updateData);

          if (response.success) {
            if (onUpdate) await onUpdate();
            navigation.goBack();
          }
        } catch (error) {
          console.error('Yaş güncellenirken hata:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        // Yeni pet ekleme modu
        updatePetData({ age });
        try {
          const localData = {
            birthDate: selectedDate.toISOString()
          };
          await AsyncStorage.setItem('pet_age_local', JSON.stringify(localData));
        } catch (error) {
          console.error('Doğum tarihi kaydedilemedi:', error);
        }
      }
    }
  };

  const handleNext = () => {
    if (isEditing) {
      navigation.goBack();
    } else {
      navigation.navigate('PetPhoto', { isEditing: false });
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
        {!isEditing && <Text style={styles.stepText}>4/5</Text>}
      </View>

      <Text style={styles.title}>
        {isEditing ? 'Doğum Tarihini Güncelle' : 'Evcil hayvanınızın doğum tarihi nedir?'}
      </Text>

      <View style={styles.card}>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
          disabled={isLoading}
        >
          <View style={styles.dateInfo}>
            <Text style={styles.dateLabel}>Doğum Tarihi</Text>
            <Text style={styles.dateValue}>
              {birthDate.toLocaleDateString('tr-TR')}
            </Text>
            <Text style={styles.ageText}>
              {calculateAge(birthDate)} yaşında
            </Text>
          </View>
          <Ionicons name="calendar-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={birthDate}
            mode="date"
            display="default"
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}

        <TouchableOpacity 
          style={[styles.nextButton, isLoading && styles.disabledButton]}
          onPress={handleNext}
          disabled={isLoading}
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
    padding: 20,
  },
  ageInputContainer: {
    marginTop: 20,
  },
  label: {
    ...FONT_STYLES.body1,
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    ...FONT_STYLES.body1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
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
  errorText: {
    ...FONT_STYLES.caption,
    color: COLORS.error,
    marginTop: 4,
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
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    marginBottom: 24
  },
  dateInfo: {
    flex: 1
  },
  dateLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 4
  },
  dateValue: {
    fontSize: 18,
    color: COLORS.text,
    fontWeight: '500',
    marginBottom: 4
  },
  ageText: {
    fontSize: 14,
    color: COLORS.primary
  },
  disabledButton: {
    opacity: 0.7
  }
});

export default PetAgeScreen; 