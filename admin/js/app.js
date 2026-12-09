// UniStudent Admin Dashboard - JavaScript Controller

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initCharts();
  initQRCode();
  initAttendanceManager();
  initFilterAndSearch();
  initScheduleViews();
  initAddScheduleModal();
  initCourseClassesManager();
  initLostFoundAndMarket();
  initNotifications();
  initTrainingManagementModules();
});

// =========================================================================
// 1. Navigation & Tab Switching
// =========================================================================
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link-custom[data-target]');
  const sections = document.querySelectorAll('.page-section');
  const pageTitle = document.getElementById('current-page-title');

  const titleMap = {
    'section-dashboard': 'Tổng quan hệ thống',
    'section-students': 'Quản lý Sinh viên',
    'section-teachers': 'Quản lý Giảng viên',
    'section-departments': 'Quản lý Khoa / Viện đào tạo',
    'section-courses-classes': 'Quản lý Môn học & Lớp học phần',
    'section-schedules': 'Quản lý Lịch học & Lịch thi',
    'section-attendance': 'Quản lý Điểm danh & Tạo mã QR',
    'section-lost-found': 'Quản lý Tin tìm đồ thất lạc',
    'section-market': 'Quản lý Chợ sinh viên nội bộ'
  };

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-target');

      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      sections.forEach(sec => sec.classList.add('d-none'));
      const activeSection = document.getElementById(targetId);
      if (activeSection) {
        activeSection.classList.remove('d-none');
      }

      if (pageTitle && titleMap[targetId]) {
        pageTitle.innerText = titleMap[targetId];
      }

      // Khi chuyển sang hoặc rời mục Điểm danh & QR Code -> đảm bảo bộ đếm ở trạng thái chờ/tạm dừng
      if (typeof window.syncQRSessionWithContext === 'function') {
        window.syncQRSessionWithContext(currentQrSessionStatus);
      }

      const sidebar = document.getElementById('sidebar');
      if (window.innerWidth < 992 && sidebar) {
        sidebar.classList.remove('show');
      }
    });
  });

  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.toggle('show');
    });
  }
}

// =========================================================================
// 2. Dashboard Analytics Charts (Chart.js)
// =========================================================================
let attendanceChart = null;
let lostFoundChart = null;

function getLostFoundChartCounts() {
  if (typeof lostFoundData === 'undefined') {
    return { pending: 2, approved: 2, returned: 2, total: 6 };
  }
  const pending = lostFoundData.filter(i => i.approvalStatus === 'pending').length;
  const approved = lostFoundData.filter(i => i.approvalStatus === 'approved' && !i.isReturned).length;
  const returned = lostFoundData.filter(i => i.isReturned).length;
  return { pending, approved, returned, total: lostFoundData.length };
}

function updateLostFoundChart() {
  const counts = getLostFoundChartCounts();
  const totalBadge = document.getElementById('lostFoundChartTotalBadge');
  const legendEl = document.getElementById('lostFoundChartLegend');

  if (totalBadge) {
    totalBadge.innerText = `${counts.total} tin`;
  }

  const items = [
    { label: 'Đợi duyệt', count: counts.pending, color: '#f59e0b', badgeClass: 'bg-warning-subtle text-warning-emphasis border-warning-subtle' },
    { label: 'Đã duyệt (chưa trả)', count: counts.approved, color: '#4f46e5', badgeClass: 'bg-primary-subtle text-primary border-primary-subtle' },
    { label: 'Đã trao trả', count: counts.returned, color: '#10b981', badgeClass: 'bg-success-subtle text-success border-success-subtle' }
  ];

  if (legendEl) {
    legendEl.innerHTML = items.map(it => {
      const pct = counts.total > 0 ? Math.round((it.count / counts.total) * 100) : 0;
      return `
        <div class="d-flex align-items-center justify-content-between px-2 py-1 rounded-2 bg-light-subtle border border-light-subtle small">
          <div class="d-flex align-items-center gap-2">
            <span class="d-inline-block rounded-circle" style="width: 10px; height: 10px; background-color: ${it.color};"></span>
            <span class="text-dark fw-medium">${it.label}</span>
          </div>
          <div class="d-flex align-items-center gap-2">
            <span class="fw-bold text-dark">${it.count} tin</span>
            <span class="badge ${it.badgeClass} border" style="min-width: 44px;">${pct}%</span>
          </div>
        </div>
      `;
    }).join('');
  }

  if (lostFoundChart) {
    lostFoundChart.data.datasets[0].data = [counts.pending, counts.approved, counts.returned];
    lostFoundChart.update();
  }
}

function initCharts() {
  const attCanvas = document.getElementById('attendanceWeeklyChart');
  if (attCanvas) {
    const ctx = attCanvas.getContext('2d');
    attendanceChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'],
        datasets: [{
          label: 'Tỷ lệ sinh viên có mặt (%)',
          data: [96.5, 94.2, 91.8, 97.0, 93.5, 89.2],
          borderColor: '#4f46e5',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          fill: true,
          tension: 0.35,
          borderWidth: 3,
          pointBackgroundColor: '#4f46e5',
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            min: 80,
            max: 100,
            ticks: { callback: (val) => val + '%' }
          }
        }
      }
    });
  }

  const categoryCanvas = document.getElementById('categoryPieChart');
  if (categoryCanvas) {
    const ctx2 = categoryCanvas.getContext('2d');
    const counts = getLostFoundChartCounts();
    lostFoundChart = new Chart(ctx2, {
      type: 'doughnut',
      data: {
        labels: ['Đợi duyệt', 'Đã duyệt (chưa trả)', 'Đã trao trả'],
        datasets: [{
          data: [counts.pending, counts.approved, counts.returned],
          backgroundColor: ['#f59e0b', '#4f46e5', '#10b981'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => {
                const val = context.parsed || 0;
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const pct = total > 0 ? Math.round((val / total) * 100) : 0;
                return ` ${context.label}: ${val} tin (${pct}%)`;
              }
            }
          }
        }
      }
    });
    updateLostFoundChart();
  }
}

// =========================================================================
// 3. Dynamic QR Code Generator (5s Auto-Refresh) & Fixed Attendance Table
// =========================================================================
const QR_INTERVAL_SECONDS = 5;
let qrCountdownInterval = null;
let qrCodeInstance = null;
let currentRemainingTime = QR_INTERVAL_SECONDS;
let isQrSessionActive = false; // Mặc định tạm dừng/chờ kích hoạt, KHÔNG tự chạy ngầm
let currentQrSessionStatus = 'ongoing'; // 'past' | 'ongoing' | 'future'

function initQRCode() {
  const qrTarget = document.getElementById('qrcode-display');
  const timerDisplay = document.getElementById('qr-countdown-text');
  const progressBar = document.getElementById('qr-progress-bar');
  const btnRefreshQR = document.getElementById('btn-refresh-qr');
  const btnToggleSession = document.getElementById('btn-toggle-qr-session');
  const sessionStatusText = document.getElementById('qr-session-status-text');
  const pulseDot = document.getElementById('qr-pulse-dot');
  const lockedOverlay = document.getElementById('qrLockedOverlay');
  const lockedText = document.getElementById('qrLockedText');
  const qrNotice = document.getElementById('qrSessionNotice');

  if (!qrTarget) return;

  function renderQRImage() {
    const timestamp = Date.now();
    const token = 'ATTEND_' + Math.random().toString(36).substring(2, 9).toUpperCase() + '_' + timestamp;
    const courseParam = encodeURIComponent(typeof currentAttCourse !== 'undefined' ? currentAttCourse : '');
    const dateParam = encodeURIComponent(typeof currentAttendanceDateIso !== 'undefined' ? currentAttendanceDateIso : '');
    const sessionParam = encodeURIComponent(typeof currentAttendanceSessionKey !== 'undefined' ? currentAttendanceSessionKey : '');

    qrTarget.innerHTML = '';

    if (typeof QRCode !== 'undefined') {
      qrCodeInstance = new QRCode(qrTarget, {
        text: `unistudent://checkin?course=${courseParam}&date=${dateParam}&session=${sessionParam}&code=${token}`,
        width: 190,
        height: 190,
        colorDark: '#1e1b4b',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
      });
    }
  }

  function renderTimerUI() {
    if (currentQrSessionStatus === 'future' || currentQrSessionStatus === 'today_upcoming') {
      if (timerDisplay) timerDisplay.innerText = currentQrSessionStatus === 'today_upcoming' ? 'Chưa tới giờ' : 'Đã khóa';
      if (progressBar) {
        progressBar.style.width = '0%';
        progressBar.className = 'progress-bar bg-secondary';
      }
      return;
    }

    if (currentQrSessionStatus === 'past' || currentQrSessionStatus === 'today_ended') {
      if (timerDisplay) timerDisplay.innerText = 'Đã kết thúc';
      if (progressBar) {
        progressBar.style.width = '0%';
        progressBar.className = 'progress-bar bg-secondary';
      }
      return;
    }

    if (timerDisplay) {
      timerDisplay.innerText = isQrSessionActive ? `${currentRemainingTime}s` : 'Chờ bắt đầu';
    }
    if (progressBar) {
      const percent = isQrSessionActive ? (currentRemainingTime / QR_INTERVAL_SECONDS) * 100 : 0;
      progressBar.style.width = `${percent}%`;
      if (percent <= 25) {
        progressBar.className = 'progress-bar bg-danger';
      } else if (percent <= 60) {
        progressBar.className = 'progress-bar bg-warning';
      } else {
        progressBar.className = 'progress-bar bg-success';
      }
    }
  }

  function updateSessionUIState() {
    const isLocked = currentQrSessionStatus !== 'ongoing';

    if (lockedOverlay) {
      if (currentQrSessionStatus === 'future') {
        lockedOverlay.classList.remove('d-none');
        if (lockedText) lockedText.innerText = 'Buổi học chưa diễn ra — Khóa tạo mã QR';
      } else if (currentQrSessionStatus === 'today_upcoming') {
        lockedOverlay.classList.remove('d-none');
        if (lockedText) lockedText.innerText = 'Hôm nay nhưng chưa tới giờ học — Khóa tạo mã QR';
      } else if (currentQrSessionStatus === 'today_ended') {
        lockedOverlay.classList.remove('d-none');
        if (lockedText) lockedText.innerText = 'Đã kết thúc ca học hôm nay — Chỉ sửa điểm danh tay';
      } else if (currentQrSessionStatus === 'past') {
        lockedOverlay.classList.remove('d-none');
        if (lockedText) lockedText.innerText = 'Buổi học đã diễn ra — Chỉ sửa điểm danh tay';
      } else {
        lockedOverlay.classList.add('d-none');
      }
    }

    if (qrNotice) {
      if (currentQrSessionStatus === 'future') {
        qrNotice.classList.remove('d-none');
        qrNotice.innerText = 'Buổi học chưa diễn ra — Khóa tạo mã QR';
      } else if (currentQrSessionStatus === 'today_upcoming') {
        qrNotice.classList.remove('d-none');
        qrNotice.innerText = 'Chưa tới giờ bắt đầu ca hôm nay — Khóa tạo mã QR';
      } else if (currentQrSessionStatus === 'today_ended') {
        qrNotice.classList.remove('d-none');
        qrNotice.innerText = 'Đã kết thúc ca hôm nay — Chỉ xem hoặc sửa điểm danh tay trên bảng';
      } else if (currentQrSessionStatus === 'past') {
        qrNotice.classList.remove('d-none');
        qrNotice.innerText = 'Buổi học đã qua — Chỉ xem hoặc sửa điểm danh tay trên bảng';
      } else {
        qrNotice.classList.add('d-none');
        qrNotice.innerText = '';
      }
    }

    if (btnRefreshQR) {
      btnRefreshQR.disabled = isLocked;
    }
    if (btnToggleSession) {
      btnToggleSession.disabled = isLocked;
      if (isLocked) {
        btnToggleSession.innerHTML = '<i class="bi bi-lock-fill me-1"></i> Đã khóa';
      } else {
        btnToggleSession.innerHTML = isQrSessionActive
          ? '<i class="bi bi-stop-circle me-1"></i> Kết thúc phiên'
          : '<i class="bi bi-play-circle me-1"></i> Bắt đầu phiên';
      }
    }

    if (sessionStatusText) {
      if (currentQrSessionStatus === 'future') {
        sessionStatusText.innerText = 'BUỔI CHƯA DIỄN RA • KHÓA QR';
      } else if (currentQrSessionStatus === 'today_upcoming') {
        sessionStatusText.innerText = 'CHƯA TỚI GIỜ HỌC HÔM NAY • KHÓA QR';
      } else if (currentQrSessionStatus === 'today_ended') {
        sessionStatusText.innerText = 'ĐÃ KẾT THÚC CA HÔM NAY • ĐÓNG QR';
      } else if (currentQrSessionStatus === 'past') {
        sessionStatusText.innerText = 'BUỔI ĐÃ DIỄN RA • ĐÓNG QR';
      } else if (isQrSessionActive) {
        sessionStatusText.innerText = 'ĐANG PHÁT MÃ ĐIỂM DANH TRỰC TIẾP';
      } else {
        sessionStatusText.innerText = 'CHỜ KÍCH HOẠT PHIÊN ĐIỂM DANH';
      }
    }

    if (pulseDot) {
      if (isLocked) {
        pulseDot.style.backgroundColor = '#94a3b8';
      } else if (isQrSessionActive) {
        pulseDot.style.backgroundColor = '#22c55e';
      } else {
        pulseDot.style.backgroundColor = '#f59e0b';
      }
    }
  }

  function startCountdown() {
    clearInterval(qrCountdownInterval);
    qrCountdownInterval = setInterval(() => {
      if (!isQrSessionActive || currentQrSessionStatus !== 'ongoing') {
        clearInterval(qrCountdownInterval);
        return;
      }

      currentRemainingTime--;
      if (currentRemainingTime <= 0) {
        renderQRImage();
        currentRemainingTime = QR_INTERVAL_SECONDS;
        renderTimerUI();
        return;
      }
      renderTimerUI();
    }, 1000);
  }

  function stopAndResetSession(status = 'ongoing') {
    currentQrSessionStatus = status || 'ongoing';
    isQrSessionActive = false;
    clearInterval(qrCountdownInterval);
    currentRemainingTime = QR_INTERVAL_SECONDS;
    renderQRImage();
    updateSessionUIState();
    renderTimerUI();
  }

  window.syncQRSessionWithContext = stopAndResetSession;

  if (btnRefreshQR) {
    btnRefreshQR.addEventListener('click', () => {
      if (currentQrSessionStatus !== 'ongoing') return;
      renderQRImage();
      currentRemainingTime = QR_INTERVAL_SECONDS;
      renderTimerUI();
      showToast('Đã đổi mã QR mới!');
    });
  }

  if (btnToggleSession) {
    btnToggleSession.addEventListener('click', () => {
      if (currentQrSessionStatus !== 'ongoing') return;

      if (isQrSessionActive) {
        isQrSessionActive = false;
        clearInterval(qrCountdownInterval);
        updateSessionUIState();
        renderTimerUI();
        showToast('Đã kết thúc phiên điểm danh!');
      } else {
        isQrSessionActive = true;
        currentRemainingTime = QR_INTERVAL_SECONDS;
        renderQRImage();
        updateSessionUIState();
        renderTimerUI();
        startCountdown();
        showToast('Đã bắt đầu phiên điểm danh trực tiếp (5s)!')
      }
    });
  }

  // Khởi tạo ở trạng thái chờ, KHÔNG tự chạy bộ đếm khi mới mở trang
  stopAndResetSession('ongoing');
}

// Thời gian thật theo local system/browser (không lệch UTC)
function getRealTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getRealTodayVN() {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return `${d}/${m}/${y}`;
}

function getCurrentMinutesOfDay() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

function getSessionTimeBoundsMinutes(timeRange, periodsStr) {
  if (timeRange) {
    const match = timeRange.match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/);
    if (match) {
      const startMin = parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
      const endMin = parseInt(match[3], 10) * 60 + parseInt(match[4], 10);
      return { startMin, endMin };
    }
  }
  const periodMap = {
    1: [7 * 60 + 30, 8 * 60 + 15],
    2: [8 * 60 + 15, 9 * 60],
    3: [9 * 60 + 10, 9 * 60 + 55],
    4: [10 * 60, 10 * 60 + 45],
    5: [10 * 60 + 45, 11 * 60 + 30],
    6: [12 * 60 + 30, 13 * 60 + 15],
    7: [13 * 60 + 15, 14 * 60],
    8: [14 * 60 + 10, 14 * 60 + 55],
    9: [15 * 60, 15 * 60 + 45],
    10: [15 * 60 + 45, 16 * 60 + 30],
    11: [17 * 60 + 30, 18 * 60 + 15],
    12: [18 * 60 + 15, 19 * 60],
    13: [19 * 60, 19 * 60 + 45],
    14: [19 * 60 + 45, 20 * 60 + 30],
    15: [20 * 60 + 30, 21 * 60 + 15]
  };
  const nums = (periodsStr || '').match(/\d+/g);
  if (nums && nums.length > 0) {
    const firstP = parseInt(nums[0], 10);
    const lastP = parseInt(nums[nums.length - 1], 10);
    if (periodMap[firstP] && periodMap[lastP]) {
      return { startMin: periodMap[firstP][0], endMin: periodMap[lastP][1] };
    }
  }
  return null;
}

function getSessionTimeStatus(isoDate, timeRange = '', periodsStr = '') {
  const todayIso = getRealTodayISO();
  if (isoDate < todayIso) return 'past';         // Đã diễn ra (quá khứ)
  if (isoDate > todayIso) return 'future';       // Chưa diễn ra (tương lai)

  // Nếu đúng ngày hôm nay: kiểm tra khung giờ ca học
  const bounds = getSessionTimeBoundsMinutes(timeRange, periodsStr);
  if (!bounds) return 'ongoing';
  const nowMin = getCurrentMinutesOfDay();
  if (nowMin < bounds.startMin) return 'today_upcoming';
  if (nowMin > bounds.endMin) return 'today_ended';
  return 'ongoing';
}

function formatShortDayMonth(isoDate) {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

function compactPeriodsLabel(periodsStr) {
  return (periodsStr || '').replace(/\s+/g, '');
}

function getStartPeriodNum(periodsStr) {
  const m = (periodsStr || '').match(/\d+/);
  return m ? parseInt(m[0], 10) : 1;
}

// Sinh động danh sách các phiên điểm danh (tách riêng từng ca/buổi theo tiết) từ Lịch học & Lịch thi
function getValidAttendanceSessions(courseName) {
  if (typeof schedulesData === 'undefined') return [];

  // Thu thập các buổi hủy đơn lẻ (trùng ngày + tiết)
  const canceledSingleKeys = new Set();
  schedulesData.forEach(s => {
    if (s.course !== courseName) return;
    if (s.type === 'canceled' && s.dateStr) {
      canceledSingleKeys.add(`${s.dateStr}__${compactPeriodsLabel(s.periods)}`);
    }
  });

  const sessionMap = new Map();

  schedulesData.forEach(s => {
    if (s.course !== courseName) return;

    const periodsText = s.periods || '1 - 5';
    const periodsCompact = compactPeriodsLabel(periodsText);

    if (s.type === 'regular_class') {
      const itemCanceledDates = new Set(Array.isArray(s.canceledDates) ? s.canceledDates : []);

      let startD = new Date(2026, 10, 16);
      let endD = new Date(2026, 11, 20);
      if (s.dateRange) {
        const delim = s.dateRange.includes('đến') ? 'đến' : ' - ';
        const parts = s.dateRange.split(delim).map(p => p.trim());
        if (parts.length === 2) {
          const pStart = parseVNDateToObj(parts[0]);
          const pEnd = parseVNDateToObj(parts[1]);
          if (pStart) startD = pStart;
          if (pEnd) {
            const capD = new Date(startD.getFullYear(), startD.getMonth(), startD.getDate() + 35);
            endD = pEnd < capD ? pEnd : capD;
          }
        }
      }

      let cursor = new Date(startD.getFullYear(), startD.getMonth(), startD.getDate());
      while (cursor <= endD) {
        const iso = toISODate(cursor);
        const singleKey = `${iso}__${periodsCompact}`;
        if (getDayKeyFromDate(cursor) === s.dayKey && !itemCanceledDates.has(iso) && !canceledSingleKeys.has(singleKey)) {
          if (!sessionMap.has(singleKey)) {
            sessionMap.set(singleKey, {
              sessionKey: singleKey,
              iso,
              label: formatShortDayMonth(iso),
              periods: periodsText,
              periodsCompact,
              timeRange: s.timeRange || '',
              room: s.room || '',
              teacher: s.teacher || '',
              classSection: s.classSection || '',
              scheduleId: s.id,
              isMakeup: false,
              status: getSessionTimeStatus(iso, s.timeRange || '', periodsText)
            });
          }
        }
        cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
      }
    } else if (s.type === 'makeup_class' && s.dateStr) {
      const singleKey = `${s.dateStr}__${periodsCompact}`;
      if (!canceledSingleKeys.has(singleKey)) {
        sessionMap.set(singleKey, {
          sessionKey: singleKey,
          iso: s.dateStr,
          label: formatShortDayMonth(s.dateStr),
          periods: periodsText,
          periodsCompact,
          timeRange: s.timeRange || '',
          room: s.room || '',
          teacher: s.teacher || '',
          classSection: s.classSection || '',
          scheduleId: s.id,
          isMakeup: true,
          status: getSessionTimeStatus(s.dateStr, s.timeRange || '', periodsText)
        });
      }
    }
  });

  return Array.from(sessionMap.values()).sort((a, b) => {
    const dateCmp = a.iso.localeCompare(b.iso);
    if (dateCmp !== 0) return dateCmp;
    return getStartPeriodNum(a.periods) - getStartPeriodNum(b.periods);
  });
}

// Mock Data: Danh sách 100 sinh viên cố định
function generateMockAttendanceStudents(count = 100) {
  const ho = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương'];
  const dem = ['Văn', 'Thị', 'Hoàng', 'Minh', 'Ngọc', 'Quang', 'Thu', 'Thanh', 'Anh', 'Đức', 'Bảo', 'Gia'];
  const ten = ['An', 'Bích', 'Cường', 'Đức', 'Hân', 'Huy', 'Lan', 'Tùng', 'Hải', 'Linh', 'Khánh', 'Trang', 'Nam', 'Vy', 'Phúc', 'Nhi'];
  const classes = ['D21-CNTT01', 'D21-CNTT02', 'D21-CNTT03'];

  const list = [];
  for (let i = 1; i <= count; i++) {
    const mssv = `2105${String(100 + i).padStart(4, '0')}`;
    const fullName = `${ho[(i * 3) % ho.length]} ${dem[(i * 5) % dem.length]} ${ten[(i * 7) % ten.length]}`;
    const day = String(((i * 3) % 28) + 1).padStart(2, '0');
    const month = String(((i * 2) % 12) + 1).padStart(2, '0');
    const dob = `${day}/${month}/2003`;
    const className = classes[(i - 1) % classes.length];

    list.push({
      stt: i,
      mssv,
      name: fullName,
      dob,
      className,
      records: {}
    });
  }
  return list;
}

const attendanceStudents = generateMockAttendanceStudents(100);

// Dữ liệu mẫu Lớp học phần (liên thông với Lịch học & Điểm danh)
let courseClassesData = [
  {
    id: 'CC_001',
    code: 'CNTT-11',
    course: 'Thực hành lập trình di động',
    dept: 'Khoa Công Nghệ Thông Tin',
    teacher: 'Nguyễn Văn A',
    studentMssvs: attendanceStudents.slice(0, 35).map(s => s.mssv)
  },
  {
    id: 'CC_002',
    code: 'CNTT-12',
    course: 'Lập trình Java nâng cao (Spring Boot)',
    dept: 'Khoa Công Nghệ Thông Tin',
    teacher: 'TS. Nguyễn Văn B',
    studentMssvs: attendanceStudents.slice(20, 50).map(s => s.mssv)
  },
  {
    id: 'CC_003',
    code: 'KTPM-01',
    course: 'Nhập môn lập trình',
    dept: 'Khoa Công Nghệ Thông Tin',
    teacher: 'TS. Nguyễn Văn D',
    studentMssvs: attendanceStudents.slice(50, 78).map(s => s.mssv)
  },
  {
    id: 'CC_004',
    code: 'KTPM-02',
    course: 'Kiến trúc & Thiết kế Phần mềm',
    dept: 'Khoa Công Nghệ Thông Tin',
    teacher: 'ThS. Nguyễn Văn C',
    studentMssvs: attendanceStudents.slice(75, 100).map(s => s.mssv)
  }
];

function getCourseClassBySectionOrCourse(classSection, courseName) {
  if (typeof courseClassesData === 'undefined') return null;
  if (classSection) {
    const exact = courseClassesData.find(cc => cc.code === classSection && (!courseName || cc.course === courseName));
    if (exact) return exact;
    const byCode = courseClassesData.find(cc => cc.code === classSection);
    if (byCode) return byCode;
  }
  if (courseName) {
    return courseClassesData.find(cc => cc.course === courseName) || null;
  }
  return null;
}

function getEnrolledAttendanceStudents(classSection, courseName) {
  const cc = getCourseClassBySectionOrCourse(classSection, courseName);
  if (!cc || !Array.isArray(cc.studentMssvs)) {
    return attendanceStudents;
  }
  const allowed = new Set(cc.studentMssvs);
  return attendanceStudents.filter(st => allowed.has(st.mssv));
}

function getStudentAttendanceStatus(student, sessionKey) {
  if (Object.prototype.hasOwnProperty.call(student.records, sessionKey)) {
    return student.records[sessionKey];
  }
  // Tạo trạng thái mặc định ổn định, độc lập theo từng ca/tiết (~15% vắng)
  const isoPart = sessionKey.split('__')[0] || '';
  const periodNum = getStartPeriodNum(sessionKey.split('__')[1] || '1');
  const dayNum = parseInt(isoPart.split('-')[2] || '1', 10);
  const seed = (student.stt * 13 + dayNum * 7 + periodNum * 5) % 19;
  const val = seed !== 0 && seed !== 11 && !(student.stt % 9 === 0 && (dayNum + periodNum) % 2 === 1);
  student.records[sessionKey] = val;
  return val;
}

let currentAttCourse = 'Thực hành lập trình di động';
let currentAttendanceMode = 'daily'; // 'daily' | 'summary'
let currentAttendanceDateIso = getRealTodayISO();
let currentAttendanceSessionKey = '';
let currentAttSearch = '';
let currentAttClass = 'all';
let currentAttPageSize = 20; // 20 | 50 | 'all'
let currentAttPage = 1;
let isAttExpanded = false;

function updateQRCardContext(shouldRegenerate = false, activeSession = null) {
  const titleEl = document.getElementById('qr-course-title');
  const metaEl = document.getElementById('qr-course-meta');
  const dateBadgeEl = document.getElementById('qr-course-date-badge');

  let sessionObj = activeSession;
  if (!sessionObj) {
    const sessions = getValidAttendanceSessions(currentAttCourse);
    sessionObj = sessions.find(s => s.sessionKey === currentAttendanceSessionKey)
      || sessions.find(s => s.iso === currentAttendanceDateIso)
      || sessions[0]
      || null;
  }

  let matchedSchedule = null;
  if (!sessionObj && typeof schedulesData !== 'undefined') {
    matchedSchedule = schedulesData.find(s =>
      s.course === currentAttCourse && (s.type === 'regular_class' || s.type === 'makeup_class')
    );
  }

  if (titleEl) {
    titleEl.innerText = currentAttCourse || 'Điểm danh lớp học';
  }
  if (metaEl) {
    const room = sessionObj ? sessionObj.room : (matchedSchedule ? matchedSchedule.room : '');
    const classSec = sessionObj ? sessionObj.classSection : (matchedSchedule ? matchedSchedule.classSection : '');
    const teacher = sessionObj ? sessionObj.teacher : (matchedSchedule ? matchedSchedule.teacher : '');
    if (room || teacher) {
      const classText = classSec ? ` • Lớp ${classSec}` : '';
      metaEl.innerText = `Phòng ${room}${classText} • GV: ${teacher}`;
    } else {
      metaEl.innerText = 'Chưa có thông tin phòng / giảng viên';
    }
  }
  if (dateBadgeEl) {
    const isoVal = sessionObj ? sessionObj.iso : currentAttendanceDateIso;
    const formattedDate = isoVal ? formatVNStandardDate(isoVal).replace(/-/g, '/') : getRealTodayVN();
    const shiftText = sessionObj
      ? ` • Tiết ${sessionObj.periods}${sessionObj.timeRange ? ` (${sessionObj.timeRange})` : ''}`
      : '';
    dateBadgeEl.innerHTML = `<i class="bi bi-calendar-event me-1"></i>Ngày ${formattedDate}${shiftText}`;
  }

  const targetStatus = sessionObj ? sessionObj.status : 'future';
  if (typeof window.syncQRSessionWithContext === 'function') {
    if (shouldRegenerate || currentQrSessionStatus !== targetStatus) {
      window.syncQRSessionWithContext(targetStatus);
    }
  }
}

window.openAttendanceForCourse = function(courseName, dateIso = '', periods = '') {
  if (courseName) {
    currentAttCourse = courseName;
  }
  if (dateIso) {
    currentAttendanceDateIso = dateIso;
    currentAttendanceSessionKey = periods ? `${dateIso}__${compactPeriodsLabel(periods)}` : '';
  } else {
    currentAttendanceSessionKey = '';
  }
  const attNav = document.querySelector('.nav-link-custom[data-target="section-attendance"]');
  if (attNav) attNav.click();
  refreshAttendanceCourseOptions();
  renderAttendanceTable();
  updateQRCardContext(true);
};

function refreshAttendanceCourseOptions() {
  const courseSelect = document.getElementById('attCourseSelect');
  if (!courseSelect || typeof schedulesData === 'undefined') return;

  const courses = [...new Set(
    schedulesData
      .filter(s => s.type === 'regular_class' || s.type === 'makeup_class')
      .map(s => s.course)
  )];

  if (!courses.includes(currentAttCourse) && courses.length > 0) {
    currentAttCourse = courses[0];
  }

  courseSelect.innerHTML = courses.map(c => `<option value="${c}" ${c === currentAttCourse ? 'selected' : ''}>${c}</option>`).join('');
}

function initAttendanceManager() {
  const modeBtns = document.querySelectorAll('#attendanceModeNav .nav-btn');
  const sessionSelectWrap = document.getElementById('attSessionSelectWrap');
  const sessionStatusBar = document.getElementById('attSessionStatusBar');
  const sessionSelect = document.getElementById('attSessionSelect');
  const sessionStatusBadge = document.getElementById('attSessionStatusBadge');
  const btnPrevSession = document.getElementById('btnPrevAttSession');
  const btnNextSession = document.getElementById('btnNextAttSession');
  const btnTodaySession = document.getElementById('btnTodayAttSession');
  const courseSelect = document.getElementById('attCourseSelect');
  const searchInput = document.getElementById('attSearchInput');
  const classFilter = document.getElementById('attClassFilter');
  const pageSizeSelect = document.getElementById('attPageSizeSelect');
  const btnExpand = document.getElementById('btnToggleExpandAttendance');
  const qrCol = document.getElementById('attQrColumn');
  const tableCol = document.getElementById('attTableColumn');
  const scrollWrapper = document.querySelector('.att-table-scroll-wrapper');

  if (!document.getElementById('attendanceTable')) return;

  refreshAttendanceCourseOptions();
  if (courseSelect) {
    courseSelect.addEventListener('change', () => {
      currentAttCourse = courseSelect.value;
      currentAttendanceSessionKey = '';
      currentAttendanceDateIso = getRealTodayISO();
      currentAttPage = 1;
      renderAttendanceTable();
      updateQRCardContext(true);
    });
  }

  // Chọn Buổi điểm danh từ 1 dropdown duy nhất
  if (sessionSelect) {
    sessionSelect.addEventListener('change', () => {
      currentAttendanceSessionKey = sessionSelect.value;
      renderAttendanceTable();
      updateQRCardContext(true);
    });
  }

  if (btnPrevSession) {
    btnPrevSession.addEventListener('click', () => {
      const sessions = getValidAttendanceSessions(currentAttCourse);
      const curIdx = sessions.findIndex(s => s.sessionKey === currentAttendanceSessionKey);
      if (curIdx > 0) {
        currentAttendanceSessionKey = sessions[curIdx - 1].sessionKey;
        renderAttendanceTable();
        updateQRCardContext(true);
      }
    });
  }

  if (btnNextSession) {
    btnNextSession.addEventListener('click', () => {
      const sessions = getValidAttendanceSessions(currentAttCourse);
      const curIdx = sessions.findIndex(s => s.sessionKey === currentAttendanceSessionKey);
      if (curIdx !== -1 && curIdx < sessions.length - 1) {
        currentAttendanceSessionKey = sessions[curIdx + 1].sessionKey;
        renderAttendanceTable();
        updateQRCardContext(true);
      }
    });
  }

  if (btnTodaySession) {
    btnTodaySession.addEventListener('click', () => {
      const sessions = getValidAttendanceSessions(currentAttCourse);
      const todayIso = getRealTodayISO();
      const todaySess = sessions.find(s => s.status === 'ongoing')
        || sessions.find(s => s.iso === todayIso)
        || sessions.filter(s => s.status === 'past' || s.status === 'today_ended').pop()
        || sessions[0];
      if (todaySess) {
        currentAttendanceSessionKey = todaySess.sessionKey;
        currentAttendanceDateIso = todaySess.iso;
        renderAttendanceTable();
        updateQRCardContext(true);
      }
    });
  }

  // Populate Class Filter dropdown
  if (classFilter) {
    const uniqueClasses = [...new Set(attendanceStudents.map(s => s.className))].sort();
    classFilter.innerHTML = '<option value="all">Tất cả lớp</option>' +
      uniqueClasses.map(c => `<option value="${c}">${c}</option>`).join('');

    classFilter.addEventListener('change', () => {
      currentAttClass = classFilter.value;
      currentAttPage = 1;
      renderAttendanceTable();
    });
  }

  // Realtime Search by Họ tên or Mã sinh viên
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      currentAttSearch = searchInput.value.trim().toLowerCase();
      currentAttPage = 1;
      renderAttendanceTable();
    });
  }

  // Page Size Selector (20 / 50 / all)
  if (pageSizeSelect) {
    pageSizeSelect.addEventListener('change', () => {
      const val = pageSizeSelect.value;
      currentAttPageSize = val === 'all' ? 'all' : parseInt(val, 10);
      currentAttPage = 1;
      renderAttendanceTable();
    });
  }

  // Expand / Collapse Table Button (Hide/Show QR Column)
  if (btnExpand && qrCol && tableCol) {
    btnExpand.addEventListener('click', () => {
      isAttExpanded = !isAttExpanded;
      if (isAttExpanded) {
        qrCol.classList.add('d-none');
        tableCol.classList.remove('col-lg-8');
        tableCol.classList.add('col-12');
        if (scrollWrapper) scrollWrapper.classList.add('expanded');
        btnExpand.innerHTML = '<i class="bi bi-fullscreen-exit me-1"></i> Thu gọn';
      } else {
        qrCol.classList.remove('d-none');
        tableCol.classList.remove('col-12');
        tableCol.classList.add('col-lg-8');
        if (scrollWrapper) scrollWrapper.classList.remove('expanded');
        btnExpand.innerHTML = '<i class="bi bi-arrows-fullscreen me-1"></i> Mở rộng bảng';
      }
    });
  }

  // Mode Switcher: Theo từng ngày | Bảng tổng hợp cuối cùng
  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentAttendanceMode = btn.getAttribute('data-att-mode');

      if (sessionSelectWrap) {
        sessionSelectWrap.classList.toggle('d-none', currentAttendanceMode !== 'daily');
      }
      if (sessionStatusBar) {
        sessionStatusBar.classList.toggle('d-none', currentAttendanceMode !== 'daily');
      }
      renderAttendanceTable();
    });
  });

  renderAttendanceTable();
  updateQRCardContext(true);
}

