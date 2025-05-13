import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AppNavigationProp } from '../../navigation/types';
import { COLORS } from '../../constants/theme';
import { usePetContext } from '../../context/PetContext';
import { addPet } from '../../services/api';

const PetGeneralInfoScreen = () => {
  const navigation = useNavigation<AppNavigationProp>();
  const { petData, updatePetData, resetPetData } = usePetContext();
  const [generalInfo, setGeneralInfo] = useState(petData.general_info);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      updatePetData({ general_info: generalInfo });
      
      const finalPetData = {
        ...petData,
        general_info: generalInfo
      };
      
      const response = await addPet(finalPetData);
      if (response.success && response.data) {
        resetPetData();
        Alert.alert('Başarılı', 'Evcil hayvanınız başarıyla eklendi!', [
          {
            text: 'Tamam',
            onPress: () => {
              navigation.navigate('PetDetails', { petId: String(response.data.id) });
            }
          }
        ]);
      }
    } catch (error) {
      Alert.alert('Hata', 'Evcil hayvan eklenirken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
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
        <Text style={styles.stepText}>6/6</Text>
      </View>

      <Text style={styles.title}>Genel bilgiler</Text>

      <View style={styles.card}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Evcil hayvanınız hakkında genel bilgiler yazın"
            placeholderTextColor="#999999"
            value={generalInfo}
            onChangeText={setGeneralInfo}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity 
          style={[
            styles.nextButton,
            (isLoading || !generalInfo) && styles.nextButtonDisabled
          ]}
          disabled={isLoading || !generalInfo}
          onPress={handleSubmit}
        >
          <Text style={styles.nextButtonText}>
            {isLoading ? 'Ekleniyor...' : 'Tamamla'}
          </Text>
        </TouchableOpacity>
      </View>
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
  inputContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 4,
    marginTop: 20,
    height: 120,
  },
  input: {
    fontSize: 16,
    padding: 12,
    color: '#333333',
    height: '100%',
  },
  nextButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 20,
    opacity: 1,
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PetGeneralInfoScreen; 