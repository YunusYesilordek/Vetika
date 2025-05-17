import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT_STYLES } from '../constants/theme';

const SettingsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ayarlar</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },
  title: {
    ...FONT_STYLES.h1,
    color: COLORS.text,
    marginBottom: 16,
  },
});

export default SettingsScreen; 