function renderAttendanceTable(highlightMssv = null) {
  const thead = document.getElementById('attendanceTableHead');
  const tbody = document.getElementById('attendanceTableBody');
  const statsBadge = document.getElementById('attendanceDailyStatsBadge');
  const sessionSelect = document.getElementById('attSessionSelect');
  const sessionStatusBadge = document.getElementById('attSessionStatusBadge');
  const btnPrevSession = document.getElementById('btnPrevAttSession');
  const btnNextSession = document.getElementById('btnNextAttSession');
  const btnTodaySession = document.getElementById('btnTodayAttSession');
  const sessionStateNote = document.getElementById('attSessionStateNote');
  const paginationInfo = document.getElementById('attPaginationInfo');
  const paginationControls = document.getElementById('attPaginationControls');
  if (!thead || !tbody) return;

  const todayBadgeEl = document.getElementById('attTodayBadge');
  if (todayBadgeEl) {
    todayBadgeEl.innerText = `Hôm nay: ${getRealTodayVN()}`;
  }

  // 1. Lấy danh sách tất cả phiên học hợp lệ (tách riêng từng ca theo tiết)
  const sessions = getValidAttendanceSessions(currentAttCourse);
  const completedOrOngoingSessions = sessions.filter(sess =>
    sess.status === 'past' || sess.status === 'ongoing' || sess.status === 'today_ended'
  );

  // Đếm số ca mỗi ngày để gắn nhãn gọn trên bảng tổng hợp
  const dateSessionCounts = new Map();
  sessions.forEach(sess => {
    dateSessionCounts.set(sess.iso, (dateSessionCounts.get(sess.iso) || 0) + 1);
  });

  // Đảm bảo phiên/ngày đang chọn hợp lệ (mặc định ưu tiên buổi Hôm nay)
  const realTodayIso = getRealTodayISO();
  let activeSession = sessions.find(sess => sess.sessionKey === currentAttendanceSessionKey) || null;
  if (!activeSession) {
    activeSession = sessions.find(sess => sess.iso === currentAttendanceDateIso)
      || sessions.find(sess => sess.status === 'ongoing')
      || sessions.find(sess => sess.iso === realTodayIso)
      || completedOrOngoingSessions[completedOrOngoingSessions.length - 1]
      || sessions[0]
      || null;
  }
  if (activeSession) {
    currentAttendanceDateIso = activeSession.iso;
    currentAttendanceSessionKey = activeSession.sessionKey;
  } else {
    currentAttendanceSessionKey = '';
  }

  // Render Dropdown "Buổi điểm danh" (Ngắn gọn, không lặp chữ trạng thái dài)
  if (sessionSelect) {
    if (sessions.length === 0) {
      sessionSelect.innerHTML = '<option value="" disabled selected>Chưa có buổi học hợp lệ</option>';
      sessionSelect.disabled = true;
    } else {
      sessionSelect.disabled = false;
      sessionSelect.innerHTML = sessions.map(sess => {
        const makeupTag = sess.isMakeup ? ' [Bù]' : '';
        const periodPretty = sess.periods.replace(/\s*-\s*/, '–');
        const timeText = sess.timeRange ? ` (${sess.timeRange.replace(/\s*-\s*/, '–')})` : '';
        return `<option value="${sess.sessionKey}" ${sess.sessionKey === currentAttendanceSessionKey ? 'selected' : ''}>${sess.label} · Tiết ${periodPretty}${timeText}${makeupTag}</option>`;
      }).join('');
      sessionSelect.value = currentAttendanceSessionKey;
    }
  }

  // Pill trạng thái của buổi đang chọn đặt cạnh dropdown
  if (sessionStatusBadge) {
    if (!activeSession) {
      sessionStatusBadge.classList.add('d-none');
    } else {
      sessionStatusBadge.classList.remove('d-none');
      if (activeSession.status === 'ongoing') {
        sessionStatusBadge.className = 'badge rounded-pill px-2 py-1 fw-semibold bg-success-subtle text-success border border-success-subtle';
        sessionStatusBadge.innerText = 'Hôm nay · Đang diễn ra';
      } else if (activeSession.status === 'today_upcoming') {
        sessionStatusBadge.className = 'badge rounded-pill px-2 py-1 fw-semibold bg-warning-subtle text-warning-emphasis border border-warning-subtle';
        sessionStatusBadge.innerText = 'Hôm nay · Chưa tới giờ';
      } else if (activeSession.status === 'today_ended') {
        sessionStatusBadge.className = 'badge rounded-pill px-2 py-1 fw-semibold bg-secondary-subtle text-secondary border border-secondary-subtle';
        sessionStatusBadge.innerText = 'Đã kết thúc ca hôm nay';
      } else if (activeSession.status === 'past') {
        sessionStatusBadge.className = 'badge rounded-pill px-2 py-1 fw-semibold bg-secondary-subtle text-secondary border border-secondary-subtle';
        sessionStatusBadge.innerText = 'Đã diễn ra';
      } else {
        sessionStatusBadge.className = 'badge rounded-pill px-2 py-1 fw-semibold bg-warning-subtle text-warning-emphasis border border-warning-subtle';
        sessionStatusBadge.innerText = 'Chưa diễn ra';
      }
    }
  }

  // Cập nhật nút điều hướng nhanh (< | > | Hôm nay)
  const activeIdx = sessions.findIndex(s => s.sessionKey === currentAttendanceSessionKey);
  if (btnPrevSession) btnPrevSession.disabled = activeIdx <= 0;
  if (btnNextSession) btnNextSession.disabled = activeIdx === -1 || activeIdx >= sessions.length - 1;
  if (btnTodaySession) {
    const hasToday = sessions.some(s => s.iso === realTodayIso);
    btnTodaySession.disabled = sessions.length === 0;
    btnTodaySession.innerText = hasToday ? 'Hôm nay' : 'Gần nhất';
  }

  // Ghi chú 1 dòng trạng thái buổi học ngắn gọn
  if (sessionStateNote) {
    if (!activeSession) {
      sessionStateNote.innerHTML = '<span class="text-muted">Chưa có buổi học nào được xếp.</span>';
    } else {
      const periodPretty = activeSession.periods.replace(/\s*-\s*/, '–');
      const timeRangeText = activeSession.timeRange ? ` (${activeSession.timeRange.replace(/\s*-\s*/, '–')})` : '';
      if (activeSession.status === 'future') {
        sessionStateNote.innerHTML = '<span class="text-warning-emphasis"><i class="bi bi-lock-fill me-1"></i>Buổi học chưa diễn ra — Khóa điểm danh</span>';
      } else if (activeSession.status === 'today_upcoming') {
        sessionStateNote.innerHTML = `<span class="text-warning-emphasis"><i class="bi bi-clock me-1"></i>Chưa tới giờ học hôm nay (Tiết ${periodPretty}${timeRangeText}) — Khóa điểm danh</span>`;
      } else if (activeSession.status === 'today_ended') {
        sessionStateNote.innerHTML = `<span class="text-secondary"><i class="bi bi-clock-history me-1"></i>Đã kết thúc ca hôm nay (Tiết ${periodPretty}${timeRangeText}) — Bấm vào ô trên bảng để sửa tay</span>`;
      } else if (activeSession.status === 'ongoing') {
        sessionStateNote.innerHTML = `<span class="text-success"><i class="bi bi-circle-fill me-1" style="font-size: 0.55rem; vertical-align: middle;"></i>Đang diễn ra hôm nay (Tiết ${periodPretty}${timeRangeText}) — Bấm vào ô trên bảng để sửa tay</span>`;
      } else {
        sessionStateNote.innerHTML = `<span class="text-secondary"><i class="bi bi-clock-history me-1"></i>Buổi đã diễn ra (Tiết ${periodPretty}) — Bấm vào ô trên bảng để sửa tay</span>`;
      }
    }
  }

  const sessionsToShow = currentAttendanceMode === 'daily'
    ? (activeSession ? [activeSession] : [])
    : sessions;

  // 2. Render Table Header (Sticky Header + Sticky Left Columns)
  thead.innerHTML = `
    <tr>
      <th class="text-center att-col-stt">STT</th>
      <th class="att-col-mssv">Mã sinh viên</th>
      <th class="att-col-name">Họ và tên</th>
      <th>Ngày sinh</th>
      <th>Lớp</th>
      ${sessionsToShow.map(sess => {
        const hasMultipleInDay = (dateSessionCounts.get(sess.iso) || 1) > 1;
        const periodTag = (hasMultipleInDay || currentAttendanceMode === 'daily') ? ` (T${sess.periodsCompact})` : '';
        const badge = sess.isMakeup ? ' <span class="badge bg-info-subtle text-info" style="font-size:10px;">Bù</span>' : '';
        const futureTag = (sess.status === 'future' || sess.status === 'today_upcoming')
          ? `<div class="text-muted fw-normal" style="font-size:10px;">${sess.status === 'today_upcoming' ? 'Chưa tới giờ' : 'Chưa tới'}</div>`
          : '';
        return `<th class="text-center">${sess.label}${periodTag}${badge}${futureTag}</th>`;
      }).join('')}
      <th class="text-center text-nowrap">Số buổi học / Số buổi vắng</th>
    </tr>
  `;

  // 3. Filter Students enrolled in active Lớp học phần (Always keeping fixed STT sort order)
  const enrolledStudents = getEnrolledAttendanceStudents(activeSession ? activeSession.classSection : '', currentAttCourse);
  const classFilterEl = document.getElementById('attClassFilter');
  if (classFilterEl) {
    const enrolledClasses = [...new Set(enrolledStudents.map(s => s.className))].sort();
    if (currentAttClass !== 'all' && !enrolledClasses.includes(currentAttClass)) {
      currentAttClass = 'all';
    }
    classFilterEl.innerHTML = '<option value="all">Tất cả lớp</option>' +
      enrolledClasses.map(c => `<option value="${c}" ${c === currentAttClass ? 'selected' : ''}>${c}</option>`).join('');
  }

  const filteredStudents = enrolledStudents
    .filter(s => {
      const matchClass = currentAttClass === 'all' || s.className === currentAttClass;
      const matchSearch = !currentAttSearch ||
        s.name.toLowerCase().includes(currentAttSearch) ||
        s.mssv.toLowerCase().includes(currentAttSearch);
      return matchClass && matchSearch;
    })
    .sort((a, b) => a.stt - b.stt);

  const totalFiltered = filteredStudents.length;

  // Thống kê sĩ số ca đang chọn
  if (statsBadge) {
    if (!activeSession) {
      statsBadge.innerText = 'Chưa có buổi học';
    } else if (activeSession.status === 'future' || activeSession.status === 'today_upcoming') {
      const labelTxt = activeSession.status === 'today_upcoming' ? 'Chưa tới giờ học' : 'Chưa diễn ra';
      statsBadge.innerText = `${activeSession.label} · Tiết ${activeSession.periods} • ${labelTxt} (${totalFiltered} SV)`;
    } else {
      let dailyPresentCount = 0;
      filteredStudents.forEach(s => {
        if (getStudentAttendanceStatus(s, activeSession.sessionKey)) dailyPresentCount++;
      });
      statsBadge.innerText = `${activeSession.label} · Tiết ${activeSession.periods} • Có mặt: ${dailyPresentCount} / ${totalFiltered}`;
    }
  }

  // 4. Pagination Slice
  const pageSize = currentAttPageSize === 'all' ? Math.max(totalFiltered, 1) : currentAttPageSize;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  if (currentAttPage > totalPages) currentAttPage = totalPages;

  const startIdx = (currentAttPage - 1) * pageSize;
  const endIdx = currentAttPageSize === 'all' ? totalFiltered : Math.min(startIdx + pageSize, totalFiltered);
  const pagedStudents = filteredStudents.slice(startIdx, endIdx);

  // 5. Render Rows
  if (pagedStudents.length === 0) {
    const colSpan = 6 + sessionsToShow.length;
    tbody.innerHTML = `
      <tr>
        <td colspan="${colSpan}" class="text-center py-5 text-muted">
          <i class="bi bi-search fs-3 d-block mb-2"></i>
          Không tìm thấy sinh viên nào phù hợp với bộ lọc hiện tại.
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = pagedStudents.map(s => {
      // Cộng dồn chính xác theo từng buổi/ca Đã diễn ra & Đang diễn ra
      let presentCount = 0;
      let absentCount = 0;
      completedOrOngoingSessions.forEach(sess => {
        if (getStudentAttendanceStatus(s, sess.sessionKey)) presentCount++;
        else absentCount++;
      });

      const dayCellsHTML = sessionsToShow.map(sess => {
        if (sess.status === 'future' || sess.status === 'today_upcoming') {
          return `
            <td class="att-cell att-cell-future" title="Ca học ngày ${sess.label} (Tiết ${sess.periods}) chưa diễn ra">
              <span class="att-future-mark">—</span>
            </td>
          `;
        }
        const isPresent = Boolean(getStudentAttendanceStatus(s, sess.sessionKey));
        return `
          <td class="att-cell" data-mssv="${s.mssv}" data-session-key="${sess.sessionKey}" title="Bấm để đổi trạng thái Có mặt / Vắng (${s.name} - ${sess.label} · Tiết ${sess.periods})">
            ${isPresent ? '' : '<span class="att-absent-mark">X</span>'}
          </td>
        `;
      }).join('');

      const rowFlashClass = highlightMssv === s.mssv ? 'att-row-flash' : '';

      return `
        <tr class="${rowFlashClass}">
          <td class="text-center fw-bold text-secondary att-col-stt">${s.stt}</td>
          <td class="att-col-mssv"><strong class="text-dark">${s.mssv}</strong></td>
          <td class="fw-semibold text-dark text-nowrap att-col-name">${s.name}</td>
          <td class="text-muted text-nowrap">${s.dob}</td>
          <td><span class="badge bg-light text-dark border">${s.className}</span></td>
          ${dayCellsHTML}
          <td class="text-center fw-bold text-nowrap">
            <span class="text-success">${presentCount}</span>
            <span class="text-muted mx-1">/</span>
            <span class="${absentCount > 0 ? 'text-danger' : 'text-secondary'}">${absentCount}</span>
          </td>
        </tr>
      `;
    }).join('');
  }

  // 6. Render Pagination Info & Controls
  if (paginationInfo) {
    if (totalFiltered === 0) {
      paginationInfo.innerText = 'Hiển thị 0 sinh viên';
    } else {
      paginationInfo.innerText = `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalFiltered} sinh viên`;
    }
  }

  if (paginationControls) {
    if (currentAttPageSize === 'all' || totalPages <= 1) {
      paginationControls.innerHTML = '';
    } else {
      let pagesHTML = `
        <li class="page-item ${currentAttPage === 1 ? 'disabled' : ''}">
          <button type="button" class="page-link" data-page="${currentAttPage - 1}">Trang trước</button>
        </li>
      `;

      for (let p = 1; p <= totalPages; p++) {
        pagesHTML += `
          <li class="page-item ${p === currentAttPage ? 'active' : ''}">
            <button type="button" class="page-link" data-page="${p}">${p}</button>
          </li>
        `;
      }

      pagesHTML += `
        <li class="page-item ${currentAttPage === totalPages ? 'disabled' : ''}">
          <button type="button" class="page-link" data-page="${currentAttPage + 1}">Trang sau</button>
        </li>
      `;

      paginationControls.innerHTML = pagesHTML;

      paginationControls.querySelectorAll('.page-link').forEach(link => {
        link.addEventListener('click', () => {
          const targetPage = parseInt(link.getAttribute('data-page'), 10);
          if (!isNaN(targetPage) && targetPage >= 1 && targetPage <= totalPages && targetPage !== currentAttPage) {
            currentAttPage = targetPage;
            renderAttendanceTable();
          }
        });
      });
    }
  }

  // Đồng bộ thẻ QR bên trái với môn & ca/ngày đang chọn
  updateQRCardContext(false, activeSession);

  // 7. Click-to-toggle Attendance Status ONLY on past / ongoing cells
  tbody.querySelectorAll('.att-cell[data-session-key]').forEach(cell => {
    cell.addEventListener('click', () => {
      const mssv = cell.getAttribute('data-mssv');
      const sessionKey = cell.getAttribute('data-session-key');
      const student = attendanceStudents.find(st => st.mssv === mssv);
      if (!student || !sessionKey) return;

      const curVal = getStudentAttendanceStatus(student, sessionKey);
      student.records[sessionKey] = !curVal;
      renderAttendanceTable(mssv);
    });
  });
}

// =========================================================================
// 4. User Management (Mock Data, Detail Modal, Add Dean, Approve, Lock/Unlock)
// =========================================================================
let usersData = [
  {
    id: 'USR_000',
    code: 'AD00001',
    name: 'Ban Quản Trị Hệ Thống',
    phone: '0901 000 111',
    email: 'admin@school.edu.vn',
    role: 'ADMIN',
    studentClass: '',
    dept: 'Toàn hệ thống',
    status: 'active',
    avatarBg: 'bg-danger text-white'
  },
  {
    id: 'USR_001',
    code: '21050189',
    name: 'Nguyễn Văn An',
    phone: '0912 345 678',
    email: 'an.nv2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'D19-CNTT01',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'active',
    avatarBg: 'bg-primary text-white'
  },
  {
    id: 'USR_002',
    code: '21050234',
    name: 'Trần Thị Mai',
    phone: '0988 765 432',
    email: 'mai.tt2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'CCQ2311E',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'active',
    avatarBg: 'bg-success text-white'
  },
  {
    id: 'USR_005',
    code: 'GV00188',
    name: 'ThS. Nguyễn Văn A',
    phone: '0903 112 233',
    email: 'nguyenvana@school.edu.vn',
    role: 'TEACHER',
    studentClass: '',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'active',
    avatarBg: 'bg-warning text-dark'
  },
  {
    id: 'USR_006',
    code: 'GV00012',
    name: 'PGS.TS. Nguyễn Văn B',
    degree: 'PGS.TS.',
    phone: '0908 666 999',
    email: 'truongkhoa.cntt@school.edu.vn',
    role: 'DEAN',
    studentClass: '',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'active',
    avatarBg: 'bg-dark text-white'
  },
  {
    id: 'USR_017',
    code: 'GV00210',
    name: 'ThS. Nguyễn Văn C',
    degree: 'ThS.',
    phone: '0905 210 310',
    email: 'nguyenvanc@school.edu.vn',
    role: 'TEACHER',
    studentClass: '',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'active',
    avatarBg: 'bg-warning text-dark'
  },
  {
    id: 'USR_018',
    code: 'GV00215',
    name: 'TS. Nguyễn Văn D',
    degree: 'TS.',
    phone: '0905 215 315',
    email: 'nguyenvand@school.edu.vn',
    role: 'TEACHER',
    studentClass: '',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'active',
    avatarBg: 'bg-warning text-dark'
  },
  {
    id: 'USR_019',
    code: 'GV00220',
    name: 'TS. Nguyễn Văn E',
    degree: 'TS.',
    phone: '0905 220 320',
    email: 'nguyenvane@school.edu.vn',
    role: 'TEACHER',
    studentClass: '',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'active',
    avatarBg: 'bg-warning text-dark'
  },
  {
    id: 'USR_007',
    code: '21050999',
    name: 'Hoàng Minh Đức',
    phone: '0977 111 222',
    email: 'duc.hm2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'D19-KT01',
    dept: 'Khoa Kinh Tế & Quản Trị',
    status: 'locked',
    avatarBg: 'bg-secondary text-white'
  },
  {
    id: 'USR_008',
    code: '21050311',
    name: 'Vũ Thị Hương Giang',
    phone: '0918 223 344',
    email: 'giang.vth2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'D20-CNTT01',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'active',
    avatarBg: 'bg-info text-white'
  },
  {
    id: 'USR_009',
    code: '21050445',
    name: 'Bùi Tấn Phát',
    phone: '0936 778 899',
    email: 'phat.bt2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'CCQ2311E',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'active',
    avatarBg: 'bg-primary text-white'
  },
  {
    id: 'USR_010',
    code: '21050719',
    name: 'Nguyễn Ngọc Linh',
    phone: '0945 123 789',
    email: 'linh.nn2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'D21-NN01',
    dept: 'Khoa Ngoại Ngữ',
    status: 'active',
    avatarBg: 'bg-success text-white'
  },
  {
    id: 'USR_011',
    code: 'GV00205',
    name: 'TS. Lê Thị Thu Hà',
    phone: '0909 345 112',
    email: 'ha.ltt@school.edu.vn',
    role: 'TEACHER',
    studentClass: '',
    dept: 'Khoa Ngoại Ngữ',
    status: 'active',
    avatarBg: 'bg-warning text-dark'
  },
  {
    id: 'USR_012',
    code: 'GV00019',
    name: 'TS. Phạm Hoàng Long',
    degree: 'TS.',
    phone: '0902 888 777',
    email: 'truongkhoa.kt@school.edu.vn',
    role: 'DEAN',
    studentClass: '',
    dept: 'Khoa Kinh Tế & Quản Trị',
    status: 'active',
    avatarBg: 'bg-dark text-white'
  },
  {
    id: 'USR_013',
    code: '21050882',
    name: 'Trịnh Công Sơn',
    phone: '0966 445 221',
    email: 'son.tc2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'D20-KT03',
    dept: 'Khoa Kinh Tế & Quản Trị',
    status: 'locked',
    avatarBg: 'bg-secondary text-white'
  },
  {
    id: 'USR_014',
    code: '21050934',
    name: 'Đặng Thị Thanh Trúc',
    phone: '0978 654 321',
    email: 'truc.dtt2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'D21-CNTT03',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'active',
    avatarBg: 'bg-info text-white'
  },
  {
    id: 'USR_003',
    code: '21050512',
    name: 'Lê Minh Khôi',
    phone: '0934 555 888',
    email: 'khoi.lm2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'CCQ2311E',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'pending',
    avatarBg: 'bg-info text-white'
  },
  {
    id: 'USR_004',
    code: '21050608',
    name: 'Phạm Thảo Vy',
    phone: '0971 222 444',
    email: 'vy.pt2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'D21-KT02',
    dept: 'Khoa Kinh Tế & Quản Trị',
    status: 'pending',
    avatarBg: 'bg-primary text-white'
  },
  {
    id: 'USR_015',
    code: '21051120',
    name: 'Đỗ Gia Bảo',
    phone: '0932 901 234',
    email: 'bao.dg2105@student.edu.vn',
    role: 'STUDENT',
    studentClass: 'D21-CNTT02',
    dept: 'Khoa Công Nghệ Thông Tin',
    status: 'pending',
    avatarBg: 'bg-success text-white'
  },
  {
    id: 'USR_016',
    code: 'GV00291',
    name: 'ThS. Trần Quốc Hùng',
    phone: '0904 567 890',
    email: 'hung.tq@school.edu.vn',
    role: 'TEACHER',
    studentClass: '',
    dept: 'Khoa Kinh Tế & Quản Trị',
    status: 'pending',
    avatarBg: 'bg-warning text-dark'
  }
];

let currentDetailUserId = null;
let currentUserTab = 'main';
let currentUserPageSize = 5;
let currentUserPage = 1;

function getUserInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[parts.length - 2].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function getUserRoleBadge(role) {
  if (role === 'ADMIN') return '<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Quản trị viên</span>';
  if (role === 'DEAN') return '<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Trưởng khoa</span>';
  if (role === 'TEACHER') return '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Giảng viên</span>';
  return '<span class="badge bg-info-subtle text-info border border-info-subtle">Sinh viên</span>';
}

function getUserRoleLabel(role) {
  if (role === 'ADMIN') return 'Quản trị viên';
  if (role === 'DEAN') return 'Trưởng khoa';
  if (role === 'TEACHER') return 'Giảng viên';
  return 'Sinh viên';
}

function getUserStatusBadge(status) {
  if (status === 'pending') return '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Chờ duyệt</span>';
  if (status === 'locked') return '<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Đã tạm khóa</span>';
  return '<span class="badge bg-success-subtle text-success border border-success-subtle">Đang hoạt động</span>';
}

function renderUserPagination(totalPages) {
  const paginationEl = document.getElementById('userPaginationControls');
  if (!paginationEl) return;

  if (totalPages <= 1) {
    paginationEl.innerHTML = `
      <li class="page-item disabled"><span class="page-link">Trang trước</span></li>
      <li class="page-item active"><span class="page-link">1</span></li>
      <li class="page-item disabled"><span class="page-link">Trang sau</span></li>
    `;
    return;
  }

  let html = `
    <li class="page-item ${currentUserPage === 1 ? 'disabled' : ''}">
      <button type="button" class="page-link" onclick="goToUserPage(${currentUserPage - 1})" ${currentUserPage === 1 ? 'disabled' : ''}>Trang trước</button>
    </li>
  `;

  for (let p = 1; p <= totalPages; p++) {
    html += `
      <li class="page-item ${p === currentUserPage ? 'active' : ''}">
        <button type="button" class="page-link" onclick="goToUserPage(${p})">${p}</button>
      </li>
    `;
  }

  html += `
    <li class="page-item ${currentUserPage === totalPages ? 'disabled' : ''}">
      <button type="button" class="page-link" onclick="goToUserPage(${currentUserPage + 1})" ${currentUserPage === totalPages ? 'disabled' : ''}>Trang sau</button>
    </li>
  `;

  paginationEl.innerHTML = html;
}

window.goToUserPage = function(page) {
  currentUserPage = page;
  renderUsersTable();
};

function renderUsersTable() {
  if (typeof renderStudentsSection === "function") renderStudentsSection();
  if (typeof renderTeachersSection === "function") renderTeachersSection();
  if (typeof renderDepartmentsTable === "function") renderDepartmentsTable();
  if (typeof updateDashboardKPIs === "function") updateDashboardKPIs();
  const tbody = document.getElementById('userTableBody');
  const countBadge = document.getElementById('userCountBadge');
  const pendingBadge = document.getElementById('pendingUsersBadge');
  const pendingNotice = document.getElementById('pendingTabNotice');
  const paginationInfo = document.getElementById('userPaginationInfo');
  const searchInput = document.getElementById('userSearchInput');
  const roleFilter = document.getElementById('userRoleFilter');
  const statusFilter = document.getElementById('userStatusFilter');
  if (!tbody) return;

  const isPendingTab = currentUserTab === 'pending';
  const pendingCount = usersData.filter(u => u.status === 'pending').length;

  if (pendingBadge) {
    pendingBadge.innerText = pendingCount;
    pendingBadge.className = pendingCount > 0
      ? 'badge rounded-pill bg-warning text-dark ms-1'
      : 'badge rounded-pill bg-secondary-subtle text-secondary ms-1';
  }

  document.querySelectorAll('#userTabNav [data-user-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.userTab === currentUserTab);
  });

  if (pendingNotice) {
    pendingNotice.classList.toggle('d-none', !isPendingTab);
    pendingNotice.classList.toggle('d-flex', isPendingTab);
  }
  if (statusFilter) {
    statusFilter.classList.toggle('d-none', isPendingTab);
  }

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const roleVal = roleFilter ? roleFilter.value : 'all';
  const statusVal = statusFilter ? statusFilter.value : 'all';

  const filtered = usersData.filter(u => {
    const matchTab = isPendingTab ? u.status === 'pending' : (u.status === 'active' || u.status === 'locked');
    const matchRole = roleVal === 'all' || u.role === roleVal;
    const matchStatus = isPendingTab || statusVal === 'all' || u.status === statusVal;
    const matchSearch = !query ||
      u.name.toLowerCase().includes(query) ||
      u.code.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      (u.phone && u.phone.toLowerCase().includes(query));
    return matchTab && matchRole && matchStatus && matchSearch;
  });

  if (countBadge) {
    countBadge.innerText = isPendingTab ? `${filtered.length} chờ duyệt` : `${filtered.length} tài khoản`;
  }

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / currentUserPageSize));
  if (currentUserPage > totalPages) currentUserPage = totalPages;
  if (currentUserPage < 1) currentUserPage = 1;

  const startIdx = (currentUserPage - 1) * currentUserPageSize;
  const endIdx = Math.min(startIdx + currentUserPageSize, totalItems);
  const pageItems = filtered.slice(startIdx, endIdx);

  if (paginationInfo) {
    paginationInfo.innerText = totalItems === 0
      ? 'Hiển thị 0–0 trên tổng số 0 tài khoản'
      : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalItems} tài khoản`;
  }
  renderUserPagination(totalPages);

  if (totalItems === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-5 text-muted">
          <i class="bi ${isPendingTab ? 'bi-check2-all text-success' : 'bi-people'} fs-3 d-block mb-2"></i>
          ${isPendingTab ? 'Không có tài khoản nào đang chờ duyệt.' : 'Không tìm thấy tài khoản nào phù hợp với bộ lọc.'}
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = pageItems.map(u => {
    const initials = getUserInitials(u.name);
    let actionButtons = '';

    if (isPendingTab) {
      actionButtons = `
        <button type="button" class="btn btn-sm btn-user-approve me-1" title="Duyệt tài khoản" onclick="event.stopPropagation(); approveUser('${u.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt</button>
        <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); openUserDetail('${u.id}')"><i class="bi bi-eye"></i></button>
        <button type="button" class="btn btn-sm btn-light text-danger" title="Từ chối / Xóa" onclick="event.stopPropagation(); rejectUser('${u.id}')"><i class="bi bi-trash3"></i></button>
      `;
    } else {
      const lockBtn = u.status === 'locked'
        ? `<button type="button" class="btn btn-sm btn-light text-danger" title="Tài khoản đang bị khóa — Bấm để mở khóa" onclick="event.stopPropagation(); toggleUserLock('${u.id}')"><i class="bi bi-lock-fill"></i></button>`
        : `<button type="button" class="btn btn-sm btn-light text-success" title="Tài khoản đang mở — Bấm để khóa tài khoản" onclick="event.stopPropagation(); toggleUserLock('${u.id}')"><i class="bi bi-unlock-fill"></i></button>`;
      actionButtons = `
        <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); openUserDetail('${u.id}')"><i class="bi bi-eye"></i></button>
        ${lockBtn}
      `;
    }

    return `
      <tr class="user-row-clickable" onclick="openUserDetail('${u.id}')">
        <td><strong>${u.code}</strong></td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <div class="avatar-sm ${u.avatarBg || 'bg-primary text-white'} rounded-circle d-flex align-items-center justify-content-center" style="width:34px;height:34px;font-size:12px;font-weight:700">${initials}</div>
            <div>
              <div class="fw-bold text-dark">${u.name}</div>
              <div class="text-muted" style="font-size: 11px;">${u.phone || '—'}</div>
            </div>
          </div>
        </td>
        <td>${u.email}</td>
        <td>${getUserRoleBadge(u.role)}</td>
        <td>${getUserStatusBadge(u.status)}</td>
        <td class="text-end text-nowrap">
          ${actionButtons}
        </td>
      </tr>
    `;
  }).join('');
}

