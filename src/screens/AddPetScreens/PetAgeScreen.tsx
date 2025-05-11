import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AppNavigationProp, RootStackParamList } from '../../navigation/types';
import { COLORS } from '../../constants/theme';

const PetAgeScreen = () => {
  const [years, setYears] = useState(0);
  const [months, setMonths] = useState(0);
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PetAge'>>();
  const { petName, gender } = route.params;

  const incrementYears = () => setYears(prev => Math.min(prev + 1, 30));
  const decrementYears = () => setYears(prev => Math.max(prev - 1, 0));
  const incrementMonths = () => setMonths(prev => prev === 11 ? 0 : prev + 1);
  const decrementMonths = () => setMonths(prev => prev === 0 ? 11 : prev - 1);

  const handleNext = () => {
    navigation.navigate('PetPhoto', {
      petName,
      age: { years, months }
    });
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
        <Text style={styles.stepText}>4/6</Text>
      </View>

      <Text style={styles.title}>{petName} kaç yaşında?</Text>

      <View style={styles.card}>
        <View style={styles.ageContainer}>
          <View style={styles.ageSection}>
            <Text style={styles.ageLabel}>Yıl</Text>
            <View style={styles.counterContainer}>
              <TouchableOpacity 
                style={styles.counterButton} 
                onPress={decrementYears}
              >
                <Ionicons name="remove" size={24} color="#333333" />
              </TouchableOpacity>
              <Text style={styles.counterText}>{years}</Text>
              <TouchableOpacity 
                style={styles.counterButton} 
                onPress={incrementYears}
              >
                <Ionicons name="add" size={24} color="#333333" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.ageSection}>
            <Text style={styles.ageLabel}>Ay</Text>
            <View style={styles.counterContainer}>
              <TouchableOpacity 
                style={styles.counterButton} 
                onPress={decrementMonths}
              >
                <Ionicons name="remove" size={24} color="#333333" />
              </TouchableOpacity>
              <Text style={styles.counterText}>{months}</Text>
              <TouchableOpacity 
                style={styles.counterButton} 
                onPress={incrementMonths}
              >
                <Ionicons name="add" size={24} color="#333333" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={[
            styles.nextButton,
            years === 0 && months === 0 && styles.nextButtonDisabled
          ]}
          disabled={years === 0 && months === 0}
          onPress={handleNext}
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
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
    paddingHorizontal: 20,
    marginBottom: 30,
    lineHeight: 36,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
  },
  ageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 40,
  },
  ageSection: {
    alignItems: 'center',
  },
  ageLabel: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 12,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 8,
  },
  counterButton: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginHorizontal: 20,
    minWidth: 40,
    textAlign: 'center',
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

export default PetAgeScreen; 