// UniStudent Admin - Attendance & QR Code Page Controller
(function (window) {
  'use strict';

  const QR_INTERVAL_SECONDS = 5;
  let qrCountdownInterval = null;
  let qrCodeInstance = null;
  let currentRemainingTime = QR_INTERVAL_SECONDS;
  let isQrSessionActive = false;
  let currentQrSessionStatus = 'ongoing';

  let currentAttCourse = 'Thực hành lập trình di động';
  let currentAttendanceMode = 'daily';
  let currentAttendanceDateIso = window.UniStore.getRealTodayISO();
  let currentAttendanceSessionKey = '';
  let currentAttSearch = '';
  let currentAttClass = 'all';
  let currentAttPageSize = 20;
  let currentAttPage = 1;
  let isAttExpanded = false;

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
      qrTarget.innerHTML = '';
      if (typeof QRCode !== 'undefined') {
        qrCodeInstance = new QRCode(qrTarget, {
          text: `unistudent://checkin?course=${encodeURIComponent(currentAttCourse)}&date=${encodeURIComponent(currentAttendanceDateIso)}&session=${encodeURIComponent(currentAttendanceSessionKey)}&code=${token}`,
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
      if (timerDisplay) timerDisplay.innerText = isQrSessionActive ? `${currentRemainingTime}s` : 'Chờ bắt đầu';
      if (progressBar) {
        const percent = isQrSessionActive ? (currentRemainingTime / QR_INTERVAL_SECONDS) * 100 : 0;
        progressBar.style.width = `${percent}%`;
        progressBar.className = percent <= 25 ? 'progress-bar bg-danger' : percent <= 60 ? 'progress-bar bg-warning' : 'progress-bar bg-success';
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

      if (btnRefreshQR) btnRefreshQR.disabled = isLocked;
      if (btnToggleSession) {
        btnToggleSession.disabled = isLocked;
        btnToggleSession.innerHTML = isLocked
          ? '<i class="bi bi-lock-fill me-1"></i> Đã khóa'
          : (isQrSessionActive ? '<i class="bi bi-stop-circle me-1"></i> Kết thúc phiên' : '<i class="bi bi-play-circle me-1"></i> Bắt đầu phiên');
      }

      if (sessionStatusText) {
        if (currentQrSessionStatus === 'future') sessionStatusText.innerText = 'BUỔI CHƯA DIỄN RA • KHÓA QR';
        else if (currentQrSessionStatus === 'today_upcoming') sessionStatusText.innerText = 'CHƯA TỚI GIỜ HỌC HÔM NAY • KHÓA QR';
        else if (currentQrSessionStatus === 'today_ended') sessionStatusText.innerText = 'ĐÃ KẾT THÚC CA HÔM NAY • ĐÓNG QR';
        else if (currentQrSessionStatus === 'past') sessionStatusText.innerText = 'BUỔI ĐÃ DIỄN RA • ĐÓNG QR';
        else if (isQrSessionActive) sessionStatusText.innerText = 'ĐANG PHÁT MÃ ĐIỂM DANH TRỰC TIẾP';
        else sessionStatusText.innerText = 'CHỜ KÍCH HOẠT PHIÊN ĐIỂM DANH';
      }

      if (pulseDot) {
        pulseDot.style.backgroundColor = isLocked ? '#94a3b8' : isQrSessionActive ? '#22c55e' : '#f59e0b';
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

    btnRefreshQR?.addEventListener('click', () => {
      if (currentQrSessionStatus !== 'ongoing') return;
      renderQRImage();
      currentRemainingTime = QR_INTERVAL_SECONDS;
      renderTimerUI();
      window.UniStore.showToast('Đã đổi mã QR mới!');
    });

    btnToggleSession?.addEventListener('click', () => {
      if (currentQrSessionStatus !== 'ongoing') return;
      if (isQrSessionActive) {
        isQrSessionActive = false;
        clearInterval(qrCountdownInterval);
        updateSessionUIState();
        renderTimerUI();
        window.UniStore.showToast('Đã kết thúc phiên điểm danh!');
      } else {
        isQrSessionActive = true;
        currentRemainingTime = QR_INTERVAL_SECONDS;
        renderQRImage();
        updateSessionUIState();
        renderTimerUI();
        startCountdown();
        window.UniStore.showToast('Đã bắt đầu phiên điểm danh trực tiếp (5s)!');
      }
    });

    stopAndResetSession('ongoing');
  }

  function getEnrolledStudents(classSection, courseName) {
    const st = window.UniStore.getState();
    const pool = window.UniStore.getAttendanceStudentsPool();
    let cc = null;
    if (classSection) {
      cc = st.courseClassesData.find(x => x.code === classSection && (!courseName || x.course === courseName))
        || st.courseClassesData.find(x => x.code === classSection);
    }
    if (!cc && courseName) {
      cc = st.courseClassesData.find(x => x.course === courseName) || null;
    }
    if (!cc || !Array.isArray(cc.studentMssvs)) return pool;
    const allowed = new Set(cc.studentMssvs);
    return pool.filter(s => allowed.has(s.mssv));
  }

  function updateQRCardContext(shouldRegenerate = false, activeSession = null) {
    const titleEl = document.getElementById('qr-course-title');
    const metaEl = document.getElementById('qr-course-meta');
    const dateBadgeEl = document.getElementById('qr-course-date-badge');
    const st = window.UniStore.getState();

    let sessionObj = activeSession;
    if (!sessionObj) {
      const sessions = window.UniStore.getValidAttendanceSessions(currentAttCourse);
      sessionObj = sessions.find(s => s.sessionKey === currentAttendanceSessionKey)
        || sessions.find(s => s.iso === currentAttendanceDateIso)
        || sessions[0]
        || null;
    }

    let matchedSchedule = null;
    if (!sessionObj) {
      matchedSchedule = st.schedulesData.find(s => s.course === currentAttCourse && (s.type === 'regular_class' || s.type === 'makeup_class'));
    }

    if (titleEl) titleEl.innerText = currentAttCourse || 'Điểm danh lớp học';
    if (metaEl) {
      const room = sessionObj ? sessionObj.room : (matchedSchedule ? matchedSchedule.room : '');
      const classSec = sessionObj ? sessionObj.classSection : (matchedSchedule ? matchedSchedule.classSection : '');
      const teacher = sessionObj ? sessionObj.teacher : (matchedSchedule ? matchedSchedule.teacher : '');
      metaEl.innerText = (room || teacher)
        ? `Phòng ${room}${classSec ? ` • Lớp ${classSec}` : ''} • GV: ${teacher}`
        : 'Chưa có thông tin phòng / giảng viên';
    }
    if (dateBadgeEl) {
      const isoVal = sessionObj ? sessionObj.iso : currentAttendanceDateIso;
      const formattedDate = isoVal ? window.UniStore.formatVNStandardDate(isoVal).replace(/-/g, '/') : window.UniStore.getRealTodayVN();
      const shiftText = sessionObj ? ` • Tiết ${sessionObj.periods}${sessionObj.timeRange ? ` (${sessionObj.timeRange})` : ''}` : '';
      dateBadgeEl.innerHTML = `<i class="bi bi-calendar-event me-1"></i>Ngày ${formattedDate}${shiftText}`;
    }

    const targetStatus = sessionObj ? sessionObj.status : 'future';
    if (typeof window.syncQRSessionWithContext === 'function') {
      if (shouldRegenerate || currentQrSessionStatus !== targetStatus) {
        window.syncQRSessionWithContext(targetStatus);
      }
    }
  }

  function refreshCourseOptions() {
    const courseSelect = document.getElementById('attCourseSelect');
    if (!courseSelect) return;
    const st = window.UniStore.getState();
    const courses = [...new Set(
      st.schedulesData
        .filter(s => s.type === 'regular_class' || s.type === 'makeup_class')
        .map(s => s.course)
    )];
    if (!courses.includes(currentAttCourse) && courses.length > 0) {
      currentAttCourse = courses[0];
    }
    courseSelect.innerHTML = courses.map(c => `<option value="${c}" ${c === currentAttCourse ? 'selected' : ''}>${c}</option>`).join('');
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
    if (todayBadgeEl) todayBadgeEl.innerText = `Hôm nay: ${window.UniStore.getRealTodayVN()}`;

    const sessions = window.UniStore.getValidAttendanceSessions(currentAttCourse);
    const completedOrOngoingSessions = sessions.filter(s => s.status === 'past' || s.status === 'ongoing' || s.status === 'today_ended');

    const dateSessionCounts = new Map();
    sessions.forEach(s => dateSessionCounts.set(s.iso, (dateSessionCounts.get(s.iso) || 0) + 1));

    const realTodayIso = window.UniStore.getRealTodayISO();
    let activeSession = sessions.find(s => s.sessionKey === currentAttendanceSessionKey) || null;
    if (!activeSession) {
      activeSession = sessions.find(s => s.iso === currentAttendanceDateIso)
        || sessions.find(s => s.status === 'ongoing')
        || sessions.find(s => s.iso === realTodayIso)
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

    const activeIdx = sessions.findIndex(s => s.sessionKey === currentAttendanceSessionKey);
    if (btnPrevSession) btnPrevSession.disabled = activeIdx <= 0;
    if (btnNextSession) btnNextSession.disabled = activeIdx === -1 || activeIdx >= sessions.length - 1;
    if (btnTodaySession) {
      const hasToday = sessions.some(s => s.iso === realTodayIso);
      btnTodaySession.disabled = sessions.length === 0;
      btnTodaySession.innerText = hasToday ? 'Hôm nay' : 'Gần nhất';
    }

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

    const sessionsToShow = currentAttendanceMode === 'daily' ? (activeSession ? [activeSession] : []) : sessions;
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

    const enrolledStudents = getEnrolledStudents(activeSession ? activeSession.classSection : '', currentAttCourse);
    const classFilterEl = document.getElementById('attClassFilter');
    if (classFilterEl) {
      const enrolledClasses = [...new Set(enrolledStudents.map(s => s.className))].sort();
      if (currentAttClass !== 'all' && !enrolledClasses.includes(currentAttClass)) currentAttClass = 'all';
      classFilterEl.innerHTML = '<option value="all">Tất cả lớp</option>' +
        enrolledClasses.map(c => `<option value="${c}" ${c === currentAttClass ? 'selected' : ''}>${c}</option>`).join('');
    }

    const filteredStudents = enrolledStudents
      .filter(s => {
        const matchClass = currentAttClass === 'all' || s.className === currentAttClass;
        const matchSearch = !currentAttSearch || s.name.toLowerCase().includes(currentAttSearch) || s.mssv.toLowerCase().includes(currentAttSearch);
        return matchClass && matchSearch;
      })
      .sort((a, b) => a.stt - b.stt);

    const totalFiltered = filteredStudents.length;
    if (statsBadge) {
      if (!activeSession) statsBadge.innerText = 'Chưa có buổi học';
      else if (activeSession.status === 'future' || activeSession.status === 'today_upcoming') {
        statsBadge.innerText = `${activeSession.label} · Tiết ${activeSession.periods} • ${activeSession.status === 'today_upcoming' ? 'Chưa tới giờ học' : 'Chưa diễn ra'} (${totalFiltered} SV)`;
      } else {
        let dailyPresentCount = 0;
        filteredStudents.forEach(s => { if (window.UniStore.getStudentAttendanceStatus(s, activeSession.sessionKey)) dailyPresentCount++; });
        statsBadge.innerText = `${activeSession.label} · Tiết ${activeSession.periods} • Có mặt: ${dailyPresentCount} / ${totalFiltered}`;
      }
    }

    const pageSize = currentAttPageSize === 'all' ? Math.max(totalFiltered, 1) : currentAttPageSize;
    const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
    if (currentAttPage > totalPages) currentAttPage = totalPages;

    const startIdx = (currentAttPage - 1) * pageSize;
    const endIdx = currentAttPageSize === 'all' ? totalFiltered : Math.min(startIdx + pageSize, totalFiltered);
    const pagedStudents = filteredStudents.slice(startIdx, endIdx);

    if (pagedStudents.length === 0) {
      tbody.innerHTML = `<tr><td colspan="${6 + sessionsToShow.length}" class="text-center py-5 text-muted"><i class="bi bi-search fs-3 d-block mb-2"></i>Không tìm thấy sinh viên nào phù hợp.</td></tr>`;
    } else {
      tbody.innerHTML = pagedStudents.map(s => {
        let presentCount = 0;
        let absentCount = 0;
        completedOrOngoingSessions.forEach(sess => {
          if (window.UniStore.getStudentAttendanceStatus(s, sess.sessionKey)) presentCount++;
          else absentCount++;
        });

        const dayCellsHTML = sessionsToShow.map(sess => {
          if (sess.status === 'future' || sess.status === 'today_upcoming') {
            return `<td class="att-cell att-cell-future"><span class="att-future-mark">—</span></td>`;
          }
          const isPresent = Boolean(window.UniStore.getStudentAttendanceStatus(s, sess.sessionKey));
          return `<td class="att-cell" data-mssv="${s.mssv}" data-session-key="${sess.sessionKey}" title="Bấm để đổi trạng thái Có mặt / Vắng">${isPresent ? '' : '<span class="att-absent-mark">X</span>'}</td>`;
        }).join('');

        return `
          <tr class="${highlightMssv === s.mssv ? 'att-row-flash' : ''}">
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

    if (paginationInfo) {
      paginationInfo.innerText = totalFiltered === 0 ? 'Hiển thị 0 sinh viên' : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalFiltered} sinh viên`;
    }
    if (paginationControls) {
      if (currentAttPageSize === 'all' || totalPages <= 1) {
        paginationControls.innerHTML = '';
      } else {
        let html = `<li class="page-item ${currentAttPage === 1 ? 'disabled' : ''}"><a class="page-link" href="#" data-page="${currentAttPage - 1}">Trước</a></li>`;
        for (let p = 1; p <= totalPages; p++) {
          html += `<li class="page-item ${p === currentAttPage ? 'active' : ''}"><a class="page-link" href="#" data-page="${p}">${p}</a></li>`;
        }
        html += `<li class="page-item ${currentAttPage === totalPages ? 'disabled' : ''}"><a class="page-link" href="#" data-page="${currentAttPage + 1}">Sau</a></li>`;
        paginationControls.innerHTML = html;
        paginationControls.querySelectorAll('.page-link').forEach(link => {
          link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetP = parseInt(link.getAttribute('data-page'), 10);
            if (!isNaN(targetP) && targetP >= 1 && targetP <= totalPages) {
              currentAttPage = targetP;
              renderAttendanceTable();
            }
          });
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('course')) currentAttCourse = params.get('course');
    if (params.get('date')) {
      currentAttendanceDateIso = params.get('date');
      const p = params.get('periods');
      if (p) currentAttendanceSessionKey = `${currentAttendanceDateIso}__${window.UniStore.compactPeriodsLabel(p)}`;
    }

    initQRCode();
    refreshCourseOptions();

    document.getElementById('attCourseSelect')?.addEventListener('change', (e) => {
      currentAttCourse = e.target.value;
      currentAttendanceSessionKey = '';
      currentAttendanceDateIso = window.UniStore.getRealTodayISO();
      currentAttPage = 1;
      renderAttendanceTable();
      updateQRCardContext(true);
    });

    document.getElementById('attSessionSelect')?.addEventListener('change', (e) => {
      currentAttendanceSessionKey = e.target.value;
      renderAttendanceTable();
      updateQRCardContext(true);
    });

    document.getElementById('btnPrevAttSession')?.addEventListener('click', () => {
      const sessions = window.UniStore.getValidAttendanceSessions(currentAttCourse);
      const curIdx = sessions.findIndex(s => s.sessionKey === currentAttendanceSessionKey);
      if (curIdx > 0) {
        currentAttendanceSessionKey = sessions[curIdx - 1].sessionKey;
        renderAttendanceTable();
        updateQRCardContext(true);
      }
    });

    document.getElementById('btnNextAttSession')?.addEventListener('click', () => {
      const sessions = window.UniStore.getValidAttendanceSessions(currentAttCourse);
      const curIdx = sessions.findIndex(s => s.sessionKey === currentAttendanceSessionKey);
      if (curIdx !== -1 && curIdx < sessions.length - 1) {
        currentAttendanceSessionKey = sessions[curIdx + 1].sessionKey;
        renderAttendanceTable();
        updateQRCardContext(true);
      }
    });

    document.getElementById('btnTodayAttSession')?.addEventListener('click', () => {
      const sessions = window.UniStore.getValidAttendanceSessions(currentAttCourse);
      const todayIso = window.UniStore.getRealTodayISO();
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

    document.getElementById('attSearchInput')?.addEventListener('input', (e) => {
      currentAttSearch = e.target.value.trim().toLowerCase();
      currentAttPage = 1;
      renderAttendanceTable();
    });

    document.getElementById('attClassFilter')?.addEventListener('change', (e) => {
      currentAttClass = e.target.value;
      currentAttPage = 1;
      renderAttendanceTable();
    });

    document.getElementById('attPageSizeSelect')?.addEventListener('change', (e) => {
      currentAttPageSize = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10);
      currentAttPage = 1;
      renderAttendanceTable();
    });

    document.getElementById('btnToggleExpandAttendance')?.addEventListener('click', () => {
      isAttExpanded = !isAttExpanded;
      const qrCol = document.getElementById('attQrColumn');
      const tableCol = document.getElementById('attTableColumn');
      const btnExpand = document.getElementById('btnToggleExpandAttendance');
      const scrollWrapper = document.querySelector('.att-table-scroll-wrapper');
      if (qrCol && tableCol) {
        qrCol.classList.toggle('d-none', isAttExpanded);
        tableCol.classList.toggle('col-lg-8', !isAttExpanded);
        tableCol.classList.toggle('col-12', isAttExpanded);
      }
      if (scrollWrapper) scrollWrapper.classList.toggle('expanded', isAttExpanded);
      if (btnExpand) {
        btnExpand.innerHTML = isAttExpanded ? '<i class="bi bi-fullscreen-exit me-1"></i> Thu gọn' : '<i class="bi bi-arrows-angle-expand me-1"></i> Mở rộng bảng';
      }
    });

    document.getElementById('attendanceTableBody')?.addEventListener('click', (e) => {
      const cell = e.target.closest('td.att-cell[data-mssv]');
      if (!cell) return;
      const mssv = cell.getAttribute('data-mssv');
      const sessionKey = cell.getAttribute('data-session-key');
      const pool = window.UniStore.getAttendanceStudentsPool();
      const student = pool.find(st => st.mssv === mssv);
      if (!student) return;
      const curVal = Boolean(window.UniStore.getStudentAttendanceStatus(student, sessionKey));
      window.UniStore.setStudentAttendanceStatus(mssv, sessionKey, !curVal);
      renderAttendanceTable();
    });

    document.querySelectorAll('#attendanceModeNav .nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#attendanceModeNav .nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentAttendanceMode = btn.getAttribute('data-att-mode');
        document.getElementById('attSessionSelectWrap')?.classList.toggle('d-none', currentAttendanceMode !== 'daily');
        document.getElementById('attSessionStatusBar')?.classList.toggle('d-none', currentAttendanceMode !== 'daily');
        renderAttendanceTable();
      });
    });

    renderAttendanceTable();
    updateQRCardContext(true);
  });
})(window);
