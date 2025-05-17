import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_STYLES } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';
import { AppNavigationProp } from '../navigation/types';

const quickServices = [
  { 
    id: '1', 
    title: 'Veteriner Klinikleri', 
    subtitle: 'Size en yakın klinikler',
    image: require('../../assets/klinik.jpg')
  },
  { 
    id: '2', 
    title: 'Dostlarınız için Ürünler', 
    subtitle: 'Kaliteli ürün çeşitleri',
    image: require('../../assets/urunlershop.jpg')
  }
];

const pharmacyProducts = [
  {
    id: '1',
    name: 'Merrick Kedi Maması',
    discount: '%15 İNDİRİM',
    image: '🐱'
  },
  {
    id: '2',
    name: 'İyileştirici Mama',
    discount: '%10 İNDİRİM',
    image: '🐶'
  }
];

const HomeScreen = () => {
  const navigation = useNavigation<AppNavigationProp>();

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#00B69B" barStyle="light-content" />
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.logoContainer}>
              <Image 
                source={require('../../assets/vethubLogo.png')} 
                style={styles.logo} 
              />
              <Text style={styles.logoText}>Vethub</Text>
            </View>
            <Text style={styles.headerSubtitle}>Veterinerlik hizmetlerinde akıllı çözüm ortağınız</Text>
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.appointmentButton}
                onPress={() => {
                  navigation.navigate('Appointments');
                }}
              >
                <Text style={styles.appointmentText}>Veteriner Randevusu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Main Content Card */}
        <View style={styles.mainCard}>
          {/* Quick Services */}
          <View style={styles.servicesContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Hızlı Hizmetler</Text>
              <TouchableOpacity>
                <Text style={styles.seeAllText}>Tümünü gör</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.servicesGrid}>
              {quickServices.map((service, index) => (
                <TouchableOpacity 
                  key={service.id} 
                  style={[
                    styles.serviceCard,
                    index % 2 === 1 && { marginLeft: 12 }
                  ]}
                >
                  <Image 
                    source={service.image}
                    style={styles.serviceImage}
                  />
                  <View style={styles.serviceInfo}>
                    <Text style={styles.serviceTitle}>{service.title}</Text>
                    <Text style={styles.serviceSubtitle}>{service.subtitle}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Pet Pharmacy */}
          <View style={styles.pharmacyContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Evcil Hayvan Eczanesi</Text>
              <TouchableOpacity>
                <Text style={styles.seeAllText}>Tümünü gör</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.pharmacyGrid}>
              {pharmacyProducts.map((product, index) => (
                <View key={product.id} style={[styles.pharmacyCard, index % 2 === 1 && { marginLeft: 12 }]}>
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>{product.discount}</Text>
                  </View>
                  <Text style={styles.productEmoji}>{product.image}</Text>
                  <Text style={styles.productName}>{product.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 90,
  },
  header: {
    padding: 20,
    paddingTop: 40,
  },
  headerContent: {
    marginBottom: 20,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 0
  },
  logo: {
    width: 75,
    height: 75,
    resizeMode: 'contain',
    tintColor: '#FFFFFF'
  },
  logoText: {
    ...FONT_STYLES.h1,
    color: '#FFFFFF',
    marginLeft: -4
  },
  headerSubtitle: {
    ...FONT_STYLES.body1,
    color: '#FFFFFF',
    marginBottom: 24,
    textAlign: 'center',
  },
  buttonContainer: {
    gap: 12,
  },
  appointmentButton: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  appointmentText: {
    ...FONT_STYLES.button,
    color: COLORS.primary,
  },
  mainCard: {
    backgroundColor: '#F5F7F9',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    flex: 1,
    paddingBottom: 100,
    minHeight: '100%',
  },
  servicesContainer: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    ...FONT_STYLES.h3,
    color: '#333333',
  },
  seeAllText: {
    ...FONT_STYLES.body2,
    color: '#333333',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  serviceCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  serviceImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 8,
  },
  serviceInfo: {
    padding: 4,
  },
  serviceTitle: {
    ...FONT_STYLES.body1,
    color: '#333333',
    marginBottom: 4,
  },
  serviceSubtitle: {
    ...FONT_STYLES.caption,
    color: '#333333',
  },
  pharmacyContainer: {
    padding: 20,
  },
  pharmacyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pharmacyCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  discountBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#FFE8E3',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  discountText: {
    ...FONT_STYLES.caption,
    color: '#333333',
  },
  productEmoji: {
    fontSize: 40,
    textAlign: 'center',
    marginVertical: 20,
  },
  productName: {
    ...FONT_STYLES.body2,
    color: '#333333',
    textAlign: 'center',
  }
});

export default HomeScreen; 