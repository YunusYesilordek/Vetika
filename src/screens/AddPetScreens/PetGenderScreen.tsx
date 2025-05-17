import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Alert, Platform, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList, RootStackNavigationProp } from '../../navigation/types';
import { COLORS, FONT_STYLES } from '../../constants/theme';
import { usePetContext } from '../../context/PetContext';
import { updatePetDetails, getPetDetails } from '../../services/api';

const genderOptions = [
  {
    id: 'erkek',
    label: 'Erkek',
    icon: 'male',
    apiValue: 'erkek'
  },
  {
    id: 'kız',
    label: 'Dişi',
    icon: 'female',
    apiValue: 'kız'
  },
  {
    id: 'bilmiyorum',
    label: 'Bilmiyorum',
    icon: 'help-circle',
    apiValue: 'bilmiyorum'
  }
];

const PetGenderScreen = () => {
  const navigation = useNavigation<RootStackNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PetGender'>>();
  const { updatePetData } = usePetContext();
  const [isLoading, setIsLoading] = React.useState(false);

  const isEditing = route.params?.isEditing;
  const petId = route.params?.petId;
  const currentGender = route.params?.currentGender;
  const onUpdate = route.params?.onUpdate;

  const handleGenderSelect = async (gender: string) => {
    const selectedOption = genderOptions.find(option => option.id === gender);
    if (!selectedOption) return;

    if (isEditing && petId) {
      try {
        setIsLoading(true);
        console.log('Güncellenecek cinsiyet:', selectedOption.apiValue);
        
        // Sadece geçerli cinsiyet değerlerini gönder
        if (!['erkek', 'kız', 'bilmiyorum'].includes(selectedOption.apiValue)) {
          Alert.alert('Hata', 'Geçersiz cinsiyet değeri');
          return;
        }

        // Önce mevcut pet detaylarını al
        const currentPetDetails = await getPetDetails(petId);
        
        // Tüm mevcut verileri ve yeni cinsiyeti gönder
        const updateData = {
          name: currentPetDetails.name,
          species: currentPetDetails.species,
          gender: selectedOption.apiValue,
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
        console.error('Cinsiyet güncelleme hatası:', error);
        Alert.alert('Hata', 'Cinsiyet güncellenirken bir hata oluştu.');
      } finally {
        setIsLoading(false);
      }
    } else {
      updatePetData({ gender: selectedOption.apiValue });
      navigation.navigate('PetAge', { isEditing: false });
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
        {!isEditing && <Text style={styles.stepText}>3/5</Text>}
      </View>

      <Text style={styles.title}>
        {isEditing ? 'Cinsiyet Bilgisini Güncelle' : 'Evcil hayvanınızın cinsiyeti nedir?'}
      </Text>

      <View style={styles.genderOptions}>
        {genderOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.genderOption,
              currentGender === option.apiValue && styles.selectedOption
            ]}
            onPress={() => handleGenderSelect(option.id)}
            disabled={isLoading}
          >
            <Ionicons 
              name={option.icon as any} 
              size={40} 
              color={currentGender === option.apiValue ? '#FFFFFF' : COLORS.primary} 
            />
            <Text style={[
              styles.genderText,
              currentGender === option.apiValue && styles.selectedText
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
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
  genderOptions: {
    marginTop: 20,
  },
  genderOption: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  genderOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  genderIcon: {
    marginRight: 16,
  },
  genderText: {
    ...FONT_STYLES.body1,
    color: COLORS.text,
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
    marginHorizontal: 16,
    marginBottom: 32
  },
  selectedOption: {
    backgroundColor: COLORS.primary
  },
  selectedText: {
    color: '#FFFFFF'
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center'
  }
});

export default PetGenderScreen; 