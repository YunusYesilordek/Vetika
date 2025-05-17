import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  TextInput,
  Alert,
  FlatList,
  ActivityIndicator,
  Modal,
  StatusBar
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SHADOWS, FONT_STYLES } from '../constants/theme';
import { RootStackParamList, AppNavigationProp } from '../navigation/types';
import { format, addDays, eachDayOfInterval } from 'date-fns';
import { tr } from 'date-fns/locale';

type VetAppointmentScreenRouteProp = RouteProp<RootStackParamList, 'VetAppointment'>;

// Kullanıcının evcil hayvanları için mock veri
const mockPets = [
  { id: '1', name: 'Pamuk', species: 'Kedi', breed: 'Tekir', photo: '🐱' },
  { id: '2', name: 'Karamel', species: 'Köpek', breed: 'Golden Retriever', photo: '🐶' },
  { id: '3', name: 'Tıvırık', species: 'Hamster', breed: 'Suriye', photo: '🐹' },
];

// Doktor için mock veri
const mockDoctors = [
  { id: '1', name: 'Dr. Ayşe Yılmaz', specialty: 'Genel Veteriner', photo: '👩‍⚕️' },
  { id: '2', name: 'Dr. Mehmet Kaya', specialty: 'Cerrahi', photo: '👨‍⚕️' },
  { id: '3', name: 'Dr. Zeynep Demir', specialty: 'Dahiliye', photo: '👩‍⚕️' },
];

// Günün saatleri için mock veri
const generateHours = () => {
  const hours = [];
  for (let i = 9; i <= 18; i++) {
    const hourText = i < 10 ? `0${i}:00` : `${i}:00`;
    const isAvailable = Math.random() < 0.7; // %70 olasılıkla müsait
    
    hours.push({
      id: i.toString(),
      time: hourText,
      isAvailable: isAvailable,
    });
  }
  return hours;
};