function populateUserDetailModal(u) {
  if (!u) return;
  const avatarEl = document.getElementById('detailUserAvatar');
  const nameEl = document.getElementById('detailUserName');
  const badgesEl = document.getElementById('detailUserBadges');
  const codeEl = document.getElementById('detailUserCode');
  const phoneEl = document.getElementById('detailUserPhone');
  const emailEl = document.getElementById('detailUserEmail');
  const roleTextEl = document.getElementById('detailUserRoleText');
  const classEl = document.getElementById('detailUserClass');
  const deptEl = document.getElementById('detailUserDept');
  const statusTextEl = document.getElementById('detailUserStatusText');
  const actionsEl = document.getElementById('detailUserActions');

  if (avatarEl) {
    avatarEl.className = `rounded-circle ${u.avatarBg || 'bg-primary text-white'} d-flex align-items-center justify-content-center fw-bold shadow-sm`;
    avatarEl.innerText = getUserInitials(u.name);
  }
  if (nameEl) nameEl.innerText = u.name;
  if (badgesEl) badgesEl.innerHTML = `${getUserRoleBadge(u.role)} ${getUserStatusBadge(u.status)}`;
  if (codeEl) codeEl.innerText = u.code;
  if (phoneEl) phoneEl.innerText = u.phone || '—';
  if (emailEl) emailEl.innerText = u.email;
  const degreeRowEl = document.getElementById('detailUserDegreeRow');
  const degreeTextEl = document.getElementById('detailUserDegreeText');
  if (degreeRowEl && degreeTextEl) {
    if (u.role === 'TEACHER' || u.role === 'DEAN') {
      degreeRowEl.classList.remove('d-none');
      degreeTextEl.innerText = u.degree || extractTeacherDegree(u.name);
    } else {
      degreeRowEl.classList.add('d-none');
    }
  }
  if (roleTextEl) roleTextEl.innerHTML = getUserRoleLabel(u.role);
  if (classEl) {
    classEl.innerText = u.role === 'STUDENT' ? (u.studentClass || 'Chưa cập nhật') : 'Không áp dụng';
  }
  if (deptEl) deptEl.innerText = u.dept || (u.role === 'ADMIN' ? 'Toàn hệ thống' : '—');
  if (statusTextEl) {
    if (u.status === 'locked') {
      statusTextEl.innerHTML = '<span class="text-danger"><i class="bi bi-lock-fill me-1"></i>Đang bị khóa</span>';
    } else if (u.status === 'pending') {
      statusTextEl.innerHTML = '<span class="text-warning"><i class="bi bi-hourglass-split me-1"></i>Chờ duyệt</span>';
    } else {
      statusTextEl.innerHTML = '<span class="text-success"><i class="bi bi-unlock-fill me-1"></i>Đang hoạt động (Đang mở)</span>';
    }
  }

  if (actionsEl) {
    let btns = '';
    if (u.status === 'pending') {
      btns += `<button type="button" class="btn btn-outline-danger fw-semibold px-3 me-2" onclick="rejectUser('${u.id}')"><i class="bi bi-trash3 me-1"></i>Từ chối / Xóa</button>`;
      btns += `<button type="button" class="btn btn-success fw-semibold px-3" onclick="approveUser('${u.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt tài khoản</button>`;
    } else if (u.status === 'locked') {
      btns += `<button type="button" class="btn btn-success fw-semibold px-3" onclick="toggleUserLock('${u.id}')"><i class="bi bi-unlock-fill me-1"></i>Mở khóa tài khoản</button>`;
    } else {
      btns += `<button type="button" class="btn btn-danger fw-semibold px-3" onclick="toggleUserLock('${u.id}')"><i class="bi bi-lock-fill me-1"></i>Khóa tài khoản</button>`;
    }
    actionsEl.innerHTML = btns;
  }
}

window.openUserDetail = function(id) {
  const user = usersData.find(u => u.id === id);
  const modalEl = document.getElementById('userDetailModal');
  if (!user || !modalEl) return;

  currentDetailUserId = id;
  populateUserDetailModal(user);
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
};

window.approveUser = function(id) {
  const user = usersData.find(u => u.id === id);
  if (!user) return;

  getSwalBootstrap().fire({
    title: "Duyệt tài khoản?",
    text: `Xác nhận kích hoạt tài khoản "${user.name}" (${user.code})?`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Đồng ý, duyệt!",
    cancelButtonText: "Hủy",
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      user.status = 'active';
      renderUsersTable();
      if (currentDetailUserId === id) {
        populateUserDetailModal(user);
      }
      getSwalBootstrap().fire({
        title: "Đã duyệt!",
        text: `Tài khoản "${user.name}" đã chuyển sang Danh sách tài khoản với trạng thái Đang hoạt động.`,
        icon: "success"
      });
    }
  });
};

window.rejectUser = function(id) {
  const user = usersData.find(u => u.id === id);
  if (!user) return;

  getSwalBootstrap().fire({
    title: "Từ chối & xóa tài khoản?",
    text: `Bạn có chắc muốn từ chối và xóa yêu cầu đăng ký của "${user.name}" (${user.code})?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Từ chối & Xóa",
    cancelButtonText: "Hủy",
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      usersData = usersData.filter(u => u.id !== id);
      if (currentDetailUserId === id) {
        currentDetailUserId = null;
        const modalEl = document.getElementById('userDetailModal');
        const bsModal = modalEl ? bootstrap.Modal.getInstance(modalEl) : null;
        if (bsModal) bsModal.hide();
      }
      renderUsersTable();
      getSwalBootstrap().fire({
        title: "Đã từ chối!",
        text: `Đã xóa tài khoản chờ duyệt "${user.name}".`,
        icon: "success"
      });
    }
  });
};

window.toggleUserLock = function(id) {
  const user = usersData.find(u => u.id === id);
  if (!user) return;

  const isLocked = user.status === 'locked';
  getSwalBootstrap().fire({
    title: isLocked ? "Mở khóa tài khoản?" : "Khóa tài khoản?",
    text: isLocked
      ? `Mở khóa để "${user.name}" (${user.code}) hoạt động trở lại?`
      : `Tạm khóa tài khoản "${user.name}" (${user.code})?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: isLocked ? "Mở khóa ngay!" : "Khóa tài khoản!",
    cancelButtonText: "Hủy",
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      const nextStatus = isLocked ? 'active' : 'locked';
      user.status = nextStatus;
      let extraMsg = '';
      if (nextStatus === 'locked' && user.role === 'DEAN') {
        user.role = 'TEACHER';
        if (typeof departmentsData !== 'undefined') {
          departmentsData.forEach(d => {
            if (d.name === user.dept && d.headTeacher === user.name) {
              d.headTeacher = '';
            }
          });
        }
        extraMsg = ' và đã thôi giữ chức vụ Trưởng khoa.';
      }
      renderUsersTable();
      if (currentDetailUserId === id) {
        populateUserDetailModal(user);
      }
      getSwalBootstrap().fire({
        title: isLocked ? "Đã mở khóa!" : "Đã khóa tài khoản!",
        text: isLocked
          ? `Tài khoản "${user.name}" đã hoạt động trở lại.`
          : `Tài khoản "${user.name}" đã bị tạm khóa${extraMsg}`,
        icon: "success"
      });
    }
  });
};

function initFilterAndSearch() {
  const userSearchInput = document.getElementById('userSearchInput');
  const userRoleFilter = document.getElementById('userRoleFilter');
  const userStatusFilter = document.getElementById('userStatusFilter');
  const userPageSizeSelect = document.getElementById('userPageSizeSelect');

  document.querySelectorAll('#userTabNav [data-user-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextTab = btn.dataset.userTab;
      if (nextTab && nextTab !== currentUserTab) {
        currentUserTab = nextTab;
        currentUserPage = 1;
        renderUsersTable();
      }
    });
  });

  if (userPageSizeSelect) {
    userPageSizeSelect.addEventListener('change', () => {
      currentUserPageSize = parseInt(userPageSizeSelect.value, 10) || 5;
      currentUserPage = 1;
      renderUsersTable();
    });
  }

  if (userSearchInput) {
    userSearchInput.addEventListener('input', () => {
      currentUserPage = 1;
      renderUsersTable();
    });
  }
  if (userRoleFilter) {
    userRoleFilter.addEventListener('change', () => {
      currentUserPage = 1;
      renderUsersTable();
    });
  }
  if (userStatusFilter) {
    userStatusFilter.addEventListener('change', () => {
      currentUserPage = 1;
      renderUsersTable();
    });
  }

  // Modal Thêm Trưởng Khoa
  const formAddDean = document.getElementById('formAddDean');
  const addDeanModalEl = document.getElementById('addDeanModal');
  if (addDeanModalEl && formAddDean) {
    addDeanModalEl.addEventListener('show.bs.modal', () => {
      formAddDean.reset();
      formAddDean.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
      formAddDean.querySelectorAll('.field-error-msg').forEach(el => el.classList.add('d-none'));
    });

    formAddDean.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('deanNameInput');
      const codeEl = document.getElementById('deanCodeInput');
      const phoneEl = document.getElementById('deanPhoneInput');
      const emailEl = document.getElementById('deanEmailInput');
      const deptEl = document.getElementById('deanDeptSelect');

      let hasErr = false;
      const checkField = (el, errId) => {
        const err = document.getElementById(errId);
        if (!el || !el.value.trim()) {
          if (el) el.classList.add('is-invalid');
          if (err) err.classList.remove('d-none');
          hasErr = true;
        } else {
          if (el) el.classList.remove('is-invalid');
          if (err) err.classList.add('d-none');
        }
      };

      checkField(nameEl, 'errorDeanName');
      checkField(codeEl, 'errorDeanCode');
      checkField(phoneEl, 'errorDeanPhone');
      checkField(emailEl, 'errorDeanEmail');
      checkField(deptEl, 'errorDeanDept');
      if (hasErr) return;

      const newDean = {
        id: 'USR_' + Date.now(),
        code: codeEl.value.trim(),
        name: nameEl.value.trim(),
        phone: phoneEl.value.trim(),
        email: emailEl.value.trim(),
        role: 'DEAN',
        studentClass: '',
        dept: deptEl.value,
        status: 'active',
        avatarBg: 'bg-dark text-white'
      };

      usersData.unshift(newDean);
      currentUserTab = 'main';
      currentUserPage = 1;
      renderUsersTable();

      const bsModal = bootstrap.Modal.getInstance(addDeanModalEl);
      if (bsModal) bsModal.hide();

      getSwalBootstrap().fire({
        title: "Đã tạo tài khoản Trưởng khoa!",
        text: `${newDean.name} (${newDean.dept}) đã được kích hoạt ngay.`,
        icon: "success",
        confirmButtonText: "Hoàn tất"
      });
    });
  }

  // Modal Thêm Người Dùng (Sinh viên / Giảng viên)
  const formAddUser = document.getElementById('formAddUser');
  const addUserModalEl = document.getElementById('addUserModal');
  const newUserRole = document.getElementById('newUserRole');
  const newUserClassGroup = document.getElementById('newUserClassGroup');

  if (newUserRole && newUserClassGroup) {
    newUserRole.addEventListener('change', () => {
      if (newUserRole.value === 'STUDENT') {
        newUserClassGroup.classList.remove('d-none');
      } else {
        newUserClassGroup.classList.add('d-none');
      }
    });
  }

  if (addUserModalEl && formAddUser) {
    addUserModalEl.addEventListener('show.bs.modal', () => {
      formAddUser.reset();
      if (newUserClassGroup) newUserClassGroup.classList.remove('d-none');
      formAddUser.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
      formAddUser.querySelectorAll('.field-error-msg').forEach(el => el.classList.add('d-none'));
    });

    formAddUser.addEventListener('submit', (e) => {
      e.preventDefault();
      const roleVal = newUserRole ? newUserRole.value : 'STUDENT';
      const codeEl = document.getElementById('newUserCode');
      const nameEl = document.getElementById('newUserName');
      const phoneEl = document.getElementById('newUserPhone');
      const emailEl = document.getElementById('newUserEmail');
      const deptEl = document.getElementById('newUserDept');
      const classEl = document.getElementById('newUserClass');

      if (!codeEl.value.trim() || !nameEl.value.trim()) {
        if (!codeEl.value.trim()) {
          codeEl.classList.add('is-invalid');
          document.getElementById('errorNewUserCode')?.classList.remove('d-none');
        }
        if (!nameEl.value.trim()) {
          nameEl.classList.add('is-invalid');
          document.getElementById('errorNewUserName')?.classList.remove('d-none');
        }
        return;
      }

      const newUser = {
        id: 'USR_' + Date.now(),
        code: codeEl.value.trim(),
        name: nameEl.value.trim(),
        phone: phoneEl ? phoneEl.value.trim() : '',
        email: emailEl ? emailEl.value.trim() : '',
        role: roleVal,
        studentClass: roleVal === 'STUDENT' && classEl ? classEl.value.trim() : '',
        dept: deptEl ? deptEl.value : 'Khoa Công Nghệ Thông Tin',
        status: 'active',
        avatarBg: roleVal === 'TEACHER' ? 'bg-warning text-dark' : 'bg-primary text-white'
      };

      usersData.unshift(newUser);
      currentUserTab = 'main';
      currentUserPage = 1;
      renderUsersTable();

      const bsModal = bootstrap.Modal.getInstance(addUserModalEl);
      if (bsModal) bsModal.hide();

      getSwalBootstrap().fire({
        title: "Đã thêm người dùng!",
        text: `${newUser.name} (${newUser.code}) đã được thêm vào danh sách.`,
        icon: "success",
        confirmButtonText: "Hoàn tất"
      });
    });
  }

  renderUsersTable();
}

// =========================================================================
// 5. MOCK DATA & CLIENT-SIDE SCHEDULE MANAGEMENT
// =========================================================================

const MOCK_DATA = {
  departments: [
    { id: 'cntt', name: 'Khoa Công Nghệ Thông Tin' },
    { id: 'kt', name: 'Khoa Kinh Tế & Quản Trị' },
    { id: 'nn', name: 'Khoa Ngoại Ngữ' }
  ],
  courses: {
    cntt: [
      'Thực hành lập trình di động',
      'Lập trình Java nâng cao (Spring Boot)',
      'Kiến trúc & Thiết kế Phần mềm',
      'Nhập môn lập trình',
      'Cấu trúc dữ liệu & Giải thuật',
      'Hệ quản trị cơ sở dữ liệu'
    ],
    kt: [
      'Nguyên lý Kế toán',
      'Quản trị Marketing',
      'Kinh tế Vi mô',
      'Tài chính Doanh nghiệp'
    ],
    nn: [
      'Tiếng Anh Chuyên ngành CNTT',
      'Tiếng Anh Giao tiếp 3',
      'Kỹ năng Viết học thuật'
    ]
  },
  teachers: {
    cntt: [
      'Nguyễn Văn A',
      'TS. Nguyễn Văn B',
      'ThS. Nguyễn Văn C',
      'TS. Nguyễn Văn D',
      'TS. Nguyễn Văn E'
    ],
    kt: [
      'ThS. Trần Thị Lan',
      'TS. Lê Hoàng Mai',
      'ThS. Đỗ Văn Hưng'
    ],
    nn: [
      'ThS. Phạm Thùy Linh',
      'Cô Jennifer Wilson',
      'ThS. Vũ Ngọc Bích'
    ]
  },
  defaultTeachers: {
    'Thực hành lập trình di động': 'Nguyễn Văn A',
    'Lập trình Java nâng cao (Spring Boot)': 'TS. Nguyễn Văn B',
    'Kiến trúc & Thiết kế Phần mềm': 'ThS. Nguyễn Văn C',
    'Nhập môn lập trình': 'TS. Nguyễn Văn D',
    'Cấu trúc dữ liệu & Giải thuật': 'TS. Nguyễn Văn E',
    'Hệ quản trị cơ sở dữ liệu': 'TS. Nguyễn Văn B'
  },
  classSections: {
    cntt: ['CNTT-11', 'CNTT-12', 'CNTT-13', 'KTPM-01', 'KTPM-02'],
    kt: ['KT-01', 'KT-02', 'QTKD-05'],
    nn: ['TA-04', 'TA-05', 'NNA-02']
  },
  buildings: [
    { id: 'toa_a', name: 'Tòa Khu A' },
    { id: 'toa_b', name: 'Tòa Khu B' },
    { id: 'toa_c', name: 'Tòa Khu C' },
    { id: 'toa_d', name: 'Tòa Khu D' }
  ],
  rooms: {
    toa_a: [
      { name: 'A205' },
      { name: 'A301' },
      { name: 'A305' },
      { name: 'A404' }
    ],
    toa_b: [
      { name: 'B102' },
      { name: 'B203' },
      { name: 'B204' }
    ],
    toa_c: [
      { name: 'C101' },
      { name: 'C102' },
      { name: 'C201' }
    ],
    toa_d: [
      { name: 'D102' },
      { name: 'D207' }
    ]
  }
};

// Main In-Memory Schedules Dataset
let schedulesData = [
  {
    id: 'SCH_001',
    type: 'regular_class',
    course: 'Thực hành lập trình di động',
    classSection: 'CNTT-11',
    dept: 'Khoa Công Nghệ Thông Tin',
    teacher: 'Nguyễn Văn A',
    room: 'D207', building: 'Tòa Khu D',
    dayKey: 'th4',
    dayLabel: 'Thứ 4',
    dateStr: '2026-11-18',
    periods: '6 - 10',
    timeRange: '12:30 - 16:30',
    dateRange: '16-11-2026 đến 15-01-2027',
    status: 'Đang diễn ra'
  },
  {
    id: 'SCH_001_SANG_2511',
    type: 'makeup_class',
    course: 'Thực hành lập trình di động',
    classSection: 'CNTT-11',
    dept: 'Khoa Công Nghệ Thông Tin',
    teacher: 'Nguyễn Văn A',
    room: 'D207', building: 'Tòa Khu D',
    dayKey: 'th4',
    dayLabel: 'Thứ 4',
    dateStr: '2026-11-25',
    periods: '1 - 5',
    timeRange: '07:30 - 11:30',
    dateRange: '',
    status: 'Đang diễn ra'
  },
  {
    id: 'SCH_002',
    type: 'regular_class',
    course: 'Lập trình Java nâng cao (Spring Boot)',
    classSection: 'CNTT-12',
    dept: 'Khoa Công Nghệ Thông Tin',
    teacher: 'TS. Nguyễn Văn B',
    room: 'A205', building: 'Tòa Khu A',
    dayKey: 'th4',
    dayLabel: 'Thứ 4',
    dateStr: '2026-11-18',
    periods: '1 - 4',
    timeRange: '07:30 - 11:30',
    dateRange: '16-11-2026 đến 15-01-2027',
    status: 'Sắp bắt đầu'
  },
  {
    id: 'SCH_003',
    type: 'regular_class',
    course: 'Kiến trúc & Thiết kế Phần mềm',
    classSection: 'KTPM-01',
    dept: 'Khoa Công Nghệ Thông Tin',
    teacher: 'ThS. Nguyễn Văn C',
    room: 'B204', building: 'Tòa Khu B',
    dayKey: 'th3',
    dayLabel: 'Thứ 3',
    dateStr: '2026-11-17',
    periods: '1 - 3',
    timeRange: '07:30 - 09:30',
    dateRange: '16-11-2026 đến 15-01-2027',
    status: 'Đã hoàn thành'
  },
  {
    id: 'SCH_004',
    type: 'exam',
    course: 'Nhập môn lập trình',
    classSection: 'CNTT-11',
    dept: 'Khoa Công Nghệ Thông Tin',
    teacher: 'TS. Nguyễn Văn D',
    teacher2: 'ThS. Nguyễn Văn C',
    room: 'A404', building: 'Tòa Khu A',
    dayKey: 'th5',
    dayLabel: 'Thứ 5',
    dateStr: '2026-11-19',
    periods: 'Ca thi',
    timeRange: '12h30',
    examFormat: 'Tự luận',
    examDuration: '90 phút',
    examGroup: 'Nhóm 2 (Sĩ số: 39 - 76)',
    status: 'Sắp thi'
  },
  {
    id: 'SCH_005',
    type: 'canceled',
    course: 'Triết học Mác-Lênin',
    classSection: 'CT-01',
    dept: 'Khoa Lý Luận Chính Trị',
    teacher: 'TS. Nguyễn Văn E',
    room: 'C102', building: 'Tòa Khu C',
    dayKey: 'th6',
    dayLabel: 'Thứ 6',
    dateStr: '2026-11-20',
    periods: '1 - 4',
    timeRange: '07:30 - 11:30',
    status: 'Tạm nghỉ (bù sau)',
    canceledReason: 'Giảng viên bận lịch công tác đào tạo. Lớp sẽ bố trí lịch học bù vào tuần 48.'
  }
];

const _realNowInit = new Date();
let currentSelectedDate = new Date(_realNowInit.getFullYear(), _realNowInit.getMonth(), _realNowInit.getDate());
let currentSelectedDayKey = 'th4';
let currentSelectedDayLabel = 'Th 4, 18/11';
let currentSelectedYear = 2026;
let currentSelectedMonth = 11;

function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getDayKeyFromDate(d) {
  const map = { 1: 'th2', 2: 'th3', 3: 'th4', 4: 'th5', 5: 'th6', 6: 'th7', 0: 'cn' };
  return map[d.getDay()] || 'th4';
}

function formatShortDayLabel(d) {
  const shortDays = { 0: 'CN', 1: 'Th 2', 2: 'Th 3', 3: 'Th 4', 4: 'Th 5', 5: 'Th 6', 6: 'Th 7' };
  const dayNum = String(d.getDate()).padStart(2, '0');
  const monthNum = String(d.getMonth() + 1).padStart(2, '0');
  return `${shortDays[d.getDay()]}, ${dayNum}/${monthNum}`;
}

function formatFullDayTitle(d) {
  const fullDays = { 0: 'Chủ Nhật', 1: 'Thứ 2', 2: 'Thứ 3', 3: 'Thứ 4', 4: 'Thứ 5', 5: 'Thứ 6', 6: 'Thứ 7' };
  const dayNum = String(d.getDate()).padStart(2, '0');
  const monthNum = String(d.getMonth() + 1).padStart(2, '0');
  return `${fullDays[d.getDay()]}, ngày ${dayNum}/${monthNum}/${d.getFullYear()}`;
}

function parseVNDateToObj(str) {
  if (!str) return null;
  const clean = str.trim().replace(/\//g, '-');
  const parts = clean.split('-');
  if (parts.length !== 3) return null;
  if (parts[0].length === 4) {
    return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  }
  return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
}

function syncDateState(newDate) {
  currentSelectedDate = new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate());
  currentSelectedYear = currentSelectedDate.getFullYear();
  currentSelectedMonth = currentSelectedDate.getMonth() + 1;
  currentSelectedDayKey = getDayKeyFromDate(currentSelectedDate);
  currentSelectedDayLabel = formatShortDayLabel(currentSelectedDate);
}

function getSchedulesForDate(dateObj) {
  const iso = toISODate(dateObj);
  const dayKey = getDayKeyFromDate(dateObj);
  const targetTime = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()).getTime();

  const results = [];

  schedulesData.forEach(s => {
    if (s.type !== 'regular_class' && s.dateStr && s.dateStr === iso) {
      results.push(s);
      return;
    }

    const isRegular = s.type === 'regular_class' || (s.type === 'canceled' && s.originalType === 'regular_class');
    if (isRegular && s.dayKey === dayKey) {
      let inRange = true;
      if (s.dateRange) {
        const delimiter = s.dateRange.includes('đến') ? 'đến' : ' - ';
        const rangeParts = s.dateRange.split(delimiter).map(p => p.trim());
        if (rangeParts.length === 2) {
          const startD = parseVNDateToObj(rangeParts[0]);
          const endD = parseVNDateToObj(rangeParts[1]);
          if (startD && endD) {
            inRange = targetTime >= startD.getTime() && targetTime <= endD.getTime();
          }
        }
      }
      if (inRange) {
        if (s.type === 'regular_class' && Array.isArray(s.canceledDates) && s.canceledDates.includes(iso)) {
          results.push({
            ...s,
            type: 'canceled',
            originalType: 'regular_class',
            canceledDateIso: iso,
            canceledReason: (s.canceledReasons && s.canceledReasons[iso]) || 'Buổi học đã được thông báo hủy / tạm nghỉ.'
          });
        } else {
          results.push(s);
        }
      }
    }
  });

  return results;
}

// Bảng thời gian tiết học chuẩn HITU (1-5 Sáng, 6-10 Chiều, 11-15 Tối)
const PERIOD_TIME_TABLE = {
  1:  { start: '07:30', end: '08:15', session: 'morning' },
  2:  { start: '08:15', end: '09:00', session: 'morning' },
  3:  { start: '09:00', end: '09:45', session: 'morning' },
  4:  { start: '10:00', end: '10:45', session: 'morning' },
  5:  { start: '10:45', end: '11:30', session: 'morning' },
  6:  { start: '12:30', end: '13:15', session: 'afternoon' },
  7:  { start: '13:15', end: '14:00', session: 'afternoon' },
  8:  { start: '14:15', end: '15:00', session: 'afternoon' },
  9:  { start: '15:00', end: '15:45', session: 'afternoon' },
  10: { start: '15:45', end: '16:30', session: 'afternoon' },
  11: { start: '17:00', end: '17:45', session: 'evening' },
  12: { start: '17:45', end: '18:30', session: 'evening' },
  13: { start: '18:30', end: '19:15', session: 'evening' },
  14: { start: '19:15', end: '20:00', session: 'evening' },
  15: { start: '20:00', end: '20:45', session: 'evening' }
};

function getSessionBoundsForPeriod(pNum) {
  if (pNum >= 1 && pNum <= 5) return { key: 'morning', label: '☀️ Buổi Sáng (Tiết 1 - 5)', min: 1, max: 5 };
  if (pNum >= 6 && pNum <= 10) return { key: 'afternoon', label: '🌤️ Buổi Chiều (Tiết 6 - 10)', min: 6, max: 10 };
  return { key: 'evening', label: '🌙 Buổi Tối (Tiết 11 - 15)', min: 11, max: 15 };
}

function buildAllPeriodOptionsHTML(placeholderText) {
  const groups = [
    { label: '☀️ Buổi Sáng (Tiết 1 - 5)', min: 1, max: 5 },
    { label: '🌤️ Buổi Chiều (Tiết 6 - 10)', min: 6, max: 10 },
    { label: '🌙 Buổi Tối (Tiết 11 - 15)', min: 11, max: 15 }
  ];
  let html = `<option value="" selected disabled>${placeholderText}</option>`;
  groups.forEach(g => {
    html += `<optgroup label="${g.label}">`;
    for (let p = g.min; p <= g.max; p++) {
      const t = PERIOD_TIME_TABLE[p];
      html += `<option value="${p}">Tiết ${p} (${t.start} - ${t.end})</option>`;
    }
    html += `</optgroup>`;
  });
  return html;
}

function buildToPeriodOptionsHTML(fromP, placeholderText = '-- Đến tiết --') {
  const groups = [
    { label: '☀️ Buổi Sáng (Tiết 1 - 5)', min: 1, max: 5 },
    { label: '🌤️ Buổi Chiều (Tiết 6 - 10)', min: 6, max: 10 },
    { label: '🌙 Buổi Tối (Tiết 11 - 15)', min: 11, max: 15 }
  ];
  let html = `<option value="" selected disabled>${placeholderText}</option>`;
  groups.forEach(g => {
    if (fromP <= g.max) {
      const startP = Math.max(fromP, g.min);
      html += `<optgroup label="${g.label}">`;
      for (let p = startP; p <= g.max; p++) {
        const t = PERIOD_TIME_TABLE[p];
        html += `<option value="${p}">Tiết ${p} (${t.start} - ${t.end})</option>`;
      }
      html += `</optgroup>`;
    }
  });
  return html;
}

// Tự động tách khoảng tiết thành từng ca theo buổi (Sáng 1-5, Chiều 6-10, Tối 11-15)
function splitPeriodsBySession(fromP, toP) {
  const fromNum = parseInt(fromP, 10);
  const toNum = parseInt(toP, 10);
  if (isNaN(fromNum) || isNaN(toNum) || toNum < fromNum) return [];

  const sessions = [
    { key: 'morning', name: 'Sáng', min: 1, max: 5 },
    { key: 'afternoon', name: 'Chiều', min: 6, max: 10 },
    { key: 'evening', name: 'Tối', min: 11, max: 15 }
  ];

  const segments = [];
  sessions.forEach(sess => {
    const startP = Math.max(fromNum, sess.min);
    const endP = Math.min(toNum, sess.max);
    if (startP <= endP) {
      segments.push({
        sessionName: sess.name,
        fromPeriod: startP,
        toPeriod: endP,
        periods: `${startP} - ${endP}`,
        timeRange: `${PERIOD_TIME_TABLE[startP].start} - ${PERIOD_TIME_TABLE[endP].end}`
      });
    }
  });
  return segments;
}

// Period calculation helper
function calculatePeriodTime(fromP, toP) {
  const fromNum = parseInt(fromP, 10);
  const toNum = parseInt(toP, 10);
  const start = PERIOD_TIME_TABLE[fromNum] ? PERIOD_TIME_TABLE[fromNum].start : '07:30';
  const end = PERIOD_TIME_TABLE[toNum] ? PERIOD_TIME_TABLE[toNum].end : '11:30';
  return `${start} - ${end}`;
}

function convertDayNameToKey(dayName) {
  const map = {
    'Thứ 2': 'th2',
    'Thứ 3': 'th3',
    'Thứ 4': 'th4',
    'Thứ 5': 'th5',
    'Thứ 6': 'th6',
    'Thứ 7': 'th7',
    'Chủ Nhật': 'cn'
  };
  return map[dayName] || 'th4';
}

function convertDateToDayKey(dateStr) {
  if (!dateStr) return 'th4';
  const d = new Date(dateStr);
  const day = d.getDay();
  const map = { 1: 'th2', 2: 'th3', 3: 'th4', 4: 'th5', 5: 'th6', 6: 'th7', 0: 'cn' };
  return map[day] || 'th4';
}

function convertDayKeyToLabel(key) {
  const map = {
    'th2': 'Th 2, 16/11',
    'th3': 'Th 3, 17/11',
    'th4': 'Th 4, 18/11',
    'th5': 'Th 5, 19/11',
    'th6': 'Th 6, 20/11',
    'th7': 'Th 7, 21/11',
    'cn': 'CN, 22/11'
  };
  return map[key] || 'Th 4, 18/11';
}

function formatVNStandardDate(dateStr) {
  if (!dateStr) return '';
  const clean = dateStr.trim();
  // If YYYY-MM-DD
  const ymd = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (ymd) {
    const d = ymd[3].padStart(2, '0');
    const m = ymd[2].padStart(2, '0');
    return `${d}-${m}-${ymd[1]}`;
  }
  // If DD/MM/YYYY or DD-MM-YYYY
  return clean.replace(/\//g, '-');
}

function formatDisplayDateRange(range) {
  if (!range) return '';
  // handles "2026-11-16 - 2026-12-16", "16/11/2026 - 15/01/2027", "16-11-2026 đến 16-12-2026"
  if (range.includes('đến')) {
    const parts = range.split('đến').map(p => p.trim());
    return `${formatVNStandardDate(parts[0])} đến ${formatVNStandardDate(parts[1])}`;
  }
  if (range.includes(' - ')) {
    const parts = range.split(' - ').map(p => p.trim());
    return `${formatVNStandardDate(parts[0])} đến ${formatVNStandardDate(parts[1])}`;
  }
  return range;
}

// =========================================================================
// 6. RENDER SCHEDULES UI (Week, Table, Day, Month)
// =========================================================================

function renderScheduleUI() {
  const selectedIso = toISODate(currentSelectedDate);
  const selectedFormattedDate = `${String(currentSelectedDate.getDate()).padStart(2, '0')}/${String(currentSelectedDate.getMonth() + 1).padStart(2, '0')}/${currentSelectedDate.getFullYear()}`;

  // Sync top Month-Year label & picker active state
  const currentMonthYearLabel = document.getElementById('currentMonthYearLabel');
  if (currentMonthYearLabel) {
    currentMonthYearLabel.innerText = `tháng ${currentSelectedMonth}, ${currentSelectedYear}`;
  }
  const pickerYearDisplay = document.getElementById('pickerYearDisplay');
  if (pickerYearDisplay) {
    pickerYearDisplay.innerText = currentSelectedYear;
  }
  document.querySelectorAll('.month-btn-item').forEach(btn => {
    const m = parseInt(btn.getAttribute('data-month'), 10);
    btn.classList.toggle('active', m === currentSelectedMonth);
  });

  // A. Update Week Day Strip (Monday -> Sunday of currentSelectedDate's week)
  const dayOfWeek = currentSelectedDate.getDay(); // 0 (CN) .. 6 (Th 7)
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const mondayDate = new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() + diffToMonday);
  const weekDayItems = document.querySelectorAll('.week-day-strip .week-day-item');
  const dayShortNames = ['Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7', 'CN'];

  weekDayItems.forEach((dayItem, idx) => {
    const cellDate = new Date(mondayDate.getFullYear(), mondayDate.getMonth(), mondayDate.getDate() + idx);
    const cellIso = toISODate(cellDate);
    const cellKey = getDayKeyFromDate(cellDate);
    const cellLabel = formatShortDayLabel(cellDate);

    dayItem.setAttribute('data-day-key', cellKey);
    dayItem.setAttribute('data-day-label', cellLabel);
    dayItem.setAttribute('data-date-iso', cellIso);

    const nameEl = dayItem.querySelector('.day-name');
    const numEl = dayItem.querySelector('.day-number');
    if (nameEl) nameEl.innerText = dayShortNames[idx];
    if (numEl) numEl.innerText = cellDate.getDate();

    dayItem.classList.toggle('active', cellIso === selectedIso);
    dayItem.classList.remove('has-schedule-class', 'has-schedule-exam', 'has-schedule-canceled');

    const daySchedules = getSchedulesForDate(cellDate);
    if (daySchedules.length > 0) {
      if (daySchedules.some(s => s.type === 'canceled')) {
        dayItem.classList.add('has-schedule-canceled');
      } else if (daySchedules.some(s => s.type === 'exam')) {
        dayItem.classList.add('has-schedule-exam');
      } else {
        dayItem.classList.add('has-schedule-class');
      }
    }
  });

  // Empty state HTML helper
  const emptyDayHTML = `
    <div class="text-center py-5 bg-light rounded-3 border">
      <i class="bi bi-calendar-x text-muted fs-1 mb-2 d-block"></i>
      <h6 class="text-secondary fw-bold">Không có lịch học hoặc lịch thi trong ngày ${selectedFormattedDate}</h6>
      <small class="text-muted">Sinh viên được nghỉ hoặc không có ca học / thi nào được xếp vào ngày này.</small>
    </div>
  `;

  const activeDaySchedules = getSchedulesForDate(currentSelectedDate);
  const cardsHTML = activeDaySchedules.length === 0
    ? emptyDayHTML
    : activeDaySchedules.map(s => renderScheduleCardHTML(s)).join('');

  // B. Render Week Cards for Active Day
  const weekCardsContainer = document.getElementById('weekCardsContainer');
  const weekTimelineBadge = document.getElementById('weekTimelineBadge');
  if (weekTimelineBadge) weekTimelineBadge.innerText = currentSelectedDayLabel;
  if (weekCardsContainer) weekCardsContainer.innerHTML = cardsHTML;

  // C. Render Day View Cards
  const dayCardsContainer = document.getElementById('dayCardsContainer');
  const dayTimelineBadge = document.getElementById('dayTimelineBadge');
  const dayViewTitleDate = document.getElementById('dayViewTitleDate');
  const dayViewCountSubtitle = document.getElementById('dayViewCountSubtitle');

  if (dayTimelineBadge) dayTimelineBadge.innerText = currentSelectedDayLabel;
  if (dayViewTitleDate) dayViewTitleDate.innerText = formatFullDayTitle(currentSelectedDate);
  if (dayViewCountSubtitle) dayViewCountSubtitle.innerText = `Tổng cộng ${activeDaySchedules.length} ca học / thi`;
  if (dayCardsContainer) dayCardsContainer.innerHTML = cardsHTML;

  // D. Render Month Calendar Grid & Selected Day Cards
  renderMonthCalendar(cardsHTML);
}

