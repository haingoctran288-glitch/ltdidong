(function () {
  const QR_INTERVAL_SECONDS = 5;

  let overviewData = {
    todayIso: '',
    todayFormatted: '',
    courseClasses: []
  };
  let adminClasses = [];
  let selectedCourseClassId = null;
  let selectedSessionKey = null;
  let currentMode = 'daily';
  let currentPage = 1;
  let pageSize = 8;
  let searchQuery = '';
  let classFilter = 'ALL';
  let isTableExpanded = false;

  let isQrSessionActive = false;
  let qrSecondsLeft = QR_INTERVAL_SECONDS;
  let qrCountdownTimer = null;
  let isQrRotating = false;
  let currentQrToken = '';
  let qrZoomModalInstance = null;

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatShortDate(isoDate) {
    if (!isoDate) return '--/--';
    const parts = String(isoDate).split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}`;
  }

  function formatFullDate(isoDate) {
    if (!isoDate) return '--/--/----';
    const parts = String(isoDate).split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function getSelectedCourseClass() {
    return (overviewData.courseClasses || []).find(c => String(c.id) === String(selectedCourseClassId)) || null;
  }

  function getSelectedSession() {
    const cc = getSelectedCourseClass();
    if (!cc || !Array.isArray(cc.sessions) || cc.sessions.length === 0) return null;
    return cc.sessions.find(s => s.sessionKey === selectedSessionKey) || cc.sessions[0];
  }

  function isSessionConducted(session) {
    if (!session) return false;
    return session.timeStatus === 'past' || session.timeStatus === 'today_ended' || session.timeStatus === 'ongoing';
  }

  function pickDefaultSessionKey(sessions) {
    if (!Array.isArray(sessions) || sessions.length === 0) return null;
    const ongoing = sessions.find(s => s.timeStatus === 'ongoing');
    if (ongoing) return ongoing.sessionKey;
    const todayUpcoming = sessions.find(s => s.timeStatus === 'today_upcoming');
    if (todayUpcoming) return todayUpcoming.sessionKey;
    const todayEnded = [...sessions].reverse().find(s => s.timeStatus === 'today_ended');
    if (todayEnded) return todayEnded.sessionKey;
    const past = [...sessions].reverse().find(s => s.timeStatus === 'past');
    if (past) return past.sessionKey;
    return sessions[0].sessionKey;
  }

  function stopQrCountdownOnly() {
    if (qrCountdownTimer) {
      clearInterval(qrCountdownTimer);
      qrCountdownTimer = null;
    }
    isQrSessionActive = false;
    qrSecondsLeft = QR_INTERVAL_SECONDS;
  }

  async function stopActiveQrOnServer(session) {
    if (!session || !session.id || !session.qrActive) return;
    try {
      await window.UniAuth.authFetch(`/admin/attendance/sessions/${session.id}/stop-qr`, {
        method: 'POST'
      });
      session.qrActive = false;
    } catch (e) {
      // Ignore cleanup errors on switch
    }
  }

  function renderQrCanvasTo(containerId, token, size) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = '';
    if (!token || typeof QRCode === 'undefined') return;
    new QRCode(el, {
      text: token,
      width: size,
      height: size,
      colorDark: '#0f172a',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.M
    });
  }

  function getZoomQrSize() {
    return Math.min(340, Math.max(260, Math.floor(Math.min(window.innerWidth * 0.65, window.innerHeight * 0.42))));
  }

  function updateQrCanvases(token) {
    currentQrToken = token || '';
    renderQrCanvasTo('qrcode-display', currentQrToken, 196);
    const zoomEl = document.getElementById('qrcode-zoom-display');
    if (zoomEl) {
      renderQrCanvasTo('qrcode-zoom-display', currentQrToken, getZoomQrSize());
    }
  }

  function syncZoomModalInfo(cc, session) {
    const titleEl = document.getElementById('qrZoomCourseTitle');
    const metaEl = document.getElementById('qrZoomCourseMeta');
    const dateBadgeEl = document.getElementById('qrZoomDateBadge');
    const statusTextEl = document.getElementById('qrZoomStatusText');
    const timerTextEl = document.getElementById('qrZoomTimerText');
    const progressEl = document.getElementById('qrZoomProgressBar');

    if (titleEl) {
      titleEl.textContent = cc ? cc.subjectName : 'Mã QR Điểm danh';
    }
    if (metaEl) {
      metaEl.textContent = cc && session
        ? `Phòng ${session.room || '—'} • Lớp ${cc.code} • GV: ${cc.lecturerName}`
        : '--';
    }
    if (dateBadgeEl && session) {
      dateBadgeEl.textContent = `Ngày ${formatFullDate(session.sessionDate)} • Tiết ${session.fromPeriod}–${session.toPeriod}`;
    }
    if (statusTextEl) {
      statusTextEl.textContent = isQrSessionActive ? 'Đang mở điểm danh' : 'Đang tạm dừng';
    }
    if (timerTextEl) {
      timerTextEl.textContent = isQrSessionActive ? `Còn ${qrSecondsLeft}s` : 'Đã tạm dừng';
    }
    if (progressEl) {
      const pct = isQrSessionActive ? Math.max(0, Math.min(100, (qrSecondsLeft / QR_INTERVAL_SECONDS) * 100)) : 0;
      progressEl.style.width = `${pct}%`;
    }
  }

  function renderQrPanel() {
    const cc = getSelectedCourseClass();
    const session = getSelectedSession();

    const badgeEl = document.getElementById('qr-session-badge');
    const pulseDot = document.getElementById('qr-pulse-dot');
    const statusTextEl = document.getElementById('qr-session-status-text');
    const dateBadgeEl = document.getElementById('qr-course-date-badge');
    const titleEl = document.getElementById('qr-course-title');
    const metaEl = document.getElementById('qr-course-meta');
    const lockedOverlay = document.getElementById('qrLockedOverlay');
    const lockedText = document.getElementById('qrLockedText');
    const countdownText = document.getElementById('qr-countdown-text');
    const progressBar = document.getElementById('qr-progress-bar');
    const toggleBtn = document.getElementById('btn-toggle-qr-session');
    const refreshBtn = document.getElementById('btn-refresh-qr');
    const zoomBtn = document.getElementById('btn-zoom-qr');
    const noticeEl = document.getElementById('qrSessionNotice');

    if (!cc || !session) {
      titleEl.textContent = 'Chưa có buổi học';
      metaEl.textContent = '--';
      dateBadgeEl.textContent = '--';
      lockedOverlay.classList.remove('d-none');
      lockedOverlay.classList.add('d-flex');
      lockedText.textContent = 'Chưa có lịch học cho lớp học phần này';
      toggleBtn.disabled = true;
      refreshBtn.disabled = true;
      zoomBtn.classList.add('d-none');
      return;
    }

    titleEl.textContent = cc.subjectName;
    metaEl.textContent = `Phòng ${session.room || '—'} • Lớp ${cc.code} • GV: ${cc.lecturerName}`;
    dateBadgeEl.textContent = `${formatFullDate(session.sessionDate)} • T${session.fromPeriod}–${session.toPeriod}`;

    const ts = session.timeStatus;
    if (ts !== 'ongoing') {
      lockedOverlay.classList.remove('d-none');
      lockedOverlay.classList.add('d-flex');
      badgeEl.className = 'badge rounded-pill bg-secondary bg-opacity-10 text-secondary px-3 py-2 d-inline-flex align-items-center gap-2 text-nowrap';
      pulseDot.style.background = '#94a3b8';

      if (ts === 'future') {
        statusTextEl.textContent = 'CHƯA DIỄN RA • KHÓA QR';
        lockedText.textContent = 'Buổi học chưa diễn ra — Khóa tạo mã QR';
        countdownText.textContent = 'Đã khóa';
        noticeEl.textContent = 'Buổi học chưa tới ngày — Không thể mở mã QR hoặc điểm danh.';
      } else if (ts === 'today_upcoming') {
        statusTextEl.textContent = 'CHƯA TỚI GIỜ • KHÓA QR';
        lockedText.textContent = `Chưa tới giờ học (${session.startTime}–${session.endTime}) — Khóa tạo mã QR`;
        countdownText.textContent = 'Chờ tới giờ';
        noticeEl.textContent = `Ca học hôm nay bắt đầu lúc ${session.startTime}.`;
      } else if (ts === 'today_ended') {
        statusTextEl.textContent = 'ĐÃ KẾT THÚC • ĐÓNG QR';
        lockedText.textContent = `Đã hết giờ học (${session.startTime}–${session.endTime}) — Chỉ sửa điểm danh tay`;
        countdownText.textContent = 'Đã kết thúc';
        noticeEl.textContent = 'Ca học hôm nay đã kết thúc — Chỉ xem hoặc sửa điểm danh tay trên bảng.';
      } else {
        statusTextEl.textContent = 'BUỔI ĐÃ DIỄN RA • ĐÓNG QR';
        lockedText.textContent = 'Buổi học đã diễn ra — Chỉ sửa điểm danh tay';
        countdownText.textContent = 'Đã kết thúc';
        noticeEl.textContent = 'Buổi học đã qua — Chỉ xem hoặc sửa điểm danh tay trên bảng.';
      }

      progressBar.style.width = '0%';
      toggleBtn.disabled = true;
      toggleBtn.innerHTML = '<i class="bi bi-lock me-1"></i> Đã khóa';
      refreshBtn.disabled = true;
      zoomBtn.classList.add('d-none');
      updateQrCanvases('');
      syncZoomModalInfo(cc, session);
      return;
    }

    // Ongoing session today
    lockedOverlay.classList.add('d-none');
    lockedOverlay.classList.remove('d-flex');
    toggleBtn.disabled = false;

    if (isQrSessionActive) {
      badgeEl.className = 'badge rounded-pill bg-success bg-opacity-10 text-success px-3 py-2 d-inline-flex align-items-center gap-2 text-nowrap';
      pulseDot.style.background = '#10b981';
      statusTextEl.textContent = 'ĐANG MỞ ĐIỂM DANH';
      countdownText.textContent = `Đổi mã sau ${qrSecondsLeft}s`;
      progressBar.style.width = `${Math.max(0, Math.min(100, (qrSecondsLeft / QR_INTERVAL_SECONDS) * 100))}%`;
      toggleBtn.innerHTML = '<i class="bi bi-pause-circle me-1"></i> Tạm dừng phiên';
      refreshBtn.disabled = false;
      zoomBtn.classList.remove('d-none');
      noticeEl.textContent = 'Mã QR đang tự động làm mới mỗi 5 giây. Có thể bấm "Phóng to QR" để chiếu lên màn hình lớn.';
      if (!currentQrToken && session.qrToken) {
        updateQrCanvases(session.qrToken);
      }
    } else {
      badgeEl.className = 'badge rounded-pill bg-warning bg-opacity-10 text-warning px-3 py-2 d-inline-flex align-items-center gap-2 text-nowrap';
      pulseDot.style.background = '#f59e0b';
      statusTextEl.textContent = 'ĐANG TẠM DỪNG';
      countdownText.textContent = `Sẵn sàng (${QR_INTERVAL_SECONDS}s)`;
      progressBar.style.width = '100%';
      toggleBtn.innerHTML = '<i class="bi bi-play-circle me-1"></i> Bắt đầu phiên';
      refreshBtn.disabled = true;
      zoomBtn.classList.remove('d-none');
      zoomBtn.disabled = false;
      noticeEl.textContent = 'Bấm "Bắt đầu phiên" để phát mã QR tự động đổi mỗi 5 giây.';
      updateQrCanvases(session.qrToken || `PREVIEW-${cc.code}-${session.sessionDate}`);
    }

    syncZoomModalInfo(cc, session);
  }

  function updateCountdownVisuals() {
    const countdownText = document.getElementById('qr-countdown-text');
    const progressBar = document.getElementById('qr-progress-bar');
    const zoomTimer = document.getElementById('qrZoomTimerText');
    const zoomBar = document.getElementById('qrZoomProgressBar');

    const pct = Math.max(0, Math.min(100, (qrSecondsLeft / QR_INTERVAL_SECONDS) * 100));
    if (countdownText) countdownText.textContent = `Đổi mã sau ${qrSecondsLeft}s`;
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (zoomTimer) zoomTimer.textContent = `Còn ${qrSecondsLeft}s`;
    if (zoomBar) zoomBar.style.width = `${pct}%`;
  }

  async function requestOpenOrRotateQr(session) {
    const res = await window.UniAuth.authFetch('/admin/attendance/sessions/open-or-rotate', {
      method: 'POST',
      body: JSON.stringify({
        courseClassId: session.courseClassId,
        scheduleId: session.scheduleId,
        sessionDate: session.sessionDate,
        fromPeriod: session.fromPeriod,
        toPeriod: session.toPeriod,
        startTime: session.startTime,
        endTime: session.endTime,
        isMakeup: Boolean(session.isMakeup),
        active: true
      })
    });
    if (!res || !res.ok) {
      const err = res ? await res.json().catch(() => ({})) : {};
      throw new Error(err.message || 'Không thể mở mã QR cho buổi học này.');
    }
    return res.json();
  }

  async function requestRotateExistingQr(session) {
    if (!session.id) {
      return requestOpenOrRotateQr(session);
    }
    const res = await window.UniAuth.authFetch(`/admin/attendance/sessions/${session.id}/rotate-qr`, {
      method: 'POST'
    });
    if (!res || !res.ok) {
      const err = res ? await res.json().catch(() => ({})) : {};
      throw new Error(err.message || 'Không thể đổi mã QR.');
    }
    return res.json();
  }

  function applySessionUpdate(updatedSession) {
    const cc = getSelectedCourseClass();
    if (!cc || !updatedSession) return;
    const idx = cc.sessions.findIndex(s => s.sessionKey === updatedSession.sessionKey);
    if (idx >= 0) {
      cc.sessions[idx] = updatedSession;
    }
    updateQrCanvases(updatedSession.qrToken);
    renderQrPanel();
  }

  async function startQrSession() {
    const session = getSelectedSession();
    if (!session || session.timeStatus !== 'ongoing') {
      window.UniStore.showToast('Chỉ có thể mở QR khi buổi học đang diễn ra hôm nay.', 'warning');
      return;
    }

    try {
      const updated = await requestOpenOrRotateQr(session);
      stopQrCountdownOnly();
      isQrSessionActive = true;
      qrSecondsLeft = QR_INTERVAL_SECONDS;
      applySessionUpdate(updated);

      qrCountdownTimer = setInterval(async () => {
        if (!isQrSessionActive) return;
        qrSecondsLeft -= 1;
        if (qrSecondsLeft <= 0) {
          if (isQrRotating) return;
          isQrRotating = true;
          try {
            const currentSess = getSelectedSession();
            if (!currentSess || currentSess.timeStatus !== 'ongoing') {
              stopQrCountdownOnly();
              renderQrPanel();
              return;
            }
            const rotated = await requestRotateExistingQr(currentSess);
            qrSecondsLeft = QR_INTERVAL_SECONDS;
            applySessionUpdate(rotated);
          } catch (err) {
            stopQrCountdownOnly();
            renderQrPanel();
            window.UniStore.showToast(err.message || 'Phiên QR đã dừng.', 'warning');
          } finally {
            isQrRotating = false;
          }
        } else {
          updateCountdownVisuals();
        }
      }, 1000);
    } catch (err) {
      window.UniStore.showToast(err.message || 'Không thể bắt đầu phiên QR.', 'danger');
    }
  }

  async function pauseQrSession() {
    const session = getSelectedSession();
    stopQrCountdownOnly();
    await stopActiveQrOnServer(session);
    renderQrPanel();
  }

  async function refreshQrNow() {
    const session = getSelectedSession();
    if (!session || session.timeStatus !== 'ongoing' || !isQrSessionActive || isQrRotating) return;
    isQrRotating = true;
    try {
      const rotated = await requestRotateExistingQr(session);
      qrSecondsLeft = QR_INTERVAL_SECONDS;
      applySessionUpdate(rotated);
      window.UniStore.showToast('Đã đổi mã QR mới!', 'success');
    } catch (err) {
      window.UniStore.showToast(err.message || 'Không thể đổi mã QR.', 'danger');
    } finally {
      isQrRotating = false;
    }
  }

  function renderCourseSelect() {
    const select = document.getElementById('attCourseSelect');
    const classes = overviewData.courseClasses || [];
    if (!classes.length) {
      select.innerHTML = '<option value="">Chưa có lớp học phần</option>';
      selectedCourseClassId = null;
      return;
    }
    if (!classes.some(c => String(c.id) === String(selectedCourseClassId))) {
      selectedCourseClassId = classes[0].id;
    }
    select.innerHTML = classes.map(c => (
      `<option value="${c.id}" ${String(c.id) === String(selectedCourseClassId) ? 'selected' : ''}>${escapeHtml(c.code)} — ${escapeHtml(c.subjectName)}</option>`
    )).join('');
  }

  function renderSessionSelect() {
    const cc = getSelectedCourseClass();
    const wrap = document.getElementById('attSessionSelectWrap');
    const select = document.getElementById('attSessionSelect');
    const statusBadge = document.getElementById('attSessionStatusBadge');
    const noteEl = document.getElementById('attSessionStateNote');
    const prevBtn = document.getElementById('btnPrevAttSession');
    const nextBtn = document.getElementById('btnNextAttSession');
    const todayBtn = document.getElementById('btnTodayAttSession');

    if (currentMode === 'summary') {
      wrap.classList.add('d-none');
      noteEl.textContent = 'Đang xem bảng tổng hợp toàn bộ các buổi học của lớp học phần.';
      return;
    }
    wrap.classList.remove('d-none');

    const sessions = cc && Array.isArray(cc.sessions) ? cc.sessions : [];
    if (!sessions.length) {
      select.innerHTML = '<option value="">Chưa có buổi học</option>';
      statusBadge.className = 'badge rounded-pill bg-secondary bg-opacity-10 text-secondary px-3 py-2 fw-semibold text-nowrap';
      statusBadge.textContent = 'Trống';
      noteEl.textContent = 'Lớp học phần này chưa có lịch học / lịch thi hoạt động.';
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      todayBtn.disabled = true;
      return;
    }

    if (!sessions.some(s => s.sessionKey === selectedSessionKey)) {
      selectedSessionKey = pickDefaultSessionKey(sessions);
    }

    select.innerHTML = sessions.map(s => {
      const makeupTag = s.isMakeup ? ' [Bù]' : '';
      return `<option value="${escapeHtml(s.sessionKey)}" ${s.sessionKey === selectedSessionKey ? 'selected' : ''}>${formatShortDate(s.sessionDate)} · Tiết ${s.fromPeriod}–${s.toPeriod} (${s.startTime}–${s.endTime})${makeupTag}</option>`;
    }).join('');

    const idx = sessions.findIndex(s => s.sessionKey === selectedSessionKey);
    const currentSess = sessions[idx];
    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx >= sessions.length - 1;
    todayBtn.disabled = false;

    const ts = currentSess.timeStatus;
    if (ts === 'ongoing') {
      statusBadge.className = 'badge rounded-pill bg-success bg-opacity-10 text-success px-3 py-2 fw-semibold text-nowrap';
      statusBadge.textContent = 'Đang diễn ra';
      noteEl.innerHTML = `<i class="bi bi-broadcast text-success me-1"></i> Đang diễn ra hôm nay (Tiết ${currentSess.fromPeriod}–${currentSess.toPeriod}) — Có thể mở QR hoặc bấm vào ô trên bảng để sửa tay.`;
    } else if (ts === 'today_upcoming') {
      statusBadge.className = 'badge rounded-pill bg-info bg-opacity-10 text-info px-3 py-2 fw-semibold text-nowrap';
      statusBadge.textContent = 'Chưa tới giờ';
      noteEl.innerHTML = `<i class="bi bi-clock text-info me-1"></i> Buổi học hôm nay (${currentSess.startTime}–${currentSess.endTime}) chưa bắt đầu — Khóa điểm danh.`;
    } else if (ts === 'today_ended') {
      statusBadge.className = 'badge rounded-pill bg-secondary bg-opacity-10 text-secondary px-3 py-2 fw-semibold text-nowrap';
      statusBadge.textContent = 'Đã hết giờ';
      noteEl.innerHTML = `<i class="bi bi-check-circle text-secondary me-1"></i> Ca học hôm nay đã kết thúc (${currentSess.startTime}–${currentSess.endTime}) — Bấm vào ô trên bảng để sửa tay.`;
    } else if (ts === 'past') {
      statusBadge.className = 'badge rounded-pill bg-secondary bg-opacity-10 text-secondary px-3 py-2 fw-semibold text-nowrap';
      statusBadge.textContent = 'Đã diễn ra';
      noteEl.innerHTML = `<i class="bi bi-clock-history text-secondary me-1"></i> Buổi đã diễn ra (Tiết ${currentSess.fromPeriod}–${currentSess.toPeriod}) — Bấm vào ô trên bảng để sửa tay.`;
    } else {
      statusBadge.className = 'badge rounded-pill bg-light text-muted border px-3 py-2 fw-semibold text-nowrap';
      statusBadge.textContent = 'Chưa diễn ra';
      noteEl.innerHTML = `<i class="bi bi-lock text-muted me-1"></i> Buổi học chưa diễn ra — Khóa điểm danh.`;
    }
  }

  function renderClassFilter() {
    const select = document.getElementById('attClassFilter');
    const cc = getSelectedCourseClass();
    const classSet = new Set();

    if (cc && Array.isArray(cc.students)) {
      cc.students.forEach(s => {
        if (s.administrativeClassCode) classSet.add(s.administrativeClassCode);
      });
    }
    adminClasses.forEach(ac => {
      if (ac.code) classSet.add(ac.code);
    });

    const sorted = Array.from(classSet).sort();
    const prevValue = classFilter;
    select.innerHTML = '<option value="ALL">Tất cả lớp hành chính</option>' +
      sorted.map(code => `<option value="${escapeHtml(code)}">${escapeHtml(code)}</option>`).join('');
    if (sorted.includes(prevValue)) {
      select.value = prevValue;
    } else {
      classFilter = 'ALL';
      select.value = 'ALL';
    }
  }

  function getFilteredStudents() {
    const cc = getSelectedCourseClass();
    if (!cc || !Array.isArray(cc.students)) return [];
    const q = searchQuery.trim().toLowerCase();
    return cc.students.filter(st => {
      if (classFilter !== 'ALL' && st.administrativeClassCode !== classFilter) {
        return false;
      }
      if (!q) return true;
      return (st.code || '').toLowerCase().includes(q) ||
        (st.fullName || '').toLowerCase().includes(q);
    });
  }

  function isSessionEnded(session) {
    if (!session) return false;
    return session.timeStatus === 'past' || session.timeStatus === 'today_ended';
  }

  function isStudentPresentInSession(session, studentId) {
    if (!session || !session.records) return false;
    const st = session.records[studentId];
    return st === 'present' || st === 'late';
  }

  function isStudentAbsentInSession(session, studentId) {
    if (!session) return false;
    const rec = session.records ? session.records[studentId] : null;
    if (rec === 'absent') return true;
    return isSessionEnded(session) && !isStudentPresentInSession(session, studentId);
  }

  function computeStudentSummary(cc, studentId) {
    let present = 0;
    let absent = 0;
    (cc.sessions || []).forEach(s => {
      if (isStudentPresentInSession(s, studentId)) {
        present++;
      } else if (isStudentAbsentInSession(s, studentId)) {
        absent++;
      }
    });
    return { present, absent };
  }

  function renderAttendanceStatsBadge() {
    const cc = getSelectedCourseClass();
    const badge = document.getElementById('attendanceDailyStatsBadge');
    if (!cc) {
      badge.textContent = 'Có mặt: 0/0';
      return;
    }
    const total = (cc.students || []).length;
    if (currentMode === 'summary') {
      const conductedCount = (cc.sessions || []).filter(isSessionConducted).length;
      badge.textContent = `${total} SV • ${conductedCount} buổi đã/đang học`;
      return;
    }
    const session = getSelectedSession();
    if (!session) {
      badge.textContent = `0/${total}`;
      return;
    }
    if (!isSessionConducted(session)) {
      badge.textContent = `${formatShortDate(session.sessionDate)} · T${session.fromPeriod}–${session.toPeriod} • Chưa diễn ra`;
      return;
    }
    let presentCount = 0;
    (cc.students || []).forEach(st => {
      if (isStudentPresentInSession(session, st.id)) presentCount++;
    });
    badge.textContent = `${formatShortDate(session.sessionDate)} · T${session.fromPeriod}–${session.toPeriod} • Có mặt: ${presentCount}/${total}`;
  }

  function renderCellButton(session, studentId) {
    if (!isSessionConducted(session)) {
      return '<button type="button" class="att-cell-btn is-locked" disabled title="Buổi học chưa diễn ra">—</button>';
    }
    if (isStudentPresentInSession(session, studentId)) {
      return `<button type="button" class="att-cell-btn is-present" data-att-toggle="1" data-session-key="${escapeHtml(session.sessionKey)}" data-student-id="${studentId}" title="Đã điểm danh có mặt (bấm để đổi sang Vắng)"><i class="bi bi-check-lg"></i></button>`;
    }
    if (isStudentAbsentInSession(session, studentId)) {
      return `<button type="button" class="att-cell-btn is-absent" data-att-toggle="1" data-session-key="${escapeHtml(session.sessionKey)}" data-student-id="${studentId}" title="Vắng mặt (bấm để đổi sang Có mặt)">X</button>`;
    }
    return `<button type="button" class="att-cell-btn" data-att-toggle="1" data-session-key="${escapeHtml(session.sessionKey)}" data-student-id="${studentId}" title="Chưa điểm danh (bấm để đánh dấu Có mặt)"></button>`;
  }

  function renderTable() {
    const cc = getSelectedCourseClass();
    const thead = document.getElementById('attendanceTableHead');
    const tbody = document.getElementById('attendanceTableBody');
    const infoEl = document.getElementById('attPaginationInfo');
    const pagEl = document.getElementById('attPaginationControls');

    renderAttendanceStatsBadge();

    if (!cc) {
      thead.innerHTML = '';
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">Không có dữ liệu lớp học phần.</td></tr>';
      infoEl.textContent = 'Hiển thị 0–0 trên tổng 0 sinh viên';
      pagEl.innerHTML = '';
      return;
    }

    const sessions = cc.sessions || [];
    const currentSess = getSelectedSession();

    // Count sessions per date for summary headers
    const dateCounts = {};
    sessions.forEach(s => {
      dateCounts[s.sessionDate] = (dateCounts[s.sessionDate] || 0) + 1;
    });

    const visibleSessions = currentMode === 'daily'
      ? (currentSess ? [currentSess] : [])
      : sessions;

    let headHtml = `
      <tr>
        <th style="width: 54px;">STT</th>
        <th>Mã sinh viên</th>
        <th>Họ và tên</th>
        <th>Lớp hành chính</th>
    `;
    visibleSessions.forEach(s => {
      const label = dateCounts[s.sessionDate] > 1 || currentMode === 'daily'
        ? `${formatShortDate(s.sessionDate)} (T${s.fromPeriod}–${s.toPeriod})`
        : formatShortDate(s.sessionDate);
      headHtml += `<th class="text-center">${escapeHtml(label)}</th>`;
    });
    headHtml += `<th class="text-center">Số buổi học / Số buổi vắng</th></tr>`;
    thead.innerHTML = headHtml;

    const filtered = getFilteredStudents();
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;
    const startIdx = (currentPage - 1) * pageSize;
    const pageItems = filtered.slice(startIdx, startIdx + pageSize);

    if (pageItems.length === 0) {
      tbody.innerHTML = `<tr><td colspan="${5 + visibleSessions.length}" class="text-center py-4 text-muted">Không tìm thấy sinh viên phù hợp.</td></tr>`;
    } else {
      tbody.innerHTML = pageItems.map((st, idx) => {
        const sum = computeStudentSummary(cc, st.id);
        const cells = visibleSessions.map(s => `<td class="text-center">${renderCellButton(s, st.id)}</td>`).join('');
        return `
          <tr>
            <td class="text-muted fw-semibold">${startIdx + idx + 1}</td>
            <td class="fw-semibold text-dark">${escapeHtml(st.code)}</td>
            <td class="fw-semibold text-dark">${escapeHtml(st.fullName)}</td>
            <td><span class="badge bg-light text-dark border rounded-pill px-2 py-1">${escapeHtml(st.administrativeClassCode || 'Chưa xếp lớp')}</span></td>
            ${cells}
            <td class="text-center fw-bold">
              <span class="text-success">${sum.present}</span>
              <span class="text-muted mx-1">/</span>
              <span class="${sum.absent > 0 ? 'text-danger' : 'text-secondary'}">${sum.absent}</span>
            </td>
          </tr>
        `;
      }).join('');
    }

    const fromNum = totalItems === 0 ? 0 : startIdx + 1;
    const toNum = Math.min(totalItems, startIdx + pageSize);
    infoEl.textContent = `Hiển thị ${fromNum}–${toNum} trên tổng ${totalItems} sinh viên`;
    pagEl.innerHTML = window.UniLayout.renderPaginationHTML(currentPage, totalPages, 'goToAttPage');
  }

  window.goToAttPage = function (page) {
    currentPage = Math.max(1, Number(page) || 1);
    renderTable();
  };

  async function handleToggleCell(btn) {
    const cc = getSelectedCourseClass();
    if (!cc) return;
    const sessionKey = btn.dataset.sessionKey;
    const studentId = Number(btn.dataset.studentId);
    const session = (cc.sessions || []).find(s => s.sessionKey === sessionKey);
    if (!session || !isSessionConducted(session)) {
      window.UniStore.showToast('Buổi học chưa diễn ra, không thể điểm danh.', 'warning');
      return;
    }

    const nextStatus = isStudentPresentInSession(session, studentId) ? 'absent' : 'present';

    btn.disabled = true;
    try {
      const res = await window.UniAuth.authFetch('/admin/attendance/records', {
        method: 'PUT',
        body: JSON.stringify({
          courseClassId: session.courseClassId,
          scheduleId: session.scheduleId,
          sessionDate: session.sessionDate,
          fromPeriod: session.fromPeriod,
          toPeriod: session.toPeriod,
          startTime: session.startTime,
          endTime: session.endTime,
          isMakeup: Boolean(session.isMakeup),
          studentId,
          status: nextStatus
        })
      });
      if (!res || !res.ok) {
        const err = res ? await res.json().catch(() => ({})) : {};
        throw new Error(err.message || 'Không thể lưu điểm danh.');
      }
      const updated = await res.json();
      const idx = cc.sessions.findIndex(s => s.sessionKey === updated.sessionKey);
      if (idx >= 0) {
        cc.sessions[idx] = updated;
      }
      renderTable();
    } catch (err) {
      window.UniStore.showToast(err.message || 'Lỗi lưu điểm danh.', 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  async function loadInitialData() {
    try {
      const [ovRes, clsRes] = await Promise.all([
        window.UniAuth.authFetch('/admin/attendance/overview'),
        window.UniAuth.authFetch('/admin/administrative-classes')
      ]);

      if (!ovRes || !ovRes.ok) {
        throw new Error('Không thể tải dữ liệu điểm danh từ máy chủ.');
      }
      overviewData = await ovRes.json();
      if (clsRes && clsRes.ok) {
        adminClasses = await clsRes.json();
      }

      const todayBadge = document.getElementById('attTodayBadge');
      if (todayBadge) {
        todayBadge.textContent = `Hôm nay: ${overviewData.todayFormatted || '--/--/----'}`;
      }

      // Check URL params for pre-selected courseClass / session
      const params = new URLSearchParams(window.location.search);
      const qClassId = params.get('courseClassId');
      const qCourseCode = (params.get('courseCode') || '').trim().toLowerCase();
      const qScheduleId = params.get('scheduleId');
      const qCourse = (params.get('course') || '').trim().toLowerCase();
      const qDate = (params.get('date') || params.get('sessionDate') || '').trim();
      const qPeriods = (params.get('periods') || '').trim();
      let qFrom = params.get('fromPeriod');
      let qTo = params.get('toPeriod');
      if ((!qFrom || !qTo) && qPeriods) {
        const m = qPeriods.match(/(\d+)\s*[-–]\s*(\d+)/);
        if (m) {
          qFrom = qFrom || m[1];
          qTo = qTo || m[2];
        }
      }

      const classes = overviewData.courseClasses || [];
      const matchSessionInClass = (ccItem) => {
        const sessions = ccItem && Array.isArray(ccItem.sessions) ? ccItem.sessions : [];
        if (!sessions.length) return null;
        if (qDate && qFrom && qTo) {
          const exact = sessions.find(s =>
            s.sessionDate === qDate &&
            String(s.fromPeriod) === String(qFrom) &&
            String(s.toPeriod) === String(qTo)
          );
          if (exact) return exact;
        }
        if (qDate && qFrom) {
          const byFrom = sessions.find(s =>
            s.sessionDate === qDate && String(s.fromPeriod) === String(qFrom)
          );
          if (byFrom) return byFrom;
        }
        if (qDate && qScheduleId) {
          const bySch = sessions.find(s =>
            s.sessionDate === qDate && String(s.scheduleId) === String(qScheduleId)
          );
          if (bySch) return bySch;
        }
        if (qDate) {
          const byDate = sessions.find(s => s.sessionDate === qDate);
          if (byDate) return byDate;
        }
        return null;
      };

      let matchedClass = null;
      if (qClassId) {
        matchedClass = classes.find(c => String(c.id) === String(qClassId)) || null;
      }
      if (!matchedClass && qCourseCode) {
        matchedClass = classes.find(c => (c.code || '').trim().toLowerCase() === qCourseCode) || null;
      }
      if (!matchedClass && qCourse) {
        const byName = classes.filter(c => (c.subjectName || '').trim().toLowerCase() === qCourse);
        if (byName.length === 1) {
          matchedClass = byName[0];
        } else if (byName.length > 1) {
          matchedClass = byName.find(c => matchSessionInClass(c) !== null) || byName[0];
        }
      }

      if (matchedClass) {
        selectedCourseClassId = matchedClass.id;
      }

      renderCourseSelect();

      const cc = getSelectedCourseClass();
      if (cc) {
        const matchedSession = matchSessionInClass(cc);
        if (matchedSession) {
          selectedSessionKey = matchedSession.sessionKey;
        }
      }

      renderSessionSelect();
      renderClassFilter();
      renderQrPanel();
      renderTable();
    } catch (err) {
      window.UniStore.showToast(err.message || 'Lỗi kết nối API điểm danh.', 'danger');
    }
  }

  function bindEvents() {
    document.getElementById('attCourseSelect').addEventListener('change', async (e) => {
      await pauseQrSession();
      selectedCourseClassId = e.target.value;
      const cc = getSelectedCourseClass();
      selectedSessionKey = cc ? pickDefaultSessionKey(cc.sessions) : null;
      currentPage = 1;
      classFilter = 'ALL';
      renderSessionSelect();
      renderClassFilter();
      renderQrPanel();
      renderTable();
    });

    document.getElementById('attSessionSelect').addEventListener('change', async (e) => {
      await pauseQrSession();
      selectedSessionKey = e.target.value;
      renderSessionSelect();
      renderQrPanel();
      renderTable();
    });

    document.getElementById('btnPrevAttSession').addEventListener('click', async () => {
      const cc = getSelectedCourseClass();
      if (!cc || !cc.sessions) return;
      const idx = cc.sessions.findIndex(s => s.sessionKey === selectedSessionKey);
      if (idx > 0) {
        await pauseQrSession();
        selectedSessionKey = cc.sessions[idx - 1].sessionKey;
        renderSessionSelect();
        renderQrPanel();
        renderTable();
      }
    });

    document.getElementById('btnNextAttSession').addEventListener('click', async () => {
      const cc = getSelectedCourseClass();
      if (!cc || !cc.sessions) return;
      const idx = cc.sessions.findIndex(s => s.sessionKey === selectedSessionKey);
      if (idx >= 0 && idx < cc.sessions.length - 1) {
        await pauseQrSession();
        selectedSessionKey = cc.sessions[idx + 1].sessionKey;
        renderSessionSelect();
        renderQrPanel();
        renderTable();
      }
    });

    document.getElementById('btnTodayAttSession').addEventListener('click', async () => {
      const cc = getSelectedCourseClass();
      if (!cc || !cc.sessions) return;
      await pauseQrSession();
      selectedSessionKey = pickDefaultSessionKey(cc.sessions);
      renderSessionSelect();
      renderQrPanel();
      renderTable();
    });

    document.querySelectorAll('#attendanceModeNav [data-att-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#attendanceModeNav [data-att-mode]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentMode = btn.dataset.attMode;
        renderSessionSelect();
        renderTable();
      });
    });

    document.getElementById('btnToggleExpandAttendance').addEventListener('click', () => {
      isTableExpanded = !isTableExpanded;
      const qrCol = document.getElementById('attQrColumn');
      const tableCol = document.getElementById('attTableColumn');
      const icon = document.querySelector('#btnToggleExpandAttendance i');
      if (isTableExpanded) {
        qrCol.classList.add('d-none');
        tableCol.classList.remove('col-lg-8');
        tableCol.classList.add('col-12');
        icon.className = 'bi bi-arrows-angle-contract';
      } else {
        qrCol.classList.remove('d-none');
        tableCol.classList.remove('col-12');
        tableCol.classList.add('col-lg-8');
        icon.className = 'bi bi-arrows-angle-expand';
      }
    });

    document.getElementById('attSearchInput').addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      currentPage = 1;
      renderTable();
    });

    document.getElementById('attClassFilter').addEventListener('change', (e) => {
      classFilter = e.target.value || 'ALL';
      currentPage = 1;
      renderTable();
    });

    document.getElementById('attPageSizeSelect').addEventListener('change', (e) => {
      pageSize = Number(e.target.value) || 8;
      currentPage = 1;
      renderTable();
    });

    document.getElementById('attendanceTableBody').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-att-toggle]');
      if (btn) {
        handleToggleCell(btn);
      }
    });

    document.getElementById('btn-toggle-qr-session').addEventListener('click', () => {
      if (isQrSessionActive) {
        pauseQrSession();
      } else {
        startQrSession();
      }
    });

    document.getElementById('btn-refresh-qr').addEventListener('click', refreshQrNow);
    document.getElementById('btnZoomRefreshQr').addEventListener('click', refreshQrNow);

    document.getElementById('btn-zoom-qr').addEventListener('click', () => {
      const cc = getSelectedCourseClass();
      const session = getSelectedSession();
      if (!cc || !session || session.timeStatus !== 'ongoing') return;
      syncZoomModalInfo(cc, session);
      renderQrCanvasTo('qrcode-zoom-display', currentQrToken || session.qrToken, getZoomQrSize());
      const modalEl = document.getElementById('qrZoomModal');
      if (!qrZoomModalInstance) {
        qrZoomModalInstance = new bootstrap.Modal(modalEl);
      }
      qrZoomModalInstance.show();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    loadInitialData();
  });
})();
