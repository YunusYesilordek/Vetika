import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList, RootStackNavigationProp } from '../navigation/types';
import { getPetDetails, addPetNote, updatePetDetails, deletePet } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PetDetails {
  id: number;
  user_id: number;
  name: string;
  age: number;
  gender: string;
  species: string;
  photo_url: string;
  allergies: string;
  health_info: string;
  general_info: string;
  created_at: string;
  updated_at: string;
}

interface LocalPetDetails {
  birthDate?: string;
  subSpecies?: string;
}

interface Appointment {
  id: string;
  doctor: string;
  date: string;
  time: string;
}

type NoteType = 'general' | 'medical' | 'allergy';

const PetDetailsScreen = () => {
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [selectedNoteType, setSelectedNoteType] = useState<NoteType>('general');
  const [isEditMode, setIsEditMode] = useState(false);
  const [petDetails, setPetDetails] = useState<PetDetails | null>(null);
  const [localDetails, setLocalDetails] = useState<LocalPetDetails>({});
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAgeModal, setShowAgeModal] = useState(false);
  const [tempAge, setTempAge] = useState('');
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  const genderOptions = [
    { id: 'erkek', label: 'Erkek', icon: 'male-outline' as const },
    { id: 'kiz', label: 'Dişi', icon: 'female-outline' as const },
    { id: 'bilmiyorum', label: 'Bilinmiyor', icon: 'help-circle-outline' as const }
  ];

  const speciesOptions = [
    { id: 'cat', name: 'Kedi', hint: 'Örn: British Shorthair' },
    { id: 'dog', name: 'Köpek', hint: 'Örn: Golden' },
    { id: 'bird', name: 'Kuş', hint: 'Örn: Muhabbet Kuşu' },
    { id: 'other', name: 'Diğer', hint: 'Örn: Belçika Tavşanı' }
  ];

  const navigation = useNavigation<RootStackNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PetDetails'>>();
  const { petId } = route.params;

  useEffect(() => {
    fetchPetDetails();
  }, [petId]);

  const fetchPetDetails = async () => {
    try {
      setIsLoading(true);
      const data = await getPetDetails(petId);
      console.log('Pet detayları:', data);
      setPetDetails(data);
      
      // Yerel detayları getir
      const localData = await AsyncStorage.getItem(`pet_${petId}_local`);
      if (localData) {
        const parsedLocalData = JSON.parse(localData);
        console.log('Yerel detaylar:', parsedLocalData);
        setLocalDetails(parsedLocalData);
      }

      // API'den gelen verileri yerel depolama ile birleştir
      const defaultLocalDetails = {
        birthDate: data.birth_date || '',
        subSpecies: data.sub_species || ''
      };

      // Eğer yerel veri yoksa veya eksikse, API verilerini kullan
      if (!localData) {
        setLocalDetails(defaultLocalDetails);
        await AsyncStorage.setItem(`pet_${petId}_local`, JSON.stringify(defaultLocalDetails));
      } else {
        // Yerel veriyi API verisiyle güncelle
        const parsedLocalData = JSON.parse(localData);
        const updatedLocalData = {
          ...parsedLocalData,
          birthDate: parsedLocalData.birthDate || defaultLocalDetails.birthDate,
          subSpecies: parsedLocalData.subSpecies || defaultLocalDetails.subSpecies
        };
        setLocalDetails(updatedLocalData);
        await AsyncStorage.setItem(`pet_${petId}_local`, JSON.stringify(updatedLocalData));
      }
    } catch (error) {
      console.error('Pet detayları alınırken hata:', error);
      Alert.alert(
        'Hata',
        'Pet bilgileri alınırken bir hata oluştu. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!petDetails) return;

    try {
      setIsLoading(true);
      
      // Mevcut değerleri kopyala
      const currentData = { ...petDetails };
      
      // Cinsiyet kontrolü
      if (!currentData.gender || !['erkek', 'kız', 'bilmiyorum'].includes(currentData.gender)) {
        currentData.gender = 'bilmiyorum';
      }

      // API'ye gönderilecek veri
      const updates = {
        name: currentData.name,
        species: currentData.species,
        gender: currentData.gender,
        age: currentData.age,
        photo_url: currentData.photo_url,
        allergies: currentData.allergies || '',
        health_info: currentData.health_info || '',
        general_info: currentData.general_info || ''
      };

      console.log('Güncellenecek veriler:', updates);
      
      const response = await updatePetDetails(petId, updates);
      
      if (response.success) {
        setPetDetails(response.data);
        setIsEditMode(false);
        Alert.alert('Başarılı', 'Bilgiler güncellendi.');
      }
    } catch (error) {
      console.error('Güncelleme hatası:', error);
      Alert.alert(
        'Hata',
        error instanceof Error ? error.message : 'Bilgiler güncellenirken bir hata oluştu.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!petDetails || !newNote.trim()) return;

    try {
      let updatedData = {};
      switch (selectedNoteType) {
        case 'allergy':
          updatedData = { allergies: newNote.trim() };
          break;
        case 'medical':
          updatedData = { health_info: newNote.trim() };
          break;
        case 'general':
          updatedData = { general_info: newNote.trim() };
          break;
      }

      await updatePetDetails(petId, updatedData);
      
      // Notlar listesini güncelle
      const updatedDetails = await getPetDetails(petId);
      setPetDetails(updatedDetails);
      
      setNewNote('');
      setShowNoteModal(false);
      Alert.alert('Başarılı', 'Not eklendi.');
    } catch (error) {
      Alert.alert('Hata', 'Not eklenirken bir hata oluştu.');
    }
  };

  const getNoteIcon = (type: NoteType) => {
    switch (type) {
      case 'medical':
        return 'medical-outline';
      case 'allergy':
        return 'alert-circle-outline';
      default:
        return 'document-text-outline';
    }
  };

  const getNoteColor = (type: NoteType) => {
    switch (type) {
      case 'medical':
        return '#4CAF50';
      case 'allergy':
        return '#F44336';
      default:
        return '#2196F3';
    }
  };

  const calculateAge = (birthDateStr: string): number => {
    const birthDate = new Date(birthDateStr);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const renderNotes = () => {
    if (!petDetails) return null;

    const notes: Array<{
      id: string;
      type: NoteType;
      text: string | undefined;
      date: string;
    }> = [
      { id: '1', type: 'allergy' as NoteType, text: petDetails.allergies, date: petDetails.updated_at },
      { id: '2', type: 'medical' as NoteType, text: petDetails.health_info, date: petDetails.updated_at },
      { id: '3', type: 'general' as NoteType, text: petDetails.general_info, date: petDetails.updated_at }
    ].filter(note => note.text); // Boş notları filtrele

    return notes.map((note) => (
      <View key={note.id} style={styles.noteCard}>
        <View style={[styles.noteIcon, { backgroundColor: getNoteColor(note.type) + '20' }]}>
          <Ionicons name={getNoteIcon(note.type)} size={24} color={getNoteColor(note.type)} />
        </View>
        <View style={styles.noteContent}>
          <Text style={styles.noteText}>{note.text}</Text>
          <Text style={styles.noteDate}>
            {new Date(note.date).toLocaleDateString('tr-TR')}
          </Text>
        </View>
      </View>
    ));
  };

  const handleDeletePet = async () => {
    Alert.alert(
      'Evcil Hayvanı Sil',
      'Bu evcil hayvanı silmek istediğinizden emin misiniz?',
      [
        {
          text: 'İptal',
          style: 'cancel'
        },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);
              const response = await deletePet(petId);
              if (response.success) {
                Alert.alert('Başarılı', 'Evcil hayvan başarıyla silindi.', [
                  {
                    text: 'Tamam',
                    onPress: () => {
                      navigation.navigate('MainTabs', {
                        screen: 'Pets'
                      });
                    }
                  }
                ]);
              } else {
                throw new Error('Silme işlemi başarısız');
              }
            } catch (error) {
              Alert.alert('Hata', 'Evcil hayvan silinirken bir hata oluştu.');
            } finally {
              setIsLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleAgeUpdate = async () => {
    if (!petDetails || !tempAge.trim()) {
      Alert.alert('Hata', 'Lütfen geçerli bir yaş girin.');
      return;
    }

    const age = parseInt(tempAge);
    if (isNaN(age) || age < 0 || age > 30) {
      Alert.alert('Hata', 'Lütfen 0-30 arasında geçerli bir yaş girin.');
      return;
    }

    try {
      setIsLoading(true);
      
      // Sadece yaş alanını güncelle
      const response = await updatePetDetails(petId, { age });

      if (response.success) {
        setPetDetails(response.data);
        setShowAgeModal(false);
        setTempAge('');
        Alert.alert('Başarılı', 'Yaş güncellendi.');
      }
    } catch (error) {
      console.error('Yaş güncellenirken hata:', error);
      Alert.alert(
        'Hata',
        'Yaş güncellenirken bir hata oluştu. Lütfen tekrar deneyin.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const normalizeGender = (gender: string | undefined) => {
    if (!gender) return undefined;
    // API'den gelen 'kız' değerini 'kiz' olarak normalize et
    return gender.replace('ı', 'i');
  };

  if (isLoading || !petDetails) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Yükleniyor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pet Detayları</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content}>
        {/* Pet Photo Section */}
        <View style={styles.photoSection}>
          <TouchableOpacity 
            style={[styles.petImageContainer, !petDetails?.photo_url && styles.placeholderContainer]}
            onPress={() => {
              if (isEditMode) {
                navigation.navigate('PetPhoto', {
                  isEditing: true,
                  petId: petId,
                  onUpdate: fetchPetDetails
                });
              } else if (petDetails?.photo_url) {
                setShowPhotoModal(true);
              }
            }}
          >
            {petDetails?.photo_url ? (
              <Image
                source={{ uri: petDetails.photo_url }}
                style={styles.petImage}
              />
            ) : (
              <View style={styles.placeholderContent}>
                <Ionicons name="paw-outline" size={60} color={COLORS.primary} />
                {isEditMode && <Text style={styles.changePhotoText}>Fotoğraf Ekle</Text>}
              </View>
            )}
            {isEditMode && (
              <View style={styles.editPhotoOverlay}>
                <Ionicons name="camera" size={24} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.petInfoContainer}>
            <TouchableOpacity 
              onPress={() => {
                if (isEditMode) {
                  navigation.navigate('PetName', {
                    isEditing: true,
                    petId: petId,
                    onUpdate: fetchPetDetails
                  });
                }
              }}
              disabled={!isEditMode}
            >
              <View style={styles.nameContainer}>
                <Text style={[styles.petName, isEditMode && styles.editableText]}>
                  {petDetails?.name}
                </Text>
                {isEditMode && (
                  <Ionicons 
                    name="create-outline" 
                    size={20} 
                    color={COLORS.primary} 
                    style={styles.editIcon}
                  />
                )}
              </View>
            </TouchableOpacity>

            <View style={styles.speciesInfoContainer}>
              <TouchableOpacity 
                onPress={() => {
                  if (isEditMode) {
                    navigation.navigate('PetSpecies', {
                      isEditing: true,
                      petId: petId,
                      onUpdate: fetchPetDetails
                    });
                  }
                }}
                disabled={!isEditMode}
                style={styles.speciesButton}
              >
                <View style={styles.mainSpeciesContainer}>
                  <Ionicons name="paw" size={20} color={COLORS.primary} />
                  <Text style={styles.mainSpeciesText}>
                    {petDetails?.species}
                  </Text>
                  {isEditMode && (
                    <Ionicons 
                      name="create-outline" 
                      size={16} 
                      color={COLORS.primary} 
                      style={styles.editIcon}
                    />
                  )}
                </View>
                {localDetails.subSpecies && (
                  <Text style={styles.subSpeciesText}>
                    {localDetails.subSpecies}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.statsContainer}>
              <TouchableOpacity 
                onPress={() => {
                  if (isEditMode) {
                    navigation.navigate('PetGender', {
                      isEditing: true,
                      petId: petId,
                      onUpdate: fetchPetDetails
                    });
                  }
                }}
                disabled={!isEditMode}
                style={styles.statButton}
              >
                <View style={styles.statIconContainer}>
                  <Ionicons 
                    name={genderOptions.find(g => g.id === normalizeGender(petDetails?.gender))?.icon || 'help-circle-outline'} 
                    size={24} 
                    color={COLORS.white}
                  />
                </View>
                <Text style={styles.statLabel}>Cinsiyet</Text>
                <Text style={[styles.statValue, isEditMode && styles.editableText]}>
                  {genderOptions.find(g => g.id === normalizeGender(petDetails?.gender))?.label || 'Belirtilmemiş'}
                </Text>
                {isEditMode && <Ionicons name="create-outline" size={16} color={COLORS.primary} style={styles.smallEditIcon} />}
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => {
                  if (isEditMode) {
                    navigation.navigate('PetAge', {
                      isEditing: true,
                      petId: petId,
                      onUpdate: fetchPetDetails
                    });
                  }
                }}
                disabled={!isEditMode}
                style={styles.statButton}
              >
                <View style={[styles.statIconContainer, { backgroundColor: COLORS.secondary }]}>
                  <Ionicons name="calendar-outline" size={24} color={COLORS.white} />
                </View>
                <Text style={styles.statLabel}>Yaş</Text>
                <Text style={[styles.statValue, isEditMode && styles.editableText]}>
                  {localDetails.birthDate 
                    ? `${calculateAge(localDetails.birthDate)} yaş`
                    : `${petDetails?.age || 0} yaş`}
                </Text>
                {isEditMode && <Ionicons name="create-outline" size={16} color={COLORS.primary} style={styles.smallEditIcon} />}
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Notlar Bölümü */}
        <View style={styles.notesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Notlar</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => setShowNoteModal(true)}
            >
              <Ionicons name="add-circle" size={24} color={COLORS.primary} />
              <Text style={styles.addButtonText}>Not Ekle</Text>
            </TouchableOpacity>
          </View>
          {renderNotes()}
          {(!petDetails.allergies && !petDetails.health_info && !petDetails.general_info) && (
            <View style={styles.emptyNotesContainer}>
              <Ionicons name="document-text-outline" size={48} color={COLORS.textLight} />
              <Text style={styles.emptyNotesText}>Henüz not eklenmemiş</Text>
            </View>
          )}
        </View>

        {/* Randevular Bölümü */}
        <View style={[styles.section, styles.lastSection]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Veteriner Randevuları</Text>
            <TouchableOpacity style={styles.addButton}>
              <Ionicons name="add-circle" size={24} color={COLORS.primary} />
              <Text style={styles.addButtonText}>Randevu Ekle</Text>
            </TouchableOpacity>
          </View>
          {appointments.length > 0 ? (
            appointments.map(appointment => (
              <View key={appointment.id} style={styles.appointmentCard}>
                <View style={styles.appointmentInfo}>
                  <Text style={styles.doctorName}>Dr. {appointment.doctor}</Text>
                  <Text style={styles.appointmentDate}>
                    <Ionicons name="calendar-outline" size={16} color={COLORS.textLight} /> {appointment.date}
                  </Text>
                  <Text style={styles.appointmentTime}>
                    <Ionicons name="time-outline" size={16} color={COLORS.textLight} /> {appointment.time}
                  </Text>
                </View>
                <TouchableOpacity style={styles.editAppointmentButton}>
                  <Ionicons name="create-outline" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <View style={styles.emptyNotesContainer}>
              <Ionicons name="calendar-outline" size={48} color={COLORS.textLight} />
              <Text style={styles.emptyNotesText}>Henüz randevu eklenmemiş</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Alt Butonlar */}
      <View style={styles.bottomButtons}>
        <TouchableOpacity 
          style={[styles.bottomButton, styles.editButton]}
          onPress={() => {
            if (isEditMode) {
              handleSaveChanges();
            } else {
              setIsEditMode(true);
            }
          }}
        >
          <Ionicons 
            name={isEditMode ? "checkmark" : "create-outline"} 
            size={24} 
            color="#FFFFFF" 
          />
          <Text style={styles.bottomButtonText}>
            {isEditMode ? "Kaydet" : "Düzenle"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.bottomButton, styles.deleteButton]}
          onPress={handleDeletePet}
        >
          <Ionicons name="trash-outline" size={24} color="#FFFFFF" />
          <Text style={styles.bottomButtonText}>Sil</Text>
        </TouchableOpacity>
      </View>

      {/* Loading Indicator */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      {/* Not Ekleme Modalı */}
      <Modal
        visible={showNoteModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Yeni Not Ekle</Text>
              <TouchableOpacity onPress={() => setShowNoteModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.noteTypeContainer}>
              <TouchableOpacity
                style={[
                  styles.noteTypeButton,
                  selectedNoteType === 'general' && styles.selectedNoteType
                ]}
                onPress={() => setSelectedNoteType('general')}
              >
                <Ionicons name="document-text-outline" size={24} color={selectedNoteType === 'general' ? COLORS.primary : COLORS.text} />
                <Text style={[
                  styles.noteTypeText,
                  selectedNoteType === 'general' && styles.selectedNoteTypeText
                ]}>Genel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.noteTypeButton,
                  selectedNoteType === 'medical' && styles.selectedNoteType
                ]}
                onPress={() => setSelectedNoteType('medical')}
              >
                <Ionicons name="medical-outline" size={24} color={selectedNoteType === 'medical' ? COLORS.primary : COLORS.text} />
                <Text style={[
                  styles.noteTypeText,
                  selectedNoteType === 'medical' && styles.selectedNoteTypeText
                ]}>Sağlık</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.noteTypeButton,
                  selectedNoteType === 'allergy' && styles.selectedNoteType
                ]}
                onPress={() => setSelectedNoteType('allergy')}
              >
                <Ionicons name="alert-circle-outline" size={24} color={selectedNoteType === 'allergy' ? COLORS.primary : COLORS.text} />
                <Text style={[
                  styles.noteTypeText,
                  selectedNoteType === 'allergy' && styles.selectedNoteTypeText
                ]}>Alerji</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.noteInput}
              placeholder="Notunuzu yazın..."
              multiline
              value={newNote}
              onChangeText={setNewNote}
            />

            <TouchableOpacity 
              style={[styles.addButton, !newNote.trim() && styles.addButtonDisabled]}
              onPress={handleAddNote}
              disabled={!newNote.trim()}
            >
              <Text style={styles.addButtonText}>Ekle</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Yaş Güncelleme Modalı */}
      <Modal
        visible={showAgeModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yaş Güncelle</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Yeni yaş girin"
              value={tempAge}
              onChangeText={setTempAge}
              keyboardType="numeric"
              placeholderTextColor="#999999"
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAgeModal(false);
                  setTempAge('');
                }}
              >
                <Text style={styles.cancelButtonText}>İptal</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton, !tempAge.trim() && styles.confirmButtonDisabled]}
                onPress={handleAgeUpdate}
                disabled={!tempAge.trim()}
              >
                <Text style={styles.confirmButtonText}>Güncelle</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Fotoğraf Modalı */}
      <Modal
        visible={showPhotoModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPhotoModal(false)}
      >
        <TouchableOpacity 
          style={styles.photoModalContainer} 
          activeOpacity={1} 
          onPress={() => setShowPhotoModal(false)}
        >
          <View style={styles.photoModalContent}>
            <Image
              source={{ uri: petDetails?.photo_url }}
              style={styles.enlargedPhoto}
              resizeMode="contain"
            />
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowPhotoModal(false)}
            >
              <Ionicons name="close-circle" size={32} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 48 : 16,
    paddingBottom: 16,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)'
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text
  },
  headerRight: {
    width: 40
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -20,
  },
  photoSection: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    margin: 16,
    padding: 20,
    ...SHADOWS.medium,
  },
  petImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    overflow: 'hidden',
    marginBottom: 20,
    backgroundColor: COLORS.background,
    ...SHADOWS.medium,
  },
  petImage: {
    width: '100%',
    height: '100%',
  },
  placeholderContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,182,155,0.1)',
  },
  petInfoContainer: {
    alignItems: 'center',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  petName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  speciesInfoContainer: {
    width: '100%',
    marginBottom: 20,
  },
  speciesButton: {
    backgroundColor: 'rgba(0,182,155,0.1)',
    borderRadius: 12,
    padding: 12,
  },
  mainSpeciesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  mainSpeciesText: {
    fontSize: 18,
    color: COLORS.primary,
    fontWeight: '600',
    marginLeft: 8,
  },
  subSpeciesText: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 8,
  },
  statButton: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  editableText: {
    color: COLORS.primary,
  },
  smallEditIcon: {
    marginLeft: 4,
    marginTop: 2,
  },
  editIcon: {
    marginLeft: 8,
  },
  notesSection: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  addButtonText: {
    color: COLORS.primary,
    marginLeft: 4,
    fontWeight: '500',
  },
  noteCard: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4
      },
      android: {
        elevation: 2
      }
    })
  },
  noteIcon: {
    marginRight: 8
  },
  noteContent: {
    flex: 1
  },
  noteText: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 4
  },
  noteDate: {
    fontSize: 12,
    color: COLORS.textLight
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    minHeight: '50%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  noteTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  noteTypeButton: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    marginHorizontal: 4,
  },
  selectedNoteType: {
    backgroundColor: COLORS.primary + '20',
  },
  noteTypeText: {
    marginTop: 4,
    fontSize: 14,
    color: COLORS.text,
  },
  selectedNoteTypeText: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  noteInput: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    minHeight: 120,
    textAlignVertical: 'top',
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 20,
  },
  addButtonDisabled: {
    opacity: 0.7,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  appointmentCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appointmentInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
  },
  appointmentDate: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 4,
  },
  appointmentTime: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  editText: {
    color: COLORS.primary,
    fontSize: 14,
  },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    fontSize: 16,
    color: COLORS.text,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: COLORS.textLight,
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
  },
  confirmButtonDisabled: {
    opacity: 0.7,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  optionsContainer: {
    width: '100%',
    marginBottom: 20,
  },
  optionButton: {
    padding: 15,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    marginBottom: 10,
  },
  selectedOption: {
    backgroundColor: COLORS.primary + '20',
  },
  optionText: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: 'center',
  },
  selectedOptionText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background
  },
  emptyNotesContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginTop: 16,
  },
  emptyNotesText: {
    color: COLORS.textLight,
    marginTop: 8,
    fontSize: 16,
  },
  editAppointmentButton: {
    padding: 8,
  },
  editPhotoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60
  },
  lastSection: {
    marginBottom: 100 // Alt butonlar için boşluk
  },
  bottomButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    ...Platform.select({
      ios: {
        paddingBottom: 34 // iOS için safe area
      }
    })
  },
  bottomButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    marginHorizontal: 8
  },
  bottomButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8
  },
  editButton: {
    backgroundColor: COLORS.primary
  },
  deleteButton: {
    backgroundColor: COLORS.danger
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.8)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  placeholderContainer: {
    backgroundColor: 'rgba(0,182,155,0.1)',
  },
  changePhotoText: {
    color: COLORS.primary,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoModalContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  enlargedPhoto: {
    width: '90%',
    height: '90%',
    borderRadius: 20,
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    padding: 10,
  },
});

export default PetDetailsScreen; 