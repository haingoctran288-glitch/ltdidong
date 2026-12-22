import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import apiClient, { resolveApiUrl, subscribeReconnect } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS } from '../theme';
import { getInitials, getRoleLabel, getScheduleTimeLabel, getStatusLabel, normalizeBuildingName } from '../utils/format';

export default function HomeScreen({ navigation }) {
  const { user, refreshProfile } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await apiClient.get('/student/dashboard');
      setDashboard(res.data);
    } catch {
      // Keep UI functional even if dashboard endpoint is temporarily unavailable
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    return subscribeReconnect(() => {
      loadDashboard();
    });
  }, [loadDashboard]);

  async function onRefresh() {
    setRefreshing(true);
    await resolveApiUrl(true);
    await Promise.all([refreshProfile().catch(() => {}), loadDashboard()]);
    setRefreshing(false);
  }

  const featuredSession =
    (dashboard?.todaySchedules && dashboard.todaySchedules[0]) ||
    (dashboard?.upcomingSchedules && dashboard.upcomingSchedules[0]) ||
    null;

  const sessionBadge = featuredSession ? getScheduleTimeLabel(featuredSession.timeStatus) : null;
  const classText = user?.administrativeClassCode || user?.studentClass || 'Chưa xếp lớp';
  const deptText = user?.departmentName || 'Chưa cập nhật Khoa';

  const quickActions = [
    {
      key: 'qr',
      title: 'Quét mã QR',
      subtitle: 'Điểm danh nhanh',
      icon: 'qr-code-outline',
      featured: true,
      onPress: () => navigation.navigate('QrScan'),
    },
    {
      key: 'schedule',
      title: 'Lịch học & thi',
      subtitle: 'Thời khóa biểu',
      icon: 'calendar-outline',
      onPress: () => navigation.navigate('Schedule'),
    },
    {
      key: 'courses',
      title: 'Lớp học phần',
      subtitle: `${dashboard?.enrolledCourseCount ?? 0} môn đang học`,
      icon: 'book-outline',
      onPress: () => navigation.navigate('Schedule', { tab: 'courses' }),
    },
    {
      key: 'lost',
      title: 'Tìm đồ thất lạc',
      subtitle: 'Báo mất / nhặt được',
      icon: 'search-outline',
      onPress: () => navigation.navigate('Utilities', { section: 'lost-found' }),
    },
    {
      key: 'market',
      title: 'Chợ sinh viên',
      subtitle: 'Trao đổi nội bộ',
      icon: 'storefront-outline',
      onPress: () => navigation.navigate('Utilities', { section: 'market' }),
    },
    {
      key: 'profile',
      title: 'Hồ sơ cá nhân',
      subtitle: 'Thông tin & tài khoản',
      icon: 'person-outline',
      onPress: () => navigation.navigate('Profile'),
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Welcome Header */}
        <View style={styles.headerCard}>
          <View style={styles.headerTopRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{getInitials(user?.fullName)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.greetingText}>Xin chào,</Text>
              <Text style={styles.nameText} numberOfLines={1}>
                {user?.fullName || 'Sinh viên UniStudent'}
              </Text>
              <View style={styles.badgeRow}>
                <View style={[styles.pillBadge, { backgroundColor: COLORS.primarySoft }]}>
                  <Text style={[styles.pillText, { color: COLORS.primaryDark }]}>
                    {getRoleLabel(user?.role)}
                  </Text>
                </View>
                <View style={[styles.pillBadge, { backgroundColor: COLORS.successSoft }]}>
                  <Text style={[styles.pillText, { color: COLORS.success }]}>
                    {getStatusLabel(user?.status)}
                  </Text>
                </View>
              </View>
            </View>
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={() =>
                Alert.alert(
                  'Thông báo mới nhất',
                  featuredSession
                    ? `Hôm nay bạn có buổi học ${featuredSession.subjectName} (${featuredSession.startTime} - ${featuredSession.endTime}) tại ${featuredSession.room}.`
                    : 'Chưa có thông báo mới từ nhà trường.'
                )
              }
            >
              <Ionicons name="notifications-outline" size={22} color={COLORS.text} />
              <View style={styles.bellDot} />
            </TouchableOpacity>
          </View>

          <View style={styles.metaStrip}>
            <Ionicons name="id-card-outline" size={15} color={COLORS.primary} />
            <Text style={styles.metaStripText} numberOfLines={1}>
              {user?.code || '--'} • {classText} • {deptText}
            </Text>
          </View>
        </View>

        {/* Today / Upcoming Schedule Card */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Lịch học hôm nay / sắp tới</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Schedule')}>
            <Text style={styles.sectionLink}>Xem tất cả</Text>
          </TouchableOpacity>
        </View>

        {featuredSession ? (
          <View style={styles.scheduleCard}>
            <View style={styles.scheduleTop}>
              <View style={[styles.pillBadge, { backgroundColor: sessionBadge.bg }]}>
                <Text style={[styles.pillText, { color: sessionBadge.color }]}>
                  {sessionBadge.text}
                </Text>
              </View>
              <Text style={styles.scheduleDate}>{featuredSession.dateFormatted}</Text>
            </View>

            <Text style={styles.scheduleCourse}>{featuredSession.subjectName}</Text>
            <Text style={styles.scheduleCode}>
              Lớp HP: {featuredSession.courseClassCode} • Tiết {featuredSession.fromPeriod}–{featuredSession.toPeriod} ({featuredSession.startTime} – {featuredSession.endTime})
            </Text>

            <View style={styles.scheduleMetaGrid}>
              <View style={styles.scheduleMetaItem}>
                <Ionicons name="location-outline" size={16} color={COLORS.primary} />
                <Text style={styles.scheduleMetaText}>
                  {featuredSession.building ? `${normalizeBuildingName(featuredSession.building)} - ` : ''}Phòng {featuredSession.room}
                </Text>
              </View>
              <View style={styles.scheduleMetaItem}>
                <Ionicons name="person-outline" size={16} color={COLORS.primary} />
                <Text style={styles.scheduleMetaText}>GV: {featuredSession.lecturerName}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.qrActionBtn}
              onPress={() => navigation.navigate('QrScan')}
              activeOpacity={0.85}
            >
              <Ionicons name="qr-code-outline" size={18} color="#FFFFFF" />
              <Text style={styles.qrActionBtnText}>Điểm danh QR ngay</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.emptyScheduleCard}>
            <Ionicons name="calendar-clear-outline" size={30} color={COLORS.textMuted} />
            <Text style={styles.emptyScheduleTitle}>Chưa có lịch học hôm nay</Text>
            <Text style={styles.emptyScheduleSub}>
              Kéo xuống để làm mới hoặc mở mục Lịch học để xem thời khóa biểu.
            </Text>
          </View>
        )}

        {/* Quick Actions Grid */}
        <Text style={[styles.sectionTitle, { marginTop: 18, marginBottom: 10 }]}>Truy cập nhanh</Text>
        <View style={styles.quickGrid}>
          {quickActions.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[styles.quickCard, item.featured && styles.quickCardFeatured]}
              onPress={item.onPress}
              activeOpacity={0.85}
            >
              <View style={[styles.quickIconBox, item.featured && styles.quickIconBoxFeatured]}>
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={item.featured ? '#FFFFFF' : COLORS.primary}
                />
              </View>
              <Text style={[styles.quickTitle, item.featured && { color: '#FFFFFF' }]}>
                {item.title}
              </Text>
              <Text style={[styles.quickSub, item.featured && { color: '#DBEAFE' }]}>
                {item.subtitle}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Overview Stats & News */}
        <Text style={[styles.sectionTitle, { marginTop: 18, marginBottom: 10 }]}>
          Tổng quan học tập & Tin tức
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{dashboard?.enrolledCourseCount ?? 0}</Text>
            <Text style={styles.statLabel}>Lớp học phần</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.success }]}>
              {dashboard?.attendanceRate ?? 100}%
            </Text>
            <Text style={styles.statLabel}>Tỷ lệ chuyên cần</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.primary }]}>
              {dashboard?.presentSessionCount ?? 0}/{dashboard?.conductedSessionCount ?? 0}
            </Text>
            <Text style={styles.statLabel}>Buổi có mặt</Text>
          </View>
        </View>

        <View style={styles.newsCard}>
          <View style={styles.newsIcon}>
            <Ionicons name="megaphone-outline" size={20} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.newsTitle}>Thông báo từ Phòng Đào tạo</Text>
            <Text style={styles.newsDesc}>
              Sinh viên vui lòng mang thẻ sinh viên và bật camera để quét mã QR điểm danh trong thời gian diễn ra ca học.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
  },
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
    ...SHADOWS.card,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  greetingText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  nameText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  pillBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
  },
  metaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.backgroundAlt,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metaStripText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionLink: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  scheduleCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    ...SHADOWS.card,
  },
  scheduleTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  scheduleDate: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  scheduleCourse: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  scheduleCode: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  scheduleMetaGrid: {
    marginTop: 12,
    gap: 6,
  },
  scheduleMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scheduleMetaText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  qrActionBtn: {
    marginTop: 14,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  qrActionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyScheduleCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  emptyScheduleTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 8,
  },
  emptyScheduleSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  quickCard: {
    width: '48.5%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  quickCardFeatured: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primaryDark,
  },
  quickIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  quickIconBoxFeatured: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  quickSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
  newsCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  newsIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  newsDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 3,
    lineHeight: 18,
  },
});
