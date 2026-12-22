import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { retryApiConnection, subscribeConnectionStatus } from '../api/client';
import { COLORS, RADIUS } from '../theme';

export default function ConnectionBanner() {
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState({
    offline: false,
    checking: false,
    baseUrl: '',
    message: '',
  });

  useEffect(() => {
    return subscribeConnectionStatus(setStatus);
  }, []);

  if (!status.offline && !status.checking) {
    return null;
  }

  return (
    <View style={[styles.wrapper, { paddingTop: Math.max(8, insets.top) }]}>
      <View style={styles.banner}>
        <Ionicons
          name={status.checking ? 'sync-outline' : 'cloud-offline-outline'}
          size={18}
          color="#991B1B"
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>
            {status.checking ? 'Đang tự dò địa chỉ API...' : 'Mất kết nối máy chủ API'}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            URL hiện tại: {status.baseUrl || '--'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.retryBtn, status.checking && { opacity: 0.6 }]}
          onPress={() => retryApiConnection()}
          disabled={status.checking}
          activeOpacity={0.85}
        >
          {status.checking ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.retryText}>Thử dò lại mạng</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#FEF2F2',
    borderBottomWidth: 1,
    borderBottomColor: '#FECACA',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: '#991B1B',
  },
  sub: {
    fontSize: 11,
    color: '#B91C1C',
    marginTop: 1,
  },
  retryBtn: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    minWidth: 104,
    alignItems: 'center',
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