function renderScheduleCardHTML(s) {
  if (s.type === 'exam') {
    return `
      <div class="schedule-item-card type-exam">
        <div class="schedule-card-inner">
          <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
            <span class="badge-schedule-exam"><i class="bi bi-circle-fill"></i> Lịch thi</span>
            <div class="d-flex align-items-center gap-2">
              <button class="btn btn-sm btn-schedule-cancel px-2 py-1" title="Báo hủy lịch thi" onclick="cancelSchedule('${s.id}')"><i class="bi bi-calendar-x me-1"></i>Hủy lịch</button>
              <button class="btn btn-sm btn-light text-secondary p-1 px-2" title="Chỉnh sửa" onclick="editSchedule('${s.id}')"><i class="bi bi-pencil"></i></button>
              <span class="vr text-muted opacity-25"></span>
              <button class="btn btn-sm btn-light text-danger p-1 px-2" title="Xóa vĩnh viễn" onclick="deleteSchedule('${s.id}')"><i class="bi bi-trash"></i></button>
              <i class="bi bi-calendar3 text-muted fs-5 ms-1"></i>
            </div>
          </div>
          <h5 class="schedule-course-title">${s.course}</h5>
          <div class="row g-2">
            <div class="col-md-6">
              <div class="schedule-info-row"><span class="schedule-info-label">Giờ thi:</span><span class="schedule-info-val text-primary fw-bold">${s.timeRange}</span></div>
              <div class="schedule-info-row"><span class="schedule-info-label">Thời gian thi:</span><span class="schedule-info-val">${s.examDuration || '90 phút'}</span></div>
              <div class="schedule-info-row"><span class="schedule-info-label">Hình thức thi:</span><span class="schedule-info-val">${s.examFormat || 'Tự luận'}</span></div>
              <div class="schedule-info-row"><span class="schedule-info-label">Lớp học phần:</span><span class="schedule-info-val"><span class="badge bg-primary-subtle text-primary border border-primary-subtle">${s.classSection || 'CNTT-11'}</span></span></div>
            </div>
            <div class="col-md-6">
              <div class="schedule-info-row"><span class="schedule-info-label">Phòng thi:</span><span class="schedule-info-val text-primary"><i class="bi bi-geo-alt-fill text-danger me-1"></i>${s.room}</span></div>
              <div class="schedule-info-row"><span class="schedule-info-label">Giám thị 1:</span><span class="schedule-info-val">${s.teacher}</span></div>
              <div class="schedule-info-row"><span class="schedule-info-label">Giám thị 2:</span><span class="schedule-info-val">${s.teacher2 || 'Chưa phân công'}</span></div>
              <div class="schedule-info-row"><span class="schedule-info-label">Nhóm / Sĩ số:</span><span class="schedule-info-val">${s.examGroup || 'Toàn bộ sinh viên'}</span></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (s.type === 'canceled') {
    return `
      <div class="schedule-item-card type-canceled">
        <div class="schedule-card-inner">
          <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2">
              <span class="badge-schedule-canceled"><i class="bi bi-x-circle-fill"></i> Lịch bị hủy (Nghỉ)</span>
              <span class="badge bg-danger-subtle text-danger border border-danger-subtle">Thông báo khẩn</span>
            </div>
            <div class="d-flex align-items-center gap-2">
              <button class="btn btn-sm btn-schedule-restore px-2 py-1" title="Khôi phục lại lịch này" onclick="restoreSchedule('${s.id}', '${s.canceledDateIso || ''}')"><i class="bi bi-arrow-counterclockwise me-1"></i>Khôi phục</button>
              <span class="vr text-muted opacity-25"></span>
              <button class="btn btn-sm btn-light text-danger p-1 px-2" title="Xóa vĩnh viễn" onclick="deleteSchedule('${s.id}')"><i class="bi bi-trash"></i></button>
            </div>
          </div>
          <h5 class="schedule-course-title text-muted text-decoration-line-through">${s.course}</h5>
          <div class="alert alert-danger py-2 px-3 mb-2 small d-flex align-items-center gap-2">
            <i class="bi bi-exclamation-triangle-fill fs-6"></i>
            <span><strong>Lớp tạm nghỉ:</strong> ${s.canceledReason || 'Giảng viên bận lịch công tác đột xuất.'}</span>
          </div>
          <div class="row g-2 text-muted">
            <div class="col-md-6">
              <div class="schedule-info-row"><span class="schedule-info-label">Tiết dự kiến:</span><span class="schedule-info-val">${s.periods}</span></div>
              <div class="schedule-info-row"><span class="schedule-info-label">Giờ:</span><span class="schedule-info-val">${s.timeRange}</span></div>
            </div>
            <div class="col-md-6">
              <div class="schedule-info-row"><span class="schedule-info-label">Phòng:</span><span class="schedule-info-val">${s.room}</span></div>
              <div class="schedule-info-row"><span class="schedule-info-label">Giảng viên:</span><span class="schedule-info-val">${s.teacher}</span></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Regular Class or Makeup Class
  const isMakeup = s.type === 'makeup_class';
  const badgeHTML = isMakeup
    ? '<span class="badge bg-info-subtle text-info border border-info-subtle px-2 py-1 fw-bold"><i class="bi bi-arrow-repeat me-1"></i>Lịch học bù</span>'
    : '<span class="badge-schedule-class"><i class="bi bi-circle-fill"></i> Lịch học</span>';
  const safeCourse = (s.course || '').replace(/'/g, "\\'");

  return `
    <div class="schedule-item-card type-class">
      <div class="schedule-card-inner">
        <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
          ${badgeHTML}
          <div class="d-flex align-items-center gap-2">
            <button class="btn btn-sm btn-light text-primary p-1 px-2" title="Điểm danh QR" onclick="openAttendanceForCourse('${safeCourse}', '${toISODate(currentSelectedDate)}', '${s.periods || ''}')"><i class="bi bi-qr-code-scan me-1"></i> Điểm danh</button>
            <button class="btn btn-sm btn-schedule-cancel px-2 py-1" title="Báo hủy lịch (Tạm nghỉ)" onclick="cancelSchedule('${s.id}')"><i class="bi bi-calendar-x me-1"></i>Hủy lịch</button>
            <button class="btn btn-sm btn-light text-secondary p-1 px-2" title="Chỉnh sửa" onclick="editSchedule('${s.id}')"><i class="bi bi-pencil"></i></button>
            <span class="vr text-muted opacity-25"></span>
            <button class="btn btn-sm btn-light text-danger p-1 px-2" title="Xóa vĩnh viễn" onclick="deleteSchedule('${s.id}')"><i class="bi bi-trash"></i></button>
            <i class="bi bi-calendar3 text-muted fs-5 ms-1"></i>
          </div>
        </div>

        <h5 class="schedule-course-title">${s.course}</h5>

        <div class="row g-2">
          <div class="col-md-6">
            <div class="schedule-info-row"><span class="schedule-info-label">Tiết:</span><span class="schedule-info-val">${s.periods}</span></div>
            <div class="schedule-info-row"><span class="schedule-info-label">Giờ:</span><span class="schedule-info-val">${s.timeRange}</span></div>
            <div class="schedule-info-row"><span class="schedule-info-label">Lớp học phần:</span><span class="schedule-info-val"><span class="badge bg-light text-dark border">${s.classSection || 'CNTT-11'}</span></span></div>
          </div>
          <div class="col-md-6">
            <div class="schedule-info-row"><span class="schedule-info-label">Phòng:</span><span class="schedule-info-val text-primary"><i class="bi bi-geo-alt-fill text-danger me-1"></i>${s.room}</span></div>
            <div class="schedule-info-row"><span class="schedule-info-label">Giảng viên:</span><span class="schedule-info-val">${s.teacher}</span></div>
            ${s.dateRange ? `<div class="schedule-info-row"><span class="schedule-info-label">Thời gian:</span><span class="schedule-info-val text-dark">${formatDisplayDateRange(s.dateRange)}</span></div>` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderMonthCalendar(selectedDayCardsHTML) {
  const monthHeader = document.getElementById('monthGridHeaderTitle');
  if (monthHeader) {
    monthHeader.innerHTML = `<i class="bi bi-calendar-month text-primary me-2"></i>Tháng ${currentSelectedMonth}, ${currentSelectedYear}`;
  }

  const monthTimelineBadge = document.getElementById('monthTimelineBadge');
  if (monthTimelineBadge) {
    monthTimelineBadge.innerText = currentSelectedDayLabel;
  }

  const monthCardsContainer = document.getElementById('monthCardsContainer');
  if (monthCardsContainer && selectedDayCardsHTML !== undefined) {
    monthCardsContainer.innerHTML = selectedDayCardsHTML;
  }

  const tbody = document.getElementById('monthCalendarBody');
  if (!tbody) return;

  const year = currentSelectedYear;
  const monthIdx = currentSelectedMonth - 1; // 0-indexed
  const firstDay = new Date(year, monthIdx, 1);
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

  // Monday = 0, Tuesday = 1, ..., Sunday = 6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const selectedIso = toISODate(currentSelectedDate);

  let html = '';
  let currentDay = 1;
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  for (let i = 0; i < totalCells; i++) {
    if (i % 7 === 0) html += '<tr>';

    if (i < startOffset || currentDay > daysInMonth) {
      html += '<td></td>';
    } else {
      const cellDate = new Date(year, monthIdx, currentDay);
      const cellIso = toISODate(cellDate);
      const dayOfWeekIdx = i % 7; // 5 = Th 7, 6 = CN
      const isWeekend = dayOfWeekIdx >= 5;
      const isActive = cellIso === selectedIso;

      const daySchedules = getSchedulesForDate(cellDate);
      let dotClass = '';
      if (daySchedules.length > 0) {
        if (daySchedules.some(s => s.type === 'canceled')) dotClass = 'dot-canceled';
        else if (daySchedules.some(s => s.type === 'exam')) dotClass = 'dot-exam';
        else dotClass = 'dot-class';
      }

      const classes = [
        'month-day-cell',
        isWeekend ? 'text-danger' : '',
        isActive ? 'active-day' : '',
        dotClass
      ].filter(Boolean).join(' ');

      html += `<td><div class="${classes}" data-date-iso="${cellIso}">${currentDay}</div></td>`;
      currentDay++;
    }

    if (i % 7 === 6) html += '</tr>';
  }

  tbody.innerHTML = html;

  // Bind click events for each day cell
  tbody.querySelectorAll('.month-day-cell').forEach(cell => {
    cell.addEventListener('click', () => {
      const iso = cell.getAttribute('data-date-iso');
      if (!iso) return;
      const parts = iso.split('-');
      const clickedDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      syncDateState(clickedDate);
      renderScheduleUI();
    });
  });
}

// SweetAlert2 Bootstrap Mixin Helper
function getSwalBootstrap() {
  return Swal.mixin({
    customClass: {
      confirmButton: "btn btn-success",
      cancelButton: "btn btn-danger"
    },
    buttonsStyling: false
  });
}

// Global cancel schedule function (Báo hủy / Tạm nghỉ)
window.cancelSchedule = function (id) {
  const item = schedulesData.find(s => s.id === id);
  if (!item) return;

  const activeIso = toISODate(currentSelectedDate);
  const activeDateFormatted = formatShortDayMonth(activeIso);
  const isRegular = item.type === 'regular_class';

  const swalWithBootstrapButtons = getSwalBootstrap();
  swalWithBootstrapButtons.fire({
    title: "Xác nhận hủy lịch?",
    text: isRegular
      ? `Buổi học "${item.course}" ngày ${activeDateFormatted} (${item.room}) sẽ bị hủy và tự động loại khỏi bảng điểm danh!`
      : `Lịch "${item.course}" (${item.room}) sẽ chuyển sang trạng thái Đã hủy (gạch đỏ)!`,
    icon: "warning",
    input: "text",
    inputLabel: "Lý do hủy lịch (không bắt buộc)",
    inputPlaceholder: "VD: Giảng viên bận công tác, lớp nghỉ...",
    showCancelButton: true,
    confirmButtonText: "Đồng ý, hủy lịch!",
    cancelButtonText: "Không, giữ lại!",
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      const reason = (result.value && result.value.trim())
        ? result.value.trim()
        : 'Lịch đã được ban quản trị thông báo tạm nghỉ / hủy.';

      if (isRegular) {
        if (!Array.isArray(item.canceledDates)) item.canceledDates = [];
        if (!item.canceledReasons) item.canceledReasons = {};
        if (!item.canceledDates.includes(activeIso)) {
          item.canceledDates.push(activeIso);
        }
        item.canceledReasons[activeIso] = reason;
      } else {
        item.originalType = item.type;
        item.type = 'canceled';
        item.status = 'Tạm nghỉ (Đã hủy)';
        item.canceledReason = reason;
      }

      renderScheduleUI();
      refreshAttendanceCourseOptions();
      renderAttendanceTable();

      swalWithBootstrapButtons.fire({
        title: "Đã hủy lịch!",
        text: isRegular
          ? `Buổi học ngày ${activeDateFormatted} đã bị hủy và tự động gỡ khỏi bảng điểm danh.`
          : `Lịch "${item.course}" đã chuyển sang trạng thái bị hủy.`,
        icon: "success"
      });
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      swalWithBootstrapButtons.fire({
        title: "Đã giữ nguyên",
        text: `Lịch "${item.course}" vẫn hoạt động bình thường :)`,
        icon: "error"
      });
    }
  });
};

// Global restore schedule function (Khôi phục lịch đã hủy)
window.restoreSchedule = function (id, canceledDateIso = '') {
  const item = schedulesData.find(s => s.id === id);
  if (!item) return;

  const swalWithBootstrapButtons = getSwalBootstrap();
  swalWithBootstrapButtons.fire({
    title: "Khôi phục lịch này?",
    text: `Bạn muốn mở lại lịch "${item.course}" (${item.room})?`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Đồng ý, khôi phục!",
    cancelButtonText: "Không, giữ hủy!",
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      if (canceledDateIso && Array.isArray(item.canceledDates)) {
        item.canceledDates = item.canceledDates.filter(d => d !== canceledDateIso);
        if (item.canceledReasons) delete item.canceledReasons[canceledDateIso];
      } else {
        item.type = item.originalType || 'regular_class';
        item.status = item.type === 'exam' ? 'Sắp thi' : 'Sắp diễn ra';
        delete item.canceledReason;
      }

      renderScheduleUI();
      refreshAttendanceCourseOptions();
      renderAttendanceTable();

      swalWithBootstrapButtons.fire({
        title: "Đã khôi phục!",
        text: `Lịch "${item.course}" đã hoạt động trở lại và đồng bộ với bảng điểm danh.`,
        icon: "success"
      });
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      swalWithBootstrapButtons.fire({
        title: "Đã giữ nguyên",
        text: "Lịch vẫn giữ nguyên trạng thái tạm nghỉ.",
        icon: "error"
      });
    }
  });
};

// Global edit schedule -> Opens modal pre-filled with existing schedule data
window.editSchedule = function (id) {
  if (typeof window.openEditScheduleModal === 'function') {
    window.openEditScheduleModal(id);
  }
};

// Global delete function (Xóa vĩnh viễn)
window.deleteSchedule = function (id) {
  const item = schedulesData.find(s => s.id === id);
  const courseName = item ? item.course : 'mục lịch này';

  const swalWithBootstrapButtons = getSwalBootstrap();
  swalWithBootstrapButtons.fire({
    title: "Bạn chắc chắn muốn xóa?",
    text: `Bạn sẽ không thể hoàn tác sau khi xóa vĩnh viễn "${courseName}"!`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Có, xóa luôn!",
    cancelButtonText: "Không, hủy bỏ!",
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      schedulesData = schedulesData.filter(s => s.id !== id);
      renderScheduleUI();
      refreshAttendanceCourseOptions();
      renderAttendanceTable();

      swalWithBootstrapButtons.fire({
        title: "Đã xóa!",
        text: `Mục lịch "${courseName}" đã bị xóa khỏi danh sách.`,
        icon: "success"
      });
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      swalWithBootstrapButtons.fire({
        title: "Đã hủy thao tác",
        text: `Lịch "${courseName}" của bạn vẫn an toàn :)`,
        icon: "error"
      });
    }
  });
};

// =========================================================================
// 7. INITIALIZE SCHEDULE VIEWS (Segmented Tabs & Month-Year Picker)
// =========================================================================

function initScheduleViews() {
  // A. Segmented Switcher [ Ngày | Tuần | Tháng ]
  const segmentedBtns = document.querySelectorAll('#scheduleSegmentedNav .nav-btn');
  const subviews = document.querySelectorAll('.schedule-subview');

  if (segmentedBtns.length) {
    segmentedBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetSubviewId = btn.getAttribute('data-subview');
        segmentedBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        subviews.forEach(view => view.classList.add('d-none'));
        const activeView = document.getElementById(targetSubviewId);
        if (activeView) {
          activeView.classList.remove('d-none');
        }
        renderScheduleUI();
      });
    });
  }

  // B. Month-Year Picker Popup Logic
  const pickerBtn = document.getElementById('monthYearPickerBtn');
  const pickerPopup = document.getElementById('monthYearPickerPopup');
  const pickerYearDisplay = document.getElementById('pickerYearDisplay');
  const prevYearBtn = document.getElementById('prevYearBtn');
  const nextYearBtn = document.getElementById('nextYearBtn');
  const monthBtns = document.querySelectorAll('.month-btn-item');

  function applyMonthYearChange(newYear, newMonth) {
    const maxDay = new Date(newYear, newMonth, 0).getDate();
    const clampedDay = Math.min(currentSelectedDate.getDate(), maxDay);
    syncDateState(new Date(newYear, newMonth - 1, clampedDay));
    renderScheduleUI();
  }

  if (pickerBtn && pickerPopup) {
    pickerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      pickerPopup.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
      if (!pickerPopup.contains(e.target) && e.target !== pickerBtn) {
        pickerPopup.classList.remove('show');
      }
    });

    if (prevYearBtn && nextYearBtn && pickerYearDisplay) {
      prevYearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        applyMonthYearChange(currentSelectedYear - 1, currentSelectedMonth);
      });

      nextYearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        applyMonthYearChange(currentSelectedYear + 1, currentSelectedMonth);
      });
    }

    monthBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const chosenMonth = parseInt(btn.getAttribute('data-month'), 10);
        applyMonthYearChange(currentSelectedYear, chosenMonth);
        pickerPopup.classList.remove('show');
      });
    });
  }

  // C. Week Day Strip click handler & Prev/Next Week arrows
  syncDateState(currentSelectedDate);

  const prevWeekBtn = document.getElementById('prevWeekBtn');
  const nextWeekBtn = document.getElementById('nextWeekBtn');
  if (prevWeekBtn) {
    prevWeekBtn.addEventListener('click', () => {
      const prevWeekDate = new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() - 7);
      syncDateState(prevWeekDate);
      renderScheduleUI();
    });
  }
  if (nextWeekBtn) {
    nextWeekBtn.addEventListener('click', () => {
      const nextWeekDate = new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() + 7);
      syncDateState(nextWeekDate);
      renderScheduleUI();
    });
  }

  const weekItems = document.querySelectorAll('.week-day-item');
  weekItems.forEach(item => {
    item.addEventListener('click', () => {
      const iso = item.getAttribute('data-date-iso');
      if (iso) {
        const parts = iso.split('-');
        syncDateState(new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)));
      }
      renderScheduleUI();
    });
  });

  // D. Day View Prev / Next Day buttons
  const prevDayBtn = document.getElementById('prevDayBtn');
  const nextDayBtn = document.getElementById('nextDayBtn');
  if (prevDayBtn) {
    prevDayBtn.addEventListener('click', () => {
      const prev = new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() - 1);
      syncDateState(prev);
      renderScheduleUI();
    });
  }
  if (nextDayBtn) {
    nextDayBtn.addEventListener('click', () => {
      const next = new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() + 1);
      syncDateState(next);
      renderScheduleUI();
    });
  }

  // Initial render
  renderScheduleUI();
}

// =========================================================================
// 8. ADD SCHEDULE MODAL: V2 (Không Lớp học phần, Bỏ Học bù, Nhập giờ -> Phút 12h30)
// =========================================================================

function initAddScheduleModal() {
  const modalEl = document.getElementById('addScheduleModal');
  const modalTitleEl = document.getElementById('addScheduleModalLabel');
  const form = document.getElementById('formAddSchedule');
  const typeSelector = document.getElementById('scheduleTypeSelector');
  const typeBtns = document.querySelectorAll('.schedule-type-btn');
  const deptSelect = document.getElementById('modalSelectDept');
  const courseSelect = document.getElementById('modalSelectCourse');
  const modalCourseClassSelect = document.getElementById('modalSelectCourseClass');
  const teacherClassGrid = document.getElementById('teacherClassGrid');
  const teacherSelect = document.getElementById('modalSelectTeacher');
  const teacherLabel = document.getElementById('modalLabelTeacher');
  const proctor2ColWrapper = document.getElementById('proctor2ColWrapper');
  const teacher2Select = document.getElementById('modalSelectTeacher2');
  const classSectionSelect = document.getElementById('modalSelectClassSection');
  const buildingSelect = document.getElementById('modalSelectBuilding');
  const roomSelect = document.getElementById('modalSelectRoom');

  const timeGroupEmptyHint = document.getElementById('timeGroupEmptyHint');
  const timeGroupRegular = document.getElementById('timeGroupRegular');
  const timeGroupSpecific = document.getElementById('timeGroupSpecific');
  const examOnlyFields = document.querySelectorAll('.exam-only-field');

  const regularDaySelect = document.getElementById('modalRegularDay');
  const regularFromPeriod = document.getElementById('modalRegularFromPeriod');
  const regularToPeriod = document.getElementById('modalRegularToPeriod');
  const regularTimeDisplay = document.getElementById('modalRegularTimeDisplay');
  const regularSplitNote = document.getElementById('regularSplitNote');
  const regularStartDate = document.getElementById('modalRegularStartDate');
  const regularEndDate = document.getElementById('modalRegularEndDate');

  const specificDate = document.getElementById('modalSpecificDate');
  const labelSpecificDate = document.getElementById('labelSpecificDate');
  const groupExamTime = document.getElementById('groupExamTime');
  const groupMakeupTimeDisplayWrap = document.getElementById('groupMakeupTimeDisplayWrap');
  const groupMakeupTime = document.getElementById('groupMakeupTime');
  const makeupFromPeriod = document.getElementById('modalMakeupFromPeriod');
  const makeupToPeriod = document.getElementById('modalMakeupToPeriod');
  const makeupTimeDisplay = document.getElementById('modalMakeupTimeDisplay');
  const makeupSplitNote = document.getElementById('makeupSplitNote');
  const hourInput = document.getElementById('examHourInput');
  const minuteInput = document.getElementById('examMinuteInput');
  const previewBadge = document.getElementById('examTimeBadgePreview');

  const alertBox = document.getElementById('modalConflictAlert');
  const alertMsg = document.getElementById('modalConflictMessage');
  const alertIcon = document.getElementById('modalConflictIcon');
  const submitBtn = document.getElementById('btnSubmitAddSchedule');

  let currentScheduleType = null; // Bắt đầu chưa chọn loại lịch nào
  let editingScheduleId = null;
  let isOpeningForEdit = false;

  if (!deptSelect || !courseSelect) return;

  // Helper: Xóa lỗi của một trường
  function clearFieldError(inputEl, errorId) {
    if (inputEl) {
      inputEl.classList.remove('is-invalid');
    }
    const errEl = document.getElementById(errorId);
    if (errEl) {
      errEl.classList.add('d-none');
    }
  }

  // Helper: Hiển thị lỗi của một trường
  function setFieldError(inputEl, errorId, msg) {
    if (inputEl) {
      inputEl.classList.add('is-invalid');
    }
    const errEl = document.getElementById(errorId);
    if (errEl) {
      if (msg) errEl.innerHTML = `<i class="bi bi-exclamation-circle-fill"></i> ${msg}`;
      errEl.classList.remove('d-none');
    }
    return inputEl;
  }

  function applyScheduleTypeUI(type) {
    currentScheduleType = type;
    typeBtns.forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-type') === type);
    });
    clearFieldError(typeSelector, 'errorScheduleType');
    if (timeGroupEmptyHint) timeGroupEmptyHint.classList.add('d-none');

    if (type === 'exam') {
      if (teacherClassGrid) teacherClassGrid.classList.add('exam-mode');
      if (proctor2ColWrapper) proctor2ColWrapper.classList.remove('d-none');
      teacherLabel.innerHTML = '<i class="bi bi-shield-check me-1 text-success"></i> Cán bộ coi thi / Giám thị 1 <span class="text-danger">*</span>';
      examOnlyFields.forEach(el => el.classList.remove('d-none'));
      timeGroupRegular.classList.add('d-none');
      timeGroupSpecific.classList.remove('d-none');
      if (groupExamTime) groupExamTime.classList.remove('d-none');
      if (groupMakeupTimeDisplayWrap) groupMakeupTimeDisplayWrap.classList.add('d-none');
      if (groupMakeupTime) groupMakeupTime.classList.add('d-none');
      if (labelSpecificDate) labelSpecificDate.innerHTML = 'Ngày diễn ra thi <span class="text-danger">*</span>';
    } else if (type === 'makeup_class') {
      if (teacherClassGrid) teacherClassGrid.classList.remove('exam-mode');
      if (proctor2ColWrapper) proctor2ColWrapper.classList.add('d-none');
      clearFieldError(teacher2Select, 'errorTeacher2');
      teacherLabel.innerHTML = 'Giảng viên dạy bù <span class="text-danger">*</span>';
      examOnlyFields.forEach(el => el.classList.add('d-none'));
      timeGroupRegular.classList.add('d-none');
      timeGroupSpecific.classList.remove('d-none');
      if (groupExamTime) groupExamTime.classList.add('d-none');
      if (groupMakeupTimeDisplayWrap) groupMakeupTimeDisplayWrap.classList.remove('d-none');
      if (groupMakeupTime) groupMakeupTime.classList.remove('d-none');
      if (labelSpecificDate) labelSpecificDate.innerHTML = 'Ngày học bù <span class="text-danger">*</span>';
    } else {
      if (teacherClassGrid) teacherClassGrid.classList.remove('exam-mode');
      if (proctor2ColWrapper) proctor2ColWrapper.classList.add('d-none');
      clearFieldError(teacher2Select, 'errorTeacher2');
      teacherLabel.innerHTML = 'Giảng viên phụ trách <span class="text-danger">*</span>';
      examOnlyFields.forEach(el => el.classList.add('d-none'));
      timeGroupRegular.classList.remove('d-none');
      timeGroupSpecific.classList.add('d-none');
    }

    // Cập nhật placeholder cho teacherSelect nếu đã chọn khoa mà chưa chọn người
    if (deptSelect.value) {
      const deptId = deptSelect.value;
      const teachers = MOCK_DATA.teachers[deptId] || [];
      const curVal1 = teacherSelect.value;
      const t1Placeholder = type === 'exam' ? '-- Chọn Giám thị 1 --' : '-- Chọn Giảng viên --';
      teacherSelect.innerHTML = `<option value="" ${!curVal1 ? 'selected' : ''} disabled>${t1Placeholder}</option>` +
        teachers.map(t => `<option value="${t}" ${t === curVal1 ? 'selected' : ''}>${t}</option>`).join('');
      if (curVal1) teacherSelect.value = curVal1;

      if (teacher2Select) {
        const curVal2 = teacher2Select.value;
        teacher2Select.innerHTML = `<option value="" ${!curVal2 ? 'selected' : ''} disabled>-- Chọn Giám thị 2 --</option>` +
          teachers.map(t => `<option value="${t}" ${t === curVal2 ? 'selected' : ''}>${t}</option>`).join('');
        if (curVal2) teacher2Select.value = curVal2;
      }
    }
  }

  function populateCourseClassQuickSelect(preselectedCode = '') {
    if (!modalCourseClassSelect || typeof courseClassesData === 'undefined') return;
    modalCourseClassSelect.innerHTML = '<option value="">-- Tự chọn thủ công bên dưới hoặc chọn Lớp học phần --</option>' +
      courseClassesData.map(cc => `<option value="${cc.id}">${cc.code} — ${cc.course} (${cc.teacher} • ${cc.studentMssvs.length} SV)</option>`).join('');
    if (preselectedCode) {
      const matched = courseClassesData.find(cc => cc.code === preselectedCode);
      modalCourseClassSelect.value = matched ? matched.id : '';
    } else {
      modalCourseClassSelect.value = '';
    }
  }

  function populateDeptChildren(deptId, prefill = {}) {
    if (!deptId) {
      courseSelect.disabled = true;
      courseSelect.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Khoa trước --</option>';
      courseSelect.value = '';

      teacherSelect.disabled = true;
      teacherSelect.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Khoa trước --</option>';
      teacherSelect.value = '';

      if (teacher2Select) {
        teacher2Select.disabled = true;
        teacher2Select.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Khoa trước --</option>';
        teacher2Select.value = '';
      }

      if (classSectionSelect) {
        classSectionSelect.disabled = true;
        classSectionSelect.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Khoa trước --</option>';
        classSectionSelect.value = '';
      }
      return;
    }

    const deptObj = MOCK_DATA.departments.find(d => d.id === deptId);
    const deptName = deptObj ? deptObj.name : '';
    const extraClasses = typeof courseClassesData !== 'undefined'
      ? courseClassesData.filter(cc => cc.dept === deptName)
      : [];

    const courses = [...new Set([...(MOCK_DATA.courses[deptId] || []), ...extraClasses.map(cc => cc.course), ...(prefill.course ? [prefill.course] : [])])];
    const teachers = [...new Set([...(MOCK_DATA.teachers[deptId] || []), ...extraClasses.map(cc => cc.teacher), ...(prefill.teacher ? [prefill.teacher] : [])])];
    const sections = [...new Set([...((MOCK_DATA.classSections && MOCK_DATA.classSections[deptId]) || ['CNTT-11', 'CNTT-12']), ...extraClasses.map(cc => cc.code), ...(prefill.classSection ? [prefill.classSection] : [])])];

    courseSelect.disabled = false;
    courseSelect.innerHTML = '<option value="" selected disabled>-- Chọn Môn học --</option>' +
      courses.map(c => `<option value="${c}">${c}</option>`).join('');
    courseSelect.value = prefill.course || '';
    clearFieldError(courseSelect, 'errorCourse');

    teacherSelect.disabled = false;
    const t1Placeholder = currentScheduleType === 'exam' ? '-- Chọn Giám thị 1 --' : '-- Chọn Giảng viên --';
    teacherSelect.innerHTML = `<option value="" selected disabled>${t1Placeholder}</option>` +
      teachers.map(t => `<option value="${t}">${t}</option>`).join('');
    teacherSelect.value = prefill.teacher || '';
    clearFieldError(teacherSelect, 'errorTeacher');

    if (teacher2Select) {
      teacher2Select.disabled = false;
      teacher2Select.innerHTML = '<option value="" selected disabled>-- Chọn Giám thị 2 --</option>' +
        teachers.map(t => `<option value="${t}">${t}</option>`).join('');
      teacher2Select.value = prefill.teacher2 || '';
      clearFieldError(teacher2Select, 'errorTeacher2');
    }

    if (classSectionSelect) {
      classSectionSelect.disabled = false;
      classSectionSelect.innerHTML = '<option value="" selected disabled>-- Chọn Lớp học phần --</option>' +
        sections.map(sec => `<option value="${sec}">${sec}</option>`).join('');
      classSectionSelect.value = prefill.classSection || '';
      clearFieldError(classSectionSelect, 'errorClassSection');
    }
  }

  function populateBuildingRooms(buildingId, prefillRoom = '') {
    if (!buildingId) {
      roomSelect.disabled = true;
      roomSelect.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Tòa nhà trước --</option>';
      roomSelect.value = '';
      return;
    }
    const rooms = MOCK_DATA.rooms[buildingId] || [];
    roomSelect.disabled = false;
    roomSelect.innerHTML = '<option value="" selected disabled>-- Chọn Phòng --</option>' +
      rooms.map(r => `<option value="${r.name}">${r.name}</option>`).join('');
    roomSelect.value = prefillRoom || '';
    clearFieldError(roomSelect, 'errorRoom');
  }

  // 1. Reset Modal State về Trắng hoàn toàn (Thêm mới)
  function resetModalState() {
    editingScheduleId = null;
    if (modalTitleEl) modalTitleEl.innerText = 'Thêm Lịch Học / Lịch Thi';

    // A. Xóa toàn bộ trạng thái lỗi
    document.querySelectorAll('#formAddSchedule .is-invalid').forEach(el => el.classList.remove('is-invalid'));
    document.querySelectorAll('#formAddSchedule .field-error-msg').forEach(el => el.classList.add('d-none'));

    // B. Reset Loại lịch: Không chọn sẵn nút nào
    currentScheduleType = null;
    typeBtns.forEach(b => b.classList.remove('active'));
    if (teacherClassGrid) teacherClassGrid.classList.remove('exam-mode');
    if (proctor2ColWrapper) proctor2ColWrapper.classList.add('d-none');
    if (timeGroupEmptyHint) timeGroupEmptyHint.classList.remove('d-none');
    if (timeGroupRegular) timeGroupRegular.classList.add('d-none');
    if (timeGroupSpecific) timeGroupSpecific.classList.add('d-none');
    examOnlyFields.forEach(el => el.classList.add('d-none'));
    if (teacherLabel) teacherLabel.innerHTML = 'Giảng viên phụ trách <span class="text-danger">*</span>';

    // C. Reset Khoa, Môn học, Giảng viên, Giám thị 2, Lớp học phần (Disabled chờ chọn Khoa)
    populateCourseClassQuickSelect('');
    deptSelect.innerHTML = '<option value="" selected disabled>-- Chọn Khoa / Viện --</option>' +
      MOCK_DATA.departments.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
    deptSelect.value = '';
    populateDeptChildren('');

    // D. Reset Tòa nhà & Phòng (Disabled chờ chọn Tòa nhà)
    buildingSelect.innerHTML = '<option value="" selected disabled>-- Chọn Tòa nhà --</option>' +
      MOCK_DATA.buildings.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
    buildingSelect.value = '';
    populateBuildingRooms('');

    // E. Reset Thời gian lịch học
    if (regularDaySelect) regularDaySelect.value = '';

    if (regularFromPeriod) {
      regularFromPeriod.innerHTML = buildAllPeriodOptionsHTML('-- Từ tiết --');
      regularFromPeriod.value = '';
    }

    if (regularToPeriod) {
      regularToPeriod.innerHTML = '<option value="" selected disabled>-- Chọn Từ tiết trước --</option>';
      regularToPeriod.value = '';
      regularToPeriod.disabled = true;
    }

    if (regularTimeDisplay) regularTimeDisplay.value = '-- : --';
    setRegularDateISO(regularStartDate, '');
    setRegularDateISO(regularEndDate, '');
    syncWeekdayDateInputsState();
    const pStart = document.getElementById('popupRegularStartDate');
    const pEnd = document.getElementById('popupRegularEndDate');
    if (pStart) pStart.classList.remove('show');
    if (pEnd) pEnd.classList.remove('show');

    // F. Reset Thời gian lịch thi & học bù
    if (specificDate) specificDate.value = '';
    if (makeupFromPeriod) {
      makeupFromPeriod.innerHTML = buildAllPeriodOptionsHTML('-- Từ tiết --');
      makeupFromPeriod.value = '';
    }
    if (makeupToPeriod) {
      makeupToPeriod.innerHTML = '<option value="" selected disabled>-- Chọn Từ tiết trước --</option>';
      makeupToPeriod.value = '';
      makeupToPeriod.disabled = true;
    }
    if (makeupTimeDisplay) makeupTimeDisplay.value = '-- : --';
    if (makeupSplitNote) {
      makeupSplitNote.innerText = '';
      makeupSplitNote.classList.add('d-none');
    }
    if (hourInput) hourInput.value = '';
    if (minuteInput) minuteInput.value = '';
    if (previewBadge) previewBadge.innerText = '--h--';

    // G. Reset Hộp cảnh báo trùng lịch: Ẩn đi hoàn toàn
    if (alertBox) alertBox.classList.add('d-none');
    if (submitBtn) {
      submitBtn.innerHTML = '<i class="bi bi-plus-circle me-1"></i> Thêm Lịch Mới';
      submitBtn.className = 'btn btn-primary-custom px-4 fw-bold shadow-sm';
    }
  }

  // Mở modal ở chế độ Chỉnh sửa & tự động đổ dữ liệu cũ
  window.openEditScheduleModal = function(id) {
    const item = schedulesData.find(s => s.id === id);
    if (!item || !modalEl) return;

    isOpeningForEdit = true;
    resetModalState();
    editingScheduleId = id;
    if (modalTitleEl) modalTitleEl.innerText = 'Chỉnh Sửa Lịch Học / Lịch Thi';

    const editType = item.type === 'canceled' ? (item.originalType || 'regular_class') : item.type;
    applyScheduleTypeUI(editType);

    // Tìm Khoa phù hợp theo tên khoa hoặc tên môn
    populateCourseClassQuickSelect(item.classSection || '');
    let matchedDept = MOCK_DATA.departments.find(d => d.name === item.dept);
    if (!matchedDept) {
      matchedDept = MOCK_DATA.departments.find(d => (MOCK_DATA.courses[d.id] || []).includes(item.course)) || MOCK_DATA.departments[0];
    }
    const deptId = matchedDept ? matchedDept.id : 'cntt';
    deptSelect.value = deptId;

    // Đảm bảo giá trị hiện tại luôn có trong dropdown khi sửa
    if (item.course && !(MOCK_DATA.courses[deptId] || []).includes(item.course)) {
      MOCK_DATA.courses[deptId] = [item.course, ...(MOCK_DATA.courses[deptId] || [])];
    }
    if (item.teacher && !(MOCK_DATA.teachers[deptId] || []).includes(item.teacher)) {
      MOCK_DATA.teachers[deptId] = [item.teacher, ...(MOCK_DATA.teachers[deptId] || [])];
    }
    if (item.teacher2 && !(MOCK_DATA.teachers[deptId] || []).includes(item.teacher2)) {
      MOCK_DATA.teachers[deptId] = [item.teacher2, ...(MOCK_DATA.teachers[deptId] || [])];
    }
    if (item.classSection && !(MOCK_DATA.classSections[deptId] || []).includes(item.classSection)) {
      MOCK_DATA.classSections[deptId] = [item.classSection, ...(MOCK_DATA.classSections[deptId] || [])];
    }

    populateDeptChildren(deptId, {
      course: item.course,
      teacher: item.teacher,
      teacher2: item.teacher2 || '',
      classSection: item.classSection || ''
    });

    // Tìm Tòa nhà & Phòng
    const matchedBld = MOCK_DATA.buildings.find(b => b.name === item.building) || MOCK_DATA.buildings[0];
    const bldId = matchedBld ? matchedBld.id : 'toa_a';
    buildingSelect.value = bldId;
    populateBuildingRooms(bldId, item.room);

    // Đổ thời gian
    if (editType === 'regular_class') {
      if (regularDaySelect && item.dayLabel) regularDaySelect.value = item.dayLabel;
      syncWeekdayDateInputsState();
      const pMatch = (item.periods || '').match(/(\d+)\s*-\s*(\d+)/);
      if (pMatch) {
        const fromP = parseInt(pMatch[1], 10);
        const toP = parseInt(pMatch[2], 10);
        regularFromPeriod.value = String(fromP);
        regularToPeriod.disabled = false;
        regularToPeriod.innerHTML = buildToPeriodOptionsHTML(fromP, '-- Đến tiết --');
        regularToPeriod.value = String(toP);
        regularTimeDisplay.value = calculatePeriodTime(fromP, toP);
      }
      if (item.dateRange) {
        const delim = item.dateRange.includes('đến') ? 'đến' : ' - ';
        const dParts = item.dateRange.split(delim).map(x => x.trim());
        if (dParts.length === 2) {
          const sObj = parseVNDateToObj(dParts[0]);
          const eObj = parseVNDateToObj(dParts[1]);
          if (sObj) setRegularDateISO(regularStartDate, toISODate(sObj));
          if (eObj) setRegularDateISO(regularEndDate, toISODate(eObj));
        }
      }
    } else if (editType === 'makeup_class') {
      if (specificDate) specificDate.value = item.dateStr || '';
      const pMatch = (item.periods || '').match(/(\d+)\s*-\s*(\d+)/);
      if (pMatch && makeupFromPeriod && makeupToPeriod) {
        const fromP = parseInt(pMatch[1], 10);
        const toP = parseInt(pMatch[2], 10);
        makeupFromPeriod.value = String(fromP);
        makeupToPeriod.disabled = false;
        makeupToPeriod.innerHTML = buildToPeriodOptionsHTML(fromP, '-- Đến tiết --');
        makeupToPeriod.value = String(toP);
        if (makeupTimeDisplay) makeupTimeDisplay.value = calculatePeriodTime(fromP, toP);
      }
    } else if (editType === 'exam') {
      if (specificDate) specificDate.value = item.dateStr || '';
      const tMatch = (item.timeRange || '').match(/(\d{1,2})[hHg:](\d{1,2})/);
      if (tMatch && hourInput && minuteInput) {
        hourInput.value = tMatch[1].padStart(2, '0');
        minuteInput.value = tMatch[2].padStart(2, '0');
        previewBadge.innerText = `${hourInput.value}h${minuteInput.value}`;
      }
      const fmtEl = document.getElementById('modalExamFormat');
      const durEl = document.getElementById('modalExamDuration');
      const grpEl = document.getElementById('modalExamGroup');
      if (fmtEl && item.examFormat) fmtEl.value = item.examFormat;
      if (durEl && item.examDuration) durEl.value = item.examDuration;
      if (grpEl && item.examGroup) grpEl.value = item.examGroup;
    }

    if (submitBtn) {
      submitBtn.innerHTML = '<i class="bi bi-check-circle me-1"></i> Lưu Thay Đổi';
      submitBtn.className = 'btn btn-primary-custom px-4 fw-bold shadow-sm';
    }

    triggerConflictCheck();

    const bsModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    bsModal.show();
  };

  // Lắng nghe sự kiện modal mở (Bootstrap show.bs.modal)
  if (modalEl) {
    modalEl.addEventListener('show.bs.modal', () => {
      if (isOpeningForEdit) {
        isOpeningForEdit = false;
        return;
      }
      resetModalState();
    });
  }

  // 2. Chuyển đổi Loại lịch (Người dùng click chủ động)
  typeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      applyScheduleTypeUI(btn.getAttribute('data-type'));
      triggerConflictCheck();
    });
  });

  // 3. Thao tác tuần tự: Lớp học phần (nhanh) hoặc Khoa -> Môn học, Giảng viên, Giám thị 2 & Lớp học phần
  if (modalCourseClassSelect) {
    modalCourseClassSelect.addEventListener('change', () => {
      const ccId = modalCourseClassSelect.value;
      if (!ccId || typeof courseClassesData === 'undefined') return;
      const cc = courseClassesData.find(x => x.id === ccId);
      if (!cc) return;

      const matchedDept = MOCK_DATA.departments.find(d => d.name === cc.dept) || MOCK_DATA.departments[0];
      if (matchedDept) {
        deptSelect.value = matchedDept.id;
        clearFieldError(deptSelect, 'errorDept');
        populateDeptChildren(matchedDept.id, {
          course: cc.course,
          teacher: cc.teacher,
          classSection: cc.code
        });
        triggerConflictCheck();
      }
    });
  }

  deptSelect.addEventListener('change', () => {
    clearFieldError(deptSelect, 'errorDept');
    populateDeptChildren(deptSelect.value);
    triggerConflictCheck();
  });

  courseSelect.addEventListener('change', () => {
    clearFieldError(courseSelect, 'errorCourse');
    const courseName = courseSelect.value;
    // Gợi ý giảng viên phụ trách nếu có và chưa chọn
    const defaultTeacher = MOCK_DATA.defaultTeachers[courseName];
    if (defaultTeacher && (!teacherSelect.value || teacherSelect.value === '')) {
      for (let i = 0; i < teacherSelect.options.length; i++) {
        if (teacherSelect.options[i].value === defaultTeacher) {
          teacherSelect.value = defaultTeacher;
          clearFieldError(teacherSelect, 'errorTeacher');
          break;
        }
      }
    }
    triggerConflictCheck();
  });

  teacherSelect.addEventListener('change', () => {
    clearFieldError(teacherSelect, 'errorTeacher');
    if (currentScheduleType === 'exam' && teacher2Select && teacher2Select.value && teacherSelect.value !== teacher2Select.value) {
      clearFieldError(teacher2Select, 'errorTeacher2');
    }
    triggerConflictCheck();
  });

  if (teacher2Select) {
    teacher2Select.addEventListener('change', () => {
      if (currentScheduleType === 'exam' && teacherSelect.value && teacher2Select.value === teacherSelect.value) {
        setFieldError(teacher2Select, 'errorTeacher2', 'Giám thị 2 không được trùng với Giám thị 1');
      } else {
        clearFieldError(teacher2Select, 'errorTeacher2');
      }
      triggerConflictCheck();
    });
  }

  if (classSectionSelect) {
    classSectionSelect.addEventListener('change', () => {
      clearFieldError(classSectionSelect, 'errorClassSection');
    });
  }

  // 4. Thao tác tuần tự: Tòa nhà -> Phòng
  buildingSelect.addEventListener('change', () => {
    clearFieldError(buildingSelect, 'errorBuilding');
    populateBuildingRooms(buildingSelect.value);
    triggerConflictCheck();
  });

  roomSelect.addEventListener('change', () => {
    clearFieldError(roomSelect, 'errorRoom');
    triggerConflictCheck();
  });

  // 5. Thao tác tuần tự thời gian: Thứ -> Từ ngày / Đến ngày (Khóa đúng thứ), Từ tiết -> Đến tiết
  function getTargetJsDayFromLabel(dayLabel) {
    const map = { 'Chủ Nhật': 0, 'Thứ 2': 1, 'Thứ 3': 2, 'Thứ 4': 3, 'Thứ 5': 4, 'Thứ 6': 5, 'Thứ 7': 6 };
    return Object.prototype.hasOwnProperty.call(map, dayLabel) ? map[dayLabel] : null;
  }

  function getRegularDateISO(inputEl) {
    return (inputEl && inputEl.dataset && inputEl.dataset.iso) ? inputEl.dataset.iso : '';
  }

  function setRegularDateISO(inputEl, iso) {
    if (!inputEl) return;
    inputEl.dataset.iso = iso || '';
    inputEl.value = iso ? formatVNStandardDate(iso).replace(/-/g, '/') : '';
  }

  function syncWeekdayDateInputsState() {
    const dayLabel = regularDaySelect ? regularDaySelect.value : '';
    const targetJsDay = getTargetJsDayFromLabel(dayLabel);

    [regularStartDate, regularEndDate].forEach(inp => {
      if (!inp) return;
      if (targetJsDay === null) {
        inp.disabled = true;
        inp.placeholder = '-- Chọn Thứ trước --';
        setRegularDateISO(inp, '');
      } else {
        inp.disabled = false;
        inp.placeholder = `Chọn ngày (${dayLabel})...`;
        const curIso = getRegularDateISO(inp);
        if (curIso) {
          const p = curIso.split('-');
          const d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
          if (d.getDay() !== targetJsDay) {
            setRegularDateISO(inp, '');
          }
        }
      }
    });
  }

  function setupWeekdayDatePicker(inputEl, popupEl, errorId, isEndDate) {
    if (!inputEl || !popupEl) return;
    let viewYear = 2026;
    let viewMonth = 10; // 0-indexed (10 = Tháng 11)

    function renderPopup() {
      const dayLabel = regularDaySelect ? regularDaySelect.value : '';
      const targetJsDay = getTargetJsDayFromLabel(dayLabel);
      if (targetJsDay === null) {
        popupEl.classList.remove('show');
        return;
      }

      const selectedIso = getRegularDateISO(inputEl);
      const minIso = isEndDate ? getRegularDateISO(regularStartDate) : '';
      const firstDay = new Date(viewYear, viewMonth, 1);
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0..Sun=6
      const dowLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
      const dowJsMap = [1, 2, 3, 4, 5, 6, 0];

      let html = `
        <div class="wdp-header">
          <button type="button" class="wdp-nav-btn" data-wdp-nav="-1"><i class="bi bi-chevron-left"></i></button>
          <div class="text-center">
            <div class="fw-bold text-dark" style="font-size: 0.88rem;">Tháng ${viewMonth + 1}, ${viewYear}</div>
            <span class="badge bg-primary-subtle text-primary" style="font-size: 0.7rem;">Chỉ chọn ${dayLabel}</span>
          </div>
          <button type="button" class="wdp-nav-btn" data-wdp-nav="1"><i class="bi bi-chevron-right"></i></button>
        </div>
        <div class="wdp-grid">
          ${dowLabels.map((lbl, idx) => `<div class="wdp-dow ${dowJsMap[idx] === targetJsDay ? 'allowed' : ''}">${lbl}</div>`).join('')}
      `;

      for (let i = 0; i < startOffset; i++) {
        html += '<div></div>';
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const cellDate = new Date(viewYear, viewMonth, d);
        const cellIso = toISODate(cellDate);
        const matchesWeekday = cellDate.getDay() === targetJsDay;
        const meetsMin = !minIso || cellIso >= minIso;
        const isEnabled = matchesWeekday && meetsMin;
        const isSelected = cellIso === selectedIso;

        html += `<button type="button" class="wdp-day ${isSelected ? 'selected' : ''}" data-wdp-iso="${cellIso}" ${isEnabled ? '' : 'disabled'}>${d}</button>`;
      }

      html += '</div>';
      popupEl.innerHTML = html;

      popupEl.querySelectorAll('.wdp-nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const delta = parseInt(btn.getAttribute('data-wdp-nav'), 10);
          const nextD = new Date(viewYear, viewMonth + delta, 1);
          viewYear = nextD.getFullYear();
          viewMonth = nextD.getMonth();
          renderPopup();
        });
      });

      popupEl.querySelectorAll('.wdp-day:not(:disabled)').forEach(dayBtn => {
        dayBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const chosenIso = dayBtn.getAttribute('data-wdp-iso');
          setRegularDateISO(inputEl, chosenIso);
          clearFieldError(inputEl, errorId);
          popupEl.classList.remove('show');

          if (!isEndDate) {
            const endIso = getRegularDateISO(regularEndDate);
            if (endIso && endIso < chosenIso) {
              setRegularDateISO(regularEndDate, '');
            }
          } else {
            const startIso = getRegularDateISO(regularStartDate);
            if (startIso && chosenIso < startIso) {
              setFieldError(regularEndDate, 'errorRegularEnd', 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu');
            } else {
              clearFieldError(regularEndDate, 'errorRegularEnd');
            }
          }
        });
      });
    }

    inputEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (inputEl.disabled) return;

      document.querySelectorAll('.weekday-datepicker-popup').forEach(p => {
        if (p !== popupEl) p.classList.remove('show');
      });

      const curIso = getRegularDateISO(inputEl) || (isEndDate ? getRegularDateISO(regularStartDate) : '');
      if (curIso) {
        const p = curIso.split('-');
        viewYear = parseInt(p[0], 10);
        viewMonth = parseInt(p[1], 10) - 1;
      } else {
        viewYear = 2026;
        viewMonth = 10;
      }

      renderPopup();
      popupEl.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
      if (!popupEl.contains(e.target) && e.target !== inputEl) {
        popupEl.classList.remove('show');
      }
    });
  }

  setupWeekdayDatePicker(regularStartDate, document.getElementById('popupRegularStartDate'), 'errorRegularStart', false);
  setupWeekdayDatePicker(regularEndDate, document.getElementById('popupRegularEndDate'), 'errorRegularEnd', true);

  regularDaySelect.addEventListener('change', () => {
    clearFieldError(regularDaySelect, 'errorRegularDay');
    syncWeekdayDateInputsState();
    triggerConflictCheck();
  });

  function updatePeriodSelectionPreview(fromSelect, toSelect, timeInput) {
    const fromVal = parseInt(fromSelect ? fromSelect.value : '', 10);
    const toVal = parseInt(toSelect ? toSelect.value : '', 10);

    if (!isNaN(fromVal) && !isNaN(toVal) && toVal >= fromVal) {
      const segments = splitPeriodsBySession(fromVal, toVal);
      if (segments.length <= 1) {
        if (timeInput) timeInput.value = calculatePeriodTime(fromVal, toVal);
      } else {
        if (timeInput) timeInput.value = segments.map(s => `${s.periods} (${s.timeRange})`).join(' | ');
      }
    } else {
      if (timeInput) timeInput.value = '-- : --';
    }
  }

  regularFromPeriod.addEventListener('change', () => {
    clearFieldError(regularFromPeriod, 'errorRegularFrom');
    const fromVal = parseInt(regularFromPeriod.value, 10);

    if (isNaN(fromVal)) {
      regularToPeriod.disabled = true;
      regularToPeriod.innerHTML = '<option value="" selected disabled>-- Chọn Từ tiết trước --</option>';
      regularToPeriod.value = '';
    } else {
      regularToPeriod.disabled = false;
      regularToPeriod.innerHTML = buildToPeriodOptionsHTML(fromVal, '-- Đến tiết --');
      regularToPeriod.value = '';
      clearFieldError(regularToPeriod, 'errorRegularTo');
    }

    updatePeriodSelectionPreview(regularFromPeriod, regularToPeriod, regularTimeDisplay);
    triggerConflictCheck();
  });

  regularToPeriod.addEventListener('change', () => {
    clearFieldError(regularToPeriod, 'errorRegularTo');
    updatePeriodSelectionPreview(regularFromPeriod, regularToPeriod, regularTimeDisplay);
    triggerConflictCheck();
  });

  // 6. Nhập giờ thi (Lịch thi) & Từ tiết -> Đến tiết (Lịch học bù)
  specificDate.addEventListener('change', () => {
    clearFieldError(specificDate, 'errorSpecificDate');
    triggerConflictCheck();
  });

  if (makeupFromPeriod && makeupToPeriod) {
    makeupFromPeriod.addEventListener('change', () => {
      clearFieldError(makeupFromPeriod, 'errorMakeupFrom');
      const fromVal = parseInt(makeupFromPeriod.value, 10);

      if (isNaN(fromVal)) {
        makeupToPeriod.disabled = true;
        makeupToPeriod.innerHTML = '<option value="" selected disabled>-- Chọn Từ tiết trước --</option>';
        makeupToPeriod.value = '';
      } else {
        makeupToPeriod.disabled = false;
        makeupToPeriod.innerHTML = buildToPeriodOptionsHTML(fromVal, '-- Đến tiết --');
        makeupToPeriod.value = '';
        clearFieldError(makeupToPeriod, 'errorMakeupTo');
      }

      updatePeriodSelectionPreview(makeupFromPeriod, makeupToPeriod, makeupTimeDisplay);
      triggerConflictCheck();
    });

    makeupToPeriod.addEventListener('change', () => {
      clearFieldError(makeupToPeriod, 'errorMakeupTo');
      updatePeriodSelectionPreview(makeupFromPeriod, makeupToPeriod, makeupTimeDisplay);
      triggerConflictCheck();
    });
  }

  function getFormattedExamTime() {
    if (!hourInput || !minuteInput) return '';
    let h = hourInput.value.replace(/\D/g, '');
    let m = minuteInput.value.replace(/\D/g, '');
    if (h.length === 0 || m.length === 0) return '';
    return `${h.padStart(2, '0')}h${m.padStart(2, '0')}`;
  }

  function updateExamTimeBadge() {
    const formatted = getFormattedExamTime();
    if (formatted) {
      previewBadge.innerText = formatted;
      clearFieldError(document.getElementById('examTimeInputGroup'), 'errorExamTime');
    } else {
      previewBadge.innerText = '--h--';
    }
    triggerConflictCheck();
  }

  if (hourInput && minuteInput) {
    hourInput.addEventListener('input', () => {
      hourInput.value = hourInput.value.replace(/\D/g, '');
      const val = hourInput.value;
      if (parseInt(val, 10) > 23) {
        hourInput.value = '23';
      }
      if (val.length === 2 || (val.length === 1 && parseInt(val, 10) >= 3)) {
        if (val.length === 1) {
          hourInput.value = '0' + val;
        }
        minuteInput.focus();
        minuteInput.select();
      }
      updateExamTimeBadge();
    });

    minuteInput.addEventListener('input', () => {
      minuteInput.value = minuteInput.value.replace(/\D/g, '');
      const val = minuteInput.value;
      if (parseInt(val, 10) > 59) {
        minuteInput.value = '59';
      }
      updateExamTimeBadge();
    });

    minuteInput.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && minuteInput.value.length === 0) {
        hourInput.focus();
      }
    });
  }

  // 7. Logic kiểm tra trùng lịch (CHỈ CHẠY KHI ĐÃ ĐỦ THÔNG TIN LIÊN QUAN)
  function triggerConflictCheck() {
    if (!alertBox || !alertMsg || !alertIcon) return;

    if (!currentScheduleType) {
      alertBox.classList.add('d-none');
      return;
    }

    const selectedRoom = roomSelect.value;
    const selectedTeacher = teacherSelect.value;
    const selectedTeacher2 = (currentScheduleType === 'exam' && teacher2Select) ? teacher2Select.value : '';

    // Kiểm tra trùng 2 giám thị trong cùng ca thi
    if (currentScheduleType === 'exam' && selectedTeacher && selectedTeacher2 && selectedTeacher === selectedTeacher2) {
      alertBox.classList.remove('d-none');
      alertBox.className = 'alert alert-warning d-flex align-items-center gap-2 py-2 px-3 mb-0 rounded-3 mt-3 border-warning-subtle';
      alertIcon.className = 'bi bi-exclamation-triangle-fill text-warning fs-5';
      alertMsg.innerHTML = `<strong>⚠️ LƯU Ý GIÁM THỊ:</strong> Giám thị 1 và Giám thị 2 đang chọn trùng cùng 1 người ([${selectedTeacher}]). Vui lòng chọn 2 giám thị khác nhau.`;
      return;
    }

    if (!selectedRoom && !selectedTeacher) {
      alertBox.classList.add('d-none');
      return;
    }

    let targetDayKey = null;

    if (currentScheduleType === 'regular_class') {
      if (!regularDaySelect.value || !regularFromPeriod.value || !regularToPeriod.value) {
        alertBox.classList.add('d-none');
        return;
      }
      targetDayKey = convertDayNameToKey(regularDaySelect.value);
    } else if (currentScheduleType === 'makeup_class') {
      if (!specificDate.value || !makeupFromPeriod || !makeupFromPeriod.value || !makeupToPeriod || !makeupToPeriod.value) {
        alertBox.classList.add('d-none');
        return;
      }
      targetDayKey = convertDateToDayKey(specificDate.value);
    } else {
      if (!specificDate.value || !hourInput.value || !minuteInput.value) {
        alertBox.classList.add('d-none');
        return;
      }
      targetDayKey = convertDateToDayKey(specificDate.value);
    }

    alertBox.classList.remove('d-none');
    const conflicts = [];

    schedulesData.forEach(s => {
      if (editingScheduleId && s.id === editingScheduleId) return;
      if (s.dayKey === targetDayKey && s.type !== 'canceled') {
        if (selectedRoom && s.room === selectedRoom) {
          conflicts.push(`Phòng [${s.room}] đã có lịch "${s.course}" vào khung giờ ${s.timeRange}`);
        }
        if (selectedTeacher && (s.teacher === selectedTeacher || s.teacher2 === selectedTeacher)) {
          conflicts.push(`Cán bộ [${selectedTeacher}] đã có lịch "${s.course}"`);
        }
        if (selectedTeacher2 && (s.teacher === selectedTeacher2 || s.teacher2 === selectedTeacher2)) {
          conflicts.push(`Giám thị 2 [${selectedTeacher2}] đã có lịch "${s.course}"`);
        }
      }
    });

    if (conflicts.length > 0) {
      alertBox.className = 'alert alert-danger d-flex align-items-center gap-2 py-2 px-3 mb-0 rounded-3 mt-3 border-danger-subtle';
      alertIcon.className = 'bi bi-exclamation-triangle-fill text-danger fs-5';
      alertMsg.innerHTML = `<strong>⚠️ CẢNH BÁO TRÙNG LỊCH:</strong> ${conflicts.join(' & ')}! Vui lòng chọn phòng học khác hoặc đổi ngày/ca.`;
      if (submitBtn) {
        submitBtn.innerHTML = editingScheduleId
          ? '<i class="bi bi-exclamation-octagon me-1"></i> Vẫn Lưu (Bị Trùng)'
          : '<i class="bi bi-exclamation-octagon me-1"></i> Vẫn Thêm (Bị Trùng)';
        submitBtn.className = 'btn btn-warning px-4 fw-bold shadow-sm text-dark';
      }
    } else {
      alertBox.className = 'alert alert-success d-flex align-items-center gap-2 py-2 px-3 mb-0 rounded-3 mt-3 border-success-subtle';
      alertIcon.className = 'bi bi-check-circle-fill text-success fs-5';
      const roomText = selectedRoom ? `Phòng [${selectedRoom}]` : 'Phòng học';
      const teacherText = selectedTeacher ? selectedTeacher : 'Giảng viên';
      alertMsg.innerHTML = `<strong>✅ Trạng thái hợp lệ:</strong> ${roomText} và ${teacherText} đều trống trong khung giờ này!`;
      if (submitBtn) {
        submitBtn.innerHTML = editingScheduleId
          ? '<i class="bi bi-check-circle me-1"></i> Lưu Thay Đổi'
          : '<i class="bi bi-plus-circle me-1"></i> Thêm Lịch Mới';
        submitBtn.className = 'btn btn-primary-custom px-4 fw-bold shadow-sm';
      }
    }
  }

  // 8. Validation toàn diện & Submit Form (Thêm mới + Chỉnh sửa)
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const invalidEls = [];

      // 1. Kiểm tra loại lịch
      if (!currentScheduleType) {
        invalidEls.push(setFieldError(typeSelector, 'errorScheduleType', 'Vui lòng bấm chọn loại lịch đào tạo'));
      }

      // 2. Kiểm tra Khoa
      if (!deptSelect.value) {
        invalidEls.push(setFieldError(deptSelect, 'errorDept', 'Vui lòng chọn Khoa / Viện đào tạo'));
      }

      // 3. Kiểm tra Môn học
      if (!courseSelect.value) {
        invalidEls.push(setFieldError(courseSelect, 'errorCourse', 'Vui lòng chọn Môn học'));
      }

      // 4. Kiểm tra Giảng viên / Giám thị 1
      if (!teacherSelect.value) {
        const msg = currentScheduleType === 'exam' ? 'Vui lòng chọn Giám thị 1' : 'Vui lòng chọn Giảng viên phụ trách';
        invalidEls.push(setFieldError(teacherSelect, 'errorTeacher', msg));
      }

      // 4b. Nếu là Lịch thi -> Bắt buộc Giám thị 2 & không được trùng Giám thị 1
      if (currentScheduleType === 'exam' && teacher2Select) {
        if (!teacher2Select.value) {
          invalidEls.push(setFieldError(teacher2Select, 'errorTeacher2', 'Vui lòng chọn Giám thị 2'));
        } else if (teacherSelect.value && teacher2Select.value === teacherSelect.value) {
          invalidEls.push(setFieldError(teacher2Select, 'errorTeacher2', 'Giám thị 2 không được trùng với Giám thị 1'));
        }
      }

      // 4c. Kiểm tra Lớp học phần (bắt buộc cho cả 3 loại lịch)
      if (classSectionSelect && !classSectionSelect.value) {
        invalidEls.push(setFieldError(classSectionSelect, 'errorClassSection', 'Vui lòng chọn Lớp học phần'));
      }

      // 5. Kiểm tra Tòa nhà
      if (!buildingSelect.value) {
        invalidEls.push(setFieldError(buildingSelect, 'errorBuilding', 'Vui lòng chọn Tòa nhà'));
      }

      // 6. Kiểm tra Phòng
      if (!roomSelect.value) {
        invalidEls.push(setFieldError(roomSelect, 'errorRoom', 'Vui lòng chọn Phòng học / Phòng thi'));
      }

      // 7. Kiểm tra thời gian
      if (currentScheduleType === 'regular_class') {
        if (!regularDaySelect.value) {
          invalidEls.push(setFieldError(regularDaySelect, 'errorRegularDay', 'Vui lòng chọn Thứ trong tuần'));
        }
        if (!regularFromPeriod.value) {
          invalidEls.push(setFieldError(regularFromPeriod, 'errorRegularFrom', 'Vui lòng chọn Từ tiết'));
        }
        if (!regularToPeriod.value) {
          invalidEls.push(setFieldError(regularToPeriod, 'errorRegularTo', 'Vui lòng chọn Đến tiết'));
        }
        const startIsoVal = getRegularDateISO(regularStartDate);
        const endIsoVal = getRegularDateISO(regularEndDate);
        if (!startIsoVal) {
          invalidEls.push(setFieldError(regularStartDate, 'errorRegularStart', 'Vui lòng chọn ngày bắt đầu'));
        }
        if (!endIsoVal) {
          invalidEls.push(setFieldError(regularEndDate, 'errorRegularEnd', 'Vui lòng chọn ngày kết thúc'));
        } else if (startIsoVal && endIsoVal < startIsoVal) {
          invalidEls.push(setFieldError(regularEndDate, 'errorRegularEnd', 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu'));
        }
      } else if (currentScheduleType === 'makeup_class') {
        if (!specificDate.value) {
          invalidEls.push(setFieldError(specificDate, 'errorSpecificDate', 'Vui lòng chọn Ngày học bù'));
        }
        if (makeupFromPeriod && !makeupFromPeriod.value) {
          invalidEls.push(setFieldError(makeupFromPeriod, 'errorMakeupFrom', 'Vui lòng chọn Từ tiết'));
        }
        if (makeupToPeriod && !makeupToPeriod.value) {
          invalidEls.push(setFieldError(makeupToPeriod, 'errorMakeupTo', 'Vui lòng chọn Đến tiết'));
        }
      } else if (currentScheduleType === 'exam') {
        if (!specificDate.value) {
          invalidEls.push(setFieldError(specificDate, 'errorSpecificDate', 'Vui lòng chọn Ngày diễn ra thi'));
        }
        const examTimeVal = getFormattedExamTime();
        if (!examTimeVal || !hourInput.value || !minuteInput.value) {
          invalidEls.push(setFieldError(document.getElementById('examTimeInputGroup'), 'errorExamTime', 'Vui lòng nhập giờ thi hợp lệ (vd: 12h30)'));
        }
      }

      // Nếu có lỗi -> cuộn modal tới ô lỗi đầu tiên và chặn lưu
      if (invalidEls.length > 0) {
        const firstErr = invalidEls[0];
        if (firstErr) {
          firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (typeof firstErr.focus === 'function') {
            firstErr.focus();
          }
        }
        return false;
      }

      let targetDayKey = 'th4';
      let targetDayLabel = 'Thứ 4';
      let targetDateStr = '';
      let targetDateRange = '';
      let periodSegments = [];

      if (currentScheduleType === 'regular_class') {
        targetDayKey = convertDayNameToKey(regularDaySelect.value);
        targetDayLabel = regularDaySelect.value;
        const startFormatted = formatVNStandardDate(getRegularDateISO(regularStartDate));
        const endFormatted = formatVNStandardDate(getRegularDateISO(regularEndDate));
        targetDateRange = (startFormatted && endFormatted) ? `${startFormatted} đến ${endFormatted}` : '';
        periodSegments = splitPeriodsBySession(regularFromPeriod.value, regularToPeriod.value);
      } else if (currentScheduleType === 'makeup_class') {
        targetDateStr = specificDate.value;
        targetDayKey = convertDateToDayKey(targetDateStr);
        targetDayLabel = convertDayKeyToLabel(targetDayKey);
        periodSegments = splitPeriodsBySession(makeupFromPeriod.value, makeupToPeriod.value);
      } else {
        targetDateStr = specificDate.value;
        targetDayKey = convertDateToDayKey(targetDateStr);
        targetDayLabel = convertDayKeyToLabel(targetDayKey);
        periodSegments = [{ periods: 'Ca thi', timeRange: getFormattedExamTime() }];
      }

      const basePayload = {
        type: currentScheduleType,
        course: courseSelect.value,
        classSection: classSectionSelect ? classSectionSelect.value : '',
        dept: deptSelect.options[deptSelect.selectedIndex].text,
        teacher: teacherSelect.value,
        teacher2: (currentScheduleType === 'exam' && teacher2Select) ? teacher2Select.value : '',
        room: roomSelect.value,
        building: buildingSelect.options[buildingSelect.selectedIndex].text,
        dayKey: targetDayKey,
        dayLabel: targetDayLabel,
        dateStr: targetDateStr,
        dateRange: targetDateRange,
        examFormat: document.getElementById('modalExamFormat') ? document.getElementById('modalExamFormat').value : '',
        examDuration: document.getElementById('modalExamDuration') ? document.getElementById('modalExamDuration').value : '',
        examGroup: document.getElementById('modalExamGroup') ? document.getElementById('modalExamGroup').value : '',
        status: currentScheduleType === 'exam' ? 'Sắp thi' : 'Sắp diễn ra'
      };

      const builtRecords = periodSegments.map((seg, idx) => ({
        ...basePayload,
        periods: seg.periods,
        timeRange: seg.timeRange,
        _segIdx: idx
      }));

      const wasEditing = Boolean(editingScheduleId);
      if (wasEditing) {
        const idx = schedulesData.findIndex(s => s.id === editingScheduleId);
        if (idx !== -1 && builtRecords.length > 0) {
          const firstRec = { ...builtRecords[0] };
          delete firstRec._segIdx;
          schedulesData[idx] = { ...schedulesData[idx], ...firstRec };
          // Nếu khi sửa chọn xuyên buổi -> chèn thêm các ca còn lại
          for (let i = builtRecords.length - 1; i >= 1; i--) {
            const extra = { ...builtRecords[i] };
            delete extra._segIdx;
            schedulesData.splice(idx + 1, 0, { id: 'SCH_' + (Date.now() + i), ...extra });
          }
        }
      } else {
        for (let i = builtRecords.length - 1; i >= 0; i--) {
          const rec = { ...builtRecords[i] };
          delete rec._segIdx;
          schedulesData.unshift({
            id: 'SCH_' + (Date.now() + i),
            ...rec
          });
        }
      }

      // Chuyển view ngày sang ngày có lịch mới/đã sửa để xem trực quan
      if (targetDateStr) {
        const p = targetDateStr.split('-');
        syncDateState(new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)));
      } else if (getRegularDateISO(regularStartDate)) {
        const p = getRegularDateISO(regularStartDate).split('-');
        let d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
        for (let i = 0; i < 7; i++) {
          if (getDayKeyFromDate(d) === targetDayKey) break;
          d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
        }
        syncDateState(d);
      }

      // Render lại giao diện Lịch học & đồng bộ ngay Bảng Điểm Danh
      renderScheduleUI();
      refreshAttendanceCourseOptions();
      renderAttendanceTable();

      // Đóng modal
      const bsModal = bootstrap.Modal.getInstance(modalEl);
      if (bsModal) {
        bsModal.hide();
      }

      const typeLabel = currentScheduleType === 'exam' ? 'Lịch thi' : (currentScheduleType === 'makeup_class' ? 'Lịch học bù' : 'Lịch học');
      const splitInfo = builtRecords.length > 1
        ? ` (Đã tự động tách thành ${builtRecords.length} ca: ${builtRecords.map(r => `Tiết ${r.periods}`).join(' & ')})`
        : '';
      getSwalBootstrap().fire({
        title: wasEditing ? `Đã cập nhật ${typeLabel}!` : `Đã thêm ${typeLabel}!`,
        text: `${basePayload.course} (${basePayload.classSection} • ${basePayload.room})${splitInfo} đã được lưu thành công.`,
        icon: "success",
        confirmButtonText: "Hoàn tất"
      });
    });
  }

  // Khởi tạo ban đầu ở trạng thái trắng
  resetModalState();
}

// =========================================================================
// 9. Toast Notification Helper
// =========================================================================
function showToast(message) {
  const toastContainer = document.getElementById('toast-container');
  if (!toastContainer) return;

  const toastEl = document.createElement('div');
  toastEl.className = 'toast align-items-center text-white bg-dark border-0 show shadow-lg';
  toastEl.role = 'alert';
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body d-flex align-items-center gap-2">
        <i class="bi bi-check-circle-fill text-success fs-5"></i>
        <span>${message}</span>
      </div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>
  `;

  toastContainer.appendChild(toastEl);
  setTimeout(() => {
    toastEl.remove();
  }, 4000);
}

