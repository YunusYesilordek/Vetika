import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  FlatList, 
  Dimensions, 
  StatusBar,
  Alert 
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SHADOWS, FONT_STYLES } from '../constants/theme';
import { RootStackParamList, AppNavigationProp } from '../navigation/types';

type VetDetailScreenRouteProp = RouteProp<RootStackParamList, 'VetDetail'>;

const { width } = Dimensions.get('window');

// Mock Fotoğraflar
const mockPhotos = [
  'https://images.unsplash.com/photo-1628009368716-38eacb1d8f7c?q=80&w=400',
  'https://images.unsplash.com/photo-1599443015574-f61d43c23763?q=80&w=400',
  'https://images.unsplash.com/photo-1584796353969-5ac9d37a206f?q=80&w=400',
  'https://images.unsplash.com/photo-1612462766564-7c8bc21a0143?q=80&w=400',
];

// Mock Yorumlar
const mockReviews = [
  {
    id: '1',
    name: 'Ahmet Y.',
    rating: 5,
    comment: 'Çok ilgili ve uzman bir doktor ekibi. Kedimiz çok memnun kaldı.',
    date: '2 gün önce'
  },
  {
    id: '2',
    name: 'Selin K.',
    rating: 4,
    comment: 'Temiz ve modern bir klinik, fiyatlar biraz yüksek.',
    date: '1 hafta önce'
  },
  {
    id: '3',
    name: 'Mehmet A.',
    rating: 5,
    comment: 'Köpeğimiz için acil bir durumda çok hızlı müdahale ettiler.',
    date: '3 hafta önce'
  }
];

const VetDetailScreen = () => {
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<VetDetailScreenRouteProp>();
  const { vet } = route.params;
  
  // Randevu alma işlemi
  const handleAppointment = () => {
    try {
      // VetAppointment sayfasına git ve veteriner bilgisini gönder
      navigation.navigate('VetAppointment', { vet });
    } catch (error) {
      console.error('Navigation error:', error);
      Alert.alert('Hata', 'Randevu sayfasına yönlendirme sırasında bir hata oluştu.');
    }
  };
  
  // Fotoğraf render
  const renderPhotoItem = ({ item }: { item: string }) => (
    <Image 
      source={{ uri: item }} 
      style={styles.photoItem}
      resizeMode="cover"
    />
  );
  
  // Yorum render
  const renderReview = ({ item }: { item: typeof mockReviews[0] }) => (
    <View style={styles.reviewItem}>
      <View style={styles.reviewHeader}>
        <Text style={styles.reviewerName}>{item.name}</Text>
        <Text style={styles.reviewDate}>{item.date}</Text>
      </View>
      
      <View style={styles.ratingStars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons 
            key={star}
            name={star <= item.rating ? "star" : "star-outline"} 
            size={16} 
            color="#FFC107" 
            style={{ marginRight: 2 }}
          />
        ))}
      </View>
      
      <Text style={styles.reviewComment}>{item.comment}</Text>
    </View>
  );
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{vet.name}</Text>
        <TouchableOpacity style={styles.shareButton}>
          <Ionicons name="share-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
      
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Fotoğraf Galerisi */}
        <View style={styles.photoContainer}>
          <FlatList
            data={mockPhotos}
            renderItem={renderPhotoItem}
            keyExtractor={(item, index) => index.toString()}
            horizontal
            showsHorizontalScrollIndicator={false}
            pagingEnabled
            snapToInterval={width}
            decelerationRate="fast"
          />
          
          <View style={styles.photoIndicator}>
            {mockPhotos.map((_, index) => (
              <View 
                key={index} 
                style={[
                  styles.photoIndicatorDot,
                  { backgroundColor: index === 0 ? COLORS.primary : '#E0E0E0' }
                ]} 
              />
            ))}
          </View>
        </View>
        
        {/* Klinik Bilgileri */}
        <View style={styles.infoContainer}>
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingValue}>{vet.rating}</Text>
            <View style={styles.ratingStars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons 
                  key={star}
                  name={star <= Math.floor(vet.rating) ? "star" : (star - vet.rating < 1 && star - vet.rating > 0 ? "star-half" : "star-outline")} 
                  size={18} 
                  color="#FFC107" 
                  style={{ marginRight: 3 }}
                />
              ))}
            </View>
            <Text style={styles.reviewCount}>{mockReviews.length} yorum</Text>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.addressContainer}>
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={20} color={COLORS.textLight} />
              <Text style={styles.addressText}>{vet.address}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <View style={styles.statusContainer}>
                <View 
                  style={[
                    styles.statusIndicator, 
                    { backgroundColor: vet.isOpen ? COLORS.success : COLORS.error }
                  ]} 
                />
                <Text style={styles.statusText}>
                  {vet.isOpen ? 'Açık' : 'Kapalı'} • {vet.openingHours}
                </Text>
              </View>
            </View>
            
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={20} color={COLORS.textLight} />
              <Text style={styles.phoneText}>+90 (212) 555 1234</Text>
            </View>
            
            <View style={styles.tagsContainer}>
              <Text style={styles.tagsTitle}>Hizmetler</Text>
              <View style={styles.tagsList}>
                {vet.services.map((service, index) => (
                  <View key={index} style={styles.tagItem}>
                    <Text style={styles.tagText}>{service}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
          
          <View style={styles.divider} />
          
          {/* Yorumlar */}
          <View style={styles.reviewsContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Yorumlar</Text>
              <TouchableOpacity>
                <Text style={styles.seeAllText}>Tümünü gör</Text>
              </TouchableOpacity>
            </View>
            
            {mockReviews.slice(0, 2).map((review) => (
              <React.Fragment key={review.id}>
                {renderReview({ item: review })}
              </React.Fragment>
            ))}
          </View>
        </View>
      </ScrollView>
      
      {/* Randevu Butonu */}
      <View style={styles.appointmentButtonContainer}>
        <TouchableOpacity 
          style={styles.appointmentButton}
          onPress={handleAppointment}
        >
          <Text style={styles.appointmentButtonText}>Randevu Al</Text>
        </TouchableOpacity>
      </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: COLORS.primary,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  shareButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  scrollContainer: {
    flex: 1,
  },
  photoContainer: {
    height: 240,
    position: 'relative',
  },
  photoItem: {
    width: width,
    height: 240,
    backgroundColor: '#f0f0f0',
  },
  photoIndicator: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  infoContainer: {
    padding: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  ratingValue: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    marginRight: 8,
  },
  ratingStars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewCount: {
    fontSize: 14,
    color: COLORS.textLight,
    marginLeft: 8,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },
  addressContainer: {
    paddingVertical: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressText: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 8,
    flex: 1,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    color: COLORS.text,
  },
  phoneText: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 8,
  },
  tagsContainer: {
    marginTop: 8,
  },
  tagsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagItem: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    color: COLORS.primary,
  },
  reviewsContainer: {
    paddingVertical: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  seeAllText: {
    fontSize: 14,
    color: COLORS.primary,
  },
  reviewItem: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 12,
    ...SHADOWS.small,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
  },
  reviewDate: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  reviewComment: {
    fontSize: 14,
    color: COLORS.text,
    marginTop: 6,
  },
  appointmentButtonContainer: {
    padding: 16,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  appointmentButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  appointmentButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
});

export default VetDetailScreen; 