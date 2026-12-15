import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../theme';

export default function BrandLogo({ size = 56, showSubtitle = true }) {
  return (
    <View style={styles.container}>
      <View style={[styles.iconBox, { width: size, height: size, borderRadius: size * 0.3 }]}>
        <Ionicons name="school" size={size * 0.54} color="#FFFFFF" />
      </View>
      <Text style={styles.title}>UniStudent</Text>
      {showSubtitle ? (
        <Text style={styles.subtitle}>Cổng Sinh viên & Điểm danh thông minh</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  iconBox: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    ...SHADOWS.soft,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
});
