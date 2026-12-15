import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import apiClient, { extractApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import SelectModal from '../components/SelectModal';
import { COLORS, RADIUS, SHADOWS } from '../theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [departmentId, setDepartmentId] = useState(null);
  const [administrativeClassId, setAdministrativeClassId] = useState(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [departments, setDepartments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [loadingClasses, setLoadingClasses] = useState(false);

  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    loadDepartments();
  }, []);

  async function loadDepartments() {
    setLoadingDepts(true);
    try {
      const res = await apiClient.get('/public/departments');
      setDepartments(res.data || []);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Không tải được danh sách Khoa / Viện.'));
    } finally {
      setLoadingDepts(false);
    }
  }

  async function loadClassesForDepartment(deptId) {
    if (!deptId) {
      setClasses([]);
      return;
    }
    setLoadingClasses(true);
    try {
      const res = await apiClient.get('/public/administrative-classes', {
        params: { departmentId: deptId },
      });
      setClasses(res.data || []);
    } catch (err) {
      setClasses([]);
    } finally {
      setLoadingClasses(false);
    }
  }

  const selectedDept = departments.find((d) => String(d.id) === String(departmentId));
  const selectedClass = classes.find((c) => String(c.id) === String(administrativeClassId));

  async function handleRegister() {
    setErrorMsg('');
    if (!fullName.trim() || !code.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ Họ tên, MSSV, Số điện thoại và Email.');
      return;
    }
    if (!departmentId) {
      setErrorMsg('Vui lòng chọn Khoa / Viện.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không khớp.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        code: code.trim().toUpperCase(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        departmentId,
        administrativeClassId: administrativeClassId || null,
        password,
        confirmPassword,
      });

      Alert.alert(
        'Đăng ký thành công',
        'Đăng ký thành công! Tài khoản đang ở trạng thái Chờ duyệt, vui lòng đợi Quản trị viên phê duyệt để đăng nhập.',
        [{ text: 'Về trang Đăng nhập', onPress: () => navigation.navigate('Login') }]
      );
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Đăng ký Sinh viên</Text>
          <Text style={styles.headerSub}>Tạo tài khoản mới chờ Quản trị viên duyệt</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {errorMsg ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          {/* Group 1: Personal & Contact */}
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Ionicons name="person-circle-outline" size={18} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Thông tin cá nhân & liên hệ</Text>
            </View>

            <Text style={styles.label}>Họ và tên *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nguyễn Văn An"
              placeholderTextColor="#94A3B8"
              value={fullName}
              onChangeText={setFullName}
            />

            <Text style={styles.label}>Mã số sinh viên (MSSV) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: 21050999"
              placeholderTextColor="#94A3B8"
              autoCapitalize="characters"
              value={code}
              onChangeText={setCode}
            />

            <Text style={styles.label}>Số điện thoại *</Text>
            <TextInput
              style={styles.input}
              placeholder="0901234567"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            <Text style={styles.label}>Email sinh viên *</Text>
            <TextInput
              style={styles.input}
              placeholder="an.nv@student.edu.vn"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Group 2: Academic & Security */}
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Ionicons name="school-outline" size={18} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Thông tin đào tạo & bảo mật</Text>
            </View>

            <Text style={styles.label}>Khoa / Viện *</Text>
            <TouchableOpacity
              style={styles.selectBox}
              onPress={() => setDeptModalOpen(true)}
              disabled={loadingDepts}
            >
              <Text style={[styles.selectText, !selectedDept && styles.placeholderText]}>
                {loadingDepts
                  ? 'Đang tải danh sách Khoa...'
                  : selectedDept
                  ? selectedDept.name
                  : '-- Chọn Khoa / Viện --'}
              </Text>
              <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>

            <Text style={styles.label}>Lớp hành chính (tùy chọn)</Text>
            <TouchableOpacity
              style={[styles.selectBox, !departmentId && styles.selectDisabled]}
              onPress={() => departmentId && setClassModalOpen(true)}
              disabled={!departmentId || loadingClasses}
            >
              <Text style={[styles.selectText, !selectedClass && styles.placeholderText]}>
                {!departmentId
                  ? 'Vui lòng chọn Khoa / Viện trước'
                  : loadingClasses
                  ? 'Đang tải Lớp hành chính...'
                  : selectedClass
                  ? `${selectedClass.code} — ${selectedClass.name}`
                  : 'Chưa xếp lớp / Chọn sau'}
              </Text>
              <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>

            <Text style={styles.label}>Mật khẩu * (tối thiểu 6 ký tự)</Text>
            <View style={styles.passRow}>
              <TextInput
                style={styles.passInput}
                placeholder="Nhập mật khẩu"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showPass}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPass((v) => !v)} hitSlop={8}>
                <Ionicons
                  name={showPass ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Nhập lại mật khẩu *</Text>
            <TextInput
              style={styles.input}
              placeholder="Xác nhận mật khẩu"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPass}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, submitting && { opacity: 0.7 }]}
            onPress={handleRegister}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Gửi đăng ký tài khoản</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLinkText}>
              Đã có tài khoản? <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Đăng nhập ngay</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectModal
        visible={deptModalOpen}
        title="Chọn Khoa / Viện"
        selectedValue={departmentId}
        items={departments.map((d) => ({
          value: d.id,
          label: d.name,
          subLabel: `Mã khoa: ${d.code}`,
        }))}
        onSelect={(item) => {
          setDepartmentId(item.value);
          setAdministrativeClassId(null);
          loadClassesForDepartment(item.value);
        }}
        onClose={() => setDeptModalOpen(false)}
      />

      <SelectModal
        visible={classModalOpen}
        title="Chọn Lớp hành chính"
        selectedValue={administrativeClassId}
        allowEmpty
        emptyLabel="Chưa xếp lớp / Chọn sau"
        items={classes.map((c) => ({
          value: c.id,
          label: `${c.code} — ${c.name}`,
          subLabel: c.academicYear ? `Niên khóa ${c.academicYear}` : undefined,
        }))}
        onSelect={(item) => setAdministrativeClassId(item.value)}
        onClose={() => setClassModalOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerSoft,
    borderRadius: RADIUS.sm,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '500',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: COLORS.backgroundAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14,
    color: COLORS.text,
  },
  selectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.backgroundAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    height: 46,
  },
  selectDisabled: {
    opacity: 0.65,
  },
  selectText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    marginRight: 8,
  },
  placeholderText: {
    color: '#94A3B8',
  },
  passRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    height: 46,
  },
  passInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    ...SHADOWS.soft,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  loginLink: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  loginLinkText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});
