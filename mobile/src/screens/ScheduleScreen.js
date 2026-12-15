import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import apiClient from '../api/client';
import { COLORS, RADIUS, SHADOWS } from '../theme';
import { getScheduleTimeLabel } from '../utils/format';

export default function ScheduleScreen({ route, navigation }) {
  const [activeTab, setActiveTab] = useState(route?.params?.tab === 'courses' ? 'courses' : 'schedules');
  const [schedules, setSchedules] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (route?.params?.tab === 'courses') {
      setActiveTab('courses');
    }
  }, [route?.params?.tab]);

  const loadData = useCallback(async () => {
    try {
      const [schRes, dashRes] = await Promise.all([
        apiClient.get('/student/schedules'),
        apiClient.get('/student/dashboard'),
      ]);
      setSchedules(schRes.data || []);
      setCourses(dashRes.data?.enrolledCourses || []);
    } catch {
      // Keep current list on transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function onRefresh() {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Lịch học & Lớp học phần</Text>
        <View style={styles.segment}>
          <TouchableOpacity
            style={[styles.segBtn, activeTab === 'schedules' && styles.segBtnActive]}
            onPress={() => setActiveTab('schedules')}
          >
            <Text style={[styles.segText, activeTab === 'schedules' && styles.segTextActive]}>
              Lịch học & Thi
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segBtn, activeTab === 'courses' && styles.segBtnActive]}
            onPress={() => setActiveTab('courses')}
          >
            <Text style={[styles.segText, activeTab === 'courses' && styles.segTextActive]}>
              Lớp học phần ({courses.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : activeTab === 'schedules' ? (
        <FlatList
          data={schedules}
          keyExtractor={(item, idx) => `${item.courseClassId}_${item.sessionDate}_${item.fromPeriod}_${idx}`}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="calendar-outline" size={34} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>Chưa có lịch học hoặc lịch thi nào.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const badge = getScheduleTimeLabel(item.timeStatus);
            return (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={[styles.pill, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.pillText, { color: badge.color }]}>{badge.text}</Text>
                  </View>
                  <Text style={styles.dateText}>{item.dateFormatted}</Text>
                </View>
                <Text style={styles.courseTitle}>{item.subjectName}</Text>
                <Text style={styles.subText}>
                  {item.courseClassCode} • Tiết {item.fromPeriod}–{item.toPeriod} ({item.startTime} – {item.endTime})
                </Text>
                <View style={styles.footerRow}>
                  <Text style={styles.metaText}>
                    <Ionicons name="location-outline" size={13} color={COLORS.primary} />{' '}
                    {item.building ? `${item.building} - ` : ''}Phòng {item.room}
                  </Text>
                  <Text style={styles.metaText}>GV: {item.lecturerName}</Text>
                </View>
                {item.timeStatus === 'ongoing' ? (
                  <TouchableOpacity
                    style={styles.qrSmallBtn}
                    onPress={() => navigation.navigate('QrScan')}
                  >
                    <Ionicons name="qr-code-outline" size={16} color="#FFFFFF" />
                    <Text style={styles.qrSmallBtnText}>Quét QR điểm danh</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            );
          }}
        />
      ) : (
        <FlatList
          data={courses}
          keyExtractor={(item) => String(item.courseClassId)}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="book-outline" size={34} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>Bạn chưa tham gia lớp học phần nào.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={[styles.pill, { backgroundColor: COLORS.primarySoft }]}>
                  <Text style={[styles.pillText, { color: COLORS.primaryDark }]}>
                    {item.courseClassCode}
                  </Text>
                </View>
                <Text style={styles.dateText}>
                  Có mặt: {item.presentCount}/{item.conductedCount} buổi
                </Text>
              </View>
              <Text style={styles.courseTitle}>{item.subjectName}</Text>
              <Text style={styles.subText}>Giảng viên: {item.lecturerName}</Text>
            </View>
          )}
        />
      )}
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
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: COLORS.surface,
    ...SHADOWS.card,
  },
  segText: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted },
  segTextActive: { color: COLORS.primary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { padding: 16, paddingBottom: 28, gap: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill },
  pillText: { fontSize: 11, fontWeight: '700' },
  dateText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  courseTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  subText: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, flexWrap: 'wrap', gap: 6 },
  metaText: { fontSize: 12, color: COLORS.textMuted, fontWeight: '500' },
  qrSmallBtn: {
    marginTop: 12,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  qrSmallBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  emptyBox: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 14, color: COLORS.textMuted, marginTop: 10 },
});
