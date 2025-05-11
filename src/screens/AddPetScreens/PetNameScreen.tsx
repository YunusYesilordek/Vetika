import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { AppNavigationProp } from '../../navigation/types';
import { COLORS } from '../../constants/theme';

const PetNameScreen = () => {
  const [petName, setPetName] = useState('');
  const navigation = useNavigation<AppNavigationProp>();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.stepText}>1/6</Text>
      </View>

      <Text style={styles.title}>Dostunuzun adı nedir?</Text>

      <View style={styles.card}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="İsim yazın"
            placeholderTextColor="#999999"
            value={petName}
            onChangeText={setPetName}
            autoFocus
          />
        </View>

        <TouchableOpacity 
          style={[
            styles.nextButton,
            !petName && styles.nextButtonDisabled
          ]}
          disabled={!petName}
          onPress={() => navigation.navigate('PetSpecies', { petName })}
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
  },
  input: {
    fontSize: 16,
    padding: 12,
    color: '#333333',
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

export default PetNameScreen; 