import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';

interface Note {
  id: string;
  date: string;
  text: string;
  type: 'general' | 'medical' | 'allergy';
}

interface Appointment {
  id: string;
  date: string;
  time: string;
  doctor: string;
}

// Geçici veri
const DUMMY_PET_DETAILS = {
  id: '1',
  name: 'Marshall',
  species: 'Köpek',
  subSpecies: 'Golden',
  birthDate: '24/09/22',
  gender: 'Erkek',
  weight: '26.2',
  weightDate: '12/08/23',
  photoUrl: null,
  appointments: [
    {
      id: '1',
      date: '20/08/23',
      time: '10:45',
      doctor: 'Leyla',
    },
  ],
  notes: [
    {
      id: '1',
      date: '19/05/23',
      text: 'Diyet maması alınacak! O başla...',
      type: 'general' as const,
    },
    {
      id: '2',
      date: '12/05/23',
      text: 'Pire tasması. Ve tedav...',
      type: 'medical' as const,
    },
  ],
};

const PetDetailsScreen = () => {
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [selectedNoteType, setSelectedNoteType] = useState<Note['type']>('general');
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedPet, setEditedPet] = useState(DUMMY_PET_DETAILS);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [showBirthDateModal, setShowBirthDateModal] = useState(false);
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [showSpeciesModal, setShowSpeciesModal] = useState(false);
  const [tempBirthDate, setTempBirthDate] = useState('');
  const [tempGender, setTempGender] = useState('');
  const [tempSpecies, setTempSpecies] = useState('');
  const [tempSubSpecies, setTempSubSpecies] = useState('');

  const genderOptions = [
    { id: 'male', label: 'Erkek' },
    { id: 'female', label: 'Dişi' },
    { id: 'unknown', label: 'Bilinmiyor' }
  ];

  const speciesOptions = [
    { id: 'cat', name: 'Kedi', hint: 'Örn: British Shorthair' },
    { id: 'dog', name: 'Köpek', hint: 'Örn: Golden' },
    { id: 'bird', name: 'Kuş', hint: 'Örn: Muhabbet Kuşu' },
    { id: 'other', name: 'Diğer', hint: 'Örn: Belçika Tavşanı' }
  ];

  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'PetDetails'>>();
  const { petId } = route.params;

  const handleSaveChanges = () => {
    // Backend bağlandığında burada API çağrısı yapılacak
    setIsEditMode(false);
    // Örnek: updatePet(petId, editedPet);
  };

  const handleWeightUpdate = () => {
    if (newWeight.trim()) {
      setEditedPet(prev => ({
        ...prev,
        weight: newWeight,
        weightDate: new Date().toLocaleDateString('tr-TR')
      }));
      setShowWeightModal(false);
      setNewWeight('');
    }
  };

  const handleAddNote = () => {
    if (newNote.trim()) {
      const note: Note = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString('tr-TR'),
        text: newNote.trim(),
        type: selectedNoteType
      };
      // Burada note'u kaydetme işlemi yapılacak
      setNewNote('');
      setShowNoteModal(false);
    }
  };

  const getNoteIcon = (type: Note['type']) => {
    switch (type) {
      case 'medical':
        return 'medical-outline';
      case 'allergy':
        return 'alert-circle-outline';
      default:
        return 'document-text-outline';
    }
  };

  const getNoteColor = (type: Note['type']) => {
    switch (type) {
      case 'medical':
        return '#4CAF50';
      case 'allergy':
        return '#F44336';
      default:
        return '#2196F3';
    }
  };

  const handleBirthDateUpdate = () => {
    if (tempBirthDate.trim()) {
      setEditedPet(prev => ({
        ...prev,
        birthDate: tempBirthDate
      }));
      setShowBirthDateModal(false);
      setTempBirthDate('');
    }
  };

  const handleGenderUpdate = (gender: string) => {
    setEditedPet(prev => ({
      ...prev,
      gender: gender
    }));
    setShowGenderModal(false);
  };

  const handleSpeciesUpdate = () => {
    if (tempSpecies && tempSubSpecies) {
      setEditedPet(prev => ({
        ...prev,
        species: tempSpecies,
        subSpecies: tempSubSpecies
      }));
      setShowSpeciesModal(false);
      setTempSpecies('');
      setTempSubSpecies('');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => {
            if (isEditMode) {
              // Düzenleme modundan çıkarken değişiklikleri iptal et
              setIsEditMode(false);
              setEditedPet(DUMMY_PET_DETAILS);
            } else {
              navigation.goBack();
            }
          }}
        >
          <Ionicons name={isEditMode ? "close" : "arrow-back"} size={24} color="#FFFFFF" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.editButton}
          onPress={() => {
            if (isEditMode) {
              handleSaveChanges();
            } else {
              setIsEditMode(true);
            }
          }}
        >
          <Ionicons name={isEditMode ? "checkmark" : "create-outline"} size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
      {/* Pet Photo */}
        <View style={styles.photoSection}>
          <TouchableOpacity 
            style={[styles.petImage, !editedPet.photoUrl && styles.placeholderContainer]}
            disabled={!isEditMode}
            onPress={() => {
              if (isEditMode) {
                // Fotoğraf seçme işlemi backend bağlandığında eklenecek
              }
            }}
          >
            {editedPet.photoUrl ? (
        <Image
                source={{ uri: editedPet.photoUrl }}
          style={styles.petImage}
        />
      ) : (
              <View style={styles.placeholderContainer}>
          <Ionicons name="paw-outline" size={60} color={COLORS.primary} />
                {isEditMode && <Text style={styles.changePhotoText}>Fotoğraf Değiştir</Text>}
        </View>
      )}
          </TouchableOpacity>
          <Text style={styles.petName}>{editedPet.name}</Text>
          <Text style={styles.petBreed}>{editedPet.species} ({editedPet.subSpecies})</Text>
          <Text style={styles.petAge}>{editedPet.gender} • {editedPet.birthDate} (11 ay)</Text>
        </View>

      {/* Bilgi Kartları */}
        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={24} color={COLORS.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Doğum Tarihi</Text>
                <TouchableOpacity 
                  disabled={!isEditMode}
                  onPress={() => isEditMode && setShowBirthDateModal(true)}
                >
                  <Text style={[styles.infoValue, isEditMode && styles.editableText]}>
                    {editedPet.birthDate}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="male-female-outline" size={24} color={COLORS.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Cinsiyet</Text>
                <TouchableOpacity 
                  disabled={!isEditMode}
                  onPress={() => isEditMode && setShowGenderModal(true)}
                >
                  <Text style={[styles.infoValue, isEditMode && styles.editableText]}>
                    {editedPet.gender}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="paw-outline" size={24} color={COLORS.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Tür</Text>
                <TouchableOpacity 
                  disabled={!isEditMode}
                  onPress={() => isEditMode && setShowSpeciesModal(true)}
                >
                  <Text style={[styles.infoValue, isEditMode && styles.editableText]}>
                    {editedPet.species} ({editedPet.subSpecies})
                  </Text>
                </TouchableOpacity>
              </View>
        </View>
        <View style={styles.infoRow}>
              <Ionicons name="scale-outline" size={24} color={COLORS.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Kilo</Text>
                <TouchableOpacity 
                  onPress={() => isEditMode && setShowWeightModal(true)}
                  disabled={!isEditMode}
                >
                  <Text style={[styles.infoValue, isEditMode && styles.editableText]}>
                    {editedPet.weight} kg ({editedPet.weightDate})
                  </Text>
          </TouchableOpacity>
              </View>
            </View>
        </View>
      </View>

      {/* Randevular */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Veteriner Randevuları</Text>
        {DUMMY_PET_DETAILS.appointments.map(appointment => (
          <View key={appointment.id} style={styles.appointmentCard}>
            <View style={styles.appointmentInfo}>
              <Text style={styles.doctorName}>Dr. {appointment.doctor}</Text>
              <Text style={styles.appointmentDate}>Tarih: {appointment.date}</Text>
              <Text style={styles.appointmentTime}>Saat: {appointment.time}</Text>
            </View>
            <TouchableOpacity style={styles.editButton}>
              <Text style={styles.editText}>düzenle</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

        {/* Notlar Bölümü */}
        <View style={styles.notesSection}>
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Notlar</Text>
            <TouchableOpacity 
              style={styles.addNoteButton}
              onPress={() => setShowNoteModal(true)}
            >
              <Ionicons name="add-circle" size={24} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {DUMMY_PET_DETAILS.notes.map((note) => (
            <View key={note.id} style={styles.noteCard}>
              <View style={[styles.noteIcon, { backgroundColor: getNoteColor(note.type) + '20' }]}>
                <Ionicons name={getNoteIcon(note.type)} size={24} color={getNoteColor(note.type)} />
              </View>
              <View style={styles.noteContent}>
                <Text style={styles.noteText}>{note.text}</Text>
                <Text style={styles.noteDate}>{note.date}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Kilo Güncelleme Modalı */}
      <Modal
        visible={showWeightModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yeni Kilo Girin</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Kilogram cinsinden giriniz"
              value={newWeight}
              onChangeText={setNewWeight}
              keyboardType="decimal-pad"
              placeholderTextColor="#999999"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowWeightModal(false);
                  setNewWeight('');
                }}
              >
                <Text style={styles.cancelButtonText}>İptal</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton, !newWeight && styles.confirmButtonDisabled]}
                onPress={handleWeightUpdate}
                disabled={!newWeight}
              >
                <Text style={styles.confirmButtonText}>Güncelle</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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

      {/* Doğum Tarihi Modalı */}
      <Modal
        visible={showBirthDateModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Doğum Tarihi</Text>
            
            <TextInput
              style={styles.input}
              placeholder="GG/AA/YY formatında giriniz"
              value={tempBirthDate}
              onChangeText={setTempBirthDate}
              placeholderTextColor="#999999"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowBirthDateModal(false);
                  setTempBirthDate('');
                }}
              >
                <Text style={styles.cancelButtonText}>İptal</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton, !tempBirthDate && styles.confirmButtonDisabled]}
                onPress={handleBirthDateUpdate}
                disabled={!tempBirthDate}
              >
                <Text style={styles.confirmButtonText}>Güncelle</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Cinsiyet Modalı */}
      <Modal
        visible={showGenderModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Cinsiyet Seçin</Text>
            
            <View style={styles.optionsContainer}>
              {genderOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionButton,
                    editedPet.gender === option.id && styles.selectedOption
                  ]}
                  onPress={() => handleGenderUpdate(option.id)}
                >
                  <Text style={[
                    styles.optionText,
                    editedPet.gender === option.id && styles.selectedOptionText
                  ]}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowGenderModal(false)}
            >
              <Text style={styles.cancelButtonText}>İptal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Tür Modalı */}
      <Modal
        visible={showSpeciesModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Tür Seçin</Text>
            
            <View style={styles.optionsContainer}>
              {speciesOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionButton,
                    tempSpecies === option.name && styles.selectedOption
                  ]}
                  onPress={() => setTempSpecies(option.name)}
                >
                  <Text style={[
                    styles.optionText,
                    tempSpecies === option.name && styles.selectedOptionText
                  ]}>{option.name}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder={speciesOptions.find(opt => opt.name === tempSpecies)?.hint || "Alt tür giriniz"}
              value={tempSubSpecies}
              onChangeText={setTempSubSpecies}
              placeholderTextColor="#999999"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowSpeciesModal(false);
                  setTempSpecies('');
                  setTempSubSpecies('');
                }}
              >
                <Text style={styles.cancelButtonText}>İptal</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.modalButton,
                  styles.confirmButton,
                  (!tempSpecies || !tempSubSpecies) && styles.confirmButtonDisabled
                ]}
                onPress={handleSpeciesUpdate}
                disabled={!tempSpecies || !tempSubSpecies}
              >
                <Text style={styles.confirmButtonText}>Güncelle</Text>
          </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      </View>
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
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: COLORS.primary,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -20,
  },
  photoSection: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  petImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
  },
  placeholderContainer: {
    backgroundColor: 'rgba(0,182,155,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  petName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  petBreed: {
    fontSize: 18,
    color: COLORS.text,
    marginBottom: 4,
  },
  petAge: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  infoSection: {
    paddingHorizontal: 20,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    ...SHADOWS.medium,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoContent: {
    marginLeft: 16,
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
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
  addNoteButton: {
    padding: 4,
  },
  noteCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.light,
  },
  noteIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  noteContent: {
    flex: 1,
  },
  noteText: {
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 4,
  },
  noteDate: {
    fontSize: 14,
    color: COLORS.textLight,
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
  addButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonDisabled: {
    opacity: 0.7,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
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
  editableText: {
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
  changePhotoText: {
    color: COLORS.primary,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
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
});

export default PetDetailsScreen; 