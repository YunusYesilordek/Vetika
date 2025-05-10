import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { AppNavigationProp } from '../navigation/types';

interface Pet {
  id: string;
  name: string;
  type: 'dog' | 'cat' | 'bird' | 'other';
  photoUrl: string | null;
}

// Geçici veri
const DUMMY_PETS: Pet[] = [
  {
    id: '1',
    name: 'Marshall',
    type: 'dog',
    photoUrl: null,
  },
  {
    id: '2',
    name: 'Luna',
    type: 'cat',
    photoUrl: null,
  },
];

const PetsScreen = () => {
  const navigation = useNavigation<AppNavigationProp>();

  const renderPetItem = ({ item }: { item: Pet }) => (
    <TouchableOpacity 
      style={styles.petCard}
      onPress={() => navigation.navigate('PetDetails', { petId: item.id })}
    >
      {item.photoUrl ? (
        <Image
          source={{ uri: item.photoUrl }}
          style={styles.petImage}
        />
      ) : (
        <View style={[styles.petImage, styles.placeholderContainer]}>
          <Ionicons name="paw-outline" size={40} color={COLORS.primary} />
        </View>
      )}
      <View style={styles.petInfo}>
        <Text style={styles.petName}>{item.name}</Text>
        <TouchableOpacity style={styles.infoButton}>
          <Ionicons name="information-circle-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dostlarım</Text>
      </View>
      
      <FlatList
        data={DUMMY_PETS}
        renderItem={renderPetItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
      />

      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => navigation.navigate('AddPet')}
      >
        <Ionicons name="add-circle" size={24} color={COLORS.white} />
        <Text style={styles.addButtonText}>Dostunu Ekle</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  listContainer: {
    padding: 8,
  },
  petCard: {
    flex: 1,
    margin: 8,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  petImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  placeholderContainer: {
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  petInfo: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  petName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  infoButton: {
    padding: 4,
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    left: '50%',
    transform: [{ translateX: -80 }],
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default PetsScreen; 