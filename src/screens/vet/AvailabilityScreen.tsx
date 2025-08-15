import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Animated,
  Modal,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

interface TimeRange {
  start: string;
  end: string;
}

interface DaySchedule {
  day: string;
  dayName: string;
  shortName: string;
  isWorking: boolean;
  timeRanges: TimeRange[];
  isToday: boolean;
}

const AvailabilityScreen = () => {
  const navigation = useNavigation();
  const [schedules, setSchedules] = useState<DaySchedule[]>([]);
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [editingRangeIndex, setEditingRangeIndex] = useState<number>(-1);
  const [slideAnim] = useState(new Animated.Value(0));

  const days = [
    { day: 'monday', dayName: 'Pazartesi', shortName: 'Pzt' },
    { day: 'tuesday', dayName: 'Salı', shortName: 'Sal' },
    { day: 'wednesday', dayName: 'Çarşamba', shortName: 'Çar' },
    { day: 'thursday', dayName: 'Perşembe', shortName: 'Per' },
    { day: 'friday', dayName: 'Cuma', shortName: 'Cum' },
    { day: 'saturday', dayName: 'Cumartesi', shortName: 'Cmt' },
    { day: 'sunday', dayName: 'Pazar', shortName: 'Paz' },
  ];

  useEffect(() => {
    initializeSchedules();
    animateSlide();
  }, []);

  const animateSlide = () => {
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 50,
      friction: 7
    }).start();
  };

  const initializeSchedules = () => {
    const today = new Date().getDay();
    const initialSchedules = days.map(({ day, dayName, shortName }, index) => ({
      day,
      dayName,
      shortName,
      isWorking: day !== 'sunday',
      timeRanges: day !== 'sunday' ? [{ start: '09:00', end: '18:00' }] : [],
      isToday: index === (today + 6) % 7 // JavaScript'te Pazar = 0, bizim sistemde Pazartesi = 0
    }));
    setSchedules(initialSchedules);
  };

  const toggleWorkingDay = (dayIndex: number) => {
    const updatedSchedules = [...schedules];
    const day = updatedSchedules[dayIndex];
    
    if (day.isWorking) {
      // Çalışma gününü kapat
      day.isWorking = false;
      day.timeRanges = [];
    } else {
      // Çalışma gününü aç
      day.isWorking = true;
      day.timeRanges = [{ start: '09:00', end: '18:00' }];
    }
    
    setSchedules(updatedSchedules);
  };

  const addTimeRange = (dayIndex: number) => {
    const updatedSchedules = [...schedules];
    const newRange = { start: '10:00', end: '12:00' };
    updatedSchedules[dayIndex].timeRanges.push(newRange);
    setSchedules(updatedSchedules);
  };

  const removeTimeRange = (dayIndex: number, rangeIndex: number) => {
    const updatedSchedules = [...schedules];
    updatedSchedules[dayIndex].timeRanges.splice(rangeIndex, 1);
    setSchedules(updatedSchedules);
  };

  const updateTimeRange = (dayIndex: number, rangeIndex: number, field: 'start' | 'end', value: string) => {
    const updatedSchedules = [...schedules];
    updatedSchedules[dayIndex].timeRanges[rangeIndex][field] = value;
    setSchedules(updatedSchedules);
  };

  const saveSchedule = async () => {
    try {
      setIsLoading(true);
      console.log('Müsaitlik kaydediliyor:', schedules);
      
      // Simüle edilmiş API çağrısı
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      Alert.alert('✅ Başarılı', 'Müsaitlik durumu kaydedildi!');
    } catch (error) {
      Alert.alert('❌ Hata', 'Müsaitlik kaydedilirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const applyToAllWeekdays = () => {
    const updatedSchedules = [...schedules];
    const selectedDaySchedule = updatedSchedules[selectedDay];
    
    // Hafta içi günlere uygula (Pazartesi-Cuma)
    for (let i = 0; i < 5; i++) {
      updatedSchedules[i].isWorking = selectedDaySchedule.isWorking;
      updatedSchedules[i].timeRanges = [...selectedDaySchedule.timeRanges];
    }
    
    setSchedules(updatedSchedules);
    Alert.alert('✅ Uygulandı', 'Seçili günün ayarları hafta içi tüm günlere uygulandı.');
  };

  const getWorkingDaysCount = () => schedules.filter(day => day.isWorking).length;

  const getTotalWorkingHours = () => {
    return schedules.reduce((total, day) => {
      if (!day.isWorking) return total;
      return total + day.timeRanges.reduce((dayTotal, range) => {
        const start = parseInt(range.start.split(':')[0]);
        const end = parseInt(range.end.split(':')[0]);
        return dayTotal + (end - start);
      }, 0);
    }, 0);
  };

  const TimeRangeSelector = ({ range, onUpdate, onRemove }: {
    range: TimeRange;
    onUpdate: (field: 'start' | 'end', value: string) => void;
    onRemove: () => void;
  }) => (
    <View style={styles.timeRangeContainer}>
      <View style={styles.timeInputs}>
        <View style={styles.timeInput}>
          <Text style={styles.timeLabel}>Başlangıç</Text>
          <TouchableOpacity style={styles.timeButton}>
            <Text style={styles.timeText}>{range.start}</Text>
            <Ionicons name="time-outline" size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
        <View style={styles.timeSeparator}>
          <Text style={styles.separatorText}>-</Text>
        </View>
        <View style={styles.timeInput}>
          <Text style={styles.timeLabel}>Bitiş</Text>
          <TouchableOpacity style={styles.timeButton}>
            <Text style={styles.timeText}>{range.end}</Text>
            <Ionicons name="time-outline" size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity style={styles.removeButton} onPress={onRemove}>
        <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
      </TouchableOpacity>
    </View>
  );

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
            <Text style={styles.headerTitle}>Müsaitlik Yönetimi</Text>
            <Text style={styles.headerSubtitle}>Çalışma saatlerinizi ayarlayın</Text>
          </View>
          <TouchableOpacity style={styles.saveButton} onPress={saveSchedule}>
            <Ionicons name="checkmark" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Haftalık Takvim */}
        <View style={styles.calendarSection}>
          <Text style={styles.sectionTitle}>Haftalık Program</Text>
          <View style={styles.calendarGrid}>
            {schedules.map((day, index) => (
              <TouchableOpacity
                key={day.day}
                style={[
                  styles.calendarDay,
                  selectedDay === index && styles.selectedDay,
                  day.isToday && styles.todayDay
                ]}
                onPress={() => setSelectedDay(index)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.dayShortName,
                  selectedDay === index && styles.selectedDayText,
                  day.isToday && styles.todayText
                ]}>
                  {day.shortName}
                </Text>
                <View style={[
                  styles.dayIndicator,
                  day.isWorking && styles.workingIndicator,
                  selectedDay === index && styles.selectedIndicator
                ]}>
                  <Ionicons 
                    name={day.isWorking ? "checkmark" : "close"} 
                    size={12} 
                    color={day.isWorking ? "#FFF" : "#999"} 
                  />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Seçili Gün Detayları */}
        <Animated.View 
          style={[
            styles.selectedDaySection,
            {
              transform: [{
                translateY: slideAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, 0]
                })
              }],
              opacity: slideAnim
            }
          ]}
        >
          <View style={styles.selectedDayHeader}>
            <Text style={styles.selectedDayTitle}>
              {schedules[selectedDay]?.dayName}
            </Text>
            <TouchableOpacity 
              style={[
                styles.toggleButton,
                schedules[selectedDay]?.isWorking && styles.toggleButtonActive
              ]}
              onPress={() => toggleWorkingDay(selectedDay)}
            >
              <Text style={[
                styles.toggleButtonText,
                schedules[selectedDay]?.isWorking && styles.toggleButtonTextActive
              ]}>
                {schedules[selectedDay]?.isWorking ? 'Açık' : 'Kapalı'}
              </Text>
            </TouchableOpacity>
          </View>

          {schedules[selectedDay]?.isWorking && (
            <View style={styles.timeRangesSection}>
              <View style={styles.timeRangesHeader}>
                <Text style={styles.timeRangesTitle}>Çalışma Saatleri</Text>
                <TouchableOpacity 
                  style={styles.addButton}
                  onPress={() => addTimeRange(selectedDay)}
                >
                  <Ionicons name="add" size={20} color="#FFF" />
                </TouchableOpacity>
              </View>

              {schedules[selectedDay]?.timeRanges.map((range, rangeIndex) => (
                <TimeRangeSelector
                  key={rangeIndex}
                  range={range}
                  onUpdate={(field, value) => updateTimeRange(selectedDay, rangeIndex, field, value)}
                  onRemove={() => removeTimeRange(selectedDay, rangeIndex)}
                />
              ))}

              {schedules[selectedDay]?.timeRanges.length === 0 && (
                <View style={styles.emptyState}>
                  <Ionicons name="time-outline" size={48} color="#CCC" />
                  <Text style={styles.emptyStateText}>Henüz çalışma saati eklenmemiş</Text>
                  <TouchableOpacity 
                    style={styles.addFirstButton}
                    onPress={() => addTimeRange(selectedDay)}
                  >
                    <Text style={styles.addFirstButtonText}>İlk Saati Ekle</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* Hızlı Ayarlar */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickActionButton} onPress={applyToAllWeekdays}>
              <Ionicons name="copy-outline" size={20} color={COLORS.primary} />
              <Text style={styles.quickActionText}>Hafta İçine Uygula</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* İstatistikler */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Özet</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="calendar-outline" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>{getWorkingDaysCount()}</Text>
              <Text style={styles.statLabel}>Çalışma Günü</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="time-outline" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>{getTotalWorkingHours()}</Text>
              <Text style={styles.statLabel}>Toplam Saat</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="trending-up-outline" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>
                {schedules.filter(day => day.isWorking).length > 0 ? 
                  Math.round((getWorkingDaysCount() / 7) * 100) : 0}%
              </Text>
              <Text style={styles.statLabel}>Doluluk Oranı</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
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
  saveButton: {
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
  calendarSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  calendarGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 8,
    elevation: 2,
  },
  calendarDay: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 2,
  },
  selectedDay: {
    backgroundColor: COLORS.primary,
  },
  todayDay: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  dayShortName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  selectedDayText: {
    color: '#FFF',
  },
  todayText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  dayIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  workingIndicator: {
    backgroundColor: COLORS.primary,
  },
  selectedIndicator: {
    backgroundColor: '#FFF',
  },
  selectedDaySection: {
    margin: 20,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  selectedDayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  selectedDayTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  toggleButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
  },
  toggleButtonActive: {
    backgroundColor: COLORS.primary,
  },
  toggleButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  toggleButtonTextActive: {
    color: '#FFF',
  },
  timeRangesSection: {
    marginBottom: 20,
  },
  timeRangesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeRangesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  timeInputs: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeInput: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  timeButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  timeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  timeSeparator: {
    paddingHorizontal: 8,
  },
  separatorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
    marginBottom: 16,
  },
  addFirstButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addFirstButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  quickActions: {
    marginTop: 16,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F9FA',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    gap: 8,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.primary,
  },
  statsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    minHeight: '60%',
  },
});

export default AvailabilityScreen;
