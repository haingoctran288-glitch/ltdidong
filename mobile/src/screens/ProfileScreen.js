import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS } from '../theme';
import { getInitials, getRoleLabel, getStatusLabel } from '../utils/format';

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '—'}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  function confirmLogout() {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất khỏi UniStudent?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: logout },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hồ sơ Sinh viên</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user?.fullName)}</Text>
          </View>
          <Text style={styles.fullName}>{user?.fullName || '--'}</Text>
          <Text style={styles.codeText}>MSSV: {user?.code || '--'}</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: COLORS.primarySoft }]}>
              <Text style={[styles.badgeText, { color: COLORS.primaryDark }]}>
                {getRoleLabel(user?.role)}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: COLORS.successSoft }]}>
              <Text style={[styles.badgeText, { color: COLORS.success }]}>
                {getStatusLabel(user?.status)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Thông tin cá nhân & liên hệ</Text>
          <InfoRow label="Họ và tên" value={user?.fullName} />
          <InfoRow label="MSSV / Mã tài khoản" value={user?.code} />
          <InfoRow label="Số điện thoại" value={user?.phone} />
          <InfoRow label="Email" value={user?.email} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Thông tin đào tạo</Text>
          <InfoRow label="Vai trò" value={getRoleLabel(user?.role)} />
          <InfoRow
            label="Lớp sinh viên"
            value={user?.administrativeClassCode || user?.studentClass || 'Chưa xếp lớp'}
          />
          <InfoRow label="Khoa / Viện" value={user?.departmentName} />
          <InfoRow label="Trạng thái tài khoản" value={getStatusLabel(user?.status)} />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={confirmLogout} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          <Text style={styles.logoutText}>Đăng xuất tài khoản</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  fullName: { fontSize: 19, fontWeight: '800', color: COLORS.text },
  codeText: { fontSize: 13, color: COLORS.textMuted, marginTop: 3 },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: RADIUS.pill },
  badgeText: { fontSize: 12, fontWeight: '700' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 12,
  },
  infoLabel: { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },
  infoValue: { fontSize: 13, color: COLORS.text, fontWeight: '700', flex: 1, textAlign: 'right' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerSoft,
    borderRadius: RADIUS.md,
    height: 48,
    marginTop: 4,
  },
  logoutText: { color: COLORS.danger, fontSize: 15, fontWeight: '700' },
});
