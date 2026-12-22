import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import apiClient, {
  extractApiError,
  isVideoUrl,
  resolveApiUrl,
  resolveMediaUrl,
  subscribeReconnect,
  uploadMediaFile,
} from '../api/client';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS } from '../theme';

const LF_AREAS = ['Khu A', 'Khu B', 'Khu C', 'Thư viện', 'Căng-tin', 'Bãi xe'];
const MK_CATEGORIES = ['Giáo trình', 'Đồ điện tử', 'Đồ gia dụng', 'Khác'];
const MK_CONDITIONS = ['Mới 95%', 'Còn tốt', 'Đã qua sử dụng', 'Tặng miễn phí'];

function getModerationBadge(status) {
  if (status === 'approved') {
    return { text: 'Đã duyệt', color: '#16A34A', bg: '#DCFCE7' };
  }
  if (status === 'returned') {
    return { text: 'Đã trao trả', color: '#0284C7', bg: '#E0F2FE' };
  }
  if (status === 'hidden') {
    return { text: 'Đã ẩn', color: '#64748B', bg: '#E2E8F0' };
  }
  if (status === 'sold') {
    return { text: 'Đã bán', color: '#475569', bg: '#F1F5F9' };
  }
  return { text: 'Chờ duyệt', color: '#D97706', bg: '#FEF3C7' };
}

