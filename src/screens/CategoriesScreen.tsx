import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, StatusBar, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';
import { ProductsStackNavigationProp } from '../navigation/types';

const categories = [
  {
    id: '1',
    title: 'Mama',
    icon: 'nutrition-outline',
    color: '#E7F3E5',
  },
  {
    id: '2',
    title: 'Oyuncaklar',
    icon: 'basketball-outline',
    color: '#FFF4D9',
  },
  {
    id: '3',
    title: 'Kıyafetler',
    icon: 'shirt-outline',
    color: '#E5F1FF',
  },
  {
    id: '4',
    title: 'Mobilya',
    icon: 'bed-outline',
    color: '#F0E5FF',
  },
  {
    id: '5',
    title: 'Aksesuarlar',
    icon: 'paw-outline',
    color: '#FFE5E5',
  },
  {
    id: '6',
    title: 'Sağlık',
    icon: 'medical-outline',
    color: '#E5F8FF',
  },
];

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const CategoriesScreen = () => {
  const navigation = useNavigation<ProductsStackNavigationProp>();

  const handleCategoryPress = (category: string) => {
    navigation.navigate('Products', {
      category: category
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Kategoriler</Text>
        </View>
        <Text style={styles.headerSubtitle}>Alışveriş yapmak için kategori seçin</Text>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.categoriesGrid}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[styles.categoryCard, { backgroundColor: category.color }]}
              onPress={() => handleCategoryPress(category.title)}
            >
              <View style={styles.iconContainer}>
                <Ionicons name={category.icon as any} size={24} color={COLORS.text} />
              </View>
              <Text style={styles.categoryTitle}>{category.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight ?? 24;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerContainer: {
    backgroundColor: '#FFFFFF',
    paddingTop: STATUSBAR_HEIGHT,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 56,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  scrollContent: {
    padding: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  categoryCard: {
    width: CARD_WIDTH,
    aspectRatio: 1,
    borderRadius: 20,
    padding: 20,
    justifyContent: 'space-between',
    ...SHADOWS.medium,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.light,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
});

export default CategoriesScreen; 