// =========================================================================
// 10. Lost & Found + Student Market Moderation
// =========================================================================
let lostFoundData = [
  {
    id: 'LF_001',
    type: 'lost',
    title: 'Ví da màu nâu chứa CCCD & Thẻ SV',
    area: 'Căng-tin',
    locationText: 'Căng-tin Tòa B',
    description: 'Trong ví có CCCD, thẻ sinh viên mang tên Trần Văn Bình và một số giấy tờ xe. Ai nhặt được xin liên hệ hoặc gửi về phòng Công tác Sinh viên giúp mình nhé!',
    authorName: 'Trần Văn Bình',
    authorMssv: '21050412',
    timeLabel: 'Hôm nay, 10:15',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'pending',
    isReturned: false
  },
  {
    id: 'LF_002',
    type: 'found',
    title: 'Cục sạc Laptop Asus Type-C',
    area: 'Thư viện',
    locationText: 'Bàn học Thư Viện Tầng 3',
    description: 'Mình nhặt được cục sạc Asus Type-C 65W ở dãy bàn gần cửa sổ tầng 3 lúc 16h. Đã gửi lại ở quầy thủ thư thư viện, bạn nào quên qua nhận nhé.',
    authorName: 'Nguyễn Thị Lan Anh',
    authorMssv: '21050288',
    timeLabel: 'Hôm qua, 16:30',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'approved',
    isReturned: false
  },
  {
    id: 'LF_003',
    type: 'lost',
    title: 'Chùm chìa khóa xe máy có móc gấu bông',
    area: 'Nhà để xe',
    locationText: 'Bãi giữ xe Tòa A',
    description: 'Chùm có 3 chìa khóa Honda và 1 thẻ từ thang máy chung cư màu xanh dương, gắn móc khóa gấu bông nhỏ màu nâu.',
    authorName: 'Phạm Hoàng Minh',
    authorMssv: '22050195',
    timeLabel: '2 ngày trước',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'pending',
    isReturned: false
  },
  {
    id: 'LF_004',
    type: 'found',
    title: 'Tai nghe Bluetooth AirPods Pro trắng',
    area: 'Tòa A',
    locationText: 'Phòng học A204 - Tòa A',
    description: 'Nhặt được hộp sạc AirPods Pro màu trắng ở bàn đầu dãy bên trái sau ca học sáng, đã bàn giao văn phòng khoa để trả lại chính chủ.',
    authorName: 'Lê Quốc Khánh',
    authorMssv: '20050831',
    timeLabel: '3 ngày trước',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'approved',
    isReturned: true
  },
  {
    id: 'LF_005',
    type: 'lost',
    title: 'Bình giữ nhiệt Lock&Lock màu xanh navy',
    area: 'Tòa A',
    locationText: 'Phòng A305 - Tòa A',
    description: 'Mình để quên bình nước Lock&Lock 500ml dưới ngăn bàn dãy giữa sau giờ Thực hành lập trình. Bạn nào thấy cho mình xin lại nhé.',
    authorName: 'Võ Minh Thư',
    authorMssv: '21050764',
    timeLabel: 'Hôm qua, 11:45',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'approved',
    isReturned: false
  },
  {
    id: 'LF_006',
    type: 'lost',
    title: 'Thẻ sinh viên & Áo khoác dù xanh đen',
    area: 'Nhà để xe',
    locationText: 'Cổng phụ Nhà để xe Khu B',
    description: 'Làm rơi khi lấy xe ra về chiều tuần trước. Đã liên hệ bảo vệ cổng B và nhận lại đầy đủ đồ.',
    authorName: 'Đặng Gia Huy',
    authorMssv: '22050340',
    timeLabel: '4 ngày trước',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'approved',
    isReturned: true
  }
];

