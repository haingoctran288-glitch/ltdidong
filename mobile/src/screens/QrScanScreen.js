import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

import apiClient, { extractApiError } from '../api/client';
import { COLORS, RADIUS, SHADOWS } from '../theme';

export default function QrScanScreen({ route }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [manualToken, setManualToken] = useState('');
  const sessionCtx = route?.params || null;

  async function submitCheckIn(token) {
    if (!token || submitting) return;
    setSubmitting(true);
    try {
      const res = await apiClient.post('/student/attendance/check-in', { qrToken: token });
      const data = res.data;
      Alert.alert(
        'Điểm danh thành công',
        `${data.subjectName} (${data.courseClassCode})\nTiết ${data.fromPeriod}–${data.toPeriod} ngày ${data.sessionDate}`,
        [{ text: 'Xong', onPress: () => setScanned(false) }]
      );
      setManualToken('');
    } catch (err) {
      Alert.alert(
        'Không thể điểm danh',
        extractApiError(err, 'Mã QR không hợp lệ hoặc đã hết hạn.'),
        [{ text: 'Thử lại', onPress: () => setScanned(false) }]
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleBarcodeScanned({ data }) {
    if (scanned || submitting) return;
    setScanned(true);
    submitCheckIn(data);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quét QR Điểm danh</Text>
        <Text style={styles.headerSub}>
          {sessionCtx?.subjectName
            ? `${sessionCtx.subjectName} (${sessionCtx.courseClassCode}) • Tiết ${sessionCtx.periods}`
            : 'Đưa camera hướng vào mã QR trên màn hình giảng viên'}
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.cameraBox}>
          {!permission ? (
            <ActivityIndicator size="large" color={COLORS.primary} />
          ) : !permission.granted ? (
            <View style={styles.permissionBox}>
              <Ionicons name="camera-outline" size={44} color={COLORS.primary} />
              <Text style={styles.permTitle}>Cần quyền truy cập Camera</Text>
              <Text style={styles.permSub}>
                Cho phép ứng dụng sử dụng camera để quét mã QR điểm danh nhanh.
              </Text>
              <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
                <Text style={styles.permBtnText}>Cấp quyền Camera</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <CameraView
              style={StyleSheet.absoluteFillObject}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
            />
          )}

          {permission?.granted ? (
            <View style={styles.scanFrameOverlay} pointerEvents="none">
              <View style={styles.scanFrame} />
            </View>
          ) : null}
        </View>

        {scanned && !submitting ? (
          <TouchableOpacity style={styles.rescanBtn} onPress={() => setScanned(false)}>
            <Ionicons name="refresh" size={18} color={COLORS.primary} />
            <Text style={styles.rescanText}>Quét lại mã QR</Text>
          </TouchableOpacity>
        ) : null}

        <View style={styles.manualCard}>
          <Text style={styles.manualTitle}>Nhập mã QR thủ công (khi kiểm thử)</Text>
          <View style={styles.manualRow}>
            <TextInput
              style={styles.manualInput}
              placeholder="Ví dụ: UNI-TEST001-2026-12-15-..."
              placeholderTextColor="#94A3B8"
              value={manualToken}
              onChangeText={setManualToken}
              autoCapitalize="characters"
            />
            <TouchableOpacity
              style={[styles.manualBtn, (!manualToken.trim() || submitting) && { opacity: 0.6 }]}
              onPress={() => submitCheckIn(manualToken.trim())}
              disabled={!manualToken.trim() || submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.manualBtnText}>Gửi</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
  headerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  content: { flex: 1, padding: 16, gap: 14 },
  cameraBox: {
    flex: 1,
    minHeight: 280,
    backgroundColor: '#0F172A',
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrameOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: 220,
    height: 220,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#60A5FA',
    backgroundColor: 'transparent',
  },
  permissionBox: {
    backgroundColor: COLORS.surface,
    margin: 20,
    padding: 22,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
  permTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginTop: 10 },
  permSub: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', marginTop: 6, marginBottom: 14 },
  permBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  permBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  rescanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: RADIUS.md,
    height: 44,
  },
  rescanText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  manualCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  manualTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 8 },
  manualRow: { flexDirection: 'row', gap: 8 },
  manualInput: {
    flex: 1,
    backgroundColor: COLORS.backgroundAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 13,
    color: COLORS.text,
  },
  manualBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  manualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
