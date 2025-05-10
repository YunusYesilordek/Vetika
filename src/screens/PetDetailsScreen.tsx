import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';

interface Note {
  id: string;
  date: string;
  text: string;
  type: 'general' | 'medical';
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
  birthDate: '24/09/22',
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
      text: 'Buy dietary food! He sta...',
      type: 'general' as const,
    },
    {
      id: '2',
      date: '12/05/23',
      text: 'Anti-flea collar. And t...',
      type: 'medical' as const,
    },
  ],
};

const PetDetailsScreen = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'PetDetails'>>();
  const petId = route.params.petId;
  
  // Gerçek uygulamada bu veriyi bir API'dan veya veritabanından alacaksınız
  const petDetails = DUMMY_PET_DETAILS; // Şimdilik dummy veriyi kullanıyoruz
  
  const renderNote = (note: Note) => (
    <TouchableOpacity key={note.id} style={styles.noteItem}>
      <Text style={styles.noteDate}>{note.date}</Text>
      <Text style={styles.noteText}>{note.text}</Text>
      <Ionicons name="chevron-forward" size={20} color={COLORS.text} />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Pet Photo */}
      {DUMMY_PET_DETAILS.photoUrl ? (
        <Image
          source={{ uri: DUMMY_PET_DETAILS.photoUrl }}
          style={styles.petImage}
        />
      ) : (
        <View style={[styles.petImage, styles.placeholderContainer]}>
          <Ionicons name="paw-outline" size={60} color={COLORS.primary} />
        </View>
      )}

      {/* Pet Name */}
      <Text style={styles.petName}>{DUMMY_PET_DETAILS.name}</Text>

      {/* Info Cards */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
          <Text style={styles.infoText}>{DUMMY_PET_DETAILS.birthDate} (11 months)</Text>
          <TouchableOpacity>
            <Text style={styles.editText}>...</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="scale-outline" size={20} color={COLORS.primary} />
          <Text style={styles.infoText}>{DUMMY_PET_DETAILS.weight}kg ({DUMMY_PET_DETAILS.weightDate})</Text>
          <TouchableOpacity>
            <Text style={styles.editText}>...</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Appointments */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Doctor's appointment</Text>
        {DUMMY_PET_DETAILS.appointments.map(appointment => (
          <View key={appointment.id} style={styles.appointmentCard}>
            <View style={styles.appointmentInfo}>
              <Text style={styles.doctorName}>Dr. {appointment.doctor}</Text>
              <Text style={styles.appointmentDate}>Date: {appointment.date}</Text>
              <Text style={styles.appointmentTime}>Time: {appointment.time}</Text>
            </View>
            <TouchableOpacity style={styles.editButton}>
              <Text style={styles.editText}>edit</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Notes */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <TouchableOpacity style={styles.addNoteButton}>
            <Ionicons name="add" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
        {DUMMY_PET_DETAILS.notes.map(renderNote)}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  petImage: {
    width: '100%',
    height: 250,
    backgroundColor: COLORS.background,
  },
  placeholderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  petName: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 16,
    color: COLORS.text,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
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
  editButton: {
    padding: 8,
  },
  editText: {
    color: COLORS.primary,
    fontSize: 14,
  },
  addNoteButton: {
    padding: 4,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  noteDate: {
    width: 80,
    fontSize: 14,
    color: COLORS.textLight,
  },
  noteText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    marginRight: 8,
  },
});

export default PetDetailsScreen; 