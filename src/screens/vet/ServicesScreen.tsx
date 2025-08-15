import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
  TextInput,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';
import { useNavigation } from '@react-navigation/native';

interface VeterinaryService {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  category: string;
  isActive: boolean;
  createdAt: string;
}

interface ServiceFormData {
  name: string;
  description: string;
  price: string;
  duration: string;
  category: string;
}

const ServicesScreen = () => {
  const navigation = useNavigation();
  const [services, setServices] = useState<VeterinaryService[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingService, setEditingService] = useState<VeterinaryService | null>(null);
  const [formData, setFormData] = useState<ServiceFormData>({
    name: '',
    description: '',
    price: '',
    duration: '',
    category: ''
  });

  // Örnek hizmetler (gerçek uygulamada API'den gelecek)
  const sampleServices: VeterinaryService[] = [
    {
      id: '1',
      name: 'Genel Muayene',
      description: 'Kapsamlı genel sağlık kontrolü ve muayene',
      price: 150,
      duration: '30 dakika',
      category: 'Muayene',
      isActive: true,
      createdAt: '2024-01-15'
    },
    {
      id: '2',
      name: 'Aşı Uygulaması',
      description: 'Temel aşılar ve koruyucu hekimlik',
      price: 200,
      duration: '20 dakika',
      category: 'Aşı',
      isActive: true,
      createdAt: '2024-01-10'
    },
    {
      id: '3',
      name: 'Cerrahi Operasyon',
      description: 'Küçük cerrahi müdahaleler ve ameliyatlar',
      price: 800,
      duration: '2 saat',
      category: 'Cerrahi',
      isActive: true,
      createdAt: '2024-01-05'
    },
    {
      id: '4',
      name: 'Diş Temizliği',
      description: 'Profesyonel diş temizliği ve bakımı',
      price: 300,
      duration: '45 dakika',
      category: 'Bakım',
      isActive: false,
      createdAt: '2024-01-01'
    }
  ];

  const categories = [
    'Muayene',
    'Aşı',
    'Cerrahi',
    'Bakım',
    'Laboratuvar',
    'Radyoloji',
    'Diğer'
  ];

  const durations = [
    '15 dakika',
    '20 dakika',
    '30 dakika',
    '45 dakika',
    '1 saat',
    '1.5 saat',
    '2 saat',
    '3 saat'
  ];

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      setIsLoading(true);
      // Simüle edilmiş API çağrısı
      await new Promise(resolve => setTimeout(resolve, 1000));
      setServices(sampleServices);
    } catch (error) {
      console.error('Hizmetler yüklenirken hata:', error);
      Alert.alert('Hata', 'Hizmetler yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingService(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      duration: '',
      category: ''
    });
    setIsModalVisible(true);
  };

  const openEditModal = (service: VeterinaryService) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description,
      price: service.price.toString(),
      duration: service.duration,
      category: service.category
    });
    setIsModalVisible(true);
  };

  const saveService = () => {
    if (!formData.name.trim()) {
      Alert.alert('Hata', 'Lütfen hizmet adını girin.');
      return;
    }

    if (formData.price.trim() && isNaN(Number(formData.price))) {
      Alert.alert('Hata', 'Lütfen geçerli bir fiyat girin.');
      return;
    }

    if (!formData.category.trim()) {
      Alert.alert('Hata', 'Lütfen kategori seçin.');
      return;
    }

    if (editingService) {
      // Hizmeti güncelle
      const updatedServices = services.map(service =>
        service.id === editingService.id
          ? {
              ...service,
              name: formData.name.trim(),
              description: formData.description.trim(),
              price: formData.price.trim() ? Number(formData.price) : 0,
              duration: formData.duration,
              category: formData.category
            }
          : service
      );
      setServices(updatedServices);
      Alert.alert('Başarılı', 'Hizmet başarıyla güncellendi!');
    } else {
      // Yeni hizmet ekle
      const newService: VeterinaryService = {
        id: Date.now().toString(),
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: formData.price.trim() ? Number(formData.price) : 0,
        duration: formData.duration,
        category: formData.category,
        isActive: true,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setServices(prev => [newService, ...prev]);
      Alert.alert('Başarılı', 'Hizmet başarıyla eklendi!');
    }

    setIsModalVisible(false);
  };

  const deleteService = (serviceId: string) => {
    Alert.alert(
      'Hizmeti Sil',
      'Bu hizmeti silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => {
            setServices(prev => prev.filter(service => service.id !== serviceId));
            Alert.alert('Başarılı', 'Hizmet silindi.');
          }
        }
      ]
    );
  };

  const toggleServiceStatus = (serviceId: string) => {
    setServices(prev =>
      prev.map(service =>
        service.id === serviceId
          ? { ...service, isActive: !service.isActive }
          : service
      )
    );
  };

  const getActiveServicesCount = () => services.filter(service => service.isActive).length;

  const getTotalRevenue = () => services.reduce((total, service) => total + service.price, 0);

  const ServiceCard = ({ service }: { service: VeterinaryService }) => (
    <View style={[styles.serviceCard, !service.isActive && styles.inactiveServiceCard]}>
      <View style={styles.serviceHeader}>
        <View style={styles.serviceInfo}>
          <Text style={[styles.serviceName, !service.isActive && styles.inactiveText]}>
            {service.name}
          </Text>
          <View style={styles.serviceMeta}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{service.category}</Text>
            </View>
            <View style={styles.durationBadge}>
              <Ionicons name="time-outline" size={12} color="#666" />
              <Text style={styles.durationText}>{service.duration}</Text>
            </View>
          </View>
        </View>
        <View style={styles.serviceActions}>
          <TouchableOpacity
            style={[styles.statusButton, service.isActive ? styles.activeButton : styles.inactiveButton]}
            onPress={() => toggleServiceStatus(service.id)}
          >
            <Ionicons 
              name={service.isActive ? "checkmark-circle" : "close-circle"} 
              size={16} 
              color={service.isActive ? "#4CAF50" : "#999"} 
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => openEditModal(service)}
          >
            <Ionicons name="pencil-outline" size={16} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteService(service.id)}
          >
            <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={[styles.serviceDescription, !service.isActive && styles.inactiveText]}>
        {service.description}
      </Text>

      <View style={styles.serviceFooter}>
        <View style={styles.priceContainer}>
          <Text style={[styles.priceLabel, !service.isActive && styles.inactiveText]}>Fiyat:</Text>
          <Text style={[styles.priceValue, !service.isActive && styles.inactiveText]}>
            {service.price > 0 ? `₺${service.price}` : 'Fiyat belirtilmemiş'}
          </Text>
        </View>
        <Text style={[styles.serviceDate, !service.isActive && styles.inactiveText]}>
          {service.createdAt}
        </Text>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Hizmetler yükleniyor...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Modern Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Hizmetler</Text>
            <Text style={styles.headerSubtitle}>{getActiveServicesCount()} aktif hizmet</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
            <Ionicons name="add" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* İstatistikler */}
        <View style={styles.statsSection}>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="medical-outline" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>{getActiveServicesCount()}</Text>
              <Text style={styles.statLabel}>Aktif Hizmet</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="cash-outline" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>₺{getTotalRevenue()}</Text>
              <Text style={styles.statLabel}>Toplam Değer</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="trending-up-outline" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>
                {services.length > 0 ? Math.round((getActiveServicesCount() / services.length) * 100) : 0}%
              </Text>
              <Text style={styles.statLabel}>Aktiflik Oranı</Text>
            </View>
          </View>
        </View>

        {/* Hizmetler Listesi */}
        <View style={styles.servicesSection}>
          <Text style={styles.sectionTitle}>Tüm Hizmetler</Text>
          
          {services.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="medical-outline" size={64} color="#CCC" />
              <Text style={styles.emptyStateTitle}>Henüz hizmet yok</Text>
              <Text style={styles.emptyStateText}>
                Veteriner hizmetlerinizi ekleyerek müşterilerinize sunabileceğiniz hizmetleri tanımlayın.
              </Text>
              <TouchableOpacity style={styles.emptyStateButton} onPress={openAddModal}>
                <Text style={styles.emptyStateButtonText}>İlk Hizmeti Ekle</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.servicesList}>
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Hizmet Ekleme/Düzenleme Modal */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>
                {editingService ? 'Hizmeti Düzenle' : 'Yeni Hizmet Ekle'}
              </Text>
              <TouchableOpacity onPress={saveService}>
                <Text style={styles.saveButtonText}>Kaydet</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formFields}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Hizmet Adı *</Text>
                  <TextInput
                    style={styles.textInput}
                    value={formData.name}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
                    placeholder="Örn: Genel Muayene, Aşı Uygulaması..."
                    placeholderTextColor="#999"
                    maxLength={50}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Açıklama</Text>
                  <TextInput
                    style={[styles.textInput, styles.textArea]}
                    value={formData.description}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                    placeholder="Hizmet hakkında detaylı açıklama..."
                    placeholderTextColor="#999"
                    multiline
                    numberOfLines={3}
                    maxLength={200}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Fiyat (₺)</Text>
                  <TextInput
                    style={styles.textInput}
                    value={formData.price}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, price: text }))}
                    placeholder="İsteğe bağlı fiyat girin"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    maxLength={6}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Süre *</Text>
                  <View style={styles.pickerContainer}>
                    {durations.map((duration) => (
                      <TouchableOpacity
                        key={duration}
                        style={[
                          styles.pickerOption,
                          formData.duration === duration && styles.selectedPickerOption
                        ]}
                        onPress={() => setFormData(prev => ({ ...prev, duration }))}
                      >
                        <Text style={[
                          styles.pickerOptionText,
                          formData.duration === duration && styles.selectedPickerOptionText
                        ]}>
                          {duration}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Kategori *</Text>
                  <View style={styles.pickerContainer}>
                    {categories.map((category) => (
                      <TouchableOpacity
                        key={category}
                        style={[
                          styles.pickerOption,
                          formData.category === category && styles.selectedPickerOption
                        ]}
                        onPress={() => setFormData(prev => ({ ...prev, category }))}
                      >
                        <Text style={[
                          styles.pickerOptionText,
                          formData.category === category && styles.selectedPickerOptionText
                        ]}>
                          {category}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 8,
    paddingBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 22,
    marginRight: 12,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
    marginTop: 2,
    textAlign: 'center',
  },
  addButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 22,
    marginLeft: 12,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100, // Increased padding to fix bottom visual error
  },
  statsSection: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  servicesSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  emptyStateButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  emptyStateButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '500',
  },
  servicesList: {
    gap: 12,
  },
  serviceCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    marginBottom: 8,
  },
  inactiveServiceCard: {
    opacity: 0.6,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  inactiveText: {
    color: '#999',
  },
  serviceMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFF',
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  durationText: {
    fontSize: 12,
    color: '#666',
  },
  serviceActions: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeButton: {
    backgroundColor: '#E8F5E8',
  },
  inactiveButton: {
    backgroundColor: '#F5F5F5',
  },
  editButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  serviceDate: {
    fontSize: 12,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    minHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  modalBody: {
    padding: 20,
  },
  formFields: {
    gap: 20,
  },
  inputContainer: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#FFF',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  selectedPickerOption: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pickerOptionText: {
    fontSize: 14,
    color: '#666',
  },
  selectedPickerOptionText: {
    color: '#FFF',
    fontWeight: '500',
  },
});

export default ServicesScreen;
