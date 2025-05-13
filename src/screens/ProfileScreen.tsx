import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Platform,
  ImageStyle,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES } from '../constants/theme';
import * as ImagePicker from 'expo-image-picker';

const { width } = Dimensions.get('window');

const ProfileOption = ({ 
  icon, 
  title, 
  onPress 
}: { 
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  onPress: () => void;
}) => (
  <TouchableOpacity style={styles.optionButton} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.optionIconContainer}>
      <Ionicons name={icon} size={22} color={COLORS.primary} />
    </View>
    <View style={styles.optionTextContainer}>
      <Text style={styles.optionTitle}>{title}</Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
  </TouchableOpacity>
);

const ProfileScreen = () => {
  const { logout, user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profil Başlığı */}
        <View style={styles.header}>
          <View style={styles.profileImageContainer}>
            <Image
              source={{ uri: 'https://raw.githubusercontent.com/yunusemreyakisan/vetika-app/main/assets/avatar.png' }}
              style={styles.profileImage as ImageStyle}
            />
            <TouchableOpacity style={styles.editImageButton}>
              <Ionicons name="camera" size={18} color={COLORS.white} />
            </TouchableOpacity>
          </View>
          <Text style={styles.name}>{user?.name || "İsimsiz Kullanıcı"}</Text>
          <Text style={styles.email}>{user?.email || "email@example.com"}</Text>
        </View>

        {/* Seçenekler */}
        <View style={styles.optionsContainer}>
          <ProfileOption
            icon="calendar"
            title="Randevularım"
            onPress={() => {}}
          />
          <ProfileOption
            icon="notifications"
            title="Bildirimler"
            onPress={() => {}}
          />
          <ProfileOption
            icon="shield-checkmark"
            title="Hesap ve Gizlilik"
            onPress={() => {}}
          />
          <ProfileOption
            icon="log-out"
            title="Çıkış Yap"
            onPress={handleLogout}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>VetHub ile sağlıklı günler!</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    paddingVertical: SIZES.extraLarge,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: SIZES.medium,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: COLORS.white,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  editImageButton: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  name: {
    fontSize: SIZES.extraLarge,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SIZES.base / 2,
  },
  email: {
    fontSize: SIZES.medium,
    color: COLORS.textLight,
    marginBottom: SIZES.large,
  },
  optionsContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    marginHorizontal: SIZES.medium,
    padding: SIZES.medium,
    marginTop: SIZES.medium,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.medium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  optionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.medium,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: SIZES.medium,
    fontWeight: '600',
    color: COLORS.text,
  },
  footer: {
    alignItems: 'center',
    padding: SIZES.large,
  },
  footerText: {
    fontSize: SIZES.small,
    color: COLORS.textLight,
    fontStyle: 'italic',
  },
});

export default ProfileScreen; 