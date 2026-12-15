import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../theme';

export default function UtilitiesScreen({ route }) {
  const [section, setSection] = useState(route?.params?.section === 'market' ? 'market' : 'lost-found');

  useEffect(() => {
    if (route?.params?.section) {
      setSection(route.params.section);
    }
  }, [route?.params?.section]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tiện ích Sinh viên</Text>
        <View style={styles.segment}>
          <TouchableOpacity
            style={[styles.segBtn, section === 'lost-found' && styles.segBtnActive]}
            onPress={() => setSection('lost-found')}
          >
            <Text style={[styles.segText, section === 'lost-found' && styles.segTextActive]}>
              Tìm đồ thất lạc
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segBtn, section === 'market' && styles.segBtnActive]}
            onPress={() => setSection('market')}
          >
            <Text style={[styles.segText, section === 'market' && styles.segTextActive]}>
              Chợ sinh viên
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.iconWrap}>
            <Ionicons
              name={section === 'lost-found' ? 'search-outline' : 'storefront-outline'}
              size={30}
              color={COLORS.primary}
            />
          </View>
          <Text style={styles.title}>
            {section === 'lost-found' ? 'Tìm đồ thất lạc nội bộ' : 'Chợ sinh viên nội bộ'}
          </Text>
          <Text style={styles.desc}>
            {section === 'lost-found'
              ? 'Phân hệ đăng tin báo mất / nhặt được đồ vật và chờ Quản trị viên duyệt đang được chuẩn bị kết nối API đồng bộ với Web Admin.'
              : 'Phân hệ trao đổi giáo trình, đồ dùng học tập giữa sinh viên trong trường đã sẵn sàng giao diện để nối API ở giai đoạn tiếp theo.'}
          </Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Sẵn sàng kết nối API giai đoạn 2</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  segment: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 4,
    gap: 4,
  },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: RADIUS.sm, alignItems: 'center' },
  segBtnActive: { backgroundColor: COLORS.surface, ...SHADOWS.card },
  segText: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted },
  segTextActive: { color: COLORS.primary },
  content: { padding: 16 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 17, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  desc: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 16,
  },
  badge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
});
