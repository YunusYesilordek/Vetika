import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput, Dimensions, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';
import { ShopNavigationProp } from '../navigation/types';

type SortOption = 'price-asc' | 'price-desc' | 'rating-desc' | 'name-asc';

// Resmi bir kere import ediyoruz
const productImage = require('../../assets/Urunler.jpg');

const categories = [
  { id: '1', title: 'Tümü', filterKey: '' },
  { id: '2', title: 'Kedi Maması', filterKey: 'cat-food' },
  { id: '3', title: 'Köpek Maması', filterKey: 'dog-food' },
  { id: '4', title: 'Oyuncaklar', filterKey: 'toys' },
  { id: '5', title: 'Tasma', filterKey: 'leash' },
  { id: '6', title: 'Kum', filterKey: 'litter' },
  { id: '7', title: 'Vitamin', filterKey: 'vitamin' },
];

const products = [
  {
    id: '1',
    category: 'Mamalar',
    filterCategory: 'cat-food',
    animalType: 'cat',
    name: 'Royal Canin Kedi Maması',
    description: 'Yetişkin kediler için tam besin',
    price: 450,
    rating: 4.8,
    image: productImage,
  },
  {
    id: '2',
    category: 'Kaplar',
    filterCategory: 'bowls',
    animalType: 'cat',
    name: 'Otomatik Su Kabı',
    description: 'Akıllı seviye kontrolü',
    price: 120,
    rating: 4.5,
    image: productImage,
  },
  {
    id: '3',
    category: 'Mamalar',
    filterCategory: 'dog-food',
    animalType: 'dog',
    name: 'Pro Plan Köpek Maması',
    description: 'Yavru köpekler için özel formül',
    price: 550,
    rating: 4.9,
    image: productImage,
  },
  {
    id: '4',
    category: 'Oyuncaklar',
    filterCategory: 'toys',
    animalType: 'cat',
    name: 'Kedi Oltası',
    description: 'Dayanıklı malzeme',
    price: 75,
    rating: 4.3,
    image: productImage,
  },
  {
    id: '5',
    category: 'Kum',
    filterCategory: 'litter',
    animalType: 'cat',
    name: 'Bentonit Kedi Kumu',
    description: 'Topaklaşan formül, kokusuz',
    price: 180,
    rating: 4.6,
    image: productImage,
  },
  {
    id: '6',
    category: 'Tasma',
    filterCategory: 'leash',
    animalType: 'dog',
    name: 'Deri Köpek Tasması',
    description: 'Ayarlanabilir boyut, dayanıklı',
    price: 220,
    rating: 4.7,
    image: productImage,
  },
  {
    id: '7',
    category: 'Vitamin',
    filterCategory: 'vitamin',
    animalType: 'cat',
    name: 'Multivitamin Tableti',
    description: 'Tüm yaş grupları için',
    price: 160,
    rating: 4.4,
    image: productImage,
  },
  {
    id: '8',
    category: 'Oyuncaklar',
    filterCategory: 'toys',
    animalType: 'dog',
    name: 'Köpek Diş İpi Topu',
    description: 'Diş sağlığı için özel tasarım',
    price: 95,
    rating: 4.5,
    image: productImage,
  },
  {
    id: '9',
    category: 'Mamalar',
    filterCategory: 'dog-food',
    animalType: 'dog',
    name: 'Hills Yaşlı Köpek Maması',
    description: '7+ yaş köpekler için özel formül',
    price: 620,
    rating: 4.8,
    image: productImage,
  },
  {
    id: '10',
    category: 'Kaplar',
    filterCategory: 'bowls',
    animalType: 'dog',
    name: 'İkili Mama Su Kabı',
    description: 'Kaymaz taban, paslanmaz çelik',
    price: 140,
    rating: 4.6,
    image: productImage,
  }
];

const sortOptions = [
  { id: 'price-asc' as SortOption, title: 'Fiyat (Artan)', icon: 'arrow-up-outline' },
  { id: 'price-desc' as SortOption, title: 'Fiyat (Azalan)', icon: 'arrow-down-outline' },
  { id: 'rating-desc' as SortOption, title: 'Puan', icon: 'star-outline' },
  { id: 'name-asc' as SortOption, title: 'İsim (A-Z)', icon: 'text-outline' },
];

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 40) / 2;

