import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { ShopStackParamList, ShopNavigationProp } from '../navigation/types';
import { COLORS, SHADOWS } from '../constants/theme';

type ProductDetailScreenRouteProp = RouteProp<ShopStackParamList, 'ProductDetail'>;

// Örnek ürün detay verisi
const productDetail = {
  id: '1',
  name: 'Royal Canin Kedi Maması',
  description: 'Yetişkin kediler için tam besin değerine sahip premium kuru mama. Özel formülü sayesinde sindirim sistemini destekler ve tüy yumağı oluşumunu azaltır.',
  price: 450,
  rating: 4.8,
  image: require('../../assets/Urunler.jpg'),
  features: [
    'Yetişkin kediler için özel formül',
    'Sindirim sistemini destekler',
    'Tüy yumağı kontrolü',
    'Dengeli protein oranı',
    'Vitamin ve mineral takviyeli'
  ],
  specifications: {
    weight: '2 kg',
    type: 'Kuru mama',
    age: 'Yetişkin',
    brand: 'Royal Canin'
  }
};

const ProductDetailScreen = () => {
  const navigation = useNavigation<ShopNavigationProp>();
  const route = useRoute<ProductDetailScreenRouteProp>();
  const { productId } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ürün Detayı</Text>
        <TouchableOpacity style={styles.shareButton}>
          <Ionicons name="share-outline" size={24} color="#333333" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Image source={productDetail.image} style={styles.productImage} />
        
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{productDetail.name}</Text>
          
          <View style={styles.ratingContainer}>
            <View style={styles.rating}>
              <Ionicons name="star" size={16} color="#FFC107" />
              <Text style={styles.ratingText}>{productDetail.rating}</Text>
            </View>
            <Text style={styles.price}>{productDetail.price} TL</Text>
          </View>

          <Text style={styles.sectionTitle}>Ürün Açıklaması</Text>
          <Text style={styles.description}>{productDetail.description}</Text>

          <Text style={styles.sectionTitle}>Özellikler</Text>
          {productDetail.features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}

          <Text style={styles.sectionTitle}>Teknik Özellikler</Text>
          <View style={styles.specificationsContainer}>
            {Object.entries(productDetail.specifications).map(([key, value]) => (
              <View key={key} style={styles.specificationItem}>
                <Text style={styles.specificationLabel}>
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </Text>
                <Text style={styles.specificationValue}>{value}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.addToCartButton}>
          <Ionicons name="cart" size={24} color="#FFFFFF" />
          <Text style={styles.addToCartText}>Sepete Ekle</Text>
        </TouchableOpacity>
      </View>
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
  shareButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  productImage: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },
  productInfo: {
    padding: 16,
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    marginLeft: 8,
    fontSize: 16,
    color: COLORS.text,
  },
  specificationsContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
  },
  specificationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  specificationLabel: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  specificationValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  addToCartButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    ...SHADOWS.medium,
  },
  addToCartText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ProductDetailScreen; 