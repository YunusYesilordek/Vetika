import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';

const animalCategories = [
  {
    id: 'cat',
    title: 'Kedi',
    icon: 'logo-octocat',
    categories: [
      { id: '1', title: 'Mamalar', icon: 'nutrition-outline' },
      { id: '2', title: 'Kum ve Tuvalet', icon: 'cube-outline' },
      { id: '3', title: 'Oyuncaklar', icon: 'basketball-outline' },
      { id: '4', title: 'Tırmalama', icon: 'grid-outline' },
      { id: '5', title: 'Taşıma Çantaları', icon: 'briefcase-outline' },
      { id: '6', title: 'Yataklar', icon: 'bed-outline' },
      { id: '7', title: 'Kaplar', icon: 'bowl-outline' },
      { id: '8', title: 'Tımar', icon: 'brush-outline' },
    ]
  },
  {
    id: 'dog',
    title: 'Köpek',
    icon: 'paw-outline',
    categories: [
      { id: '1', title: 'Mamalar', icon: 'nutrition-outline' },
      { id: '2', title: 'Tasma ve Gezdirme', icon: 'link-outline' },
      { id: '3', title: 'Oyuncaklar', icon: 'basketball-outline' },
      { id: '4', title: 'Yataklar', icon: 'bed-outline' },
      { id: '5', title: 'Kulübeler', icon: 'home-outline' },
      { id: '6', title: 'Kaplar', icon: 'bowl-outline' },
      { id: '7', title: 'Tımar', icon: 'brush-outline' },
      { id: '8', title: 'Taşıma', icon: 'briefcase-outline' },
    ]
  },
  {
    id: 'bird',
    title: 'Kuş',
    icon: 'airplane-outline',
    categories: [
      { id: '1', title: 'Yemler', icon: 'nutrition-outline' },
      { id: '2', title: 'Kafesler', icon: 'home-outline' },
      { id: '3', title: 'Oyuncaklar', icon: 'basketball-outline' },
      { id: '4', title: 'Aksesuarlar', icon: 'sparkles-outline' },
      { id: '5', title: 'Kaplar', icon: 'bowl-outline' },
      { id: '6', title: 'Vitamin ve Mineral', icon: 'fitness-outline' },
    ]
  },
  {
    id: 'fish',
    title: 'Balık',
    icon: 'fish-outline',
    categories: [
      { id: '1', title: 'Yemler', icon: 'nutrition-outline' },
      { id: '2', title: 'Akvaryumlar', icon: 'cube-outline' },
      { id: '3', title: 'Filtreler', icon: 'filter-outline' },
      { id: '4', title: 'Isıtıcılar', icon: 'thermometer-outline' },
      { id: '5', title: 'Aydınlatma', icon: 'bulb-outline' },
      { id: '6', title: 'Dekorlar', icon: 'leaf-outline' },
    ]
  },
  {
    id: 'small_pets',
    title: 'Küçük Dostlar',
    icon: 'bug-outline',
    categories: [
      { id: '1', title: 'Yemler', icon: 'nutrition-outline' },
      { id: '2', title: 'Kafesler', icon: 'home-outline' },
      { id: '3', title: 'Oyuncaklar', icon: 'basketball-outline' },
      { id: '4', title: 'Talaş ve Altlık', icon: 'leaf-outline' },
      { id: '5', title: 'Kaplar', icon: 'bowl-outline' },
      { id: '6', title: 'Vitamin ve Mineral', icon: 'fitness-outline' },
    ]
  }
];

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const CategoriesScreen = () => {
  const [selectedAnimal, setSelectedAnimal] = useState<string | null>(null);
  const navigation = useNavigation();

  const handleCategorySelect = (animalId: string, categoryTitle: string) => {
    navigation.navigate('Products', {
      category: categoryTitle,
      animalType: animalId
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Başlık */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Kategoriler</Text>
        <Text style={styles.headerSubtitle}>Evcil hayvanınız için en uygun ürünleri seçin</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hayvan Kategorileri */}
        <View style={styles.animalGrid}>
          {animalCategories.map(animal => (
            <TouchableOpacity
              key={animal.id}
              style={[
                styles.animalCard,
                selectedAnimal === animal.id && styles.selectedAnimalCard
              ]}
              onPress={() => setSelectedAnimal(animal.id === selectedAnimal ? null : animal.id)}
            >
              <Ionicons
                name={animal.icon as any}
                size={32}
                color={selectedAnimal === animal.id ? COLORS.primary : COLORS.text}
              />
              <Text style={[
                styles.animalTitle,
                selectedAnimal === animal.id && styles.selectedAnimalTitle
              ]}>{animal.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Alt Kategoriler */}
        {selectedAnimal && (
          <View style={styles.subCategoriesContainer}>
            <Text style={styles.sectionTitle}>
              {animalCategories.find(a => a.id === selectedAnimal)?.title} Ürünleri
            </Text>
            <View style={styles.categoriesGrid}>
              {animalCategories
                .find(a => a.id === selectedAnimal)
                ?.categories.map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={styles.categoryCard}
                    onPress={() => handleCategorySelect(selectedAnimal, category.title)}
                  >
                    <View style={styles.categoryIcon}>
                      <Ionicons name={category.icon as any} size={24} color={COLORS.primary} />
                    </View>
                    <Text style={styles.categoryTitle}>{category.title}</Text>
                  </TouchableOpacity>
                ))}
            </View>
          </View>
        )}
        
        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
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
    borderBottomColor: COLORS.card,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  animalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  animalCard: {
    width: CARD_WIDTH,
    padding: 16,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    alignItems: 'center',
    ...SHADOWS.light,
  },
  selectedAnimalCard: {
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  animalTitle: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  selectedAnimalTitle: {
    color: COLORS.primary,
  },
  subCategoriesContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: CARD_WIDTH,
    padding: 16,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.light,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  bottomPadding: {
    height: 24,
  },
});

export default CategoriesScreen; 