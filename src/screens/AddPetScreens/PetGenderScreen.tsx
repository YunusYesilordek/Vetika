import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AppNavigationProp, RootStackParamList } from '../../navigation/types';
import { COLORS } from '../../constants/theme';

const genderOptions = [
  {
    id: 'male',
    name: 'Erkek',
    icon: 'male-outline' as const,
    backgroundColor: '#E8F3FF'
  },
  {
    id: 'female',
    name: 'Dişi',
    icon: 'female-outline' as const,
    backgroundColor: '#FFE8F3'
  },
  {
    id: 'unknown',
    name: 'Bilmiyorum',
    icon: 'help-circle-outline' as const,
    backgroundColor: '#F5F5F5'
  }
];

const PetGenderScreen = () => {
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PetGender'>>();
  const { petName, species } = route.params;

  const handleGenderSelect = (gender: 'male' | 'female' | 'unknown') => {
    navigation.navigate('PetAge', { petName, gender });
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
        <Text style={styles.stepText}>3/6</Text>
      </View>

      <Text style={styles.title}>{petName}'ın cinsiyeti nedir?</Text>

      <View style={styles.card}>
        <View style={styles.optionsContainer}>
          {genderOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[styles.optionButton, { backgroundColor: option.backgroundColor }]}
              onPress={() => handleGenderSelect(option.id as 'male' | 'female' | 'unknown')}
            >
              <Ionicons name={option.icon} size={40} color="#333333" style={styles.optionIcon} />
              <Text style={styles.optionText}>{option.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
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
  optionsContainer: {
    marginTop: 20,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  optionIcon: {
    marginRight: 16,
  },
  optionText: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '500',
  },
});

export default PetGenderScreen; 