const ProductsScreen = () => {
  const navigation = useNavigation<ShopNavigationProp>();
  const [selectedSort, setSelectedSort] = useState<SortOption>('price-asc');
  const [showSortOptions, setShowSortOptions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tümü');

  const filteredProducts = products
    .filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (selectedCategory === 'Tümü') {
        return matchesSearch;
      }
      
      const categoryFilter = categories.find(cat => cat.title === selectedCategory)?.filterKey;
      return matchesSearch && product.filterCategory === categoryFilter;
    })
    .sort((a, b) => {
      switch (selectedSort) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating-desc':
          return b.rating - a.rating;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  const handleCategoryPress = (category: string) => {
    navigation.navigate('CategoryProducts', {
      category: category,
      title: category
    });
  };

  const handleProductPress = (productId: string) => {
    navigation.navigate('ProductDetail', {
      productId
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mağaza</Text>
        <View style={styles.rightPlaceholder} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={COLORS.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="Ürün ara..."
          placeholderTextColor={COLORS.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity onPress={() => setShowSortOptions(!showSortOptions)}>
          <Ionicons name="options-outline" size={20} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <View style={styles.categoriesSection}>
        <View style={styles.categoriesHeader}>
          <Text style={styles.sectionTitle}>Kategoriler</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
            <Text style={styles.seeAllButton}>Tümünü Gör</Text>
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
          contentContainerStyle={styles.categoriesContent}
        >
          {categories.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryChip,
                selectedCategory === cat.title && styles.selectedCategoryChip
              ]}
              onPress={() => {
                setSelectedCategory(cat.title);
                if (cat.title !== 'Tümü') {
                  handleCategoryPress(cat.title);
                }
              }}
            >
              <Text style={[
                styles.categoryChipText,
                selectedCategory === cat.title && styles.selectedCategoryChipText
              ]}>{cat.title}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Products Grid */}
      <ScrollView
        style={styles.productsContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.productsGridContainer}
      >
        <View style={styles.productsGrid}>
          {filteredProducts.length > 0 ? (
            filteredProducts.map(product => (
              <TouchableOpacity 
                key={product.id} 
                style={styles.productCard}
                activeOpacity={0.7}
                onPress={() => handleProductPress(product.id)}
              >
                <Image source={product.image} style={styles.productImage} />
                <View style={styles.productInfo}>
                  <Text style={styles.productCategory}>{product.category}</Text>
                  <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
                  <Text style={styles.productDescription} numberOfLines={1}>{product.description}</Text>
                  <View style={styles.productFooter}>
                    <Text style={styles.productPrice}>{product.price} TL</Text>
                    <View style={styles.ratingContainer}>
                      <Ionicons name="star" size={14} color="#FFC107" />
                      <Text style={styles.ratingText}>{product.rating}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.noResultsContainer}>
              <Ionicons name="search" size={48} color={COLORS.textLight} />
              <Text style={styles.noResultsText}>Ürün bulunamadı</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sort Options Modal */}
      {showSortOptions && (
        <View style={styles.sortOptionsContainer}>
          {sortOptions.map(option => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.sortOptionItem,
                selectedSort === option.id && styles.selectedSortOption
              ]}
              onPress={() => {
                setSelectedSort(option.id);
                setShowSortOptions(false);
              }}
            >
              <Ionicons
                name={option.icon as any}
                size={20}
                color={selectedSort === option.id ? COLORS.primary : COLORS.text}
              />
              <Text style={[
                styles.sortOptionText,
                selectedSort === option.id && styles.selectedSortOptionText
              ]}>{option.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  rightPlaceholder: {
    width: 40,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    margin: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: COLORS.text,
  },
  categoriesSection: {
    marginBottom: 16,
  },
  categoriesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  seeAllButton: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  categoriesContainer: {
    maxHeight: 40,
  },
  categoriesContent: {
    paddingHorizontal: 16,
  },
  categoryChip: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  selectedCategoryChip: {
    backgroundColor: COLORS.primary,
  },
  categoryChipText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '500',
  },
  selectedCategoryChipText: {
    color: '#FFFFFF',
  },
  productsContainer: {
    flex: 1,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  productCard: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    ...SHADOWS.light,
  },
  productImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  productInfo: {
    padding: 12,
  },
  productCategory: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00BFA6',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '500',
  },
  sortOptionsContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    ...SHADOWS.light,
  },
  sortOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  selectedSortOption: {
    backgroundColor: '#F5F5F5',
  },
  sortOptionText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.text,
  },
  selectedSortOptionText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  productsGridContainer: {
    paddingBottom: 20,
  },
  noResultsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  noResultsText: {
    fontSize: 16,
    color: COLORS.textLight,
    marginTop: 12,
  },
});

export default ProductsScreen; 