let marketData = [
  {
    id: 'MK_001',
    category: 'Giáo trình',
    title: 'Bộ Giáo trình Lập trình Di Động & Web',
    priceText: '50.000 đ',
    oldPriceText: '180.000 đ',
    seller: 'Lê Minh (D18)',
    authorName: 'Lê Hoàng Minh',
    authorMssv: '20050118',
    description: 'Trọn bộ 3 cuốn giáo trình Lập trình Di động, Thiết kế Web và Cơ sở dữ liệu. Sách còn sạch đẹp, không rách trang, có ghi chú highlight phần ôn thi.',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'pending'
  },
  {
    id: 'MK_002',
    category: 'Thiết bị',
    title: 'Máy tính Casio FX-580 VNX còn mới 95%',
    priceText: '280.000 đ',
    oldPriceText: '',
    seller: 'Trần Thu (D19)',
    authorName: 'Trần Thị Minh Thu',
    authorMssv: '21050249',
    description: 'Máy tính chính hãng có tem chống giả, phím bấm nhạy, màn hình rõ nét. Mình học xong các môn toán đại cương nên pass lại cho các bạn khóa dưới.',
    image: 'https://images.unsplash.com/photo-1584679109597-c656b19974c9?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'approved'
  },
  {
    id: 'MK_003',
    category: 'Đồ phòng trọ',
    title: 'Đèn học chống cận Rạng Đông + Bóng LED',
    priceText: '70.000 đ',
    oldPriceText: '',
    seller: 'Huy Hoàng (D20)',
    authorName: 'Nguyễn Huy Hoàng',
    authorMssv: '21050633',
    description: 'Đèn bàn học Rạng Đông ánh sáng vàng dịu mắt, khớp xoay linh hoạt, kèm sẵn bóng LED 5W đang dùng tốt. Giao dịch trực tiếp tại cổng trường.',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'pending'
  },
  {
    id: 'MK_004',
    category: 'Thiết bị',
    title: 'Bàn phím cơ DareU EK87 Blue Switch',
    priceText: '220.000 đ',
    oldPriceText: '',
    seller: 'Nam Phong (D19)',
    authorName: 'Vũ Nam Phong',
    authorMssv: '21050511',
    description: 'Bàn phím cơ TKL nhỏ gọn, đèn LED Rainbow hoạt động bình thường, không liệt phím nào. Tặng kèm keypuller vệ sinh phím.',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'approved'
  },
  {
    id: 'MK_005',
    category: 'Đồ phòng trọ',
    title: 'Kệ sách gỗ mini 3 tầng để bàn',
    priceText: '95.000 đ',
    oldPriceText: '160.000 đ',
    seller: 'Ngọc Anh (D21)',
    authorName: 'Phạm Ngọc Anh',
    authorMssv: '22050408',
    description: 'Kệ gỗ MDF phủ melamine chống ẩm, kích thước 40x20x45cm, để vừa sách giáo trình và laptop nhỏ gọn trên bàn học.',
    image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'pending'
  },
  {
    id: 'MK_006',
    category: 'Giáo trình',
    title: 'Giáo trình Mạng máy tính & An toàn thông tin',
    priceText: '40.000 đ',
    oldPriceText: '110.000 đ',
    seller: 'Quốc Bảo (D20)',
    authorName: 'Huỳnh Quốc Bảo',
    authorMssv: '21050890',
    description: 'Sách bản in chính thức của nhà xuất bản, còn mới 90%, phù hợp cho sinh viên ngành CNTT và An toàn thông tin.',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&auto=format&fit=crop&q=80',
    approvalStatus: 'approved'
  }
];

let currentLostFoundTab = 'pending'; // 'pending' | 'approved' | 'returned'
let currentMarketTab = 'pending';    // 'pending' | 'approved'
let currentPostDetailContext = null; // { type: 'lost' | 'market', id: string }

function getLostFoundStatusBadgeHtml(item) {
  if (item.isReturned) {
    return '<span class="badge bg-success-subtle text-success border border-success-subtle">Đã trao trả</span>';
  }
  if (item.approvalStatus === 'approved') {
    return '<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Đã duyệt</span>';
  }
  return '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Đợi duyệt</span>';
}

function getMarketStatusBadgeHtml(status) {
  if (status === 'approved') {
    return '<span class="badge bg-success-subtle text-success border border-success-subtle">Đã duyệt</span>';
  }
  return '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Đợi duyệt</span>';
}

function getMarketCategoryBadgeHtml(category) {
  if (category === 'Giáo trình') {
    return '<span class="badge bg-primary-subtle text-primary">Giáo trình</span>';
  }
  if (category === 'Thiết bị') {
    return '<span class="badge bg-warning-subtle text-warning">Thiết bị</span>';
  }
  return '<span class="badge bg-info-subtle text-info">Đồ phòng trọ</span>';
}

function renderLostFoundGrid() {
  const grid = document.getElementById('lostFoundGrid');
  const sidebarBadge = document.getElementById('lostFoundSidebarBadge');
  const pendingTabBadge = document.getElementById('lfPendingTabCount');
  const approvedTabBadge = document.getElementById('lfApprovedTabCount');
  const returnedTabBadge = document.getElementById('lfReturnedTabCount');
  const searchInput = document.getElementById('lostFoundSearchInput');
  const areaFilter = document.getElementById('lostFoundAreaFilter');
  if (!grid) return;

  const pendingTotal = lostFoundData.filter(i => i.approvalStatus === 'pending').length;
  const approvedTotal = lostFoundData.filter(i => i.approvalStatus === 'approved' && !i.isReturned).length;
  const returnedTotal = lostFoundData.filter(i => i.isReturned).length;

  if (sidebarBadge) sidebarBadge.innerText = `${pendingTotal} mới`;
  if (pendingTabBadge) pendingTabBadge.innerText = pendingTotal;
  if (approvedTabBadge) approvedTabBadge.innerText = approvedTotal;
  if (typeof updateDashboardKPIs === 'function') updateDashboardKPIs();
  if (returnedTabBadge) returnedTabBadge.innerText = returnedTotal;
  if (typeof updateLostFoundChart === 'function') updateLostFoundChart();
  if (typeof updateDashboardKPIs === 'function') updateDashboardKPIs();

  document.querySelectorAll('#lostFoundTabNav [data-lf-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lfTab === currentLostFoundTab);
  });

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const areaVal = areaFilter ? areaFilter.value : 'all';

  const filtered = lostFoundData.filter(item => {
    const matchTab = currentLostFoundTab === 'pending'
      ? item.approvalStatus === 'pending'
      : currentLostFoundTab === 'approved'
        ? (item.approvalStatus === 'approved' && !item.isReturned)
        : item.isReturned;
    const matchArea = areaVal === 'all' || item.area === areaVal;
    const matchSearch = !query ||
      item.title.toLowerCase().includes(query) ||
      item.locationText.toLowerCase().includes(query) ||
      item.area.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      (item.authorName && item.authorName.toLowerCase().includes(query)) ||
      (item.authorMssv && item.authorMssv.toLowerCase().includes(query));
    return matchTab && matchArea && matchSearch;
  });

  if (filtered.length === 0) {
    const emptyMsg = currentLostFoundTab === 'pending'
      ? 'Không có tin đồ thất lạc nào đang đợi duyệt.'
      : currentLostFoundTab === 'approved'
        ? 'Không có tin đã duyệt nào chưa trao trả.'
        : 'Chưa có tin nào được đánh dấu đã trao trả.';
    grid.innerHTML = `
      <div class="col-12">
        <div class="text-center py-5 text-muted">
          <i class="bi bi-search-heart fs-3 d-block mb-2"></i>
          ${emptyMsg}
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const typeBadge = item.type === 'found'
      ? '<span class="badge bg-success-subtle text-success">Nhặt được đồ</span>'
      : '<span class="badge bg-danger-subtle text-danger">Báo mất đồ</span>';
    const statusBadge = getLostFoundStatusBadgeHtml(item);
    const locPrefix = item.type === 'found' ? 'Khu vực:' : 'Rơi tại:';

    let actionBtns = '';
    if (currentLostFoundTab === 'pending') {
      actionBtns = `
        <button type="button" class="btn btn-sm btn-primary-custom flex-grow-1" onclick="approveLostFoundItem('${item.id}')">
          <i class="bi bi-check2-circle me-1"></i>Duyệt tin
        </button>
        <button type="button" class="btn btn-sm btn-outline-primary" title="Xem chi tiết" onclick="openPostDetail('lost', '${item.id}')">
          <i class="bi bi-eye me-1"></i>Chi tiết
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger" title="Xóa tin" onclick="deleteLostFoundItem('${item.id}')">
          <i class="bi bi-trash"></i>
        </button>
      `;
    } else if (currentLostFoundTab === 'approved') {
      actionBtns = `
        <button type="button" class="btn btn-sm btn-outline-success flex-grow-1" onclick="markLostFoundReturned('${item.id}')">
          <i class="bi bi-check-lg me-1"></i>Đã trao trả
        </button>
        <button type="button" class="btn btn-sm btn-outline-primary" title="Xem chi tiết" onclick="openPostDetail('lost', '${item.id}')">
          <i class="bi bi-eye me-1"></i>Chi tiết
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger" title="Xóa tin" onclick="deleteLostFoundItem('${item.id}')">
          <i class="bi bi-trash"></i>
        </button>
      `;
    } else {
      actionBtns = `
        <button type="button" class="btn btn-sm btn-outline-primary flex-grow-1" title="Xem chi tiết" onclick="openPostDetail('lost', '${item.id}')">
          <i class="bi bi-eye me-1"></i>Chi tiết
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger" title="Xóa tin" onclick="deleteLostFoundItem('${item.id}')">
          <i class="bi bi-trash"></i>
        </button>
      `;
    }

    return `
      <div class="col-md-6 col-xl-4">
        <div class="item-card h-100 d-flex flex-column">
          <img src="${item.image}" alt="${item.title}" class="item-card-img" style="cursor: pointer;" onclick="openPostDetail('lost', '${item.id}')">
          <div class="item-card-body d-flex flex-column flex-grow-1">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2 flex-wrap">
              <div class="d-flex align-items-center gap-1 flex-wrap">
                ${typeBadge}
                ${statusBadge}
              </div>
              <small class="text-muted text-nowrap"><i class="bi bi-clock me-1"></i>${item.timeLabel}</small>
            </div>
            <h6 class="fw-bold mb-1" style="cursor: pointer;" onclick="openPostDetail('lost', '${item.id}')">${item.title}</h6>
            <p class="text-muted small mb-1"><i class="bi bi-geo-alt-fill text-danger me-1"></i>${locPrefix} <strong>${item.locationText}</strong></p>
            <p class="text-muted small mb-2"><i class="bi bi-person me-1"></i>${item.authorName} <span class="text-secondary">(${item.authorMssv})</span></p>
            <p class="small text-secondary mb-3 flex-grow-1" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${item.description}</p>
            <div class="d-flex gap-2 mt-auto">
              ${actionBtns}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderMarketGrid() {
  const grid = document.getElementById('marketGrid');
  const sidebarBadge = document.getElementById('marketSidebarBadge');
  const pendingTabBadge = document.getElementById('mkPendingTabCount');
  const approvedTabBadge = document.getElementById('mkApprovedTabCount');
  const searchInput = document.getElementById('marketSearchInput');
  const categoryFilter = document.getElementById('marketCategoryFilter');
  if (!grid) return;

  const pendingTotal = marketData.filter(i => i.approvalStatus === 'pending').length;
  const approvedTotal = marketData.filter(i => i.approvalStatus === 'approved').length;

  if (sidebarBadge) sidebarBadge.innerText = `${marketData.length} tin`;
  if (pendingTabBadge) pendingTabBadge.innerText = pendingTotal;
  if (approvedTabBadge) approvedTabBadge.innerText = approvedTotal;

  document.querySelectorAll('#marketTabNav [data-mk-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mkTab === currentMarketTab);
  });

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const catVal = categoryFilter ? categoryFilter.value : 'all';

  const filtered = marketData.filter(item => {
    const matchTab = currentMarketTab === 'pending'
      ? item.approvalStatus === 'pending'
      : item.approvalStatus === 'approved';
    const matchCat = catVal === 'all' || item.category === catVal;
    const matchSearch = !query ||
      item.title.toLowerCase().includes(query) ||
      item.seller.toLowerCase().includes(query) ||
      (item.authorName && item.authorName.toLowerCase().includes(query)) ||
      (item.authorMssv && item.authorMssv.toLowerCase().includes(query)) ||
      item.category.toLowerCase().includes(query);
    return matchTab && matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    const emptyMsg = currentMarketTab === 'pending'
      ? 'Không có bài đăng chợ sinh viên nào đang đợi duyệt.'
      : 'Không có bài đăng đã duyệt nào phù hợp với bộ lọc.';
    grid.innerHTML = `
      <div class="col-12">
        <div class="text-center py-5 text-muted">
          <i class="bi bi-shop fs-3 d-block mb-2"></i>
          ${emptyMsg}
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const catBadge = getMarketCategoryBadgeHtml(item.category);
    const approvalBadge = getMarketStatusBadgeHtml(item.approvalStatus);
    const oldPriceHtml = item.oldPriceText
      ? ` <span class="text-muted text-decoration-line-through small fw-normal">${item.oldPriceText}</span>`
      : '';

    const footerActions = currentMarketTab === 'pending'
      ? `
        <button type="button" class="btn btn-sm btn-primary-custom flex-grow-1" onclick="approveMarketItem('${item.id}')">
          <i class="bi bi-check2-circle me-1"></i>Duyệt bài
        </button>
        <button type="button" class="btn btn-sm btn-outline-primary" title="Xem chi tiết" onclick="openPostDetail('market', '${item.id}')">
          <i class="bi bi-eye"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger" title="Gỡ bài" onclick="deleteMarketItem('${item.id}')">
          <i class="bi bi-trash"></i>
        </button>
      `
      : `
        <button type="button" class="btn btn-sm btn-outline-primary flex-grow-1" onclick="openPostDetail('market', '${item.id}')">
          <i class="bi bi-eye me-1"></i>Chi tiết
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger" title="Gỡ bài" onclick="deleteMarketItem('${item.id}')">
          <i class="bi bi-trash"></i>
        </button>
      `;

    return `
      <div class="col-md-6 col-xl-3">
        <div class="item-card h-100 d-flex flex-column">
          <img src="${item.image}" alt="${item.title}" class="item-card-img" style="cursor: pointer;" onclick="openPostDetail('market', '${item.id}')">
          <div class="item-card-body d-flex flex-column flex-grow-1">
            <div class="d-flex justify-content-between align-items-center gap-1 mb-2 flex-wrap">
              ${catBadge}
              ${approvalBadge}
            </div>
            <h6 class="fw-bold mb-1 text-truncate" style="cursor: pointer;" title="${item.title}" onclick="openPostDetail('market', '${item.id}')">${item.title}</h6>
            <div class="text-danger fw-bold fs-6 mb-1">${item.priceText}${oldPriceHtml}</div>
            <div class="small text-muted mb-3 flex-grow-1"><i class="bi bi-person me-1"></i>${item.authorName} <span class="text-secondary">(${item.authorMssv})</span></div>
            <div class="d-flex gap-1 mt-auto">
              ${footerActions}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function populatePostDetailModal() {
  if (!currentPostDetailContext) return;
  const { type, id } = currentPostDetailContext;
  const item = type === 'lost'
    ? lostFoundData.find(x => x.id === id)
    : marketData.find(x => x.id === id);
  if (!item) return;

  const modalTitle = document.getElementById('postDetailModalTitle');
  const modalSubtitle = document.getElementById('postDetailModalSubtitle');
  const imgEl = document.getElementById('postDetailImg');
  const catBadgeEl = document.getElementById('postDetailCategoryBadge');
  const statusBadgeEl = document.getElementById('postDetailStatusBadge');
  const titleEl = document.getElementById('postDetailTitle');
  const priceRowEl = document.getElementById('postDetailPriceRow');
  const metaRowEl = document.getElementById('postDetailMetaRow');
  const descEl = document.getElementById('postDetailDesc');
  const authorInitEl = document.getElementById('postDetailAuthorInitials');
  const authorNameEl = document.getElementById('postDetailAuthorName');
  const authorMssvEl = document.getElementById('postDetailAuthorMssv');
  const actionsEl = document.getElementById('postDetailActions');

  if (imgEl) {
    imgEl.src = item.image;
    imgEl.alt = item.title;
  }
  if (titleEl) titleEl.innerText = item.title;
  if (descEl) descEl.innerText = item.description || 'Không có mô tả chi tiết.';
  if (authorInitEl) authorInitEl.innerText = getUserInitials(item.authorName || 'SV');
  if (authorNameEl) authorNameEl.innerText = item.authorName || item.seller || '—';
  if (authorMssvEl) authorMssvEl.innerText = item.authorMssv || '—';

  if (type === 'lost') {
    if (modalTitle) modalTitle.innerText = 'Chi tiết tin Đồ thất lạc';
    if (modalSubtitle) modalSubtitle.innerText = 'Thông tin bài đăng Tìm đồ thất lạc / Nhặt được đồ';
    if (catBadgeEl) {
      catBadgeEl.innerHTML = item.type === 'found'
        ? '<span class="badge bg-success-subtle text-success">Nhặt được đồ</span>'
        : '<span class="badge bg-danger-subtle text-danger">Báo mất đồ</span>';
    }
    if (statusBadgeEl) statusBadgeEl.innerHTML = getLostFoundStatusBadgeHtml(item);
    if (priceRowEl) priceRowEl.classList.add('d-none');
    if (metaRowEl) {
      const locPrefix = item.type === 'found' ? 'Khu vực:' : 'Rơi tại:';
      metaRowEl.innerHTML = `
        <span class="me-3"><i class="bi bi-geo-alt-fill text-danger me-1"></i>${locPrefix} <strong>${item.locationText}</strong></span>
        <span><i class="bi bi-clock me-1"></i>${item.timeLabel}</span>
      `;
    }
    if (actionsEl) {
      let btns = '';
      if (item.approvalStatus === 'pending') {
        btns += `<button type="button" class="btn btn-primary-custom px-3 fw-semibold" onclick="approveLostFoundItem('${item.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt tin</button>`;
      } else if (!item.isReturned) {
        btns += `<button type="button" class="btn btn-success px-3 fw-semibold" onclick="markLostFoundReturned('${item.id}')"><i class="bi bi-check-lg me-1"></i>Đánh dấu đã trao trả</button>`;
      }
      btns += `<button type="button" class="btn btn-outline-danger px-3 fw-semibold" onclick="deleteLostFoundItem('${item.id}')"><i class="bi bi-trash me-1"></i>Xóa tin</button>`;
      actionsEl.innerHTML = btns;
    }
  } else {
    if (modalTitle) modalTitle.innerText = 'Chi tiết bài Chợ sinh viên';
    if (modalSubtitle) modalSubtitle.innerText = 'Thông tin bài đăng thanh lý đồ dùng, giáo trình';
    if (catBadgeEl) catBadgeEl.innerHTML = getMarketCategoryBadgeHtml(item.category);
    if (statusBadgeEl) statusBadgeEl.innerHTML = getMarketStatusBadgeHtml(item.approvalStatus);
    if (priceRowEl) {
      const oldPriceHtml = item.oldPriceText
        ? ` <span class="text-muted text-decoration-line-through small fw-normal ms-1">${item.oldPriceText}</span>`
        : '';
      priceRowEl.classList.remove('d-none');
      priceRowEl.innerHTML = `<span class="text-danger fw-bold fs-5">${item.priceText}</span>${oldPriceHtml}`;
    }
    if (metaRowEl) {
      metaRowEl.innerHTML = `<span><i class="bi bi-tag me-1"></i>Danh mục: <strong>${item.category}</strong></span>`;
    }
    if (actionsEl) {
      let btns = '';
      if (item.approvalStatus === 'pending') {
        btns += `<button type="button" class="btn btn-primary-custom px-3 fw-semibold" onclick="approveMarketItem('${item.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt bài</button>`;
      }
      btns += `<button type="button" class="btn btn-outline-danger px-3 fw-semibold" onclick="deleteMarketItem('${item.id}')"><i class="bi bi-trash me-1"></i>Gỡ bài</button>`;
      actionsEl.innerHTML = btns;
    }
  }
}

window.openPostDetail = function(type, id) {
  const modalEl = document.getElementById('postDetailModal');
  if (!modalEl) return;
  currentPostDetailContext = { type, id };
  populatePostDetailModal();
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
};

function closePostDetailModalIfMatch(type, id) {
  if (currentPostDetailContext && currentPostDetailContext.type === type && currentPostDetailContext.id === id) {
    currentPostDetailContext = null;
    const modalEl = document.getElementById('postDetailModal');
    const bsModal = modalEl ? bootstrap.Modal.getInstance(modalEl) : null;
    if (bsModal) bsModal.hide();
  }
}

window.approveLostFoundItem = function(id) {
  const item = lostFoundData.find(x => x.id === id);
  if (!item) return;
  item.approvalStatus = 'approved';
  renderLostFoundGrid();
  if (currentPostDetailContext && currentPostDetailContext.type === 'lost' && currentPostDetailContext.id === id) {
    populatePostDetailModal();
  }
  showToast(`Đã duyệt tin "${item.title}"!`);
};

window.markLostFoundReturned = function(id) {
  const item = lostFoundData.find(x => x.id === id);
  if (!item) return;
  item.approvalStatus = 'approved';
  item.isReturned = true;
  renderLostFoundGrid();
  if (currentPostDetailContext && currentPostDetailContext.type === 'lost' && currentPostDetailContext.id === id) {
    populatePostDetailModal();
  }
  showToast(`Đã chuyển "${item.title}" sang mục Đã trao trả!`);
};

window.deleteLostFoundItem = function(id) {
  const item = lostFoundData.find(x => x.id === id);
  if (!item) return;
  lostFoundData = lostFoundData.filter(x => x.id !== id);
  closePostDetailModalIfMatch('lost', id);
  renderLostFoundGrid();
  showToast(`Đã xóa tin "${item.title}"!`);
};

window.approveMarketItem = function(id) {
  const item = marketData.find(x => x.id === id);
  if (!item) return;
  item.approvalStatus = 'approved';
  renderMarketGrid();
  if (currentPostDetailContext && currentPostDetailContext.type === 'market' && currentPostDetailContext.id === id) {
    populatePostDetailModal();
  }
  showToast(`Đã duyệt bài "${item.title}"!`);
};

window.deleteMarketItem = function(id) {
  const item = marketData.find(x => x.id === id);
  if (!item) return;
  marketData = marketData.filter(x => x.id !== id);
  closePostDetailModalIfMatch('market', id);
  renderMarketGrid();
  showToast(`Đã gỡ bài "${item.title}"!`);
};

function initLostFoundAndMarket() {
  document.querySelectorAll('#lostFoundTabNav [data-lf-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.lfTab;
      if (next && next !== currentLostFoundTab) {
        currentLostFoundTab = next;
        renderLostFoundGrid();
      }
    });
  });

  document.querySelectorAll('#marketTabNav [data-mk-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.mkTab;
      if (next && next !== currentMarketTab) {
        currentMarketTab = next;
        renderMarketGrid();
      }
    });
  });

  const lfSearch = document.getElementById('lostFoundSearchInput');
  const lfArea = document.getElementById('lostFoundAreaFilter');
  if (lfSearch) lfSearch.addEventListener('input', renderLostFoundGrid);
  if (lfArea) lfArea.addEventListener('change', renderLostFoundGrid);

  const mkSearch = document.getElementById('marketSearchInput');
  const mkCategory = document.getElementById('marketCategoryFilter');
  if (mkSearch) mkSearch.addEventListener('input', renderMarketGrid);
  if (mkCategory) mkCategory.addEventListener('change', renderMarketGrid);

  renderLostFoundGrid();
  renderMarketGrid();
}

// =========================================================================
// 11. Course Class Management (Quản lý Lớp học phần trong Lịch học & Lịch thi)
// =========================================================================
let currentScheduleMainTab = 'calendar'; // 'calendar' | 'classes'
let editingCourseClassId = null;
let ccTempSelectedMssvs = new Set();

function getSystemTeachersList() {
  if (typeof usersData === 'undefined') return [];
  return [...new Set(
    usersData
      .filter(u => (u.role === 'TEACHER' || u.role === 'DEAN') && u.status === 'active')
      .map(u => u.name)
  )].filter(Boolean);
}

