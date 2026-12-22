import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import { COLORS, RADIUS, SHADOWS } from '../theme';
import { getScheduleTimeLabel, normalizeBuildingName } from '../utils/format';

const DAY_LABELS = ['Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7', 'CN'];
const MONTH_COL_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function toLocalISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseISODateLocal(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function addDays(date, offset) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + offset);
  return d;
}

function formatDayHeading(iso) {
  const d = parseISODateLocal(iso);
  const dowIdx = d.getDay() === 0 ? 6 : d.getDay() - 1;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${DAY_LABELS[dowIdx]}, ${dd}/${mm}/${yyyy}`;
}

function formatShortVNDate(iso) {
  const d = parseISODateLocal(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function getScheduleTypeInfo(item) {
  if (item.canceled || item.status === 'canceled') {
    return { text: 'Lịch bị hủy', color: '#DC2626', bg: '#FEE2E2', dot: '#DC2626' };
  }
  if (item.scheduleType === 'exam') {
    return { text: 'Lịch thi', color: '#16A34A', bg: '#DCFCE7', dot: '#16A34A' };
  }
  if (item.scheduleType === 'makeup_class') {
    return { text: 'Học bù', color: '#0284C7', bg: '#E0F2FE', dot: '#F59E0B' };
  }
  return { text: 'Lịch học', color: '#B45309', bg: '#FEF3C7', dot: '#F59E0B' };
}

function getDayDots(dayItems) {
  const dots = [];
  if (dayItems.some((i) => !i.canceled && i.status !== 'canceled' && i.scheduleType !== 'exam')) {
    dots.push('#F59E0B');
  }
  if (dayItems.some((i) => !i.canceled && i.status !== 'canceled' && i.scheduleType === 'exam')) {
    dots.push('#16A34A');
  }
  if (dayItems.some((i) => i.canceled || i.status === 'canceled')) {
    dots.push('#DC2626');
  }
  return dots;
}

export default function ScheduleScreen({ route, navigation }) {
  const [activeTab, setActiveTab] = useState(route?.params?.tab === 'courses' ? 'courses' : 'schedules');
  const [viewMode, setViewMode] = useState('week'); // 'day' | 'week' | 'month'
  const [selectedIso, setSelectedIso] = useState(() => toLocalISODate(new Date()));
  const [weekMonday, setWeekMonday] = useState(() => getMondayOfWeek(new Date()));
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [schedules, setSchedules] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const scrollViewRef = useRef(null);
  const sectionYRef = useRef({});
  const weekSectionsTopYRef = useRef(0);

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
      // Keep current state on transient network error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    return subscribeReconnect(() => {
      loadData();
    });
  }, [loadData]);

  async function onRefresh() {
    setRefreshing(true);
    await resolveApiUrl(true);
    await loadData();
    setRefreshing(false);
  }

  const todayIso = toLocalISODate(new Date());

  const schedulesByDate = useMemo(() => {
    const map = {};
    (schedules || []).forEach((item) => {
      if (!item.sessionDate) return;
      if (!map[item.sessionDate]) map[item.sessionDate] = [];
      map[item.sessionDate].push(item);
    });
    Object.keys(map).forEach((k) => {
      map[k].sort((a, b) => (a.fromPeriod || 0) - (b.fromPeriod || 0));
    });
    return map;
  }, [schedules]);

  const nearestScheduleIso = useMemo(() => {
    const dates = Object.keys(schedulesByDate).sort();
    if (!dates.length) return null;
    const upcoming = dates.find((d) => d >= todayIso);
    return upcoming || dates[dates.length - 1];
  }, [schedulesByDate, todayIso]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(weekMonday, i);
      return {
        label: DAY_LABELS[i],
        dayNum: d.getDate(),
        iso: toLocalISODate(d),
      };
    });
  }, [weekMonday]);

  const monthCells = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadingBlanks = (firstDay.getDay() + 6) % 7; // Mon=0..Sun=6

    const cells = [];
    for (let i = 0; i < leadingBlanks; i++) {
      cells.push({ key: `blank_${i}`, empty: true });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      cells.push({
        key: toLocalISODate(d),
        empty: false,
        dayNum: day,
        iso: toLocalISODate(d),
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ key: `tail_${cells.length}`, empty: true });
    }
    return cells;
  }, [monthCursor]);

  function jumpToDate(iso) {
    if (!iso) return;
    const d = parseISODateLocal(iso);
    setSelectedIso(iso);
    setWeekMonday(getMondayOfWeek(d));
    setMonthCursor(new Date(d.getFullYear(), d.getMonth(), 1));
  }

  function shiftDay(deltaDays) {
    const nextDate = addDays(parseISODateLocal(selectedIso), deltaDays);
    jumpToDate(toLocalISODate(nextDate));
  }

  function shiftWeek(deltaDays) {
    const nextMonday = addDays(weekMonday, deltaDays);
    setWeekMonday(nextMonday);
    const currentDow = parseISODateLocal(selectedIso).getDay();
    const dowIdx = currentDow === 0 ? 6 : currentDow - 1;
    const nextSelected = addDays(nextMonday, dowIdx);
    setSelectedIso(toLocalISODate(nextSelected));
    setMonthCursor(new Date(nextSelected.getFullYear(), nextSelected.getMonth(), 1));
  }

  function shiftMonth(deltaMonths) {
    const nextMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + deltaMonths, 1);
    setMonthCursor(nextMonth);
    const iso = toLocalISODate(nextMonth);
    setSelectedIso(iso);
    setWeekMonday(getMondayOfWeek(nextMonth));
  }

  function handleWeekDayPress(iso) {
    setSelectedIso(iso);
    const yOffset = sectionYRef.current[iso];
    if (typeof yOffset === 'number' && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        y: Math.max(0, weekSectionsTopYRef.current + yOffset - 8),
        animated: true,
      });
    }
  }

  const selectedDayItems = useMemo(() => {
    return schedulesByDate[selectedIso] || [];
  }, [schedulesByDate, selectedIso]);

  const weekSections = useMemo(() => {
    return weekDays
      .map((wd) => ({
        iso: wd.iso,
        heading: formatDayHeading(wd.iso),
        items: schedulesByDate[wd.iso] || [],
      }))
      .filter((sec) => sec.items.length > 0);
  }, [weekDays, schedulesByDate]);

  const monthTitle = useMemo(() => {
    const refDate = viewMode === 'month' ? monthCursor : parseISODateLocal(selectedIso);
    const mm = String(refDate.getMonth() + 1).padStart(2, '0');
    return `Tháng ${mm}, ${refDate.getFullYear()}`;
  }, [viewMode, monthCursor, selectedIso]);

  function renderScheduleCard(item, idx) {
    const timeBadge = getScheduleTimeLabel(item.timeStatus);
    const typeInfo = getScheduleTypeInfo(item);
    const buildingText = normalizeBuildingName(item.building);
    const locationText = buildingText ? `${buildingText} - Phòng ${item.room}` : `Phòng ${item.room}`;
    const isPast = item.timeStatus === 'past' || item.timeStatus === 'today_ended';
    const canScanQr = (item.timeStatus === 'ongoing' || item.qrActive) && !item.canceled;

    return (
      <View
        key={`${item.courseClassId}_${item.sessionDate}_${item.fromPeriod}_${idx}`}
        style={[
          styles.card,
          { borderLeftWidth: 4, borderLeftColor: typeInfo.dot },
          isPast && styles.cardPast,
        ]}
      >
        <View style={styles.cardTop}>
          <View style={styles.badgeGroup}>
            <View style={[styles.pill, { backgroundColor: typeInfo.bg }]}>
              <Text style={[styles.pillText, { color: typeInfo.color }]}>{typeInfo.text}</Text>
            </View>
            <View style={[styles.pill, { backgroundColor: timeBadge.bg }]}>
              <Text style={[styles.pillText, { color: timeBadge.color }]}>{timeBadge.text}</Text>
            </View>
          </View>
          <Text style={styles.periodTag}>Tiết {item.fromPeriod}–{item.toPeriod}</Text>
        </View>

        <Text style={styles.courseTitle}>{item.subjectName}</Text>
        <Text style={styles.subText}>
          {item.courseClassCode} • {item.startTime} – {item.endTime}
        </Text>

        <View style={styles.footerRow}>
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={14} color={COLORS.primary} />
            <Text style={styles.metaText}>{locationText}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="person-outline" size={14} color={COLORS.textMuted} />
            <Text style={styles.metaText}>{item.lecturerName}</Text>
          </View>
        </View>

        {canScanQr ? (
          <TouchableOpacity
            style={styles.qrSmallBtn}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('QrScan', {
                courseClassId: item.courseClassId,
                courseClassCode: item.courseClassCode,
                subjectName: item.subjectName,
                scheduleId: item.scheduleId || null,
                date: item.sessionDate,
                periods: `${item.fromPeriod}-${item.toPeriod}`,
              })
            }
          >
            <Ionicons name="qr-code-outline" size={16} color="#FFFFFF" />
            <Text style={styles.qrSmallBtnText}>Quét QR điểm danh</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }

  function renderSelectedDayList() {
    return (
      <View style={styles.dayGroupWrap}>
        <View style={styles.dayHeaderPillRow}>
          <View style={styles.dayHeaderPill}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.primaryDark} />
            <Text style={styles.dayHeaderPillText}>{formatDayHeading(selectedIso)}</Text>
          </View>
          <Text style={styles.dayCountText}>{selectedDayItems.length} buổi</Text>
        </View>

        {selectedDayItems.length > 0 ? (
          <View style={styles.cardsStack}>
            {selectedDayItems.map((item, idx) => renderScheduleCard(item, idx))}
          </View>
        ) : (
          <View style={styles.emptyBox}>
            <Ionicons name="calendar-clear-outline" size={34} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Ngày này không có lịch học / lịch thi</Text>
            <Text style={styles.emptyText}>
              Chọn ngày khác hoặc chuyển nhanh tới ngày có lịch gần nhất.
            </Text>
            {nearestScheduleIso && nearestScheduleIso !== selectedIso ? (
              <TouchableOpacity
                style={styles.jumpBtn}
                onPress={() => jumpToDate(nearestScheduleIso)}
              >
                <Ionicons name="arrow-forward-circle-outline" size={16} color="#FFFFFF" />
                <Text style={styles.jumpBtnText}>
                  Tới ngày có lịch ({formatDayHeading(nearestScheduleIso)})
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}
      </View>
    );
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
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollBody}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        >
          {/* Calendar Control Card */}
          <View style={styles.calendarCard}>
            <View style={styles.calTopRow}>
              <View style={styles.monthTitleWrap}>
                {viewMode === 'month' ? (
                  <TouchableOpacity style={styles.monthArrowBtn} onPress={() => shiftMonth(-1)}>
                    <Ionicons name="chevron-back" size={15} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                ) : null}
                <Text style={styles.monthLabel}>{monthTitle}</Text>
                {viewMode === 'month' ? (
                  <TouchableOpacity style={styles.monthArrowBtn} onPress={() => shiftMonth(1)}>
                    <Ionicons name="chevron-forward" size={15} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                ) : null}
              </View>

              <View style={styles.calActions}>
                <TouchableOpacity style={styles.todayBtn} onPress={() => jumpToDate(todayIso)}>
                  <Text style={styles.todayBtnText}>Hôm nay</Text>
                </TouchableOpacity>
                <View style={styles.modeSwitch}>
                  {[
                    { key: 'day', label: 'Ngày' },
                    { key: 'week', label: 'Tuần' },
                    { key: 'month', label: 'Tháng' },
                  ].map((m) => (
                    <TouchableOpacity
                      key={m.key}
                      style={[styles.modeBtn, viewMode === m.key && styles.modeBtnActive]}
                      onPress={() => {
                        if (m.key === 'month') {
                          const d = parseISODateLocal(selectedIso);
                          setMonthCursor(new Date(d.getFullYear(), d.getMonth(), 1));
                        }
                        setViewMode(m.key);
                      }}
                    >
                      <Text style={[styles.modeBtnText, viewMode === m.key && styles.modeBtnTextActive]}>
                        {m.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            {/* Day View Compact Navigator */}
            {viewMode === 'day' ? (
              <View style={styles.dayNavBar}>
                <TouchableOpacity style={styles.dayNavBtn} onPress={() => shiftDay(-1)}>
                  <Ionicons name="chevron-back" size={16} color={COLORS.textSecondary} />
                  <Text style={styles.dayNavBtnText}>Hôm trước</Text>
                </TouchableOpacity>
                <View style={styles.dayNavCenter}>
                  <Text style={styles.dayNavCenterText}>{formatShortVNDate(selectedIso)}</Text>
                </View>
                <TouchableOpacity style={styles.dayNavBtn} onPress={() => shiftDay(1)}>
                  <Text style={styles.dayNavBtnText}>Hôm sau</Text>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
            ) : null}

            {/* Week View 7-day Strip */}
            {viewMode === 'week' ? (
              <View style={styles.weekStripRow}>
                <TouchableOpacity style={styles.weekArrowBtn} onPress={() => shiftWeek(-7)}>
                  <Ionicons name="chevron-back" size={16} color={COLORS.textSecondary} />
                </TouchableOpacity>

                <View style={styles.weekDaysRow}>
                  {weekDays.map((wd) => {
                    const isSelected = wd.iso === selectedIso;
                    const isToday = wd.iso === todayIso;
                    const dots = getDayDots(schedulesByDate[wd.iso] || []);

                    return (
                      <TouchableOpacity
                        key={wd.iso}
                        style={[
                          styles.dayCell,
                          isSelected && styles.dayCellSelected,
                          !isSelected && isToday && styles.dayCellToday,
                        ]}
                        onPress={() => handleWeekDayPress(wd.iso)}
                      >
                        <Text style={[styles.dayDow, isSelected && styles.dayTextSelected]}>
                          {wd.label}
                        </Text>
                        <Text style={[styles.dayNum, isSelected && styles.dayTextSelected]}>
                          {wd.dayNum}
                        </Text>
                        <View style={styles.dotRow}>
                          {dots.slice(0, 3).map((c, idx) => (
                            <View
                              key={idx}
                              style={[styles.dayDot, { backgroundColor: isSelected ? '#FFFFFF' : c }]}
                            />
                          ))}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <TouchableOpacity style={styles.weekArrowBtn} onPress={() => shiftWeek(7)}>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
            ) : null}

            {/* Month View 7-Column Calendar Grid */}
            {viewMode === 'month' ? (
              <View style={styles.monthGridWrap}>
                <View style={styles.monthHeaderRow}>
                  {MONTH_COL_HEADERS.map((h) => (
                    <Text key={h} style={styles.monthColLabel}>{h}</Text>
                  ))}
                </View>
                <View style={styles.monthGrid}>
                  {monthCells.map((cell) => {
                    if (cell.empty) {
                      return <View key={cell.key} style={styles.monthCellEmpty} />;
                    }
                    const isSelected = cell.iso === selectedIso;
                    const isToday = cell.iso === todayIso;
                    const dots = getDayDots(schedulesByDate[cell.iso] || []);

                    return (
                      <TouchableOpacity
                        key={cell.key}
                        style={styles.monthCell}
                        onPress={() => setSelectedIso(cell.iso)}
                      >
                        <View
                          style={[
                            styles.monthDayCircle,
                            isSelected && styles.monthDayCircleSelected,
                            !isSelected && isToday && styles.monthDayCircleToday,
                          ]}
                        >
                          <Text
                            style={[
                              styles.monthDayText,
                              isSelected && styles.dayTextSelected,
                              !isSelected && isToday && { color: COLORS.primary },
                            ]}
                          >
                            {cell.dayNum}
                          </Text>
                        </View>
                        <View style={styles.dotRow}>
                          {dots.slice(0, 3).map((c, idx) => (
                            <View key={idx} style={[styles.dayDot, { backgroundColor: c }]} />
                          ))}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* Legend */}
            {viewMode !== 'day' ? (
              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
                  <Text style={styles.legendText}>Lịch học</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#16A34A' }]} />
                  <Text style={styles.legendText}>Lịch thi</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#DC2626' }]} />
                  <Text style={styles.legendText}>Lịch bị hủy</Text>
                </View>
              </View>
            ) : null}
          </View>

          {/* Content by View Mode */}
          {viewMode === 'week' ? (
            <View
              style={styles.weekSectionsWrap}
              onLayout={(e) => {
                weekSectionsTopYRef.current = e.nativeEvent.layout.y;
              }}
            >
              {weekSections.length > 0 ? (
                weekSections.map((sec) => {
                  const isFocused = sec.iso === selectedIso;
                  return (
                    <View
                      key={sec.iso}
                      style={styles.weekSectionBlock}
                      onLayout={(e) => {
                        sectionYRef.current[sec.iso] = e.nativeEvent.layout.y;
                      }}
                    >
                      <View style={styles.dayHeaderPillRow}>
                        <View
                          style={[
                            styles.dayHeaderPill,
                            isFocused && styles.dayHeaderPillFocused,
                          ]}
                        >
                          <Ionicons
                            name="calendar-outline"
                            size={14}
                            color={isFocused ? '#FFFFFF' : COLORS.primaryDark}
                          />
                          <Text
                            style={[
                              styles.dayHeaderPillText,
                              isFocused && { color: '#FFFFFF' },
                            ]}
                          >
                            {sec.heading} ({sec.items.length} buổi)
                          </Text>
                        </View>
                      </View>
                      <View style={styles.cardsStack}>
                        {sec.items.map((item, idx) => renderScheduleCard(item, idx))}
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.emptyBox}>
                  <Ionicons name="calendar-clear-outline" size={34} color={COLORS.textMuted} />
                  <Text style={styles.emptyTitle}>Tuần này chưa có lịch học / lịch thi</Text>
                  {nearestScheduleIso ? (
                    <TouchableOpacity
                      style={styles.jumpBtn}
                      onPress={() => jumpToDate(nearestScheduleIso)}
                    >
                      <Ionicons name="arrow-forward-circle-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.jumpBtnText}>
                        Tới tuần có lịch ({formatDayHeading(nearestScheduleIso)})
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              )}
            </View>
          ) : (
            renderSelectedDayList()
          )}
        </ScrollView>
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
                  Có mặt: {item.presentCount}/{item.totalScheduledSessions ?? item.conductedCount} buổi
                </Text>
              </View>
              <Text style={styles.courseTitle}>{item.subjectName}</Text>
              <Text style={styles.subText}>Giảng viên: {item.lecturerName}</Text>
              {typeof item.totalScheduledSessions === 'number' ? (
                <Text style={styles.semesterMetaText}>
                  Đã diễn ra: {item.completedSessions ?? item.conductedCount}/{item.totalScheduledSessions} buổi theo lịch
                </Text>
              ) : null}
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
  scrollBody: { padding: 14, paddingBottom: 30, gap: 14 },
  calendarCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  calTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
    flexWrap: 'wrap',
  },
  monthTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  monthArrowBtn: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: COLORS.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthLabel: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  calActions: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 'auto' },
  todayBtn: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  todayBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    padding: 2,
  },
  modeBtn: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 7 },
  modeBtnActive: { backgroundColor: COLORS.surface, ...SHADOWS.card },
  modeBtnText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  modeBtnTextActive: { color: COLORS.primary, fontWeight: '700' },
  dayNavBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.backgroundAlt,
    borderRadius: RADIUS.md,
    padding: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
  },
  dayNavBtnText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  dayNavCenter: { paddingHorizontal: 10 },
  dayNavCenterText: { fontSize: 14, fontWeight: '800', color: COLORS.primaryDark },
  weekStripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  weekArrowBtn: {
    width: 26,
    height: 44,
    borderRadius: 8,
    backgroundColor: COLORS.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDaysRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 3,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.backgroundAlt,
  },
  dayCellSelected: {
    backgroundColor: COLORS.primary,
  },
  dayCellToday: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: '#EFF6FF',
  },
  dayDow: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted },
  dayNum: { fontSize: 13, fontWeight: '800', color: COLORS.text, marginTop: 2 },
  dayTextSelected: { color: '#FFFFFF' },
  dotRow: { flexDirection: 'row', gap: 2, height: 6, marginTop: 3, alignItems: 'center' },
  dayDot: { width: 5, height: 5, borderRadius: 3 },
  monthGridWrap: { marginTop: 2 },
  monthHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  monthColLabel: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  monthCellEmpty: {
    width: '14.28%',
    height: 44,
  },
  monthCell: {
    width: '14.28%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthDayCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthDayCircleSelected: {
    backgroundColor: COLORS.primary,
  },
  monthDayCircleToday: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  monthDayText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  dayGroupWrap: { gap: 10 },
  weekSectionsWrap: { gap: 16 },
  weekSectionBlock: { gap: 8 },
  dayHeaderPillRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayHeaderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  dayHeaderPillFocused: {
    backgroundColor: COLORS.primary,
  },
  dayHeaderPillText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  dayCountText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  cardsStack: { gap: 10 },
  listContent: { padding: 16, paddingBottom: 28, gap: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardPast: { opacity: 0.72, backgroundColor: '#F8FAFC' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  badgeGroup: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', flex: 1 },
  pill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: RADIUS.pill },
  pillText: { fontSize: 11, fontWeight: '700' },
  periodTag: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  dateText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  courseTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  subText: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  semesterMetaText: { fontSize: 12, color: COLORS.primaryDark, fontWeight: '600', marginTop: 6 },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    flexWrap: 'wrap',
    gap: 8,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: COLORS.textMuted, fontWeight: '500' },
  qrSmallBtn: {
    marginTop: 12,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.sm,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  qrSmallBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 8, textAlign: 'center' },
  emptyText: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, textAlign: 'center' },
  jumpBtn: {
    marginTop: 14,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  jumpBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