const VetAppointmentScreen = () => {
  const navigation = useNavigation<AppNavigationProp>();
  const route = useRoute<VetAppointmentScreenRouteProp>();
  const { vet } = route.params;
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [availableHours, setAvailableHours] = useState(generateHours());
  const [selectedHour, setSelectedHour] = useState<string | null>(null);
  const [selectedPet, setSelectedPet] = useState<typeof mockPets[0] | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<typeof mockDoctors[0] | null>(null);
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPetSelection, setShowPetSelection] = useState(false);
  const [showDoctorSelection, setShowDoctorSelection] = useState(false);
  
  // Gelecek 15 günü hesapla
  const dateRange = eachDayOfInterval({
    start: new Date(),
    end: addDays(new Date(), 14)
  });
  
  // Tarih seçildiğinde saatleri yeniden oluştur
  useEffect(() => {
    setAvailableHours(generateHours());
    setSelectedHour(null);
  }, [selectedDate]);
  
  // Tarih render işlemi
  const renderDateItem = ({ item }: { item: Date }) => {
    const day = format(item, 'd', { locale: tr });
    const dayName = format(item, 'E', { locale: tr });
    const isSelected = format(selectedDate, 'yyyy-MM-dd') === format(item, 'yyyy-MM-dd');
    
    return (
      <TouchableOpacity
        style={[
          styles.dateItem,
          isSelected && styles.selectedDateItem
        ]}
        onPress={() => setSelectedDate(item)}
      >
        <Text style={[styles.dayName, isSelected && styles.selectedDateText]}>
          {dayName}
        </Text>
        <Text style={[styles.dayNumber, isSelected && styles.selectedDateText]}>
          {day}
        </Text>
      </TouchableOpacity>
    );
  };
  
  // Saat render işlemi
  const renderHourItem = ({ item }: { item: typeof availableHours[0] }) => (
    <TouchableOpacity
      style={[
        styles.hourItem,
        !item.isAvailable && styles.disabledHourItem,
        selectedHour === item.time && styles.selectedHourItem
      ]}
      onPress={() => {
        if (item.isAvailable) {
          setSelectedHour(item.time);
        } else {
          Alert.alert('Uyarı', 'Bu saat dolu. Lütfen başka bir saat seçin.');
        }
      }}
      disabled={!item.isAvailable}
    >
      <Text
        style={[
          styles.hourText,
          !item.isAvailable && styles.disabledHourText,
          selectedHour === item.time && styles.selectedHourText
        ]}
      >
        {item.time}
      </Text>
      
      <View
        style={[
          styles.availabilityIndicator,
          { backgroundColor: item.isAvailable ? COLORS.success : COLORS.error }
        ]}
      />
    </TouchableOpacity>
  );
  
  // Evcil hayvan seçme modal'ı
  const renderPetSelectionModal = () => (
    <Modal
      visible={showPetSelection}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowPetSelection(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Evcil Hayvanınızı Seçin</Text>
            <TouchableOpacity onPress={() => setShowPetSelection(false)}>
              <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={mockPets}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.petItem,
                  selectedPet?.id === item.id && styles.selectedPetItem
                ]}
                onPress={() => {
                  setSelectedPet(item);
                  setShowPetSelection(false);
                }}
              >
                <Text style={styles.petEmoji}>{item.photo}</Text>
                <View style={styles.petInfo}>
                  <Text style={styles.petName}>{item.name}</Text>
                  <Text style={styles.petBreed}>{item.species} • {item.breed}</Text>
                </View>
                {selectedPet?.id === item.id && (
                  <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );
  
  // Doktor seçme modal'ı
  const renderDoctorSelectionModal = () => (
    <Modal
      visible={showDoctorSelection}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowDoctorSelection(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Doktor Seçin</Text>
            <TouchableOpacity onPress={() => setShowDoctorSelection(false)}>
              <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={mockDoctors}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.doctorItem,
                  selectedDoctor?.id === item.id && styles.selectedDoctorItem
                ]}
                onPress={() => {
                  setSelectedDoctor(item);
                  setShowDoctorSelection(false);
                }}
              >
                <Text style={styles.doctorEmoji}>{item.photo}</Text>
                <View style={styles.doctorInfo}>
                  <Text style={styles.doctorName}>{item.name}</Text>
                  <Text style={styles.doctorSpecialty}>{item.specialty}</Text>
                </View>
                {selectedDoctor?.id === item.id && (
                  <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );
  
  // Randevu alma fonksiyonu
  const handleCreateAppointment = () => {
    if (!selectedDate || !selectedHour || !selectedPet) {
      Alert.alert('Eksik Bilgi', 'Lütfen tarih, saat ve evcil hayvanınızı seçin.');
      return;
    }
    
    setIsLoading(true);
    
    // Burada API entegrasyonu yapılabilir
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert(
        'Randevu Oluşturuldu',
        `${format(selectedDate, 'd MMMM yyyy', { locale: tr })} tarihinde ${selectedHour} saatinde ${selectedPet.name} için randevunuz oluşturuldu.`,
        [
          { 
            text: 'Tamam', 
            onPress: () => navigation.goBack() 
          }
        ]
      );
    }, 1500);
  };
  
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
        <Text style={styles.headerTitle}>Randevu Al</Text>
        <View style={styles.backButton} />
      </View>
      
      <ScrollView style={styles.scrollContainer}>
        {/* Klinik bilgisi */}
        <View style={styles.clinicInfoContainer}>
          <Text style={styles.clinicName}>{vet.name}</Text>
          <Text style={styles.clinicAddress}>{vet.address}</Text>
        </View>
        
        {/* Tarih seçimi */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Tarih Seçin</Text>
          <FlatList
            data={dateRange}
            renderItem={renderDateItem}
            keyExtractor={(item) => format(item, 'yyyy-MM-dd')}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateList}
          />
        </View>
        
        {/* Saat seçimi */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>
            Saat Seçin - {format(selectedDate, 'd MMMM', { locale: tr })}
          </Text>
          <View style={styles.hoursContainer}>
            {availableHours.map((hour) => (
              <React.Fragment key={hour.id}>
                {renderHourItem({ item: hour })}
              </React.Fragment>
            ))}
          </View>
        </View>
        
        {/* Doktor Seçimi (opsiyonel) */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Doktor (İsteğe Bağlı)</Text>
          <TouchableOpacity 
            style={styles.selectionButton}
            onPress={() => setShowDoctorSelection(true)}
          >
            <View style={styles.selectionContent}>
              {selectedDoctor ? (
                <>
                  <Text style={styles.doctorEmojiSmall}>{selectedDoctor.photo}</Text>
                  <View style={styles.selectionInfo}>
                    <Text style={styles.selectionTitle}>{selectedDoctor.name}</Text>
                    <Text style={styles.selectionSubtitle}>{selectedDoctor.specialty}</Text>
                  </View>
                </>
              ) : (
                <Text style={styles.selectionPlaceholder}>Doktor seçin (opsiyonel)</Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
          </TouchableOpacity>
        </View>
        
        {/* Evcil hayvan seçimi */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Evcil Hayvanınız</Text>
          <TouchableOpacity 
            style={styles.selectionButton}
            onPress={() => setShowPetSelection(true)}
          >
            <View style={styles.selectionContent}>
              {selectedPet ? (
                <>
                  <Text style={styles.petEmojiSmall}>{selectedPet.photo}</Text>
                  <View style={styles.selectionInfo}>
                    <Text style={styles.selectionTitle}>{selectedPet.name}</Text>
                    <Text style={styles.selectionSubtitle}>{selectedPet.species} • {selectedPet.breed}</Text>
                  </View>
                </>
              ) : (
                <Text style={styles.selectionPlaceholder}>Evcil hayvanınızı seçin</Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
          </TouchableOpacity>
        </View>
        
        {/* Açıklama */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Açıklama</Text>
          <View style={styles.descriptionContainer}>
            <TextInput
              style={styles.descriptionInput}
              placeholder="Veterinere iletmek istediğiniz notlar..."
              placeholderTextColor={COLORS.textLight}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
            />
          </View>
        </View>
      </ScrollView>
      
      {/* Randevu oluştur butonu */}
      <View style={styles.buttonContainer}>
        {isLoading ? (
          <View style={styles.loadingButton}>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={styles.buttonText}>Randevu Oluşturuluyor...</Text>
          </View>
        ) : (
          <TouchableOpacity 
            style={[
              styles.createButton,
              (!selectedHour || !selectedPet) && styles.disabledButton
            ]}
            onPress={handleCreateAppointment}
            disabled={!selectedHour || !selectedPet}
          >
            <Text style={styles.buttonText}>Randevu Oluştur</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {renderPetSelectionModal()}
      {renderDoctorSelectionModal()}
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
  scrollContainer: {
    flex: 1,
    paddingBottom: 100,
  },
  clinicInfoContainer: {
    padding: 16,
    backgroundColor: COLORS.primaryLight,
  },
  clinicName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 4,
  },
  clinicAddress: {
    fontSize: 14,
    color: COLORS.text,
  },
  sectionContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  dateList: {
    paddingRight: 16,
  },
  dateItem: {
    width: 60,
    height: 70,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    ...SHADOWS.small,
  },
  selectedDateItem: {
    backgroundColor: COLORS.primary,
  },
  dayName: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  selectedDateText: {
    color: COLORS.white,
  },
  hoursContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  hourItem: {
    width: '30%',
    height: 40,
    borderRadius: 8,
    backgroundColor: COLORS.card,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 12,
    ...SHADOWS.small,
  },
  disabledHourItem: {
    backgroundColor: '#F5F5F5',
  },
  selectedHourItem: {
    backgroundColor: COLORS.primary,
  },
  hourText: {
    fontSize: 14,
    color: COLORS.text,
  },
  disabledHourText: {
    color: COLORS.textLight,
  },
  selectedHourText: {
    color: COLORS.white,
  },
  availabilityIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  selectionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    ...SHADOWS.small,
  },
  selectionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectionInfo: {
    marginLeft: 12,
  },
  selectionTitle: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  selectionSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  selectionPlaceholder: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  petEmojiSmall: {
    fontSize: 20,
  },
  doctorEmojiSmall: {
    fontSize: 20,
  },
  descriptionContainer: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 2,
    ...SHADOWS.small,
  },
  descriptionInput: {
    padding: 14,
    height: 100,
    fontSize: 16,
    color: COLORS.text,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  createButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: COLORS.primaryLight,
  },
  loadingButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  petItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    marginBottom: 12,
    ...SHADOWS.small,
  },
  selectedPetItem: {
    borderColor: COLORS.primary,
    borderWidth: 1,
  },
  petEmoji: {
    fontSize: 28,
    marginRight: 16,
  },
  petInfo: {
    flex: 1,
  },
  petName: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 4,
  },
  petBreed: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  doctorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    marginBottom: 12,
    ...SHADOWS.small,
  },
  selectedDoctorItem: {
    borderColor: COLORS.primary,
    borderWidth: 1,
  },
  doctorEmoji: {
    fontSize: 28,
    marginRight: 16,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 4,
  },
  doctorSpecialty: {
    fontSize: 14,
    color: COLORS.textLight,
  },
});

export default VetAppointmentScreen; 