function renderCourseClassesTable() {
  const tbody = document.getElementById('courseClassesTableBody');
  const countBadge = document.getElementById('courseClassCountBadge');
  const searchInput = document.getElementById('courseClassSearchInput');
  if (!tbody) return;

  if (countBadge) {
    countBadge.innerText = courseClassesData.length;
  }
  if (typeof updateDashboardKPIs === 'function') updateDashboardKPIs();

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const filtered = courseClassesData.filter(cc => {
    if (!query) return true;
    return cc.code.toLowerCase().includes(query) ||
      cc.course.toLowerCase().includes(query) ||
      cc.teacher.toLowerCase().includes(query) ||
      cc.dept.toLowerCase().includes(query);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-5 text-muted">
          <i class="bi bi-collection fs-3 d-block mb-2"></i>
          Chưa có lớp học phần nào phù hợp với từ khóa tìm kiếm.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(cc => `
    <tr>
      <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 fw-bold">${cc.code}</span></td>
      <td><div class="fw-bold text-dark">${cc.course}</div></td>
      <td><span class="text-secondary small">${cc.dept}</span></td>
      <td>
        <div class="d-flex align-items-center gap-2">
          <i class="bi bi-person-workspace text-primary"></i>
          <span class="fw-semibold text-dark">${cc.teacher}</span>
        </div>
      </td>
      <td class="text-center">
        <span class="badge bg-info-subtle text-info border border-info-subtle px-2 py-1">${cc.studentMssvs.length} SV</span>
      </td>
      <td class="text-end text-nowrap">
        <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết lớp học phần" onclick="openCourseClassDetail('${cc.id}')">
          <i class="bi bi-eye me-1"></i>Chi tiết
        </button>
        <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa lớp học phần" onclick="openEditCourseClassModal('${cc.id}')">
          <i class="bi bi-pencil-square me-1"></i>Sửa
        </button>
        <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa lớp học phần" onclick="deleteCourseClass('${cc.id}')">
          <i class="bi bi-trash3 me-1"></i>Xóa
        </button>
      </td>
    </tr>
  `).join('');
}

function syncUsersStudentsToAttendancePool() {
  if (typeof usersData === 'undefined') return;
  const byMssv = new Map(attendanceStudents.map(s => [s.mssv, s]));
  usersData.forEach(u => {
    if (u.role === 'STUDENT' && u.status === 'active' && u.code) {
      const existing = byMssv.get(u.code);
      if (existing) {
        existing.name = u.name;
        if (u.studentClass) existing.className = u.studentClass;
      } else {
        const entry = {
          stt: attendanceStudents.length + 1,
          mssv: u.code,
          name: u.name,
          dob: '15/08/2003',
          className: u.studentClass || 'D21-CNTT01',
          records: {}
        };
        attendanceStudents.push(entry);
        byMssv.set(u.code, entry);
      }
    }
  });
}

function getEligibleCourseClassStudents() {
  syncUsersStudentsToAttendancePool();
  const userStatusByCode = new Map();
  if (typeof usersData !== 'undefined') {
    usersData.forEach(u => {
      if (u.role === 'STUDENT' && u.code) {
        userStatusByCode.set(u.code, u.status);
      }
    });
  }
  return attendanceStudents.filter(st => {
    const status = userStatusByCode.get(st.mssv);
    // Chỉ lấy sinh viên Đang hoạt động (loại bỏ pending hoặc locked)
    return !status || status === 'active';
  });
}

function updateCourseClassSelectedBadge() {
  const badge = document.getElementById('ccSelectedCountBadge');
  if (badge) {
    badge.innerText = `Đã chọn: ${ccTempSelectedMssvs.size} sinh viên`;
  }
  if (ccTempSelectedMssvs.size > 0) {
    const errStu = document.getElementById('errorCcStudents');
    const checklist = document.getElementById('ccStudentChecklist');
    if (errStu) errStu.classList.add('d-none');
    if (checklist) checklist.classList.remove('border-danger');
  }
}

function getFilteredChecklistStudents() {
  const searchEl = document.getElementById('ccStudentSearchInput');
  const classEl = document.getElementById('ccStudentClassFilter');
  const query = searchEl ? searchEl.value.trim().toLowerCase() : '';
  const classVal = classEl ? classEl.value : 'all';

  return getEligibleCourseClassStudents().filter(st => {
    const matchClass = classVal === 'all' || st.className === classVal;
    const matchSearch = !query ||
      st.name.toLowerCase().includes(query) ||
      st.mssv.toLowerCase().includes(query);
    return matchClass && matchSearch;
  });
}

function renderCourseClassStudentChecklist() {
  const container = document.getElementById('ccStudentChecklist');
  if (!container) return;

  const filtered = getFilteredChecklistStudents();
  updateCourseClassSelectedBadge();

  if (filtered.length === 0) {
    container.innerHTML = '<div class="text-center py-4 text-muted small">Không tìm thấy sinh viên nào phù hợp.</div>';
    return;
  }

  container.innerHTML = filtered.map(st => {
    const isChecked = ccTempSelectedMssvs.has(st.mssv);
    return `
      <label class="d-flex align-items-center justify-content-between px-2 py-2 border-bottom rounded-2" style="cursor: pointer;">
        <div class="d-flex align-items-center gap-2">
          <input type="checkbox" class="form-check-input mt-0 cc-student-checkbox" value="${st.mssv}" ${isChecked ? 'checked' : ''}>
          <div>
            <div class="fw-semibold text-dark small">${st.name}</div>
            <div class="text-muted" style="font-size: 11px;">MSSV: ${st.mssv}</div>
          </div>
        </div>
        <span class="badge bg-light text-secondary border">${st.className}</span>
      </label>
    `;
  }).join('');

  container.querySelectorAll('.cc-student-checkbox').forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.checked) ccTempSelectedMssvs.add(cb.value);
      else ccTempSelectedMssvs.delete(cb.value);
      updateCourseClassSelectedBadge();
    });
  });
}

function prepareCourseClassModal(cc = null) {
  const modalEl = document.getElementById('courseClassModal');
  const titleEl = document.getElementById('courseClassModalTitle');
  const codeEl = document.getElementById('ccCodeInput');
  const courseEl = document.getElementById('ccCourseInput');
  const deptEl = document.getElementById('ccDeptSelect');
  const teacherEl = document.getElementById('ccTeacherSelect');
  const searchEl = document.getElementById('ccStudentSearchInput');
  const classEl = document.getElementById('ccStudentClassFilter');
  const submitBtn = document.getElementById('btnSubmitCourseClass');
  if (!modalEl) return;

  document.querySelectorAll('#formCourseClass .is-invalid').forEach(el => el.classList.remove('is-invalid'));
  document.querySelectorAll('#formCourseClass .field-error-msg').forEach(el => el.classList.add('d-none'));
  const checklistEl = document.getElementById('ccStudentChecklist');
  if (checklistEl) checklistEl.classList.remove('border-danger');

  if (deptEl && typeof departmentsData !== 'undefined') {
    deptEl.innerHTML = departmentsData.map(d => `<option value="${d.name}">${d.name}</option>`).join('');
  }

  if (courseEl && typeof subjectsData !== 'undefined') {
    courseEl.innerHTML = '<option value="" selected disabled>-- Chọn Môn học --</option>' +
      subjectsData.map(sb => `<option value="${sb.name}">${sb.code} — ${sb.name}</option>`).join('');
  }

  if (teacherEl) {
    const teachers = getSystemTeachersList();
    teacherEl.innerHTML = '<option value="" selected disabled>-- Chọn Giảng viên --</option>' +
      teachers.map(t => `<option value="${t}">${t}</option>`).join('');
  }

  if (classEl) {
    const uniqueClasses = [...new Set(getEligibleCourseClassStudents().map(s => s.className))].sort();
    classEl.innerHTML = '<option value="all">Tất cả lớp hành chính</option>' +
      uniqueClasses.map(c => `<option value="${c}">${c}</option>`).join('');
    classEl.value = 'all';
  }
  if (searchEl) searchEl.value = '';

  if (cc) {
    editingCourseClassId = cc.id;
    if (titleEl) titleEl.innerText = `Chỉnh sửa Lớp học phần (${cc.code})`;
    if (codeEl) codeEl.value = cc.code;
    if (deptEl) deptEl.value = cc.dept;
    if (courseEl) {
      if (cc.course && !Array.from(courseEl.options).some(o => o.value === cc.course)) {
        courseEl.add(new Option(cc.course, cc.course));
      }
      courseEl.value = cc.course;
    }
    if (teacherEl) teacherEl.value = cc.teacher;
    if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-check-circle me-1"></i> Lưu Thay Đổi';
    ccTempSelectedMssvs = new Set(cc.studentMssvs || []);
  } else {
    editingCourseClassId = null;
    if (titleEl) titleEl.innerText = 'Tạo Lớp học phần mới';
    if (codeEl) codeEl.value = '';
    if (courseEl) courseEl.value = '';
    if (deptEl) deptEl.value = 'Khoa Công Nghệ Thông Tin';
    if (teacherEl) teacherEl.value = '';
    if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-check-circle me-1"></i> Lưu Lớp học phần';
    ccTempSelectedMssvs = new Set();
  }

  renderCourseClassStudentChecklist();
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

window.openEditCourseClassModal = function(id) {
  const cc = courseClassesData.find(x => x.id === id);
  if (!cc) return;
  prepareCourseClassModal(cc);
};

window.deleteCourseClass = function(id) {
  const cc = courseClassesData.find(x => x.id === id);
  if (!cc) return;

  getSwalBootstrap().fire({
    title: 'Xóa lớp học phần?',
    text: `Xác nhận xóa lớp "${cc.code} — ${cc.course}" khỏi hệ thống?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Xóa ngay',
    cancelButtonText: 'Hủy',
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      courseClassesData = courseClassesData.filter(x => x.id !== id);
      renderCourseClassesTable();
      renderAttendanceTable();
      getSwalBootstrap().fire({
        title: 'Đã xóa!',
        text: `Đã xóa lớp học phần "${cc.code}".`,
        icon: 'success'
      });
    }
  });
};

function switchScheduleMainTab(tab) {
  currentScheduleMainTab = tab;
  const isClasses = tab === 'classes';

  document.querySelectorAll('#scheduleMainTabNav [data-sched-main-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.schedMainTab === tab);
  });

  const monthWrap = document.getElementById('scheduleMonthPickerWrap');
  const calControls = document.getElementById('scheduleCalendarControls');
  const calBody = document.getElementById('scheduleCalendarBody');
  const clsControls = document.getElementById('scheduleClassesControls');
  const clsView = document.getElementById('scheduleClassesView');

  if (monthWrap) monthWrap.classList.toggle('d-none', isClasses);
  if (calControls) {
    calControls.classList.toggle('d-none', isClasses);
    calControls.classList.toggle('d-flex', !isClasses);
  }
  if (calBody) calBody.classList.toggle('d-none', isClasses);
  if (clsControls) {
    clsControls.classList.toggle('d-none', !isClasses);
    clsControls.classList.toggle('d-flex', isClasses);
  }
  if (clsView) clsView.classList.toggle('d-none', !isClasses);
}

function initCourseClassesManager() {
  document.querySelectorAll('#scheduleMainTabNav [data-sched-main-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.schedMainTab;
      if (next) switchScheduleMainTab(next);
    });
  });

  const searchInput = document.getElementById('courseClassSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', renderCourseClassesTable);
  }

  const btnCreate = document.getElementById('btnOpenCreateCourseClassModal');
  if (btnCreate) {
    btnCreate.addEventListener('click', () => prepareCourseClassModal(null));
  }

  const stuSearch = document.getElementById('ccStudentSearchInput');
  const stuClass = document.getElementById('ccStudentClassFilter');
  const btnSelAll = document.getElementById('btnCcSelectAllFiltered');
  const btnClrAll = document.getElementById('btnCcClearAllFiltered');

  if (stuSearch) stuSearch.addEventListener('input', renderCourseClassStudentChecklist);
  if (stuClass) stuClass.addEventListener('change', renderCourseClassStudentChecklist);
  if (btnSelAll) {
    btnSelAll.addEventListener('click', () => {
      getFilteredChecklistStudents().forEach(st => ccTempSelectedMssvs.add(st.mssv));
      renderCourseClassStudentChecklist();
    });
  }
  if (btnClrAll) {
    btnClrAll.addEventListener('click', () => {
      getFilteredChecklistStudents().forEach(st => ccTempSelectedMssvs.delete(st.mssv));
      renderCourseClassStudentChecklist();
    });
  }

  const form = document.getElementById('formCourseClass');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const codeEl = document.getElementById('ccCodeInput');
      const courseEl = document.getElementById('ccCourseInput');
      const deptEl = document.getElementById('ccDeptSelect');
      const teacherEl = document.getElementById('ccTeacherSelect');

      let hasErr = false;
      const checkReq = (el, errId) => {
        const err = document.getElementById(errId);
        if (!el || !el.value.trim()) {
          if (el) el.classList.add('is-invalid');
          if (err) err.classList.remove('d-none');
          hasErr = true;
        } else {
          if (el) el.classList.remove('is-invalid');
          if (err) err.classList.add('d-none');
        }
      };

      checkReq(codeEl, 'errorCcCode');
      checkReq(courseEl, 'errorCcCourse');
      checkReq(teacherEl, 'errorCcTeacher');

      const errStudentsEl = document.getElementById('errorCcStudents');
      const checklistBoxEl = document.getElementById('ccStudentChecklist');
      if (ccTempSelectedMssvs.size === 0) {
        if (errStudentsEl) errStudentsEl.classList.remove('d-none');
        if (checklistBoxEl) checklistBoxEl.classList.add('border-danger');
        hasErr = true;
      } else {
        if (errStudentsEl) errStudentsEl.classList.add('d-none');
        if (checklistBoxEl) checklistBoxEl.classList.remove('border-danger');
      }

      if (hasErr) return;

      const codeVal = codeEl.value.trim();
      const dup = courseClassesData.find(x => x.code.toLowerCase() === codeVal.toLowerCase() && x.id !== editingCourseClassId);
      if (dup) {
        codeEl.classList.add('is-invalid');
        const errCode = document.getElementById('errorCcCode');
        if (errCode) {
          errCode.innerHTML = `<i class="bi bi-exclamation-circle-fill"></i> Mã lớp "${codeVal}" đã tồn tại`;
          errCode.classList.remove('d-none');
        }
        return;
      }

      const payload = {
        id: editingCourseClassId || ('CC_' + Date.now()),
        code: codeVal,
        course: courseEl.value.trim(),
        dept: deptEl ? deptEl.value : 'Khoa Công Nghệ Thông Tin',
        teacher: teacherEl.value,
        studentMssvs: Array.from(ccTempSelectedMssvs)
      };

      if (editingCourseClassId) {
        const idx = courseClassesData.findIndex(x => x.id === editingCourseClassId);
        const oldCode = idx !== -1 ? courseClassesData[idx].code : '';
        if (idx !== -1) courseClassesData[idx] = payload;

        // Đồng bộ lịch học/thi gắn với lớp học phần này
        if (typeof schedulesData !== 'undefined') {
          schedulesData.forEach(s => {
            if (s.classSection === oldCode || s.classSection === payload.code) {
              s.classSection = payload.code;
              s.course = payload.course;
              s.teacher = payload.teacher;
              s.dept = payload.dept;
            }
          });
        }
      } else {
        courseClassesData.unshift(payload);
      }

      renderCourseClassesTable();
      if (typeof renderScheduleUI === 'function') renderScheduleUI();
      if (typeof refreshAttendanceCourseOptions === 'function') refreshAttendanceCourseOptions();
      if (typeof renderAttendanceTable === 'function') renderAttendanceTable();
      if (typeof updateQRCardContext === 'function') updateQRCardContext(false);

      const modalEl = document.getElementById('courseClassModal');
      const bsModal = modalEl ? bootstrap.Modal.getInstance(modalEl) : null;
      if (bsModal) bsModal.hide();

      getSwalBootstrap().fire({
        title: editingCourseClassId ? 'Đã cập nhật lớp học phần!' : 'Đã tạo lớp học phần!',
        text: `${payload.code} — ${payload.course} (${payload.studentMssvs.length} sinh viên)`,
        icon: 'success',
        confirmButtonText: 'Hoàn tất'
      });
    });
  }

  const detailSearch = document.getElementById('ccDetailStudentSearch');
  if (detailSearch) {
    detailSearch.addEventListener('input', renderCourseClassDetailStudents);
  }

  const btnDetailEdit = document.getElementById('btnCcDetailEdit');
  if (btnDetailEdit) {
    btnDetailEdit.addEventListener('click', () => {
      if (!currentDetailCourseClassId) return;
      const targetId = currentDetailCourseClassId;
      const detailModalEl = document.getElementById('courseClassDetailModal');
      const bsDetail = detailModalEl ? bootstrap.Modal.getInstance(detailModalEl) : null;
      if (bsDetail) bsDetail.hide();
      setTimeout(() => {
        openEditCourseClassModal(targetId);
      }, 150);
    });
  }

  renderCourseClassesTable();
  switchScheduleMainTab('calendar');
}

let currentDetailCourseClassId = null;

function renderCourseClassDetailStudents() {
  const tbody = document.getElementById('ccDetailStudentsBody');
  const searchEl = document.getElementById('ccDetailStudentSearch');
  if (!tbody || !currentDetailCourseClassId) return;

  const cc = courseClassesData.find(x => x.id === currentDetailCourseClassId);
  if (!cc) return;

  syncUsersStudentsToAttendancePool();
  const allowed = new Set(cc.studentMssvs || []);
  const query = searchEl ? searchEl.value.trim().toLowerCase() : '';

  const students = attendanceStudents
    .filter(st => allowed.has(st.mssv))
    .filter(st => !query || st.name.toLowerCase().includes(query) || st.mssv.toLowerCase().includes(query));

  if (students.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted small">Không tìm thấy sinh viên nào phù hợp.</td></tr>';
    return;
  }

  tbody.innerHTML = students.map((st, idx) => `
    <tr>
      <td class="text-center text-muted fw-semibold">${idx + 1}</td>
      <td><strong class="text-dark">${st.mssv}</strong></td>
      <td class="fw-semibold text-dark">${st.name}</td>
      <td><span class="badge bg-light text-secondary border">${st.className}</span></td>
    </tr>
  `).join('');
}

window.openCourseClassDetail = function(id) {
  const cc = courseClassesData.find(x => x.id === id);
  const modalEl = document.getElementById('courseClassDetailModal');
  if (!cc || !modalEl) return;

  currentDetailCourseClassId = id;
  const codeBadge = document.getElementById('ccDetailCodeBadge');
  const titleEl = document.getElementById('ccDetailCourseTitle');
  const deptSub = document.getElementById('ccDetailDeptText');
  const teacherEl = document.getElementById('ccDetailTeacher');
  const deptEl = document.getElementById('ccDetailDept');
  const sizeBadge = document.getElementById('ccDetailSizeBadge');
  const searchEl = document.getElementById('ccDetailStudentSearch');

  if (codeBadge) codeBadge.innerText = cc.code;
  if (titleEl) titleEl.innerText = cc.course;
  if (deptSub) deptSub.innerText = cc.dept;
  if (teacherEl) teacherEl.innerText = cc.teacher;
  if (deptEl) deptEl.innerText = cc.dept;
  if (sizeBadge) sizeBadge.innerText = `${(cc.studentMssvs || []).length} SV`;
  if (searchEl) searchEl.value = '';

  renderCourseClassDetailStudents();
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
};

// =========================================================================
// 12. Header Notifications Bell (Thông báo mới nhất)
// =========================================================================
let notificationsData = [
  {
    id: 'NTF_001',
    title: '12 sinh viên vừa quét QR môn Thực hành lập trình di động',
    time: '1 phút trước',
    icon: 'bi-qr-code-scan text-primary',
    targetSection: 'section-attendance',
    subTab: '',
    read: false
  },
  {
    id: 'NTF_002',
    title: 'Có tin báo mất Ví da màu nâu tại Căng-tin Tòa B cần duyệt',
    time: '15 phút trước',
    icon: 'bi-search-heart-fill text-danger',
    targetSection: 'section-lost-found',
    subTab: 'pending',
    read: false
  },
  {
    id: 'NTF_003',
    title: 'Bài thanh lý Bộ Giáo trình Lập trình Di Động & Web đang đợi duyệt',
    time: '40 phút trước',
    icon: 'bi-shop text-info',
    targetSection: 'section-market',
    subTab: 'pending',
    read: false
  },
  {
    id: 'NTF_004',
    title: 'Có tài khoản sinh viên mới đăng ký đang chờ phê duyệt',
    time: '1 giờ trước',
    icon: 'bi-person-check-fill text-warning',
    targetSection: 'section-students',
    subTab: 'pending',
    read: false
  }
];

function renderNotifications() {
  const badgeEl = document.getElementById('notificationUnreadBadge');
  const listEl = document.getElementById('notificationListContainer');
  const markAllBtn = document.getElementById('btnMarkAllNotificationsRead');
  if (!listEl) return;

  const unreadCount = notificationsData.filter(n => !n.read).length;

  if (badgeEl) {
    badgeEl.innerText = unreadCount;
    badgeEl.classList.toggle('d-none', unreadCount === 0);
  }
  if (markAllBtn) {
    markAllBtn.disabled = unreadCount === 0;
    markAllBtn.classList.toggle('text-muted', unreadCount === 0);
  }

  if (notificationsData.length === 0) {
    listEl.innerHTML = '<div class="text-center py-4 text-muted small">Không có thông báo nào.</div>';
    return;
  }

  listEl.innerHTML = notificationsData.map(n => `
    <a href="#" class="dropdown-item py-2 px-3 border-bottom d-flex align-items-start gap-2 ${n.read ? 'opacity-75' : 'bg-primary-subtle bg-opacity-25'}" style="white-space: normal;" onclick="event.preventDefault(); handleNotificationClick('${n.id}')">
      <div class="mt-1"><i class="bi ${n.icon}"></i></div>
      <div class="flex-grow-1">
        <div class="${n.read ? 'fw-normal text-secondary' : 'fw-semibold text-dark'}" style="font-size: 13px; line-height: 1.35;">${n.title}</div>
        <span class="text-muted" style="font-size: 11px;">${n.time}</span>
      </div>
      ${n.read ? '' : '<span class="rounded-circle bg-primary mt-2 flex-shrink-0" style="width: 7px; height: 7px;"></span>'}
    </a>
  `).join('');
}

window.handleNotificationClick = function(id) {
  const ntf = notificationsData.find(n => n.id === id);
  if (!ntf) return;

  ntf.read = true;
  renderNotifications();

  const navLink = document.querySelector(`.nav-link-custom[data-target="${ntf.targetSection}"]`);
  if (navLink) navLink.click();

  if (ntf.targetSection === 'section-students' && ntf.subTab === 'pending') {
    currentStudentTab = 'pending';
    currentStudentPage = 1;
    renderStudentsSection();
  } else if (ntf.targetSection === 'section-lost-found' && ntf.subTab === 'pending') {
    currentLostFoundTab = 'pending';
    renderLostFoundGrid();
  } else if (ntf.targetSection === 'section-market' && ntf.subTab === 'pending') {
    currentMarketTab = 'pending';
    renderMarketGrid();
  }

  const bellBtn = document.getElementById('notificationBellBtn');
  if (bellBtn) {
    const dd = bootstrap.Dropdown.getOrCreateInstance(bellBtn);
    dd.hide();
  }
};

function initNotifications() {
  const markAllBtn = document.getElementById('btnMarkAllNotificationsRead');
  if (markAllBtn) {
    markAllBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      notificationsData.forEach(n => { n.read = true; });
      renderNotifications();
      showToast('Đã đánh dấu tất cả thông báo là đã đọc!');
    });
  }
  renderNotifications();
}


// =========================================================================
// 13. Training Management: Students, Teachers, Departments, Subjects & KPIs
// =========================================================================
let departmentsData = [
  { id: 'cntt', code: 'CNTT', name: 'Khoa Công Nghệ Thông Tin', headTeacher: 'PGS.TS. Nguyễn Văn B', status: 'active' },
  { id: 'kt',   code: 'KTQT', name: 'Khoa Kinh Tế & Quản Trị',  headTeacher: 'TS. Phạm Hoàng Long',  status: 'active' },
  { id: 'nn',   code: 'NN',   name: 'Khoa Ngoại Ngữ',           headTeacher: 'TS. Lê Thị Thu Hà',    status: 'active' }
];

let subjectsData = [
  { id: 'SUBJ_001', code: 'INT1401', name: 'Thực hành lập trình di động',          credits: 3, dept: 'Khoa Công Nghệ Thông Tin' },
  { id: 'SUBJ_002', code: 'INT1402', name: 'Lập trình Java nâng cao (Spring Boot)', credits: 3, dept: 'Khoa Công Nghệ Thông Tin' },
  { id: 'SUBJ_003', code: 'INT1403', name: 'Kiến trúc & Thiết kế Phần mềm',         credits: 3, dept: 'Khoa Công Nghệ Thông Tin' },
  { id: 'SUBJ_004', code: 'INT1101', name: 'Nhập môn lập trình',                   credits: 3, dept: 'Khoa Công Nghệ Thông Tin' },
  { id: 'SUBJ_005', code: 'INT1205', name: 'Cấu trúc dữ liệu & Giải thuật',        credits: 4, dept: 'Khoa Công Nghệ Thông Tin' },
  { id: 'SUBJ_006', code: 'ECO2101', name: 'Kinh tế vi mô',                        credits: 3, dept: 'Khoa Kinh Tế & Quản Trị' },
  { id: 'SUBJ_007', code: 'ENG1102', name: 'Tiếng Anh chuyên ngành CNTT',          credits: 2, dept: 'Khoa Ngoại Ngữ' }
];

let currentStudentTab = 'main';
let currentStudentPage = 1;
let currentStudentPageSize = 5;
let editingStudentId = null;

let currentTeacherTab = 'main';
let currentTeacherPage = 1;
let currentTeacherPageSize = 5;
let editingTeacherId = null;

let editingDepartmentId = null;
let editingSubjectId = null;
let currentCoursesClassesTab = 'subjects';

function extractTeacherDegree(name) {
  const m = (name || '').match(/^(GS\.TS\.|PGS\.TS\.|TS\.|ThS\.|CN\.)/);
  return m ? m[1] : 'ThS.';
}

function getDepartmentOptionsHTML(selectedName = '', includeAll = false, allLabel = 'Tất cả Khoa / Viện') {
  let html = includeAll ? `<option value="all">${allLabel}</option>` : '';
  html += departmentsData.map(d => `<option value="${d.name}" ${d.name === selectedName ? 'selected' : ''}>${d.name}</option>`).join('');
  return html;
}

function syncMockDataWithDepartmentsAndSubjects() {
  if (typeof MOCK_DATA === 'undefined') return;
  MOCK_DATA.departments = departmentsData.map(d => ({ id: d.id, name: d.name }));
  departmentsData.forEach(d => {
    const deptSubjects = subjectsData.filter(s => s.dept === d.name).map(s => s.name);
    MOCK_DATA.courses[d.id] = deptSubjects.length > 0 ? deptSubjects : (MOCK_DATA.courses[d.id] || []);

    const deptTeachers = usersData
      .filter(u => (u.role === 'TEACHER' || u.role === 'DEAN') && u.status === 'active' && u.dept === d.name)
      .map(u => u.name);
    MOCK_DATA.teachers[d.id] = [...new Set(deptTeachers)];

    const deptSections = courseClassesData.filter(cc => cc.dept === d.name).map(cc => cc.code);
    MOCK_DATA.classSections[d.id] = [...new Set([...deptSections, ...(MOCK_DATA.classSections[d.id] || [])])];
  });

  // Refresh department filter dropdowns across sections
  const stuDeptF = document.getElementById('studentDeptFilter');
  const tchDeptF = document.getElementById('teacherDeptFilter');
  const subjDeptF = document.getElementById('subjectDeptFilter');
  if (stuDeptF) {
    const cur = stuDeptF.value || 'all';
    stuDeptF.innerHTML = getDepartmentOptionsHTML(cur, true, 'Tất cả Khoa / Viện');
    if (Array.from(stuDeptF.options).some(o => o.value === cur)) stuDeptF.value = cur;
  }
  if (tchDeptF) {
    const cur = tchDeptF.value || 'all';
    tchDeptF.innerHTML = getDepartmentOptionsHTML(cur, true, 'Tất cả Khoa trực thuộc');
    if (Array.from(tchDeptF.options).some(o => o.value === cur)) tchDeptF.value = cur;
  }
  if (subjDeptF) {
    const cur = subjDeptF.value || 'all';
    subjDeptF.innerHTML = getDepartmentOptionsHTML(cur, true, 'Tất cả Khoa phụ trách');
    if (Array.from(subjDeptF.options).some(o => o.value === cur)) subjDeptF.value = cur;
  }
}

function updateDashboardKPIs() {
  const students = usersData.filter(u => u.role === 'STUDENT');
  const activeStudents = students.filter(u => u.status === 'active').length;
  const pendingStudents = students.filter(u => u.status === 'pending').length;
  const teachers = usersData.filter(u => u.role === 'TEACHER' || u.role === 'DEAN');
  const pendingTeachers = teachers.filter(u => u.status === 'pending').length;
  const pendingLost = typeof lostFoundData !== 'undefined' ? lostFoundData.filter(i => i.approvalStatus === 'pending').length : 0;
  const pendingMarket = typeof marketData !== 'undefined' ? marketData.filter(i => i.approvalStatus === 'pending').length : 0;

  const kpiStu = document.getElementById('kpiTotalStudents');
  const kpiStuSub = document.getElementById('kpiStudentsSub');
  const kpiTch = document.getElementById('kpiTotalTeachers');
  const kpiTchSub = document.getElementById('kpiTeachersSub');
  const kpiCc = document.getElementById('kpiTotalCourseClasses');
  const kpiCcSub = document.getElementById('kpiCourseClassesSub');
  const kpiPend = document.getElementById('kpiPendingModeration');
  const kpiPendSub = document.getElementById('kpiPendingModerationSub');

  if (kpiStu) kpiStu.innerText = students.length;
  if (kpiStuSub) kpiStuSub.innerText = `Đang hoạt động: ${activeStudents} • Chờ duyệt: ${pendingStudents}`;
  if (kpiTch) kpiTch.innerText = teachers.length;
  if (kpiTchSub) kpiTchSub.innerText = `Thuộc ${departmentsData.length} Khoa / Viện`;
  if (kpiCc) kpiCc.innerText = courseClassesData.length;
  if (kpiCcSub) kpiCcSub.innerText = `${subjectsData.length} môn học đang mở`;
  if (kpiPend) kpiPend.innerText = pendingLost + pendingMarket + pendingStudents + pendingTeachers;
  if (kpiPendSub) kpiPendSub.innerText = `${pendingLost} Đồ thất lạc • ${pendingMarket} Chợ SV • ${pendingStudents + pendingTeachers} TK`;
}

function renderPaginationControlsHTML(currentPage, totalPages, fnName) {
  if (totalPages <= 1) {
    return `
      <li class="page-item disabled"><span class="page-link">Trang trước</span></li>
      <li class="page-item active"><span class="page-link">1</span></li>
      <li class="page-item disabled"><span class="page-link">Trang sau</span></li>
    `;
  }
  let html = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><button type="button" class="page-link" onclick="${fnName}(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>Trang trước</button></li>`;
  for (let p = 1; p <= totalPages; p++) {
    html += `<li class="page-item ${p === currentPage ? 'active' : ''}"><button type="button" class="page-link" onclick="${fnName}(${p})">${p}</button></li>`;
  }
  html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}"><button type="button" class="page-link" onclick="${fnName}(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>Trang sau</button></li>`;
  return html;
}

// ---------------- STUDENTS ----------------
window.goToStudentPage = function(p) { currentStudentPage = p; renderStudentsSection(); };

function renderStudentsSection() {
  const tbody = document.getElementById('studentTableBody');
  if (!tbody) return;

  const isPending = currentStudentTab === 'pending';
  const studentsAll = usersData.filter(u => u.role === 'STUDENT');
  const pendingCount = studentsAll.filter(u => u.status === 'pending').length;

  const sidebarBadge = document.getElementById('studentsSidebarBadge');
  if (sidebarBadge) {
    sidebarBadge.innerText = pendingCount;
    sidebarBadge.classList.toggle('d-none', pendingCount === 0);
  }
  const tabBadge = document.getElementById('pendingStudentsTabBadge');
  if (tabBadge) tabBadge.innerText = pendingCount;

  document.querySelectorAll('#studentTabNav [data-stu-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.stuTab === currentStudentTab);
  });

  const statusFilter = document.getElementById('studentStatusFilter');
  if (statusFilter) statusFilter.classList.toggle('d-none', isPending);

  const query = (document.getElementById('studentSearchInput')?.value || '').trim().toLowerCase();
  const deptVal = document.getElementById('studentDeptFilter')?.value || 'all';
  const statusVal = statusFilter?.value || 'all';

  const filtered = studentsAll.filter(u => {
    const matchTab = isPending ? u.status === 'pending' : (u.status === 'active' || u.status === 'locked');
    const matchDept = deptVal === 'all' || u.dept === deptVal;
    const matchStatus = isPending || statusVal === 'all' || u.status === statusVal;
    const matchQuery = !query ||
      u.name.toLowerCase().includes(query) ||
      u.code.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      (u.studentClass && u.studentClass.toLowerCase().includes(query));
    return matchTab && matchDept && matchStatus && matchQuery;
  });

  const countBadge = document.getElementById('studentCountBadge');
  if (countBadge) countBadge.innerText = isPending ? `${filtered.length} chờ duyệt` : `${filtered.length} sinh viên`;

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / currentStudentPageSize));
  if (currentStudentPage > totalPages) currentStudentPage = totalPages;
  if (currentStudentPage < 1) currentStudentPage = 1;

  const startIdx = (currentStudentPage - 1) * currentStudentPageSize;
  const endIdx = Math.min(startIdx + currentStudentPageSize, totalItems);
  const pageItems = filtered.slice(startIdx, endIdx);

  const infoEl = document.getElementById('studentPaginationInfo');
  if (infoEl) {
    infoEl.innerText = totalItems === 0 ? 'Hiển thị 0–0 trên tổng số 0 sinh viên' : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalItems} sinh viên`;
  }
  const pgEl = document.getElementById('studentPaginationControls');
  if (pgEl) pgEl.innerHTML = renderPaginationControlsHTML(currentStudentPage, totalPages, 'goToStudentPage');

  if (totalItems === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center py-5 text-muted"><i class="bi bi-people fs-3 d-block mb-2"></i>Không có sinh viên nào phù hợp.</td></tr>';
    return;
  }

  tbody.innerHTML = pageItems.map(u => {
    const initials = getUserInitials(u.name);
    let actions = '';
    if (isPending) {
      actions = `
        <button type="button" class="btn btn-sm btn-user-approve me-1" title="Duyệt" onclick="event.stopPropagation(); approveUser('${u.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt</button>
        <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); openUserDetail('${u.id}')"><i class="bi bi-eye"></i></button>
        <button type="button" class="btn btn-sm btn-light text-danger" title="Từ chối / Xóa" onclick="event.stopPropagation(); rejectUser('${u.id}')"><i class="bi bi-trash3"></i></button>
      `;
    } else {
      const lockBtn = u.status === 'locked'
        ? `<button type="button" class="btn btn-sm btn-light text-danger me-1" title="Đang khóa — Mở khóa" onclick="event.stopPropagation(); toggleUserLock('${u.id}')"><i class="bi bi-lock-fill"></i></button>`
        : `<button type="button" class="btn btn-sm btn-light text-success me-1" title="Đang mở — Khóa" onclick="event.stopPropagation(); toggleUserLock('${u.id}')"><i class="bi bi-unlock-fill"></i></button>`;
      actions = `
        <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); openUserDetail('${u.id}')"><i class="bi bi-eye"></i></button>
        <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa" onclick="event.stopPropagation(); openEditStudentModal('${u.id}')"><i class="bi bi-pencil-square"></i></button>
        ${lockBtn}
        <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa" onclick="event.stopPropagation(); deleteUserRecord('${u.id}', 'sinh viên')"><i class="bi bi-trash3"></i></button>
      `;
    }
    return `
      <tr class="user-row-clickable" onclick="openUserDetail('${u.id}')">
        <td class="text-nowrap"><strong>${u.code}</strong></td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <div class="avatar-sm ${u.avatarBg || 'bg-primary text-white'} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:34px;height:34px;font-size:11px;font-weight:700">${initials}</div>
            <div class="min-w-0">
              <div class="fw-bold text-dark text-nowrap">${u.name}</div>
              <div class="text-muted text-truncate" style="font-size:12px;">${u.email || '—'}</div>
            </div>
          </div>
        </td>
        <td class="text-nowrap"><span class="badge bg-light text-dark border">${u.studentClass || '—'}</span></td>
        <td class="small text-secondary text-nowrap">${u.dept || '—'}</td>
        <td class="text-nowrap">${getUserStatusBadge(u.status)}</td>
        <td class="text-end text-nowrap">${actions}</td>
      </tr>
    `;
  }).join('');
}

window.openEditStudentModal = function(id) {
  const u = usersData.find(x => x.id === id);
  const modalEl = document.getElementById('studentFormModal');
  if (!u || !modalEl) return;
  editingStudentId = id;
  document.getElementById('studentFormModalTitle').innerText = `Chỉnh sửa Sinh viên (${u.code})`;
  document.getElementById('stuCodeInput').value = u.code;
  document.getElementById('stuNameInput').value = u.name;
  document.getElementById('stuEmailInput').value = u.email;
  document.getElementById('stuPhoneInput').value = u.phone || '';
  document.getElementById('stuClassInput').value = u.studentClass || '';
  document.getElementById('stuDeptSelect').innerHTML = getDepartmentOptionsHTML(u.dept);
  document.getElementById('stuStatusSelect').value = u.status;
  document.querySelectorAll('#formStudent .is-invalid').forEach(e => e.classList.remove('is-invalid'));
  document.querySelectorAll('#formStudent .field-error-msg').forEach(e => e.classList.add('d-none'));
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
};

// ---------------- TEACHERS ----------------
window.goToTeacherPage = function(p) { currentTeacherPage = p; renderTeachersSection(); };

function renderTeachersSection() {
  const tbody = document.getElementById('teacherTableBody');
  if (!tbody) return;

  const isPending = currentTeacherTab === 'pending';
  const teachersAll = usersData.filter(u => u.role === 'TEACHER' || u.role === 'DEAN');
  const pendingCount = teachersAll.filter(u => u.status === 'pending').length;

  const sidebarBadge = document.getElementById('teachersSidebarBadge');
  if (sidebarBadge) {
    sidebarBadge.innerText = pendingCount;
    sidebarBadge.classList.toggle('d-none', pendingCount === 0);
  }
  const tabBadge = document.getElementById('pendingTeachersTabBadge');
  if (tabBadge) tabBadge.innerText = pendingCount;

  document.querySelectorAll('#teacherTabNav [data-tch-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tchTab === currentTeacherTab);
  });

  const statusFilter = document.getElementById('teacherStatusFilter');
  if (statusFilter) statusFilter.classList.toggle('d-none', isPending);

  const query = (document.getElementById('teacherSearchInput')?.value || '').trim().toLowerCase();
  const deptVal = document.getElementById('teacherDeptFilter')?.value || 'all';
  const statusVal = statusFilter?.value || 'all';

  const filtered = teachersAll.filter(u => {
    const matchTab = isPending ? u.status === 'pending' : (u.status === 'active' || u.status === 'locked');
    const matchDept = deptVal === 'all' || u.dept === deptVal;
    const matchStatus = isPending || statusVal === 'all' || u.status === statusVal;
    const matchQuery = !query ||
      u.name.toLowerCase().includes(query) ||
      u.code.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query);
    return matchTab && matchDept && matchStatus && matchQuery;
  });

  const countBadge = document.getElementById('teacherCountBadge');
  if (countBadge) countBadge.innerText = isPending ? `${filtered.length} chờ duyệt` : `${filtered.length} giảng viên`;

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / currentTeacherPageSize));
  if (currentTeacherPage > totalPages) currentTeacherPage = totalPages;
  if (currentTeacherPage < 1) currentTeacherPage = 1;

  const startIdx = (currentTeacherPage - 1) * currentTeacherPageSize;
  const endIdx = Math.min(startIdx + currentTeacherPageSize, totalItems);
  const pageItems = filtered.slice(startIdx, endIdx);

  const infoEl = document.getElementById('teacherPaginationInfo');
  if (infoEl) {
    infoEl.innerText = totalItems === 0 ? 'Hiển thị 0–0 trên tổng số 0 giảng viên' : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalItems} giảng viên`;
  }
  const pgEl = document.getElementById('teacherPaginationControls');
  if (pgEl) pgEl.innerHTML = renderPaginationControlsHTML(currentTeacherPage, totalPages, 'goToTeacherPage');

  if (totalItems === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center py-5 text-muted"><i class="bi bi-person-workspace fs-3 d-block mb-2"></i>Không có giảng viên nào phù hợp.</td></tr>';
    return;
  }

  tbody.innerHTML = pageItems.map(u => {
    const initials = getUserInitials(u.name);
    const deanBadge = u.role === 'DEAN'
      ? ' <span class="badge bg-info-subtle text-info border border-info-subtle ms-1" style="font-size:10px;">Trưởng khoa</span>'
      : '';
    let actions = '';
    if (isPending) {
      actions = `
        <button type="button" class="btn btn-sm btn-user-approve me-1" title="Duyệt" onclick="event.stopPropagation(); approveUser('${u.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt</button>
        <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); openUserDetail('${u.id}')"><i class="bi bi-eye"></i></button>
        <button type="button" class="btn btn-sm btn-light text-danger" title="Từ chối / Xóa" onclick="event.stopPropagation(); rejectUser('${u.id}')"><i class="bi bi-trash3"></i></button>
      `;
    } else {
      const lockBtn = u.status === 'locked'
        ? `<button type="button" class="btn btn-sm btn-light text-danger me-1" title="Đang khóa — Mở khóa" onclick="event.stopPropagation(); toggleUserLock('${u.id}')"><i class="bi bi-lock-fill"></i></button>`
        : `<button type="button" class="btn btn-sm btn-light text-success me-1" title="Đang mở — Khóa" onclick="event.stopPropagation(); toggleUserLock('${u.id}')"><i class="bi bi-unlock-fill"></i></button>`;
      actions = `
        <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); openUserDetail('${u.id}')"><i class="bi bi-eye"></i></button>
        <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa" onclick="event.stopPropagation(); openEditTeacherModal('${u.id}')"><i class="bi bi-pencil-square"></i></button>
        ${lockBtn}
        <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa" onclick="event.stopPropagation(); deleteUserRecord('${u.id}', 'giảng viên')"><i class="bi bi-trash3"></i></button>
      `;
    }

    return `
      <tr class="user-row-clickable" onclick="openUserDetail('${u.id}')">
        <td class="text-nowrap"><strong>${u.code}</strong></td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <div class="avatar-sm ${u.avatarBg || 'bg-warning text-dark'} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:34px;height:34px;font-size:11px;font-weight:700">${initials}</div>
            <div class="min-w-0">
              <div class="fw-bold text-dark text-nowrap">${u.name}${deanBadge}</div>
              <div class="text-muted text-truncate" style="font-size:12px;">${u.email || '—'}</div>
            </div>
          </div>
        </td>
        <td class="small text-secondary text-nowrap">${u.dept || '—'}</td>
        <td class="text-nowrap">${getUserStatusBadge(u.status)}</td>
        <td class="text-end text-nowrap">${actions}</td>
      </tr>
    `;
  }).join('');
}

window.openEditTeacherModal = function(id) {
  const u = usersData.find(x => x.id === id);
  const modalEl = document.getElementById('teacherFormModal');
  if (!u || !modalEl) return;
  editingTeacherId = id;
  const deg = u.degree || extractTeacherDegree(u.name);
  const cleanName = u.name.replace(/^(GS\.TS\.|PGS\.TS\.|TS\.|ThS\.|CN\.)\s*/i, '').trim();
  document.getElementById('teacherFormModalTitle').innerText = `Chỉnh sửa Giảng viên (${u.code})`;
  document.getElementById('tchCodeInput').value = u.code;
  document.getElementById('tchDegreeSelect').value = deg;
  document.getElementById('tchNameInput').value = cleanName;
  document.getElementById('tchEmailInput').value = u.email;
  document.getElementById('tchPhoneInput').value = u.phone || '';
  document.getElementById('tchDeptSelect').innerHTML = getDepartmentOptionsHTML(u.dept);
  const posEl = document.getElementById('tchPositionSelect');
  if (posEl) posEl.value = u.role === 'DEAN' ? 'DEAN' : 'TEACHER';
  document.getElementById('tchStatusSelect').value = u.status === 'locked' ? 'locked' : 'active';
  document.querySelectorAll('#formTeacher .is-invalid').forEach(e => e.classList.remove('is-invalid'));
  document.querySelectorAll('#formTeacher .field-error-msg').forEach(e => e.classList.add('d-none'));
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
};

function assignDepartmentHead(deptName, newHeadName, targetUserId = null) {
  if (typeof departmentsData === 'undefined') return;
  const deptObj = departmentsData.find(d => d.name === deptName);

  // Hạ chức vụ bất kỳ Trưởng khoa cũ nào của khoa này
  usersData.forEach(u => {
    const isTarget = targetUserId ? (u.id === targetUserId) : (u.name === newHeadName);
    if (u.role === 'DEAN' && u.dept === deptName && !isTarget) {
      u.role = 'TEACHER';
    }
  });

  if (newHeadName) {
    const targetUser = targetUserId
      ? usersData.find(u => u.id === targetUserId)
      : usersData.find(u => u.name === newHeadName && (u.role === 'TEACHER' || u.role === 'DEAN'));
    if (targetUser && targetUser.status === 'active') {
      // Nếu giảng viên này từng làm Trưởng khoa ở khoa khác, xóa ở khoa cũ
      departmentsData.forEach(d => {
        if (d.name !== deptName && d.headTeacher === targetUser.name) {
          d.headTeacher = '';
        }
      });
      targetUser.role = 'DEAN';
      targetUser.dept = deptName;
    }
  }

  if (deptObj) {
    deptObj.headTeacher = newHeadName || '';
  }
}

window.deleteUserRecord = function(id, label) {
  const u = usersData.find(x => x.id === id);
  if (!u) return;
  getSwalBootstrap().fire({
    title: `Xóa ${label}?`,
    text: `Xác nhận xóa "${u.name}" (${u.code}) khỏi hệ thống?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Xóa ngay',
    cancelButtonText: 'Hủy',
    reverseButtons: true
  }).then((res) => {
    if (res.isConfirmed) {
      if (u.role === 'DEAN' && typeof departmentsData !== 'undefined') {
        departmentsData.forEach(d => {
          if (d.name === u.dept && d.headTeacher === u.name) {
            d.headTeacher = '';
          }
        });
      }
      usersData = usersData.filter(x => x.id !== id);
      syncMockDataWithDepartmentsAndSubjects();
      renderStudentsSection();
      renderTeachersSection();
      renderDepartmentsTable();
      updateDashboardKPIs();
      showToast(`Đã xóa ${label} "${u.name}"!`);
    }
  });
};