export default function UtilitiesScreen({ route }) {
  const { user } = useAuth();
  const [section, setSection] = useState(route?.params?.section === 'market' ? 'market' : 'lost-found');
  const [scope, setScope] = useState('all'); // 'all' | 'mine'
  const [lfTypeFilter, setLfTypeFilter] = useState('all'); // 'all' | 'lost' | 'found'
  const [lfStatusFilter, setLfStatusFilter] = useState('APPROVED'); // 'APPROVED' | 'RETURNED'
  const [searchQuery, setSearchQuery] = useState('');

  const [lfItems, setLfItems] = useState([]);
  const [mkItems, setMkItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [detailItem, setDetailItem] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successModalMessage, setSuccessModalMessage] = useState({
    title: 'Đã gửi tin thành công',
    desc: 'Đã gửi tin, vui lòng chờ Quản trị viên duyệt. Bạn có thể theo dõi trạng thái trong mục "Tin của tôi".',
  });

  // Claim modal state
  const [claimTarget, setClaimTarget] = useState(null);
  const [claimNote, setClaimNote] = useState('');
  const [claimPhone, setClaimPhone] = useState(user?.phone || '');
  const [claimError, setClaimError] = useState('');
  const [claimSubmitting, setClaimSubmitting] = useState(false);

  // Owner claims management modal
  const [ownerClaimsPost, setOwnerClaimsPost] = useState(null);
  const [ownerClaims, setOwnerClaims] = useState([]);
  const [ownerClaimsLoading, setOwnerClaimsLoading] = useState(false);
  const [ownerClaimActionLoading, setOwnerClaimActionLoading] = useState(false);

  // Private chat modal
  const [inboxOpen, setInboxOpen] = useState(false);
  const [myThreads, setMyThreads] = useState([]);
  const [chatContext, setChatContext] = useState(null); // { claimId, postId, title, isOwner, verifyCode, status, postModerationStatus }
  const [chatMessages, setChatMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);

  // Confirm return modal (Owner)
  const [returnTarget, setReturnTarget] = useState(null);
  const [returnVerifyCode, setReturnVerifyCode] = useState('');
  const [returnError, setReturnError] = useState('');
  const [returnSubmitting, setReturnSubmitting] = useState(false);

  // Dispute modal
  const [disputeTarget, setDisputeTarget] = useState(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeError, setDisputeError] = useState('');
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);

  // Lost & Found form fields
  const [lfType, setLfType] = useState('lost');
  const [lfHandoverMode, setLfHandoverMode] = useState('SELF_HOLD');
  const [lfTitle, setLfTitle] = useState('');
  const [lfArea, setLfArea] = useState('Khu A');
  const [lfPhone, setLfPhone] = useState(user?.phone || '');
  const [lfDesc, setLfDesc] = useState('');
  const [selectedMedia, setSelectedMedia] = useState(null); // { uri, type: 'image'|'video', fileName, mimeType, file }

  // Market form fields
  const [mkTitle, setMkTitle] = useState('');
  const [mkCategory, setMkCategory] = useState('Giáo trình');
  const [mkPrice, setMkPrice] = useState('');
  const [mkCondition, setMkCondition] = useState('Còn tốt');
  const [mkPhone, setMkPhone] = useState(user?.phone || '');
  const [mkDesc, setMkDesc] = useState('');

  useEffect(() => {
    if (route?.params?.section) {
      setSection(route.params.section);
    }
  }, [route?.params?.section]);

  const loadPosts = useCallback(async () => {
    try {
      const baseParams = {
        q: searchQuery.trim() || undefined,
        mineOnly: scope === 'mine',
      };
      const lfParams = {
        ...baseParams,
        postType: lfTypeFilter !== 'all' ? lfTypeFilter : undefined,
        status: scope === 'mine' ? 'ALL' : lfStatusFilter,
      };
      const [lfRes, mkRes, threadsRes] = await Promise.all([
        apiClient.get('/lost-found', { params: lfParams }),
        apiClient.get('/marketplace', { params: baseParams }),
        apiClient.get('/lost-found/my-threads').catch(() => ({ data: [] })),
      ]);
      setLfItems(lfRes.data || []);
      setMkItems(mkRes.data || []);
      setMyThreads(threadsRes.data || []);
    } catch {
      // Keep existing items on transient failure
    } finally {
      setLoading(false);
    }
  }, [searchQuery, scope, lfStatusFilter, lfTypeFilter]);

  useEffect(() => {
    loadPosts();
    return subscribeReconnect(() => {
      loadPosts();
    });
  }, [loadPosts]);

  async function onRefresh() {
    setRefreshing(true);
    await resolveApiUrl(true);
    await loadPosts();
    setRefreshing(false);
  }

  function openCreateForm() {
    setFormError('');
    setSelectedMedia(null);
    setLfType('lost');
    setLfHandoverMode('SELF_HOLD');
    setLfTitle('');
    setLfArea('Khu A');
    setLfPhone(user?.phone || '');
    setLfDesc('');

    setMkTitle('');
    setMkCategory('Giáo trình');
    setMkPrice('');
    setMkCondition('Còn tốt');
    setMkPhone(user?.phone || '');
    setMkDesc('');
    setCreateOpen(true);
  }

  async function pickMedia(kind) {
    setFormError('');
    try {
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          setFormError('Vui lòng cấp quyền truy cập thư viện ảnh/video để đính kèm.');
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: kind === 'video' ? ['videos'] : ['images'],
        allowsEditing: false,
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setSelectedMedia({
          uri: asset.uri,
          type: asset.type === 'video' || kind === 'video' ? 'video' : 'image',
          fileName: asset.fileName || (kind === 'video' ? `video_${Date.now()}.mp4` : `photo_${Date.now()}.jpg`),
          mimeType: asset.mimeType || (kind === 'video' ? 'video/mp4' : 'image/jpeg'),
          file: asset.file || null,
        });
      }
    } catch {
      setFormError('Không thể mở thư viện ảnh/video.');
    }
  }

  async function handleSubmitPost() {
    setFormError('');
    if (section === 'lost-found') {
      if (!lfTitle.trim() || !lfArea.trim() || !lfDesc.trim()) {
        setFormError('Vui lòng nhập đầy đủ Tiêu đề, Khu vực và Mô tả.');
        return;
      }
      setSubmitting(true);
      try {
        let uploadedUrl = null;
        if (selectedMedia) {
          const uploaded = await uploadMediaFile(selectedMedia);
          uploadedUrl = uploaded?.url || null;
        }
        await apiClient.post('/lost-found', {
          postType: lfType,
          handoverMode: lfType === 'found' ? lfHandoverMode : 'SELF_HOLD',
          title: lfTitle.trim(),
          area: lfArea.trim(),
          contactPhone: lfPhone.trim(),
          description: lfDesc.trim(),
          imageUrl: uploadedUrl,
        });
        setCreateOpen(false);
        setSelectedMedia(null);
        setSuccessModalMessage({
          title: 'Đã gửi tin thành công',
          desc: 'Đã gửi tin, vui lòng chờ Quản trị viên duyệt. Bạn có thể theo dõi trạng thái trong mục "Tin của tôi".',
        });
        setSuccessModalVisible(true);
        await loadPosts();
      } catch (err) {
        setFormError(extractApiError(err, 'Không thể gửi tin. Vui lòng thử lại.'));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!mkTitle.trim() || !mkCategory.trim() || !mkDesc.trim()) {
      setFormError('Vui lòng nhập đầy đủ Tiêu đề, Danh mục và Mô tả.');
      return;
    }
    setSubmitting(true);
    try {
      let uploadedUrl = null;
      if (selectedMedia) {
        const uploaded = await uploadMediaFile(selectedMedia);
        uploadedUrl = uploaded?.url || null;
      }
      await apiClient.post('/marketplace', {
        title: mkTitle.trim(),
        category: mkCategory.trim(),
        priceVnd: mkPrice.trim() ? Number(mkPrice.replace(/[^0-9]/g, '')) : 0,
        itemCondition: mkCondition,
        contactPhone: mkPhone.trim(),
        description: mkDesc.trim(),
        imageUrl: uploadedUrl,
      });
      setCreateOpen(false);
      setSelectedMedia(null);
      setSuccessModalMessage({
        title: 'Đã gửi bài đăng thành công',
        desc: 'Bài đăng Chợ sinh viên đang chờ Quản trị viên duyệt. Bạn có thể theo dõi trong mục "Tin của tôi".',
      });
      setSuccessModalVisible(true);
      await loadPosts();
    } catch (err) {
      setFormError(extractApiError(err, 'Không thể gửi bài đăng. Vui lòng thử lại.'));
    } finally {
      setSubmitting(false);
    }
  }

  function openClaimModal(item) {
    setDetailItem(null);
    setClaimError('');
    setClaimNote('');
    setClaimPhone(user?.phone || '');
    setClaimTarget(item);
  }

  async function handleSubmitClaim() {
    if (!claimTarget) return;
    if (!claimNote.trim() || claimNote.trim().length < 8) {
      setClaimError('Vui lòng mô tả chi tiết đặc điểm nhận dạng (ít nhất 8 ký tự).');
      return;
    }
    if (!claimPhone.trim()) {
      setClaimError('Vui lòng nhập số điện thoại liên hệ.');
      return;
    }
    setClaimError('');
    setClaimSubmitting(true);
    try {
      const res = await apiClient.post(`/lost-found/${claimTarget.id}/claims`, {
        verificationNote: claimNote.trim(),
        contactPhone: claimPhone.trim(),
      });
      const createdClaim = res.data;
      const targetTitle = claimTarget.title;
      setClaimTarget(null);
      await loadPosts();
      if (createdClaim?.id) {
        openChatModal({
          claimId: createdClaim.id,
          title: targetTitle,
          isOwner: false,
          verifyCode: createdClaim.verifyCode,
          status: createdClaim.status,
        });
      } else {
        setSuccessModalMessage({
          title: 'Đã gửi yêu cầu nhận đồ',
          desc: 'Tin nhắn xác minh đã được gửi tới người đăng tin. Bạn có thể trao đổi trực tiếp qua chat riêng trên thẻ bài đăng.',
        });
        setSuccessModalVisible(true);
      }
    } catch (err) {
      setClaimError(extractApiError(err, 'Không thể gửi yêu cầu nhận đồ. Vui lòng thử lại.'));
    } finally {
      setClaimSubmitting(false);
    }
  }

  async function openOwnerClaimsModal(item) {
    setDetailItem(null);
    setOwnerClaimsPost(item);
    setOwnerClaims([]);
    setOwnerClaimsLoading(true);
    try {
      const res = await apiClient.get(`/lost-found/${item.id}/claims`);
      setOwnerClaims(res.data || []);
    } catch {
      setOwnerClaims([]);
    } finally {
      setOwnerClaimsLoading(false);
    }
  }

  async function handleOwnerClaimDecision(claimId, decision) {
    if (!ownerClaimsPost) return;
    setOwnerClaimActionLoading(true);
    try {
      await apiClient.put(`/lost-found/claims/${claimId}/${decision}`);
      const res = await apiClient.get(`/lost-found/${ownerClaimsPost.id}/claims`);
      setOwnerClaims(res.data || []);
      await loadPosts();
    } catch (err) {
      setSuccessModalMessage({
        title: 'Không thể xử lý yêu cầu',
        desc: extractApiError(err, 'Vui lòng thử lại.'),
      });
      setSuccessModalVisible(true);
    } finally {
      setOwnerClaimActionLoading(false);
    }
  }

  async function openChatModal(ctx) {
    setDetailItem(null);
    setOwnerClaimsPost(null);
    setInboxOpen(false);
    setChatContext(ctx);
    setChatMessages([]);
    setChatInput('');
    setChatLoading(true);
    try {
      const res = await apiClient.get(`/lost-found/claims/${ctx.claimId}/messages`);
      setChatMessages(res.data || []);
    } catch {
      setChatMessages([]);
    } finally {
      setChatLoading(false);
    }
  }

  async function handleChatDecision(decision) {
    if (!chatContext) return;
    setOwnerClaimActionLoading(true);
    try {
      const res = await apiClient.put(`/lost-found/claims/${chatContext.claimId}/${decision}`);
      const updated = res.data;
      setChatContext((prev) =>
        prev
          ? { ...prev, status: updated.status, verifyCode: updated.verifyCode }
          : null
      );
      const msgsRes = await apiClient.get(`/lost-found/claims/${chatContext.claimId}/messages`);
      setChatMessages(msgsRes.data || []);
      await loadPosts();
    } catch {
      // ignore transient error
    } finally {
      setOwnerClaimActionLoading(false);
    }
  }

  async function handleSendChatMessage() {
    if (!chatContext || !chatInput.trim()) return;
    setChatSending(true);
    try {
      const res = await apiClient.post(`/lost-found/claims/${chatContext.claimId}/messages`, {
        message: chatInput.trim(),
      });
      setChatMessages((prev) => [...prev, res.data]);
      setChatInput('');
    } catch {
      // ignore transient error
    } finally {
      setChatSending(false);
    }
  }

  function openReturnModal(item) {
    setDetailItem(null);
    setReturnError('');
    setReturnVerifyCode('');
    setReturnTarget(item);
  }

  async function handleConfirmReturn() {
    if (!returnTarget) return;
    setReturnError('');
    setReturnSubmitting(true);
    try {
      await apiClient.put(`/lost-found/${returnTarget.id}/return`, {
        verifyCode: returnVerifyCode.trim(),
      });
      setReturnTarget(null);
      setSuccessModalMessage({
        title: 'Đã xác nhận trao trả',
        desc: 'Bài đăng đã được chuyển sang trạng thái Đã trao trả.',
      });
      setSuccessModalVisible(true);
      await loadPosts();
    } catch (err) {
      setReturnError(extractApiError(err, 'Không thể xác nhận trao trả.'));
    } finally {
      setReturnSubmitting(false);
    }
  }

  function openDisputeModal(item) {
    setDetailItem(null);
    setDisputeError('');
    setDisputeReason('');
    setDisputeTarget(item);
  }

  async function handleSubmitDispute() {
    if (!disputeTarget) return;
    if (!disputeReason.trim() || disputeReason.trim().length < 6) {
      setDisputeError('Vui lòng mô tả rõ lý do tranh chấp / khiếu nại (ít nhất 6 ký tự).');
      return;
    }
    setDisputeSubmitting(true);
    setDisputeError('');
    try {
      await apiClient.post(`/lost-found/${disputeTarget.id}/dispute`, {
        reason: disputeReason.trim(),
      });
      setDisputeTarget(null);
      setSuccessModalMessage({
        title: 'Đã gửi khiếu nại tới Admin',
        desc: 'Quản trị viên sẽ kiểm tra tin và lịch sử đối chiếu trong mục Tranh chấp / Khiếu nại.',
      });
      setSuccessModalVisible(true);
      await loadPosts();
    } catch (err) {
      setDisputeError(extractApiError(err, 'Không thể gửi khiếu nại.'));
    } finally {
      setDisputeSubmitting(false);
    }
  }

  const pendingThreadCount = myThreads.filter((t) => t.status === 'PENDING').length;
  const activeData = section === 'lost-found' ? lfItems : mkItems;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text style={styles.headerTitle}>Tiện ích Sinh viên</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {section === 'lost-found' ? (
              <TouchableOpacity
                style={styles.inboxBtn}
                onPress={() => setInboxOpen(true)}
                activeOpacity={0.85}
              >
                <Ionicons name="chatbubbles-outline" size={16} color={COLORS.primaryDark} />
                <Text style={styles.inboxBtnText}>Tin nhắn</Text>
                {(pendingThreadCount > 0 || myThreads.length > 0) ? (
                  <View style={[styles.inboxBadge, pendingThreadCount > 0 && { backgroundColor: COLORS.danger }]}>
                    <Text style={styles.inboxBadgeText}>
                      {pendingThreadCount > 0 ? pendingThreadCount : myThreads.length}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity style={styles.createBtn} onPress={openCreateForm} activeOpacity={0.85}>
              <Ionicons name="add-circle-outline" size={17} color="#FFFFFF" />
              <Text style={styles.createBtnText}>Đăng tin</Text>
            </TouchableOpacity>
          </View>
        </View>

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

        <View style={styles.searchFilterRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder={section === 'lost-found' ? 'Tìm đồ vật, khu vực...' : 'Tìm món đồ, người bán...'}
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          {section === 'market' ? (
            <View style={styles.scopeSwitch}>
              <TouchableOpacity
                style={[styles.scopeBtn, scope === 'all' && styles.scopeBtnActive]}
                onPress={() => setScope('all')}
              >
                <Text style={[styles.scopeText, scope === 'all' && styles.scopeTextActive]}>Tất cả</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.scopeBtn, scope === 'mine' && styles.scopeBtnActive]}
                onPress={() => setScope('mine')}
              >
                <Text style={[styles.scopeText, scope === 'mine' && styles.scopeTextActive]}>Tin của tôi</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {section === 'lost-found' ? (
          <View style={styles.lfFilterWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.lfFilterRow}
            >
              {[
                { key: 'all', label: 'Tất cả' },
                { key: 'lost', label: 'Mất đồ' },
                { key: 'found', label: 'Nhặt được' },
              ].map((opt) => {
                const active = scope === 'all' && lfTypeFilter === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[styles.lfFilterChip, active && styles.lfFilterChipActive]}
                    onPress={() => {
                      setScope('all');
                      setLfTypeFilter(opt.key);
                    }}
                  >
                    <Text style={[styles.lfFilterText, active && styles.lfFilterTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              <View style={styles.lfDivider} />
              <TouchableOpacity
                style={[styles.lfFilterChip, scope === 'mine' && styles.lfFilterChipActive]}
                onPress={() => setScope(scope === 'mine' ? 'all' : 'mine')}
              >
                <Text style={[styles.lfFilterText, scope === 'mine' && styles.lfFilterTextActive]}>
                  Tin của tôi
                </Text>
              </TouchableOpacity>
            </ScrollView>

            {scope === 'all' ? (
              <View style={styles.lfStatusTabBar}>
                {[
                  { key: 'APPROVED', label: 'Đã duyệt' },
                  { key: 'RETURNED', label: 'Đã trao trả' },
                ].map((opt) => {
                  const active = lfStatusFilter === opt.key;
                  return (
                    <TouchableOpacity
                      key={opt.key}
                      style={[styles.lfStatusTab, active && styles.lfStatusTabActive]}
                      onPress={() => setLfStatusFilter(opt.key)}
                    >
                      <Text style={[styles.lfStatusTabText, active && styles.lfStatusTabTextActive]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}
          </View>
        ) : null}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={activeData}
          keyExtractor={(item) => `${section}_${item.id}`}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons
                name={section === 'lost-found' ? 'search-outline' : 'storefront-outline'}
                size={36}
                color={COLORS.textMuted}
              />
              <Text style={styles.emptyTitle}>
                {scope === 'mine' ? 'Bạn chưa đăng tin nào ở mục này' : 'Chưa có bài đăng phù hợp'}
              </Text>
              <Text style={styles.emptySub}>Bấm "+ Đăng tin" ở góc trên để tạo bài đăng mới.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const stBadge = getModerationBadge(item.moderationStatus);
            const isLf = section === 'lost-found';
            const typeBadge = isLf
              ? item.postType === 'found'
                ? { text: 'Nhặt được', color: '#16A34A', bg: '#DCFCE7' }
                : { text: 'Mất đồ', color: '#DC2626', bg: '#FEE2E2' }
              : { text: item.category, color: COLORS.primaryDark, bg: COLORS.primarySoft };

            const isOwner = Boolean(item.isMine || item.authorMssv === user?.mssv);
            const canClaim =
              isLf &&
              item.postType === 'found' &&
              item.moderationStatus === 'approved' &&
              !isOwner;
            const myClaim = item.myClaim;
            const totalOwnerClaims = (item.pendingClaimCount || 0) + (item.approvedClaimCount || 0);
            const mediaUri = resolveMediaUrl(item.imageUrl, isLf ? 'lost-found' : 'market');
            const isVideo = item.mediaType === 'VIDEO' || isVideoUrl(item.imageUrl);

            return (
              <TouchableOpacity
                style={styles.card}
                activeOpacity={0.85}
                onPress={() => setDetailItem({ ...item, _kind: section })}
              >
                <View style={styles.cardTop}>
                  <View style={styles.badgeGroup}>
                    <View style={[styles.pill, { backgroundColor: typeBadge.bg }]}>
                      <Text style={[styles.pillText, { color: typeBadge.color }]}>{typeBadge.text}</Text>
                    </View>
                    <View style={[styles.pill, { backgroundColor: stBadge.bg }]}>
                      <Text style={[styles.pillText, { color: stBadge.color }]}>{stBadge.text}</Text>
                    </View>
                  </View>
                  <Text style={styles.dateText}>{item.createdAtFormatted}</Text>
                </View>

                <View style={styles.cardBodyRow}>
                  {isVideo ? (
                    <View style={styles.videoThumbBox}>
                      <Ionicons name="videocam" size={24} color="#FFFFFF" />
                      <Text style={styles.videoThumbText}>Video</Text>
                    </View>
                  ) : (
                    <Image source={{ uri: mediaUri }} style={styles.cardThumb} resizeMode="cover" />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    {!isLf ? <Text style={styles.priceText}>{item.priceLabel}</Text> : null}
                    <Text style={styles.cardDesc} numberOfLines={2}>
                      {item.description}
                    </Text>
                  </View>
                </View>

                {myClaim ? (
                  <View
                    style={[
                      styles.claimBanner,
                      myClaim.status === 'APPROVED'
                        ? { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' }
                        : myClaim.status === 'REJECTED'
                        ? { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' }
                        : { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' },
                    ]}
                  >
                    <Ionicons
                      name={
                        myClaim.status === 'APPROVED'
                          ? 'shield-checkmark'
                          : myClaim.status === 'REJECTED'
                          ? 'close-circle'
                          : 'time'
                      }
                      size={15}
                      color={
                        myClaim.status === 'APPROVED'
                          ? '#15803D'
                          : myClaim.status === 'REJECTED'
                          ? '#B91C1C'
                          : '#B45309'
                      }
                    />
                    <Text
                      style={[
                        styles.claimBannerText,
                        {
                          color:
                            myClaim.status === 'APPROVED'
                              ? '#15803D'
                              : myClaim.status === 'REJECTED'
                              ? '#B91C1C'
                              : '#B45309',
                        },
                      ]}
                    >
                      {myClaim.status === 'APPROVED'
                        ? `Đã chấp nhận • Mã đối chiếu: ${myClaim.verifyCode}`
                        : myClaim.status === 'REJECTED'
                        ? 'Người đăng chưa chấp nhận yêu cầu này'
                        : 'Đang trao đổi xác minh với người đăng tin'}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.cardFooter}>
                  <View style={styles.metaItem}>
                    <Ionicons
                      name={isLf ? 'location-outline' : 'pricetag-outline'}
                      size={14}
                      color={COLORS.primary}
                    />
                    <Text style={styles.metaText}>{isLf ? item.area : item.itemCondition}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    {isLf && isOwner && item.moderationStatus === 'approved' ? (
                      <>
                        {item.postType === 'found' ? (
                          <TouchableOpacity
                            style={styles.chatChipBtn}
                            onPress={() => openOwnerClaimsModal(item)}
                            activeOpacity={0.8}
                          >
                            <Ionicons name="chatbubbles-outline" size={13} color={COLORS.primaryDark} />
                            <Text style={styles.chatChipText}>
                              Yêu cầu ({totalOwnerClaims})
                            </Text>
                          </TouchableOpacity>
                        ) : null}
                        <TouchableOpacity
                          style={styles.returnChipBtn}
                          onPress={() => openReturnModal(item)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="checkmark-done-outline" size={13} color="#FFFFFF" />
                          <Text style={styles.claimBtnText}>Đã trao trả</Text>
                        </TouchableOpacity>
                      </>
                    ) : canClaim && !myClaim ? (
                      <TouchableOpacity
                        style={styles.claimBtn}
                        onPress={() => openClaimModal(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="hand-right-outline" size={13} color="#FFFFFF" />
                        <Text style={styles.claimBtnText}>Yêu cầu nhận đồ</Text>
                      </TouchableOpacity>
                    ) : canClaim && myClaim ? (
                      <TouchableOpacity
                        style={styles.chatChipBtn}
                        onPress={() =>
                          openChatModal({
                            claimId: myClaim.id,
                            title: item.title,
                            isOwner: false,
                            verifyCode: myClaim.verifyCode,
                            status: myClaim.status,
                          })
                        }
                        activeOpacity={0.8}
                      >
                        <Ionicons name="chatbubble-ellipses-outline" size={13} color={COLORS.primaryDark} />
                        <Text style={styles.chatChipText}>Trao đổi</Text>
                      </TouchableOpacity>
                    ) : item.contactPhone ? (
                      <View style={styles.metaItem}>
                        <Ionicons name="call-outline" size={14} color={COLORS.success} />
                        <Text style={styles.metaText}>{item.contactPhone}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}

      {/* Detail Modal */}
      <Modal
        visible={Boolean(detailItem)}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailItem(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setDetailItem(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {detailItem?._kind === 'lost-found' ? 'Chi tiết Đồ thất lạc' : 'Chi tiết Chợ sinh viên'}
              </Text>
              <TouchableOpacity onPress={() => setDetailItem(null)}>
                <Ionicons name="close" size={22} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>
            {detailItem ? (
              <ScrollView style={{ maxHeight: 400 }}>
                {detailItem.mediaType === 'VIDEO' || isVideoUrl(detailItem.imageUrl) ? (
                  Platform.OS === 'web' ? (
                    <video
                      src={resolveMediaUrl(detailItem.imageUrl, detailItem._kind)}
                      controls
                      style={{ width: '100%', height: 180, borderRadius: 12, marginBottom: 10, backgroundColor: '#0F172A' }}
                    />
                  ) : (
                    <View style={styles.detailVideoBox}>
                      <Ionicons name="videocam" size={32} color="#FFFFFF" />
                      <Text style={styles.detailVideoLabel}>Video minh họa đính kèm</Text>
                    </View>
                  )
                ) : (
                  <Image
                    source={{ uri: resolveMediaUrl(detailItem.imageUrl, detailItem._kind) }}
                    style={styles.detailImage}
                    resizeMode="cover"
                  />
                )}
                <Text style={styles.detailTitle}>{detailItem.title}</Text>
                {detailItem._kind === 'market' ? (
                  <Text style={styles.priceText}>{detailItem.priceLabel}</Text>
                ) : null}
                <Text style={styles.detailMeta}>
                  Người đăng: {detailItem.authorName} ({detailItem.authorMssv})
                </Text>
                <Text style={styles.detailMeta}>
                  {detailItem._kind === 'lost-found'
                    ? `Khu vực: ${detailItem.area}`
                    : `Danh mục: ${detailItem.category} • Tình trạng: ${detailItem.itemCondition}`}
                </Text>
                {detailItem.claimedByName ? (
                  <Text style={[styles.detailMeta, { color: COLORS.primaryDark, fontWeight: '700' }]}>
                    Đã trao trả cho: {detailItem.claimedByName} ({detailItem.claimedByMssv})
                  </Text>
                ) : null}
                {detailItem.contactPhone ? (
                  <Text style={styles.detailPhone}>Liên hệ: {detailItem.contactPhone}</Text>
                ) : null}
                <Text style={styles.detailDesc}>{detailItem.description}</Text>

                {detailItem._kind === 'lost-found' &&
                detailItem.postType === 'found' &&
                detailItem.moderationStatus === 'approved' &&
                detailItem.authorMssv !== user?.mssv &&
                !detailItem.myClaim ? (
                  <TouchableOpacity
                    style={styles.detailClaimBtn}
                    onPress={() => openClaimModal(detailItem)}
                  >
                    <Ionicons name="hand-right-outline" size={16} color="#FFFFFF" />
                    <Text style={styles.detailClaimBtnText}>Tôi là chủ món đồ này — Yêu cầu nhận</Text>
                  </TouchableOpacity>
                ) : null}

                {detailItem._kind === 'lost-found' && detailItem.myClaim ? (
                  <TouchableOpacity
                    style={[styles.detailClaimBtn, { backgroundColor: COLORS.primarySoft }]}
                    onPress={() =>
                      openChatModal({
                        claimId: detailItem.myClaim.id,
                        title: detailItem.title,
                        isOwner: false,
                        verifyCode: detailItem.myClaim.verifyCode,
                        status: detailItem.myClaim.status,
                      })
                    }
                  >
                    <Ionicons name="chatbubble-ellipses-outline" size={16} color={COLORS.primaryDark} />
                    <Text style={[styles.detailClaimBtnText, { color: COLORS.primaryDark }]}>
                      Mở phòng trao đổi xác minh
                    </Text>
                  </TouchableOpacity>
                ) : null}

                {detailItem._kind === 'lost-found' &&
                (detailItem.isMine || detailItem.authorMssv === user?.mssv) &&
                detailItem.moderationStatus === 'approved' ? (
                  <View style={{ gap: 8, marginTop: 12 }}>
                    {detailItem.postType === 'found' ? (
                      <TouchableOpacity
                        style={[styles.detailClaimBtn, { marginTop: 0, backgroundColor: COLORS.primarySoft }]}
                        onPress={() => openOwnerClaimsModal(detailItem)}
                      >
                        <Ionicons name="chatbubbles-outline" size={16} color={COLORS.primaryDark} />
                        <Text style={[styles.detailClaimBtnText, { color: COLORS.primaryDark }]}>
                          Xem yêu cầu nhận đồ &amp; nhắn tin
                        </Text>
                      </TouchableOpacity>
                    ) : null}
                    <TouchableOpacity
                      style={[styles.detailClaimBtn, { marginTop: 0, backgroundColor: COLORS.success }]}
                      onPress={() => openReturnModal(detailItem)}
                    >
                      <Ionicons name="checkmark-done-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.detailClaimBtnText}>Xác nhận đã trao trả</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}

                {detailItem._kind === 'lost-found' &&
                detailItem.moderationStatus === 'approved' &&
                detailItem.disputeStatus !== 'OPEN' ? (
                  <TouchableOpacity
                    style={styles.disputeLinkBtn}
                    onPress={() => openDisputeModal(detailItem)}
                  >
                    <Ionicons name="flag-outline" size={14} color={COLORS.danger} />
                    <Text style={styles.disputeLinkText}>Báo tranh chấp / khiếu nại lên Admin</Text>
                  </TouchableOpacity>
                ) : null}
              </ScrollView>
            ) : null}
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setDetailItem(null)}>
              <Text style={styles.modalCloseBtnText}>Đóng</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Create Post Modal */}
      <Modal
        visible={createOpen}
        transparent
        animationType="slide"
        onRequestClose={() => !submitting && setCreateOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => !submitting && setCreateOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {section === 'lost-found' ? 'Đăng tin Tìm đồ thất lạc' : 'Đăng tin Chợ sinh viên'}
              </Text>
              <TouchableOpacity onPress={() => !submitting && setCreateOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled">
              {formError ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
                  <Text style={styles.errorText}>{formError}</Text>
                </View>
              ) : null}

              {section === 'lost-found' ? (
                <>
                  <Text style={styles.fieldLabel}>Loại tin *</Text>
                  <View style={styles.chipRow}>
                    {[
                      { key: 'lost', label: 'Báo mất đồ' },
                      { key: 'found', label: 'Nhặt được đồ' },
                    ].map((opt) => (
                      <TouchableOpacity
                        key={opt.key}
                        style={[styles.chip, lfType === opt.key && styles.chipActive]}
                        onPress={() => setLfType(opt.key)}
                      >
                        <Text style={[styles.chipText, lfType === opt.key && styles.chipTextActive]}>
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {lfType === 'found' ? (
                    <>
                      <Text style={styles.fieldLabel}>Hình thức giữ đồ</Text>
                      <View style={styles.chipRow}>
                        {[
                          { key: 'SELF_HOLD', label: 'Tôi đang giữ' },
                          { key: 'OFFICE_HOLD', label: 'Đã gửi Văn phòng / CTSV' },
                        ].map((opt) => (
                          <TouchableOpacity
                            key={opt.key}
                            style={[styles.chip, lfHandoverMode === opt.key && styles.chipActive]}
                            onPress={() => setLfHandoverMode(opt.key)}
                          >
                            <Text style={[styles.chipText, lfHandoverMode === opt.key && styles.chipTextActive]}>
                              {opt.label}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </>
                  ) : null}

                  <Text style={styles.fieldLabel}>Tiêu đề đồ vật *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ví dụ: Thẻ sinh viên / Tai nghe..."
                    placeholderTextColor="#94A3B8"
                    value={lfTitle}
                    onChangeText={setLfTitle}
                  />

                  <Text style={styles.fieldLabel}>Khu vực *</Text>
                  <View style={styles.chipRow}>
                    {LF_AREAS.map((area) => (
                      <TouchableOpacity
                        key={area}
                        style={[styles.chip, lfArea === area && styles.chipActive]}
                        onPress={() => setLfArea(area)}
                      >
                        <Text style={[styles.chipText, lfArea === area && styles.chipTextActive]}>
                          {area}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.fieldLabel}>Số điện thoại liên hệ</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0901234567"
                    placeholderTextColor="#94A3B8"
                    keyboardType="phone-pad"
                    value={lfPhone}
                    onChangeText={setLfPhone}
                  />

                  <Text style={styles.fieldLabel}>Mô tả chi tiết *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Mô tả đặc điểm nhận dạng, thời gian rơi/nhặt..."
                    placeholderTextColor="#94A3B8"
                    multiline
                    value={lfDesc}
                    onChangeText={setLfDesc}
                  />

                  <Text style={styles.fieldLabel}>Ảnh / Video minh họa (tùy chọn)</Text>
                  <View style={styles.mediaPickerRow}>
                    <TouchableOpacity style={styles.mediaPickBtn} onPress={() => pickMedia('image')}>
                      <Ionicons name="image-outline" size={16} color={COLORS.primaryDark} />
                      <Text style={styles.mediaPickText}>Chọn Ảnh</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.mediaPickBtn} onPress={() => pickMedia('video')}>
                      <Ionicons name="videocam-outline" size={16} color={COLORS.primaryDark} />
                      <Text style={styles.mediaPickText}>Chọn Video</Text>
                    </TouchableOpacity>
                  </View>
                  {selectedMedia ? (
                    <View style={styles.mediaPreviewBox}>
                      {selectedMedia.type === 'video' ? (
                        <View style={styles.videoThumbBox}>
                          <Ionicons name="videocam" size={22} color="#FFFFFF" />
                          <Text style={styles.videoThumbText}>Video</Text>
                        </View>
                      ) : (
                        <Image source={{ uri: selectedMedia.uri }} style={styles.mediaPreviewThumb} resizeMode="cover" />
                      )}
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.text }} numberOfLines={1}>
                          {selectedMedia.fileName}
                        </Text>
                        <Text style={{ fontSize: 11, color: COLORS.textMuted }}>
                          {selectedMedia.type === 'video' ? 'Video đính kèm' : 'Ảnh đính kèm'}
                        </Text>
                      </View>
                      <TouchableOpacity onPress={() => setSelectedMedia(null)} style={styles.mediaRemoveBtn}>
                        <Ionicons name="trash-outline" size={15} color={COLORS.danger} />
                        <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.danger }}>Xóa</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </>
              ) : (
                <>
                  <Text style={styles.fieldLabel}>Tên món đồ *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ví dụ: Giáo trình Java / Bàn phím cơ..."
                    placeholderTextColor="#94A3B8"
                    value={mkTitle}
                    onChangeText={setMkTitle}
                  />

                  <Text style={styles.fieldLabel}>Danh mục *</Text>
                  <View style={styles.chipRow}>
                    {MK_CATEGORIES.map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        style={[styles.chip, mkCategory === cat && styles.chipActive]}
                        onPress={() => setMkCategory(cat)}
                      >
                        <Text style={[styles.chipText, mkCategory === cat && styles.chipTextActive]}>
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.fieldLabel}>Giá (VNĐ, nhập 0 nếu tặng miễn phí)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ví dụ: 50000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={mkPrice}
                    onChangeText={setMkPrice}
                  />

                  <Text style={styles.fieldLabel}>Tình trạng</Text>
                  <View style={styles.chipRow}>
                    {MK_CONDITIONS.map((cond) => (
                      <TouchableOpacity
                        key={cond}
                        style={[styles.chip, mkCondition === cond && styles.chipActive]}
                        onPress={() => setMkCondition(cond)}
                      >
                        <Text style={[styles.chipText, mkCondition === cond && styles.chipTextActive]}>
                          {cond}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.fieldLabel}>Số điện thoại liên hệ</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0901234567"
                    placeholderTextColor="#94A3B8"
                    keyboardType="phone-pad"
                    value={mkPhone}
                    onChangeText={setMkPhone}
                  />

                  <Text style={styles.fieldLabel}>Mô tả chi tiết *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Thông tin tình trạng, địa điểm giao dịch trong trường..."
                    placeholderTextColor="#94A3B8"
                    multiline
                    value={mkDesc}
                    onChangeText={setMkDesc}
                  />

                  <Text style={styles.fieldLabel}>Ảnh / Video minh họa (tùy chọn)</Text>
                  <View style={styles.mediaPickerRow}>
                    <TouchableOpacity style={styles.mediaPickBtn} onPress={() => pickMedia('image')}>
                      <Ionicons name="image-outline" size={16} color={COLORS.primaryDark} />
                      <Text style={styles.mediaPickText}>Chọn Ảnh</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.mediaPickBtn} onPress={() => pickMedia('video')}>
                      <Ionicons name="videocam-outline" size={16} color={COLORS.primaryDark} />
                      <Text style={styles.mediaPickText}>Chọn Video</Text>
                    </TouchableOpacity>
                  </View>
                  {selectedMedia ? (
                    <View style={styles.mediaPreviewBox}>
                      {selectedMedia.type === 'video' ? (
                        <View style={styles.videoThumbBox}>
                          <Ionicons name="videocam" size={22} color="#FFFFFF" />
                          <Text style={styles.videoThumbText}>Video</Text>
                        </View>
                      ) : (
                        <Image source={{ uri: selectedMedia.uri }} style={styles.mediaPreviewThumb} resizeMode="cover" />
                      )}
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.text }} numberOfLines={1}>
                          {selectedMedia.fileName}
                        </Text>
                        <Text style={{ fontSize: 11, color: COLORS.textMuted }}>
                          {selectedMedia.type === 'video' ? 'Video đính kèm' : 'Ảnh đính kèm'}
                        </Text>
                      </View>
                      <TouchableOpacity onPress={() => setSelectedMedia(null)} style={styles.mediaRemoveBtn}>
                        <Ionicons name="trash-outline" size={15} color={COLORS.danger} />
                        <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.danger }}>Xóa</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </>
              )}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setCreateOpen(false)}
                disabled={submitting}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitBtn, submitting && { opacity: 0.7 }]}
                onPress={handleSubmitPost}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSubmitText}>Gửi bài đăng</Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Custom Submission Confirmation Modal */}
      <Modal
        visible={successModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSuccessModalVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setSuccessModalVisible(false)}>
          <Pressable style={[styles.modalCard, { alignItems: 'center' }]} onPress={() => {}}>
            <View style={styles.successIconWrap}>
              <Ionicons name="checkmark-circle" size={38} color={COLORS.success} />
            </View>
            <Text style={styles.successTitle}>{successModalMessage.title}</Text>
            <Text style={styles.successDesc}>{successModalMessage.desc}</Text>
            <TouchableOpacity
              style={[styles.modalCloseBtn, { width: '100%' }]}
              onPress={() => setSuccessModalVisible(false)}
            >
              <Text style={styles.modalCloseBtnText}>Đã hiểu</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Claim Verification Modal */}
      <Modal
        visible={Boolean(claimTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => !claimSubmitting && setClaimTarget(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => !claimSubmitting && setClaimTarget(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Xác minh nhận đồ thất lạc</Text>
              <TouchableOpacity onPress={() => !claimSubmitting && setClaimTarget(null)}>
                <Ionicons name="close" size={22} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>
            {claimTarget ? (
              <Text style={{ fontSize: 13, color: COLORS.textSecondary, marginBottom: 10 }}>
                Món đồ: <Text style={{ fontWeight: '700', color: COLORS.text }}>{claimTarget.title}</Text> ({claimTarget.area})
              </Text>
            ) : null}
            {claimError ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
                <Text style={styles.errorText}>{claimError}</Text>
              </View>
            ) : null}
            <Text style={styles.fieldLabel}>Đặc điểm chứng minh là đồ của bạn *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Ví dụ: Bên trong ví có thẻ SV 21050189, màu sắc, vết xước..."
              placeholderTextColor="#94A3B8"
              multiline
              value={claimNote}
              onChangeText={setClaimNote}
            />
            <Text style={styles.fieldLabel}>Số điện thoại liên hệ *</Text>
            <TextInput
              style={styles.input}
              placeholder="0901234567"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={claimPhone}
              onChangeText={setClaimPhone}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setClaimTarget(null)}
                disabled={claimSubmitting}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitBtn, claimSubmitting && { opacity: 0.7 }]}
                onPress={handleSubmitClaim}
                disabled={claimSubmitting}
              >
                {claimSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSubmitText}>Gửi yêu cầu</Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Owner Claims List Modal */}
      <Modal
        visible={Boolean(ownerClaimsPost)}
        transparent
        animationType="fade"
        onRequestClose={() => setOwnerClaimsPost(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setOwnerClaimsPost(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Yêu cầu nhận đồ ({ownerClaims.length})</Text>
              <TouchableOpacity onPress={() => setOwnerClaimsPost(null)}>
                <Ionicons name="close" size={22} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>
            {ownerClaimsLoading ? (
              <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 20 }} />
            ) : ownerClaims.length === 0 ? (
              <Text style={styles.emptySub}>Chưa có sinh viên nào gửi yêu cầu nhận món đồ này.</Text>
            ) : (
              <ScrollView style={{ maxHeight: 380 }}>
                {ownerClaims.map((c) => (
                  <View key={c.id} style={styles.ownerClaimCard}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ fontWeight: '700', color: COLORS.text, fontSize: 13 }}>
                        {c.claimantName} ({c.claimantMssv})
                      </Text>
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color: c.status === 'APPROVED' ? '#16A34A' : c.status === 'REJECTED' ? '#DC2626' : '#D97706',
                        }}
                      >
                        {c.status === 'APPROVED' ? `Đã chấp nhận (${c.verifyCode})` : c.status === 'REJECTED' ? 'Đã từ chối' : 'Chờ xác minh'}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 4 }}>
                      {c.verificationNote}
                    </Text>
                    <Text style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 3 }}>
                      SĐT: {c.contactPhone} • {c.messageCount || 0} tin nhắn
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                      <TouchableOpacity
                        style={styles.chatChipBtn}
                        onPress={() =>
                          openChatModal({
                            claimId: c.id,
                            title: ownerClaimsPost.title,
                            isOwner: true,
                            verifyCode: c.verifyCode,
                            status: c.status,
                          })
                        }
                      >
                        <Ionicons name="chatbubble-ellipses-outline" size={13} color={COLORS.primaryDark} />
                        <Text style={styles.chatChipText}>Nhắn tin</Text>
                      </TouchableOpacity>
                      {c.status === 'PENDING' ? (
                        <>
                          <TouchableOpacity
                            style={styles.returnChipBtn}
                            disabled={ownerClaimActionLoading}
                            onPress={() => handleOwnerClaimDecision(c.id, 'approve')}
                          >
                            <Text style={styles.claimBtnText}>Chấp nhận</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.returnChipBtn, { backgroundColor: COLORS.danger }]}
                            disabled={ownerClaimActionLoading}
                            onPress={() => handleOwnerClaimDecision(c.id, 'reject')}
                          >
                            <Text style={styles.claimBtnText}>Từ chối</Text>
                          </TouchableOpacity>
                        </>
                      ) : null}
                    </View>
                  </View>
                ))}
              </ScrollView>
            )}
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setOwnerClaimsPost(null)}>
              <Text style={styles.modalCloseBtnText}>Đóng</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Private Chat Modal */}
      <Modal
        visible={Boolean(chatContext)}
        transparent
        animationType="slide"
        onRequestClose={() => setChatContext(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setChatContext(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  Trao đổi xác minh
                </Text>
                <Text style={{ fontSize: 12, color: COLORS.textMuted }} numberOfLines={1}>
                  {chatContext?.title}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setChatContext(null)}>
                <Ionicons name="close" size={22} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            {chatContext?.status === 'APPROVED' && chatContext?.verifyCode ? (
              <View style={[styles.claimBanner, { backgroundColor: '#DCFCE7', borderColor: '#86EFAC', marginBottom: 8 }]}>
                <Ionicons name="shield-checkmark" size={15} color="#15803D" />
                <Text style={[styles.claimBannerText, { color: '#15803D' }]}>
                  Mã đối chiếu khi nhận đồ: {chatContext.verifyCode}
                </Text>
              </View>
            ) : null}

            <ScrollView style={{ maxHeight: 300, marginBottom: 10 }}>
              {chatLoading ? (
                <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 20 }} />
              ) : chatMessages.length === 0 ? (
                <Text style={styles.emptySub}>Chưa có tin nhắn nào.</Text>
              ) : (
                chatMessages.map((m) => (
                  <View
                    key={m.id}
                    style={[styles.chatBubble, m.isMine ? styles.chatBubbleMine : styles.chatBubbleOther]}
                  >
                    <Text style={styles.chatSender}>
                      {m.senderName} ({m.isOwner ? 'Người đăng' : 'Người nhận'})
                    </Text>
                    <Text style={[styles.chatText, m.isMine && { color: '#FFFFFF' }]}>{m.message}</Text>
                    <Text style={[styles.chatTime, m.isMine && { color: 'rgba(255,255,255,0.75)' }]}>
                      {m.createdAtFormatted}
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>

            {chatContext?.isOwner && chatContext?.status === 'PENDING' ? (
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                <TouchableOpacity
                  style={[styles.returnChipBtn, { flex: 1, justifyContent: 'center', paddingVertical: 8 }]}
                  disabled={ownerClaimActionLoading}
                  onPress={() => handleChatDecision('approve')}
                >
                  <Ionicons name="checkmark-circle-outline" size={14} color="#FFFFFF" />
                  <Text style={styles.claimBtnText}>Chấp nhận yêu cầu</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.returnChipBtn, { flex: 1, justifyContent: 'center', paddingVertical: 8, backgroundColor: COLORS.danger }]}
                  disabled={ownerClaimActionLoading}
                  onPress={() => handleChatDecision('reject')}
                >
                  <Ionicons name="close-circle-outline" size={14} color="#FFFFFF" />
                  <Text style={styles.claimBtnText}>Từ chối</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {chatContext?.isOwner &&
            chatContext?.status === 'APPROVED' &&
            chatContext?.postModerationStatus === 'approved' &&
            chatContext?.postId ? (
              <TouchableOpacity
                style={[styles.returnChipBtn, { justifyContent: 'center', paddingVertical: 9, marginBottom: 10 }]}
                onPress={() => {
                  const target = lfItems.find((x) => x.id === chatContext.postId) || {
                    id: chatContext.postId,
                    title: chatContext.title,
                    postType: 'found',
                    approvedClaimCount: 1,
                  };
                  setChatContext(null);
                  openReturnModal(target);
                }}
              >
                <Ionicons name="checkmark-done-outline" size={15} color="#FFFFFF" />
                <Text style={styles.claimBtnText}>Xác nhận đã trao trả</Text>
              </TouchableOpacity>
            ) : null}

            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                placeholder="Nhắn tin hỏi thêm đặc điểm / hẹn gặp..."
                placeholderTextColor="#94A3B8"
                value={chatInput}
                onChangeText={setChatInput}
              />
              <TouchableOpacity
                style={[styles.createBtn, { paddingVertical: 10 }, chatSending && { opacity: 0.7 }]}
                onPress={handleSendChatMessage}
                disabled={chatSending}
              >
                {chatSending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="send" size={16} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Owner Confirm Return Modal */}
      <Modal
        visible={Boolean(returnTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => !returnSubmitting && setReturnTarget(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => !returnSubmitting && setReturnTarget(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Xác nhận đã trao trả</Text>
              <TouchableOpacity onPress={() => !returnSubmitting && setReturnTarget(null)}>
                <Ionicons name="close" size={22} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>
            <Text style={{ fontSize: 13, color: COLORS.textSecondary, marginBottom: 10 }}>
              Xác nhận món đồ <Text style={{ fontWeight: '700', color: COLORS.text }}>{returnTarget?.title}</Text> đã được trao trả thành công.
            </Text>
            {returnError ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
                <Text style={styles.errorText}>{returnError}</Text>
              </View>
            ) : null}
            {returnTarget?.postType === 'found' && (returnTarget?.approvedClaimCount || 0) > 0 ? (
              <>
                <Text style={styles.fieldLabel}>Mã xác nhận 6 số của người nhận *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nhập mã 6 số đối chiếu..."
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={returnVerifyCode}
                  onChangeText={setReturnVerifyCode}
                />
              </>
            ) : null}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setReturnTarget(null)}
                disabled={returnSubmitting}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitBtn, { backgroundColor: COLORS.success }, returnSubmitting && { opacity: 0.7 }]}
                onPress={handleConfirmReturn}
                disabled={returnSubmitting}
              >
                {returnSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSubmitText}>Xác nhận</Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Dispute Report Modal */}
      <Modal
        visible={Boolean(disputeTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => !disputeSubmitting && setDisputeTarget(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => !disputeSubmitting && setDisputeTarget(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Báo tranh chấp / khiếu nại</Text>
              <TouchableOpacity onPress={() => !disputeSubmitting && setDisputeTarget(null)}>
                <Ionicons name="close" size={22} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>
            {disputeError ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
                <Text style={styles.errorText}>{disputeError}</Text>
              </View>
            ) : null}
            <Text style={styles.fieldLabel}>Lý do khiếu nại gửi Ban Quản trị *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Mô tả dấu hiệu nhận vơ, sai thông tin hoặc tranh chấp..."
              placeholderTextColor="#94A3B8"
              multiline
              value={disputeReason}
              onChangeText={setDisputeReason}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setDisputeTarget(null)}
                disabled={disputeSubmitting}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitBtn, { backgroundColor: COLORS.danger }, disputeSubmitting && { opacity: 0.7 }]}
                onPress={handleSubmitDispute}
                disabled={disputeSubmitting}
              >
                {disputeSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSubmitText}>Gửi khiếu nại</Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
      {/* Inbox Modal: Hộp tin nhắn nhận đồ */}
      <Modal
        visible={inboxOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setInboxOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setInboxOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tin nhắn nhận đồ ({myThreads.length})</Text>
              <TouchableOpacity onPress={() => setInboxOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>
            {myThreads.length === 0 ? (
              <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                <Ionicons name="chatbubbles-outline" size={34} color={COLORS.textMuted} />
                <Text style={[styles.emptySub, { marginTop: 8 }]}>
                  Chưa có cuộc trao đổi xác minh nhận đồ nào.
                </Text>
              </View>
            ) : (
              <ScrollView style={{ maxHeight: 400 }}>
                {myThreads.map((t) => {
                  const otherName = t.isOwner
                    ? `${t.claimantName || 'Sinh viên'} (${t.claimantMssv || ''})`
                    : `${t.ownerName || 'Người đăng'} (${t.ownerMssv || ''})`;
                  return (
                    <TouchableOpacity
                      key={t.id}
                      style={styles.ownerClaimCard}
                      activeOpacity={0.8}
                      onPress={() =>
                        openChatModal({
                          claimId: t.id,
                          postId: t.postId,
                          title: t.postTitle || 'Đồ thất lạc',
                          isOwner: Boolean(t.isOwner),
                          verifyCode: t.verifyCode,
                          status: t.status,
                          postModerationStatus: t.postModerationStatus,
                        })
                      }
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <Text style={{ fontWeight: '700', color: COLORS.text, fontSize: 13, flex: 1 }} numberOfLines={1}>
                          {t.postTitle}
                        </Text>
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: '700',
                            color: t.status === 'APPROVED' ? '#16A34A' : t.status === 'REJECTED' ? '#DC2626' : '#D97706',
                          }}
                        >
                          {t.status === 'APPROVED' ? `Đã duyệt (${t.verifyCode})` : t.status === 'REJECTED' ? 'Từ chối' : 'Chờ xác minh'}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 11, color: COLORS.primaryDark, fontWeight: '600', marginTop: 3 }}>
                        {t.isOwner ? 'Người yêu cầu nhận:' : 'Người đăng tin:'} {otherName}
                      </Text>
                      <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 4 }} numberOfLines={1}>
                        {t.lastMessage}
                      </Text>
                      <Text style={{ fontSize: 10, color: COLORS.textMuted, marginTop: 4 }}>
                        {t.lastMessageAt} • {t.messageCount || 0} tin nhắn
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setInboxOpen(false)}>
              <Text style={styles.modalCloseBtnText}>Đóng</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
  },
  createBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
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
  searchFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.backgroundAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    height: 38,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text },
  scopeSwitch: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    padding: 2,
  },
  scopeBtn: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 7 },
  scopeBtnActive: { backgroundColor: COLORS.surface, ...SHADOWS.card },
  scopeText: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted },
  scopeTextActive: { color: COLORS.primary, fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { padding: 14, paddingBottom: 28, gap: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  badgeGroup: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', flex: 1 },
  pill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: RADIUS.pill },
  pillText: { fontSize: 11, fontWeight: '700' },
  dateText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  priceText: { fontSize: 15, fontWeight: '800', color: COLORS.danger, marginTop: 4 },
  cardDesc: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 10, textAlign: 'center' },
  emptySub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, textAlign: 'center' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  detailTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  detailMeta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 6 },
  detailPhone: { fontSize: 13, color: COLORS.primaryDark, fontWeight: '700', marginTop: 6 },
  detailDesc: { fontSize: 14, color: COLORS.text, lineHeight: 20, marginTop: 12, marginBottom: 14 },
  modalCloseBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  modalCloseBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.dangerSoft,
    padding: 10,
    borderRadius: RADIUS.sm,
    marginBottom: 10,
  },
  errorText: { flex: 1, fontSize: 12, color: COLORS.danger, fontWeight: '600' },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginTop: 10, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.backgroundAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 13,
    color: COLORS.text,
  },
  textArea: { height: 84, paddingTop: 10, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.primaryDark, fontWeight: '700' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  modalCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.backgroundAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
  modalSubmitBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubmitText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  successIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  successTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  successDesc: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginTop: 6, marginBottom: 14 },
  lfFilterRow: { flexDirection: 'row', gap: 8 },
  lfFilterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lfFilterChipActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  lfFilterText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  lfFilterTextActive: { color: COLORS.primaryDark, fontWeight: '700' },
  cardBodyRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  cardThumb: { width: 72, height: 72, borderRadius: RADIUS.md, backgroundColor: COLORS.backgroundAlt },
  detailImage: { width: '100%', height: 170, borderRadius: RADIUS.md, marginBottom: 10, backgroundColor: COLORS.backgroundAlt },
  claimBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  claimBannerText: { fontSize: 12, fontWeight: '700', flex: 1 },
  claimBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  claimBtnText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  detailClaimBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  detailClaimBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  lfFilterWrap: { gap: 6 },
  lfStatusChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.backgroundAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lfStatusChipActive: { backgroundColor: '#DCFCE7', borderColor: '#16A34A' },
  lfStatusText: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted },
  lfStatusTextActive: { color: '#15803D', fontWeight: '700' },
  chatChipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  chatChipText: { fontSize: 11, fontWeight: '700', color: COLORS.primaryDark },
  returnChipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.success,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  disputeLinkBtn: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
  },
  disputeLinkText: { fontSize: 12, fontWeight: '600', color: COLORS.danger },
  ownerClaimCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: 8,
    backgroundColor: COLORS.background,
  },
  chatBubble: {
    padding: 10,
    borderRadius: RADIUS.md,
    marginBottom: 8,
    maxWidth: '88%',
  },
  chatBubbleMine: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
  },
  chatBubbleOther: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.backgroundAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chatSender: { fontSize: 10, fontWeight: '700', color: COLORS.textMuted, marginBottom: 2 },
  chatText: { fontSize: 13, color: COLORS.text, lineHeight: 18 },
  chatTime: { fontSize: 10, color: COLORS.textMuted, marginTop: 4, alignSelf: 'flex-end' },
  inboxBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
  },
  inboxBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  inboxBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  inboxBadgeText: { fontSize: 10, fontWeight: '800', color: '#FFFFFF' },
  lfDivider: { width: 1, height: 18, backgroundColor: COLORS.border, alignSelf: 'center', marginHorizontal: 2 },
  lfStatusTabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 18,
  },
  lfStatusTab: {
    paddingVertical: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  lfStatusTabActive: {
    borderBottomColor: COLORS.primary,
  },
  lfStatusTabText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  lfStatusTabTextActive: { color: COLORS.primary, fontWeight: '700' },
  mediaPickerRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  mediaPickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  mediaPickText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  mediaPreviewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    marginBottom: 8,
  },
  mediaPreviewThumb: { width: 56, height: 56, borderRadius: RADIUS.sm, backgroundColor: COLORS.backgroundAlt },
  mediaRemoveBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 6 },
  videoThumbBox: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  videoThumbText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  detailVideoBox: {
    width: '100%',
    height: 170,
    borderRadius: RADIUS.md,
    marginBottom: 10,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  detailVideoLabel: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});
