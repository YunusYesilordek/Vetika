import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StatusBar,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../constants/theme';
import { format, addDays, eachDayOfInterval } from 'date-fns';
import { tr } from 'date-fns/locale';

// Mock randevular
const mockAppointments = [
  {
    id: '1',
    petName: 'Pamuk',
    ownerName: 'Ahmet Yılmaz',
    time: '09:30',
    date: '2024-03-20',
    type: 'Aşı',
    status: 'pending',
    notes: 'Yıllık aşı kontrolü',
  },
  {
    id: '2',
    petName: 'Karamel',
    ownerName: 'Ayşe Demir',
    time: '10:15',
    date: '2024-03-20',
    type: 'Kontrol',
    status: 'confirmed',
    notes: 'Genel sağlık kontrolü',
  },
  {
    id: '3',
    petName: 'Boncuk',
    ownerName: 'Mehmet Kaya',
    time: '11:00',
    date: '2024-03-20',
    type: 'Ameliyat',
    status: 'completed',
    notes: 'Diş temizliği',
  },
];

const AppointmentManagement = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Gelecek 7 günü hesapla
  const dateRange = eachDayOfInterval({
    start: new Date(),
    end: addDays(new Date(), 6)
  });

  // Randevuları filtrele
  const filteredAppointments = mockAppointments.filter(appointment => {
    const matchesSearch = 
      appointment.petName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      appointment.ownerName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = 
      selectedStatus === 'all' || appointment.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  // Tarih render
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

  // Randevu kartı render
  const renderAppointmentCard = ({ item }: { item: typeof mockAppointments[0] }) => (
    <View style={styles.appointmentCard}>
      <View style={styles.appointmentHeader}>
        <View style={styles.timeContainer}>
          <Ionicons name="time-outline" size={20} color={COLORS.primary} />
          <Text style={styles.timeText}>{item.time}</Text>
        </View>
        <View style={[
          styles.statusBadge,
          { backgroundColor: 
            item.status === 'confirmed' ? COLORS.success :
            item.status === 'pending' ? COLORS.warning :
            COLORS.textLight
          }
        ]}>
          <Text style={styles.statusText}>
            {item.status === 'confirmed' ? 'Onaylandı' :
             item.status === 'pending' ? 'Bekliyor' :
             'Tamamlandı'}
          </Text>
        </View>
      </View>

      <View style={styles.appointmentContent}>
        <View style={styles.infoRow}>
          <Ionicons name="paw-outline" size={20} color={COLORS.text} />
          <Text style={styles.infoText}>{item.petName}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={20} color={COLORS.text} />
          <Text style={styles.infoText}>{item.ownerName}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="medical-outline" size={20} color={COLORS.text} />
          <Text style={styles.infoText}>{item.type}</Text>
        </View>

        {item.notes && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesText}>{item.notes}</Text>
          </View>
        )}
      </View>

      <View style={styles.actionButtons}>
        {item.status === 'pending' && (
          <>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: COLORS.success }]}
              onPress={() => {/* Onayla işlemi */}}
            >
              <Ionicons name="checkmark-outline" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Onayla</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: COLORS.error }]}
              onPress={() => {/* İptal et işlemi */}}
            >
              <Ionicons name="close-outline" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>İptal Et</Text>
            </TouchableOpacity>
          </>
        )}
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: COLORS.primary }]}
          onPress={() => {/* Detay görüntüle */}}
        >
          <Ionicons name="eye-outline" size={20} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Detay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Randevu Yönetimi</Text>
      </View>

      {/* Arama ve Filtreleme */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Hasta veya sahip ara..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={COLORS.textLight}
          />
        </View>
      </View>

      {/* Durum Filtreleri */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedStatus === 'all' && styles.filterButtonActive
            ]}
            onPress={() => setSelectedStatus('all')}
          >
            <Text style={[
              styles.filterButtonText,
              selectedStatus === 'all' && styles.filterButtonTextActive
            ]}>Tümü</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedStatus === 'pending' && styles.filterButtonActive
            ]}
            onPress={() => setSelectedStatus('pending')}
          >
            <Text style={[
              styles.filterButtonText,
              selectedStatus === 'pending' && styles.filterButtonTextActive
            ]}>Bekleyenler</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedStatus === 'confirmed' && styles.filterButtonActive
            ]}
            onPress={() => setSelectedStatus('confirmed')}
          >
            <Text style={[
              styles.filterButtonText,
              selectedStatus === 'confirmed' && styles.filterButtonTextActive
            ]}>Onaylananlar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedStatus === 'completed' && styles.filterButtonActive
            ]}
            onPress={() => setSelectedStatus('completed')}
          >
            <Text style={[
              styles.filterButtonText,
              selectedStatus === 'completed' && styles.filterButtonTextActive
            ]}>Tamamlananlar</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Tarih Seçici */}
      <View style={styles.datePickerContainer}>
        <FlatList
          data={dateRange}
          renderItem={renderDateItem}
          keyExtractor={(item) => format(item, 'yyyy-MM-dd')}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>

      {/* Randevu Listesi */}
      <ScrollView style={styles.appointmentsList}>
        {filteredAppointments.map((appointment) => (
          <React.Fragment key={appointment.id}>
            {renderAppointmentCard({ item: appointment })}
          </React.Fragment>
        ))}
      </ScrollView>

      {/* Yeni Randevu Ekleme Butonu */}
      <TouchableOpacity style={styles.addButton}>
        <Ionicons name="add" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 16,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  searchContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: COLORS.text,
  },
  filterContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: COLORS.card,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterButtonText: {
    color: COLORS.text,
    fontSize: 14,
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  datePickerContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dateItem: {
    width: 60,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    marginRight: 8,
    backgroundColor: COLORS.card,
  },
  selectedDateItem: {
    backgroundColor: COLORS.primary,
  },
  dayName: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 4,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  selectedDateText: {
    color: '#FFFFFF',
  },
  appointmentsList: {
    flex: 1,
    padding: 16,
  },
  appointmentCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...SHADOWS.medium,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  appointmentContent: {
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    marginLeft: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  notesContainer: {
    backgroundColor: COLORS.primaryLight,
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  notesText: {
    fontSize: 14,
    color: COLORS.text,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '500',
  },
  addButton: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.large,
  },
});

export default AppointmentManagement; 