// ---------------- DEPARTMENTS ----------------
function renderDepartmentsTable() {
  const tbody = document.getElementById('departmentTableBody');
  if (!tbody) return;

  const query = (document.getElementById('deptSearchInput')?.value || '').trim().toLowerCase();
  const filtered = departmentsData.filter(d => {
    if (!query) return true;
    return d.code.toLowerCase().includes(query) ||
      d.name.toLowerCase().includes(query) ||
      (d.headTeacher && d.headTeacher.toLowerCase().includes(query));
  });

  const countBadge = document.getElementById('deptCountBadge');
  if (countBadge) countBadge.innerText = `${filtered.length} khoa`;

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center py-5 text-muted"><i class="bi bi-building fs-3 d-block mb-2"></i>Không tìm thấy khoa/viện nào.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(d => {
    const teacherCount = usersData.filter(u => (u.role === 'TEACHER' || u.role === 'DEAN') && u.dept === d.name).length;
    const studentCount = usersData.filter(u => u.role === 'STUDENT' && u.dept === d.name).length;
    const statusBadge = d.status === 'active'
      ? '<span class="badge bg-success-subtle text-success border border-success-subtle">Đang hoạt động</span>'
      : '<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle">Tạm ngưng</span>';

    return `
      <tr>
        <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-bold px-2 py-1">${d.code}</span></td>
        <td><div class="fw-bold text-dark">${d.name}</div></td>
        <td><span class="fw-semibold text-dark">${d.headTeacher || 'Chưa phân công'}</span></td>
        <td class="text-center"><span class="badge bg-light text-dark border">${teacherCount} GV</span></td>
        <td class="text-center"><span class="badge bg-info-subtle text-info border border-info-subtle">${studentCount} SV</span></td>
        <td>${statusBadge}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết" onclick="openDepartmentDetail('${d.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa" onclick="openEditDepartmentModal('${d.id}')"><i class="bi bi-pencil-square me-1"></i>Sửa</button>
          <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa" onclick="deleteDepartment('${d.id}')"><i class="bi bi-trash3"></i></button>
        </td>
      </tr>
    `;
  }).join('');
}

window.openDepartmentDetail = function(id) {
  const d = departmentsData.find(x => x.id === id);
  const modalEl = document.getElementById('departmentDetailModal');
  if (!d || !modalEl) return;

  const teachers = usersData.filter(u => (u.role === 'TEACHER' || u.role === 'DEAN') && u.dept === d.name);
  const students = usersData.filter(u => u.role === 'STUDENT' && u.dept === d.name);

  document.getElementById('deptDetailCodeBadge').innerText = d.code;
  document.getElementById('deptDetailNameTitle').innerText = d.name;
  document.getElementById('deptDetailHeadSubtitle').innerText = `Trưởng khoa phụ trách: ${d.headTeacher || 'Chưa phân công'}`;
  document.getElementById('deptDetailTeacherCount').innerText = teachers.length;
  document.getElementById('deptDetailStudentCount').innerText = students.length;

  document.getElementById('deptDetailTeacherList').innerHTML = teachers.length === 0
    ? '<div class="text-center py-3 text-muted small">Chưa có giảng viên thuộc khoa này.</div>'
    : teachers.map(t => `<div class="d-flex justify-content-between align-items-center py-1 px-2 border-bottom small"><div><strong>${t.name}</strong><div class="text-muted" style="font-size:11px;">${t.code} • ${t.email}</div></div>${getUserStatusBadge(t.status)}</div>`).join('');

  document.getElementById('deptDetailStudentList').innerHTML = students.length === 0
    ? '<div class="text-center py-3 text-muted small">Chưa có sinh viên thuộc khoa này.</div>'
    : students.map(s => `<div class="d-flex justify-content-between align-items-center py-1 px-2 border-bottom small"><div><strong>${s.name}</strong><div class="text-muted" style="font-size:11px;">${s.code} • ${s.studentClass || '—'}</div></div>${getUserStatusBadge(s.status)}</div>`).join('');

  bootstrap.Modal.getOrCreateInstance(modalEl).show();
};

window.openEditDepartmentModal = function(id) {
  const d = departmentsData.find(x => x.id === id);
  const modalEl = document.getElementById('departmentFormModal');
  if (!d || !modalEl) return;
  editingDepartmentId = id;
  document.getElementById('deptFormModalTitle').innerText = `Chỉnh sửa Khoa (${d.code})`;
  document.getElementById('deptCodeInput').value = d.code;
  document.getElementById('deptNameInput').value = d.name;
  const teachers = getSystemTeachersList();
  const headEl = document.getElementById('deptHeadSelect');
  headEl.innerHTML = '<option value="">-- Chưa phân công --</option>' + teachers.map(t => `<option value="${t}">${t}</option>`).join('');
  if (d.headTeacher && !teachers.includes(d.headTeacher)) headEl.add(new Option(d.headTeacher, d.headTeacher));
  headEl.value = d.headTeacher || '';
  document.getElementById('deptStatusSelect').value = d.status || 'active';
  document.querySelectorAll('#formDepartment .is-invalid').forEach(e => e.classList.remove('is-invalid'));
  document.querySelectorAll('#formDepartment .field-error-msg').forEach(e => e.classList.add('d-none'));
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
};

window.deleteDepartment = function(id) {
  const d = departmentsData.find(x => x.id === id);
  if (!d) return;
  getSwalBootstrap().fire({
    title: 'Xóa Khoa / Viện?',
    text: `Xác nhận xóa "${d.name}" (${d.code})?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Xóa ngay',
    cancelButtonText: 'Hủy',
    reverseButtons: true
  }).then((res) => {
    if (res.isConfirmed) {
      departmentsData = departmentsData.filter(x => x.id !== id);
      syncMockDataWithDepartmentsAndSubjects();
      renderDepartmentsTable();
      updateDashboardKPIs();
      showToast(`Đã xóa "${d.name}"!`);
    }
  });
};

// ---------------- SUBJECTS ----------------
function renderSubjectsTable() {
  const tbody = document.getElementById('subjectsTableBody');
  const countBadge = document.getElementById('subjectCountBadge');
  if (!tbody) return;

  if (countBadge) countBadge.innerText = subjectsData.length;

  const query = (document.getElementById('subjectSearchInput')?.value || '').trim().toLowerCase();
  const deptVal = document.getElementById('subjectDeptFilter')?.value || 'all';

  const filtered = subjectsData.filter(sb => {
    const matchDept = deptVal === 'all' || sb.dept === deptVal;
    const matchQuery = !query || sb.code.toLowerCase().includes(query) || sb.name.toLowerCase().includes(query);
    return matchDept && matchQuery;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center py-5 text-muted"><i class="bi bi-book fs-3 d-block mb-2"></i>Không có môn học nào phù hợp.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(sb => `
    <tr>
      <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-bold px-2 py-1">${sb.code}</span></td>
      <td><div class="fw-bold text-dark">${sb.name}</div></td>
      <td class="text-center"><span class="badge bg-light text-dark border">${sb.credits} TC</span></td>
      <td class="small text-secondary">${sb.dept}</td>
      <td class="text-end text-nowrap">
        <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa môn học" onclick="openEditSubjectModal('${sb.id}')"><i class="bi bi-pencil-square me-1"></i>Sửa</button>
        <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa môn học" onclick="deleteSubject('${sb.id}')"><i class="bi bi-trash3 me-1"></i>Xóa</button>
      </td>
    </tr>
  `).join('');
}

window.openEditSubjectModal = function(id) {
  const sb = subjectsData.find(x => x.id === id);
  const modalEl = document.getElementById('subjectFormModal');
  if (!sb || !modalEl) return;
  editingSubjectId = id;
  document.getElementById('subjectFormModalTitle').innerText = `Chỉnh sửa Môn học (${sb.code})`;
  document.getElementById('subjCodeInput').value = sb.code;
  document.getElementById('subjNameInput').value = sb.name;
  document.getElementById('subjCreditsInput').value = sb.credits;
  document.getElementById('subjDeptSelect').innerHTML = getDepartmentOptionsHTML(sb.dept);
  document.querySelectorAll('#formSubject .is-invalid').forEach(e => e.classList.remove('is-invalid'));
  document.querySelectorAll('#formSubject .field-error-msg').forEach(e => e.classList.add('d-none'));
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
};

window.deleteSubject = function(id) {
  const sb = subjectsData.find(x => x.id === id);
  if (!sb) return;
  getSwalBootstrap().fire({
    title: 'Xóa môn học?',
    text: `Xác nhận xóa môn "${sb.code} — ${sb.name}"?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Xóa ngay',
    cancelButtonText: 'Hủy',
    reverseButtons: true
  }).then((res) => {
    if (res.isConfirmed) {
      subjectsData = subjectsData.filter(x => x.id !== id);
      syncMockDataWithDepartmentsAndSubjects();
      renderSubjectsTable();
      updateDashboardKPIs();
      showToast(`Đã xóa môn học "${sb.name}"!`);
    }
  });
};

function switchCoursesClassesTab(tab) {
  currentCoursesClassesTab = tab;
  const isClasses = tab === 'classes';
  document.querySelectorAll('#coursesClassesTabNav [data-cc-main-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.ccMainTab === tab);
  });
  document.getElementById('subjectsToolbar')?.classList.toggle('d-none', isClasses);
  document.getElementById('subjectsToolbar')?.classList.toggle('d-flex', !isClasses);
  document.getElementById('classesToolbar')?.classList.toggle('d-none', !isClasses);
  document.getElementById('classesToolbar')?.classList.toggle('d-flex', isClasses);
  document.getElementById('subjectsTabView')?.classList.toggle('d-none', isClasses);
  document.getElementById('classesTabView')?.classList.toggle('d-none', !isClasses);
}

function initTrainingManagementModules() {
  syncMockDataWithDepartmentsAndSubjects();

  // Students events
  document.querySelectorAll('#studentTabNav [data-stu-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentStudentTab = btn.dataset.stuTab;
      currentStudentPage = 1;
      renderStudentsSection();
    });
  });
  ['studentSearchInput', 'studentDeptFilter', 'studentStatusFilter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(id === 'studentSearchInput' ? 'input' : 'change', () => { currentStudentPage = 1; renderStudentsSection(); });
  });
  document.getElementById('studentPageSizeSelect')?.addEventListener('change', (e) => {
    currentStudentPageSize = parseInt(e.target.value, 10) || 5;
    currentStudentPage = 1;
    renderStudentsSection();
  });
  document.getElementById('btnOpenAddStudentModal')?.addEventListener('click', () => {
    editingStudentId = null;
    document.getElementById('studentFormModalTitle').innerText = 'Thêm Sinh viên mới';
    document.getElementById('formStudent').reset();
    document.getElementById('stuDeptSelect').innerHTML = getDepartmentOptionsHTML();
    document.querySelectorAll('#formStudent .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formStudent .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(document.getElementById('studentFormModal')).show();
  });
  document.getElementById('formStudent')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const codeEl = document.getElementById('stuCodeInput');
    const nameEl = document.getElementById('stuNameInput');
    const emailEl = document.getElementById('stuEmailInput');
    const classEl = document.getElementById('stuClassInput');
    let hasErr = false;
    [[codeEl, 'errorStuCode'], [nameEl, 'errorStuName'], [emailEl, 'errorStuEmail'], [classEl, 'errorStuClass']].forEach(([el, eid]) => {
      const err = document.getElementById(eid);
      if (!el.value.trim()) { el.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
      else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
    });
    if (hasErr) return;

    const payload = {
      id: editingStudentId || ('USR_' + Date.now()),
      code: codeEl.value.trim(),
      name: nameEl.value.trim(),
      phone: document.getElementById('stuPhoneInput').value.trim(),
      email: emailEl.value.trim(),
      role: 'STUDENT',
      studentClass: classEl.value.trim(),
      dept: document.getElementById('stuDeptSelect').value,
      status: document.getElementById('stuStatusSelect').value,
      avatarBg: 'bg-primary text-white'
    };
    if (editingStudentId) {
      const idx = usersData.findIndex(x => x.id === editingStudentId);
      if (idx !== -1) usersData[idx] = { ...usersData[idx], ...payload };
    } else {
      usersData.unshift(payload);
    }
    syncMockDataWithDepartmentsAndSubjects();
    renderStudentsSection();
    renderDepartmentsTable();
    updateDashboardKPIs();
    bootstrap.Modal.getInstance(document.getElementById('studentFormModal'))?.hide();
    showToast(editingStudentId ? 'Đã cập nhật thông tin sinh viên!' : 'Đã thêm sinh viên mới!');
  });

  // Teachers events
  document.querySelectorAll('#teacherTabNav [data-tch-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentTeacherTab = btn.dataset.tchTab;
      currentTeacherPage = 1;
      renderTeachersSection();
    });
  });
  ['teacherSearchInput', 'teacherDeptFilter', 'teacherStatusFilter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(id === 'teacherSearchInput' ? 'input' : 'change', () => { currentTeacherPage = 1; renderTeachersSection(); });
  });
  document.getElementById('teacherPageSizeSelect')?.addEventListener('change', (e) => {
    currentTeacherPageSize = parseInt(e.target.value, 10) || 5;
    currentTeacherPage = 1;
    renderTeachersSection();
  });
  document.getElementById('btnOpenAddTeacherModal')?.addEventListener('click', () => {
    editingTeacherId = null;
    document.getElementById('teacherFormModalTitle').innerText = 'Thêm Giảng viên mới';
    document.getElementById('formTeacher').reset();
    document.getElementById('tchDeptSelect').innerHTML = getDepartmentOptionsHTML();
    document.querySelectorAll('#formTeacher .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formTeacher .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(document.getElementById('teacherFormModal')).show();
  });
  document.getElementById('formTeacher')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const codeEl = document.getElementById('tchCodeInput');
    const nameEl = document.getElementById('tchNameInput');
    const emailEl = document.getElementById('tchEmailInput');
    const posEl = document.getElementById('tchPositionSelect');
    const statusEl = document.getElementById('tchStatusSelect');
    const deptEl = document.getElementById('tchDeptSelect');

    let hasErr = false;
    [[codeEl, 'errorTchCode'], [nameEl, 'errorTchName'], [emailEl, 'errorTchEmail']].forEach(([el, eid]) => {
      const err = document.getElementById(eid);
      if (!el.value.trim()) { el.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
      else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
    });

    const desiredPosition = posEl ? posEl.value : 'TEACHER';
    const desiredStatus = statusEl ? statusEl.value : 'active';
    const targetDept = deptEl ? deptEl.value : '';
    const errPosEl = document.getElementById('errorTchPosition');

    if (desiredPosition === 'DEAN' && desiredStatus !== 'active') {
      if (posEl) posEl.classList.add('is-invalid');
      if (errPosEl) errPosEl.classList.remove('d-none');
      hasErr = true;
    } else {
      if (posEl) posEl.classList.remove('is-invalid');
      if (errPosEl) errPosEl.classList.add('d-none');
    }
    if (hasErr) return;

    const deg = document.getElementById('tchDegreeSelect').value;
    const rawName = nameEl.value.trim();
    const fullName = rawName.startsWith(deg) ? rawName : `${deg} ${rawName}`;

    const applyTeacherSave = () => {
      const existingUser = editingTeacherId ? usersData.find(x => x.id === editingTeacherId) : null;
      const oldDept = existingUser ? existingUser.dept : '';
      const oldName = existingUser ? existingUser.name : '';
      const wasDean = existingUser ? existingUser.role === 'DEAN' : false;

      const payload = {
        id: editingTeacherId || ('USR_' + Date.now()),
        code: codeEl.value.trim(),
        name: fullName,
        degree: deg,
        phone: document.getElementById('tchPhoneInput').value.trim(),
        email: emailEl.value.trim(),
        role: desiredPosition,
        studentClass: '',
        dept: targetDept,
        status: desiredStatus,
        avatarBg: desiredPosition === 'DEAN' ? 'bg-dark text-white' : 'bg-warning text-dark'
      };

      if (editingTeacherId) {
        const idx = usersData.findIndex(x => x.id === editingTeacherId);
        if (idx !== -1) usersData[idx] = { ...usersData[idx], ...payload };
      } else {
        usersData.unshift(payload);
      }

      // Nếu từng là Trưởng khoa ở khoa cũ và nay đổi khoa hoặc hạ xuống Giảng viên -> xóa tên ở khoa cũ
      if (wasDean && (oldDept !== targetDept || desiredPosition !== 'DEAN')) {
        const oldDeptObj = departmentsData.find(d => d.name === oldDept);
        if (oldDeptObj && oldDeptObj.headTeacher === oldName) {
          oldDeptObj.headTeacher = '';
        }
      }

      // Nếu chọn làm Trưởng khoa -> đồng bộ 2 chiều, hạ Trưởng khoa cũ của khoa đó
      if (desiredPosition === 'DEAN') {
        assignDepartmentHead(targetDept, fullName, payload.id);
      }

      syncMockDataWithDepartmentsAndSubjects();
      renderTeachersSection();
      renderDepartmentsTable();
      updateDashboardKPIs();
      bootstrap.Modal.getInstance(document.getElementById('teacherFormModal'))?.hide();
      showToast(editingTeacherId ? 'Đã cập nhật giảng viên!' : 'Đã thêm giảng viên mới!');
    };

    const existingDeptDean = desiredPosition === 'DEAN'
      ? usersData.find(u => u.role === 'DEAN' && u.dept === targetDept && u.id !== editingTeacherId)
      : null;

    if (existingDeptDean) {
      getSwalBootstrap().fire({
        title: 'Thay đổi Trưởng khoa?',
        text: `${targetDept} hiện đang có Trưởng khoa là "${existingDeptDean.name}". Xác nhận chuyển "${existingDeptDean.name}" về chức vụ Giảng viên và bổ nhiệm "${fullName}" làm Trưởng khoa?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Đồng ý, bổ nhiệm',
        cancelButtonText: 'Hủy',
        reverseButtons: true
      }).then((res) => {
        if (res.isConfirmed) applyTeacherSave();
      });
    } else {
      applyTeacherSave();
    }
  });

  // Departments events
  document.getElementById('deptSearchInput')?.addEventListener('input', renderDepartmentsTable);
  document.getElementById('btnOpenAddDeptModal')?.addEventListener('click', () => {
    editingDepartmentId = null;
    document.getElementById('deptFormModalTitle').innerText = 'Thêm Khoa / Viện mới';
    document.getElementById('formDepartment').reset();
    const teachers = getSystemTeachersList();
    document.getElementById('deptHeadSelect').innerHTML = '<option value="">-- Chưa phân công --</option>' + teachers.map(t => `<option value="${t}">${t}</option>`).join('');
    document.querySelectorAll('#formDepartment .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formDepartment .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(document.getElementById('departmentFormModal')).show();
  });
  document.getElementById('formDepartment')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const codeEl = document.getElementById('deptCodeInput');
    const nameEl = document.getElementById('deptNameInput');
    let hasErr = false;
    [[codeEl, 'errorDeptCode'], [nameEl, 'errorDeptName']].forEach(([el, eid]) => {
      const err = document.getElementById(eid);
      if (!el.value.trim()) { el.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
      else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
    });
    if (hasErr) return;

    const oldName = editingDepartmentId ? (departmentsData.find(x => x.id === editingDepartmentId)?.name || '') : '';
    const newName = nameEl.value.trim();
    const payload = {
      id: editingDepartmentId || codeEl.value.trim().toLowerCase().replace(/[^a-z0-9]/g, ''),
      code: codeEl.value.trim().toUpperCase(),
      name: newName,
      headTeacher: document.getElementById('deptHeadSelect').value,
      status: document.getElementById('deptStatusSelect').value
    };
    if (editingDepartmentId) {
      const idx = departmentsData.findIndex(x => x.id === editingDepartmentId);
      if (idx !== -1) departmentsData[idx] = payload;
      if (oldName && oldName !== newName) {
        usersData.forEach(u => { if (u.dept === oldName) u.dept = newName; });
        subjectsData.forEach(s => { if (s.dept === oldName) s.dept = newName; });
        courseClassesData.forEach(cc => { if (cc.dept === oldName) cc.dept = newName; });
      }
    } else {
      departmentsData.push(payload);
    }
    assignDepartmentHead(newName, payload.headTeacher);
    syncMockDataWithDepartmentsAndSubjects();
    renderDepartmentsTable();
    renderStudentsSection();
    renderTeachersSection();
    renderSubjectsTable();
    renderCourseClassesTable();
    updateDashboardKPIs();
    bootstrap.Modal.getInstance(document.getElementById('departmentFormModal'))?.hide();
    showToast(editingDepartmentId ? 'Đã cập nhật Khoa / Viện!' : 'Đã thêm Khoa / Viện mới!');
  });

  // Subjects & Courses-Classes Tab events
  document.querySelectorAll('#coursesClassesTabNav [data-cc-main-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchCoursesClassesTab(btn.dataset.ccMainTab));
  });
  document.getElementById('subjectSearchInput')?.addEventListener('input', renderSubjectsTable);
  document.getElementById('subjectDeptFilter')?.addEventListener('change', renderSubjectsTable);
  document.getElementById('btnOpenAddSubjectModal')?.addEventListener('click', () => {
    editingSubjectId = null;
    document.getElementById('subjectFormModalTitle').innerText = 'Thêm Môn học mới';
    document.getElementById('formSubject').reset();
    document.getElementById('subjCreditsInput').value = 3;
    document.getElementById('subjDeptSelect').innerHTML = getDepartmentOptionsHTML();
    document.querySelectorAll('#formSubject .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formSubject .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(document.getElementById('subjectFormModal')).show();
  });
  document.getElementById('formSubject')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const codeEl = document.getElementById('subjCodeInput');
    const nameEl = document.getElementById('subjNameInput');
    let hasErr = false;
    [[codeEl, 'errorSubjCode'], [nameEl, 'errorSubjName']].forEach(([el, eid]) => {
      const err = document.getElementById(eid);
      if (!el.value.trim()) { el.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
      else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
    });
    if (hasErr) return;

    const payload = {
      id: editingSubjectId || ('SUBJ_' + Date.now()),
      code: codeEl.value.trim().toUpperCase(),
      name: nameEl.value.trim(),
      credits: parseInt(document.getElementById('subjCreditsInput').value, 10) || 3,
      dept: document.getElementById('subjDeptSelect').value
    };
    if (editingSubjectId) {
      const idx = subjectsData.findIndex(x => x.id === editingSubjectId);
      if (idx !== -1) subjectsData[idx] = payload;
    } else {
      subjectsData.unshift(payload);
    }
    syncMockDataWithDepartmentsAndSubjects();
    renderSubjectsTable();
    updateDashboardKPIs();
    bootstrap.Modal.getInstance(document.getElementById('subjectFormModal'))?.hide();
    showToast(editingSubjectId ? 'Đã cập nhật môn học!' : 'Đã thêm môn học mới!');
  });

  renderStudentsSection();
  renderTeachersSection();
  renderDepartmentsTable();
  renderSubjectsTable();
  switchCoursesClassesTab('subjects');
  updateDashboardKPIs();
}
