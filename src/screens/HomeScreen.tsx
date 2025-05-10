import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList>;

const services = [
  { id: '1', title: 'Randevu Al', image: 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg', icon: 'calendar-outline' },
  { id: '3', title: 'Ürünler', image: require('../../assets/Urunler.jpg'), icon: 'pricetag-outline' },
];

const HomeScreen = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();

  const handleServicePress = (title: string) => {
    if (title === 'Ürünler') {
      navigation.navigate('Products');
    } else if (title === 'Randevu Al') {
      navigation.navigate('Appointment');
    } else {
      Alert.alert(title, `${title} ekranına yönlendirileceksiniz.`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hoş geldin,</Text>
            <Text style={styles.name}>Wade Warren</Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="search-outline" size={22} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={22} color={COLORS.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Banner / Discover */}
        <View style={styles.banner}>
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text style={styles.bannerTitle}>Bölgenizdeki En İyi Veterinerleri Keşfedin!</Text>
            <TouchableOpacity style={styles.discoverBtn}>
              <Text style={styles.discoverBtnText}>Keşfet</Text>
            </TouchableOpacity>
          </View>
          <Image
            source={{ uri: 'https://images.pexels.com/photos/623523/pexels-photo-623523.jpeg' }}
            style={styles.bannerImage}
            resizeMode="cover"
          />
        </View>

        {/* Services */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Servisler</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>Tümünü Gör</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.servicesGrid}>
          {services.map((service) => (
            <TouchableOpacity 
              key={service.id} 
              style={styles.serviceCard} 
              onPress={() => handleServicePress(service.title)}
            >
              <Image 
                source={typeof service.image === 'string' ? { uri: service.image } : service.image} 
                style={styles.serviceImage} 
              />
              <View style={styles.serviceOverlay} />
              <View style={{ position: 'absolute', top: 12, left: 12 }}>
                <Ionicons name={service.icon as any} size={22} color="#fff" />
              </View>
              <Text style={styles.serviceText}>{service.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Best Veterinarian */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>En iyi veterinerimiz</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>Tümünü Gör</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.vetCard}>
          <Image
            source={{ uri: 'https://randomuser.me/api/portraits/women/44.jpg' }}
            style={styles.vetAvatar}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.vetName}>Cameron Williamson</Text>
            <Text style={styles.vetSpec}>Veteriner Davranış Uzmanı</Text>
            <View style={styles.vetInfoRow}>
              <Ionicons name="star" size={16} color="#FFC107" style={{ marginRight: 4 }} />
              <Text style={styles.vetInfoText}>4.5</Text>
              <Ionicons name="medal-outline" size={16} color={COLORS.primary} style={{ marginLeft: 12, marginRight: 4 }} />
              <Text style={styles.vetInfoText}>3 Yıl</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 24 }} />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    marginBottom: 8,
  },
  greeting: {
    fontSize: 15,
    color: COLORS.textLight,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    marginLeft: 12,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 8,
    ...SHADOWS.light,
  },
  banner: {
    flexDirection: 'row',
    backgroundColor: '#A084E8',
    borderRadius: 18,
    padding: 18,
    marginHorizontal: 20,
    alignItems: 'center',
    marginBottom: 18,
    ...SHADOWS.medium,
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    flexShrink: 1,
  },
  discoverBtn: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  discoverBtnText: {
    color: '#A084E8',
    fontWeight: 'bold',
    fontSize: 15,
  },
  bannerImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
    marginLeft: 12,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 8,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  seeAll: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 18,
  },
  serviceCard: {
    width: '48%',
    aspectRatio: 1.2,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    ...SHADOWS.light,
    justifyContent: 'flex-end',
  },
  serviceImage: {
    ...StyleSheet.absoluteFillObject,
    width: undefined,
    height: undefined,
  },
  serviceOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  serviceText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    padding: 12,
    zIndex: 2,
  },
  vetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginHorizontal: 20,
    padding: 16,
    ...SHADOWS.light,
  },
  vetAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 16,
  },
  vetName: {
    fontWeight: 'bold',
    fontSize: 16,
    color: COLORS.text,
  },
  vetSpec: {
    color: COLORS.textLight,
    fontSize: 13,
    marginBottom: 4,
  },
  vetInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vetInfoText: {
    color: COLORS.text,
    fontSize: 13,
    marginRight: 4,
  },
});

export default HomeScreen; 