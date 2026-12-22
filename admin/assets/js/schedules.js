// UniStudent Admin - Schedules & Exams Page Controller (REST API)
(function (window) {
  'use strict';

  const _now = new Date();
  let currentSelectedDate = new Date(_now.getFullYear(), _now.getMonth(), _now.getDate());
  let currentSelectedYear = currentSelectedDate.getFullYear();
  let currentSelectedMonth = currentSelectedDate.getMonth() + 1;
  let currentSelectedDayKey = window.UniStore.getDayKeyFromDate(currentSelectedDate);
  let currentSelectedDayLabel = window.UniStore.formatShortDayLabel(currentSelectedDate);

  let schedulesCache = [];
  let departmentsCache = [];
  let subjectsCache = [];
  let activeLecturersCache = [];
  let courseClassesCache = [];

  const DOW_TO_DAY_KEY = { 2: 'th2', 3: 'th3', 4: 'th4', 5: 'th5', 6: 'th6', 7: 'th7', 8: 'cn' };
  const DAY_KEY_TO_DOW = { th2: 2, th3: 3, th4: 4, th5: 5, th6: 6, th7: 7, cn: 8 };

  async function apiJson(url, options = {}) {
    const res = await window.UniAuth.authFetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Thao tác thất bại');
    }
    return data;
  }

  function syncDateState(newDate) {
    currentSelectedDate = new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate());
    currentSelectedYear = currentSelectedDate.getFullYear();
    currentSelectedMonth = currentSelectedDate.getMonth() + 1;
    currentSelectedDayKey = window.UniStore.getDayKeyFromDate(currentSelectedDate);
    currentSelectedDayLabel = window.UniStore.formatShortDayLabel(currentSelectedDate);
  }

  function mapScheduleItem(s) {
    const periods = (s.fromPeriod && s.toPeriod) ? `${s.fromPeriod} - ${s.toPeriod}` : (s.type === 'exam' ? 'Ca thi' : '—');
    const timeRange = (s.startTime && s.endTime) ? `${s.startTime} - ${s.endTime}` : (s.startTime || '');
    const dateRange = (s.type === 'regular_class' && s.startDate && s.endDate)
      ? `${window.UniStore.formatVNStandardDate(s.startDate)} đến ${window.UniStore.formatVNStandardDate(s.endDate)}`
      : '';
    return {
      ...s,
      course: s.subjectName || '—',
      classSection: s.courseClassCode || '',
      dept: s.departmentName || '',
      teacher: s.lecturerName || 'Chưa phân công',
      teacher2: s.proctor2LecturerName || '',
      periods,
      timeRange,
      dateRange,
      dayKey: s.dayOfWeek ? (DOW_TO_DAY_KEY[s.dayOfWeek] || 'th2') : null,
      examDuration: s.examDurationMinutes ? `${s.examDurationMinutes} phút` : '90 phút'
    };
  }

  async function loadSchedulesData() {
    try {
      const [schedules, depts, subjects, lecturers, courseClasses] = await Promise.all([
        apiJson('/admin/schedules'),
        apiJson('/admin/departments'),
        apiJson('/admin/subjects'),
        apiJson('/admin/lecturers?activeOnly=true'),
        apiJson('/admin/course-classes')
      ]);
      schedulesCache = (Array.isArray(schedules) ? schedules : []).map(mapScheduleItem);
      departmentsCache = Array.isArray(depts) ? depts : [];
      subjectsCache = Array.isArray(subjects) ? subjects : [];
      activeLecturersCache = Array.isArray(lecturers) ? lecturers : [];
      courseClassesCache = Array.isArray(courseClasses) ? courseClasses : [];
      renderScheduleUI();
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  }

  function getSchedulesForDate(dateObj) {
    const iso = window.UniStore.toISODate(dateObj);
    const dayKey = window.UniStore.getDayKeyFromDate(dateObj);
    const results = [];

    schedulesCache.forEach(s => {
      if (s.type !== 'regular_class') {
        if (s.startDate === iso) {
          if (s.status === 'canceled') {
            results.push({
              ...s,
              originalType: s.type,
              type: 'canceled',
              canceledReason: 'Lịch đã được báo hủy.'
            });
          } else {
            results.push(s);
          }
        }
        return;
      }

      if (s.dayKey === dayKey) {
        const inRange = (!s.startDate || iso >= s.startDate) && (!s.endDate || iso <= s.endDate);
        if (!inRange) return;
        if (s.status === 'canceled' || (Array.isArray(s.canceledDates) && s.canceledDates.includes(iso))) {
          results.push({
            ...s,
            originalType: 'regular_class',
            type: 'canceled',
            canceledReason: (s.canceledReasons && s.canceledReasons[iso]) || 'Lịch học buổi này đã được báo hủy.'
          });
        } else {
          results.push(s);
        }
      }
    });

    return results;
  }

  function isScheduleOccurrencePast(s, dateObj) {
    const occIso = window.UniStore.toISODate(dateObj);
    const todayIso = window.UniStore.getRealTodayISO();
    if (occIso < todayIso) return true;
    if (occIso > todayIso) return false;
    if (!s || !s.endTime) return false;
    const parts = String(s.endTime).split(':');
    if (parts.length < 2) return false;
    const endMins = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    return window.UniStore.getCurrentMinutesOfDay() > endMins;
  }

  function buildScheduleCardHTML(s) {
    const isPast = isScheduleOccurrencePast(s, currentSelectedDate);
    const pastCardClass = isPast ? ' is-past-schedule' : '';
    const pastBadge = isPast
      ? '<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle ms-1"><i class="bi bi-lock-fill me-1"></i>Đã qua — Đã khóa</span>'
      : '';
    const disAttr = isPast ? 'disabled title="Lịch đã qua — Đã khóa thao tác"' : '';

    if (s.type === 'canceled') {
      return `
        <div class="schedule-item-card type-canceled${pastCardClass}">
          <div class="schedule-card-inner">
            <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
              <div><span class="badge-schedule-canceled"><i class="bi bi-x-circle-fill"></i> Đã hủy lịch</span>${pastBadge}</div>
              <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-schedule-restore px-2 py-1" ${disAttr} title="${isPast ? 'Lịch đã qua — Đã khóa' : 'Khôi phục buổi học'}" onclick="window.restoreSchedule(${s.id})"><i class="bi bi-arrow-counterclockwise me-1"></i>Khôi phục</button>
                <button class="btn btn-sm btn-light text-secondary p-1 px-2" ${disAttr} title="${isPast ? 'Lịch đã qua — Đã khóa' : 'Chỉnh sửa'}" onclick="window.editSchedule(${s.id})"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-light text-danger p-1 px-2" ${disAttr} title="${isPast ? 'Lịch đã qua — Đã khóa' : 'Xóa vĩnh viễn'}" onclick="window.deleteSchedule(${s.id})"><i class="bi bi-trash"></i></button>
                <i class="bi bi-calendar-x text-danger fs-5 ms-1"></i>
              </div>
            </div>
            <h5 class="schedule-course-title">${s.course}</h5>
            <div class="row g-2">
              <div class="col-md-6">
                <div class="schedule-info-row"><span class="schedule-info-label">Tiết dự kiến:</span><span class="schedule-info-val">${s.periods}</span></div>
                <div class="schedule-info-row"><span class="schedule-info-label">Giờ:</span><span class="schedule-info-val">${s.timeRange}</span></div>
                ${s.classSection ? `<div class="schedule-info-row"><span class="schedule-info-label">Lớp học phần:</span><span class="schedule-info-val"><span class="badge bg-light text-dark border">${s.classSection}</span></span></div>` : ''}
              </div>
              <div class="col-md-6">
                <div class="schedule-info-row"><span class="schedule-info-label">Phòng:</span><span class="schedule-info-val">${s.room}</span></div>
                <div class="schedule-info-row"><span class="schedule-info-label">Giảng viên:</span><span class="schedule-info-val">${s.teacher}</span></div>
              </div>
            </div>
            ${s.canceledReason ? `<div class="mt-2 pt-2 border-top border-danger-subtle small text-danger"><i class="bi bi-info-circle me-1"></i><strong>Lý do:</strong> ${s.canceledReason}</div>` : ''}
          </div>
        </div>
      `;
    }

    if (s.type === 'exam') {
      const proctorText = s.teacher2 ? `${s.teacher} &bull; ${s.teacher2}` : s.teacher;
      return `
        <div class="schedule-item-card type-exam${pastCardClass}">
          <div class="schedule-card-inner">
            <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
              <div><span class="badge-schedule-exam"><i class="bi bi-circle-fill"></i> Lịch thi</span>${pastBadge}</div>
              <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-schedule-cancel px-2 py-1" ${disAttr} title="${isPast ? 'Lịch đã qua — Đã khóa' : 'Báo hủy lịch'}" onclick="window.cancelSchedule(${s.id})"><i class="bi bi-calendar-x me-1"></i>Hủy lịch</button>
                <button class="btn btn-sm btn-light text-secondary p-1 px-2" ${disAttr} title="${isPast ? 'Lịch đã qua — Đã khóa' : 'Chỉnh sửa'}" onclick="window.editSchedule(${s.id})"><i class="bi bi-pencil"></i></button>
                <span class="vr text-muted opacity-25"></span>
                <button class="btn btn-sm btn-light text-danger p-1 px-2" ${disAttr} title="${isPast ? 'Lịch đã qua — Đã khóa' : 'Xóa vĩnh viễn'}" onclick="window.deleteSchedule(${s.id})"><i class="bi bi-trash"></i></button>
                <i class="bi bi-journal-check text-success fs-5 ms-1"></i>
              </div>
            </div>
            <h5 class="schedule-course-title">${s.course}</h5>
            <div class="row g-2">
              <div class="col-md-6">
                <div class="schedule-info-row"><span class="schedule-info-label">Giờ thi:</span><span class="schedule-info-val text-success">${s.timeRange}</span></div>
                <div class="schedule-info-row"><span class="schedule-info-label">Thời gian làm bài:</span><span class="schedule-info-val">${s.examDuration || '90 phút'}</span></div>
                <div class="schedule-info-row"><span class="schedule-info-label">Hình thức:</span><span class="schedule-info-val">${s.examFormat || 'Tự luận'}</span></div>
              </div>
              <div class="col-md-6">
                <div class="schedule-info-row"><span class="schedule-info-label">Phòng thi:</span><span class="schedule-info-val text-danger">${s.room} (${s.building})</span></div>
                <div class="schedule-info-row"><span class="schedule-info-label">Giám thị:</span><span class="schedule-info-val">${proctorText}</span></div>
                ${s.classSection ? `<div class="schedule-info-row"><span class="schedule-info-label">Lớp học phần:</span><span class="schedule-info-val"><span class="badge bg-light text-dark border">${s.classSection}</span></span></div>` : ''}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const isMakeup = s.type === 'makeup_class';
    const badgeHTML = isMakeup
      ? '<span class="badge bg-info-subtle text-info border border-info-subtle px-2 py-1 fw-bold"><i class="bi bi-arrow-repeat me-1"></i>Lịch học bù</span>'
      : '<span class="badge-schedule-class"><i class="bi bi-circle-fill"></i> Lịch học</span>';
    const attParams = new URLSearchParams();
    if (s.courseClassId) attParams.set('courseClassId', String(s.courseClassId));
    if (s.classSection) attParams.set('courseCode', s.classSection);
    if (s.id) attParams.set('scheduleId', String(s.id));
    attParams.set('course', s.course || '');
    attParams.set('date', window.UniStore.toISODate(currentSelectedDate));
    if (s.fromPeriod && s.toPeriod) {
      attParams.set('periods', `${s.fromPeriod}-${s.toPeriod}`);
      attParams.set('fromPeriod', String(s.fromPeriod));
      attParams.set('toPeriod', String(s.toPeriod));
    } else if (s.periods) {
      attParams.set('periods', String(s.periods).replace(/\s+/g, ''));
    }
    if (s.startTime) attParams.set('startTime', s.startTime);
    if (s.endTime) attParams.set('endTime', s.endTime);
    const attUrl = window.UniLayout.buildRouteUrl('attendance', `?${attParams.toString()}`);
    const attBtnHTML = isPast
      ? `<button type="button" class="btn btn-sm btn-light text-muted p-1 px-2 disabled" disabled title="Lịch đã qua — Đã khóa điểm danh"><i class="bi bi-lock-fill me-1"></i> Điểm danh</button>`
      : `<a href="${attUrl}" class="btn btn-sm btn-light text-primary p-1 px-2" title="Điểm danh QR"><i class="bi bi-qr-code-scan me-1"></i> Điểm danh</a>`;

    return `
      <div class="schedule-item-card type-class${pastCardClass}">
        <div class="schedule-card-inner">
          <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
            <div>${badgeHTML}${pastBadge}</div>
            <div class="d-flex align-items-center gap-2">
              ${attBtnHTML}
              <button class="btn btn-sm btn-schedule-cancel px-2 py-1" ${disAttr} title="${isPast ? 'Lịch đã qua — Đã khóa' : 'Báo hủy lịch'}" onclick="window.cancelSchedule(${s.id})"><i class="bi bi-calendar-x me-1"></i>Hủy lịch</button>
              <button class="btn btn-sm btn-light text-secondary p-1 px-2" ${disAttr} title="${isPast ? 'Lịch đã qua — Đã khóa' : 'Chỉnh sửa'}" onclick="window.editSchedule(${s.id})"><i class="bi bi-pencil"></i></button>
              <span class="vr text-muted opacity-25"></span>
              <button class="btn btn-sm btn-light text-danger p-1 px-2" ${disAttr} title="${isPast ? 'Lịch đã qua — Đã khóa' : 'Xóa vĩnh viễn'}" onclick="window.deleteSchedule(${s.id})"><i class="bi bi-trash"></i></button>
              <i class="bi bi-calendar3 text-muted fs-5 ms-1"></i>
            </div>
          </div>
          <h5 class="schedule-course-title">${s.course}</h5>
          <div class="row g-2">
            <div class="col-md-6">
              <div class="schedule-info-row"><span class="schedule-info-label">Tiết:</span><span class="schedule-info-val">${s.periods}</span></div>
              <div class="schedule-info-row"><span class="schedule-info-label">Giờ:</span><span class="schedule-info-val">${s.timeRange}</span></div>
              ${s.classSection ? `<div class="schedule-info-row"><span class="schedule-info-label">Lớp học phần:</span><span class="schedule-info-val"><span class="badge bg-light text-dark border">${s.classSection}</span></span></div>` : ''}
            </div>
            <div class="col-md-6">
              <div class="schedule-info-row"><span class="schedule-info-label">Phòng:</span><span class="schedule-info-val text-primary">${s.room} (${s.building})</span></div>
              <div class="schedule-info-row"><span class="schedule-info-label">Giảng viên:</span><span class="schedule-info-val">${s.teacher}</span></div>
              ${s.dateRange ? `<div class="schedule-info-row"><span class="schedule-info-label">Thời gian:</span><span class="schedule-info-val">${s.dateRange}</span></div>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderScheduleUI() {
    const selectedIso = window.UniStore.toISODate(currentSelectedDate);
    const labelEl = document.getElementById('currentMonthYearLabel');
    if (labelEl) labelEl.innerText = `tháng ${currentSelectedMonth}, ${currentSelectedYear}`;
    const pickerYearEl = document.getElementById('pickerYearDisplay');
    if (pickerYearEl) pickerYearEl.innerText = currentSelectedYear;

    document.querySelectorAll('.month-btn-item').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.getAttribute('data-month'), 10) === currentSelectedMonth);
    });

    const dayOfWeek = currentSelectedDate.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const mondayDate = new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() + diffToMonday);
    const dayShortNames = ['Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7', 'CN'];

    document.querySelectorAll('.week-day-strip .week-day-item').forEach((dayItem, idx) => {
      const cellDate = new Date(mondayDate.getFullYear(), mondayDate.getMonth(), mondayDate.getDate() + idx);
      const cellIso = window.UniStore.toISODate(cellDate);
      const cellKey = window.UniStore.getDayKeyFromDate(cellDate);
      const cellLabel = window.UniStore.formatShortDayLabel(cellDate);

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
        if (daySchedules.some(s => s.type === 'canceled')) dayItem.classList.add('has-schedule-canceled');
        else if (daySchedules.some(s => s.type === 'exam')) dayItem.classList.add('has-schedule-exam');
        else dayItem.classList.add('has-schedule-class');
      }
    });

    const daySchedules = getSchedulesForDate(currentSelectedDate);
    const cardsHTML = daySchedules.length === 0
      ? '<div class="text-center py-5 bg-light rounded-3 border"><i class="bi bi-calendar2-x fs-1 text-muted d-block mb-2"></i><h6 class="fw-bold text-secondary mb-1">Không có lịch học / thi</h6><p class="small text-muted mb-0">Ngày này hiện đang trống lịch đào tạo.</p></div>'
      : daySchedules.map(buildScheduleCardHTML).join('');

    const weekBadge = document.getElementById('weekTimelineBadge');
    const weekCards = document.getElementById('weekCardsContainer');
    if (weekBadge) weekBadge.innerText = currentSelectedDayLabel;
    if (weekCards) weekCards.innerHTML = cardsHTML;

    const dayTitle = document.getElementById('dayViewTitleDate');
    const daySub = document.getElementById('dayViewCountSubtitle');
    const dayBadge = document.getElementById('dayTimelineBadge');
    const dayCards = document.getElementById('dayCardsContainer');
    if (dayTitle) dayTitle.innerText = `Ngày ${window.UniStore.formatVNDate(currentSelectedDate)}`;
    if (daySub) daySub.innerText = `Tổng cộng ${daySchedules.length} ca học / thi`;
    if (dayBadge) dayBadge.innerText = currentSelectedDayLabel;
    if (dayCards) dayCards.innerHTML = cardsHTML;

    const monthBadge = document.getElementById('monthTimelineBadge');
    const monthCards = document.getElementById('monthCardsContainer');
    if (monthBadge) monthBadge.innerText = currentSelectedDayLabel;
    if (monthCards) monthCards.innerHTML = cardsHTML;

    const tbody = document.getElementById('monthCalendarBody');
    if (tbody) {
      const year = currentSelectedYear;
      const monthIdx = currentSelectedMonth - 1;
      const firstDay = new Date(year, monthIdx, 1);
      const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
      const startOffset = (firstDay.getDay() + 6) % 7;
      let html = '';
      let currentDay = 1;
      const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

      for (let i = 0; i < totalCells; i++) {
        if (i % 7 === 0) html += '<tr>';
        if (i < startOffset || currentDay > daysInMonth) {
          html += '<td></td>';
        } else {
          const cellDate = new Date(year, monthIdx, currentDay);
          const cellIso = window.UniStore.toISODate(cellDate);
          const isWeekend = (i % 7) >= 5;
          const isActive = cellIso === selectedIso;
          const ds = getSchedulesForDate(cellDate);
          let dotClass = '';
          if (ds.length > 0) {
            if (ds.some(s => s.type === 'canceled')) dotClass = 'dot-canceled';
            else if (ds.some(s => s.type === 'exam')) dotClass = 'dot-exam';
            else dotClass = 'dot-class';
          }
          const classes = ['month-day-cell', isWeekend ? 'text-danger' : '', isActive ? 'active-day' : '', dotClass].filter(Boolean).join(' ');
          html += `<td><div class="${classes}" data-date-iso="${cellIso}">${currentDay}</div></td>`;
          currentDay++;
        }
        if (i % 7 === 6) html += '</tr>';
      }
      tbody.innerHTML = html;
      tbody.querySelectorAll('.month-day-cell').forEach(cell => {
        cell.addEventListener('click', () => {
          const iso = cell.getAttribute('data-date-iso');
          if (!iso) return;
          const p = iso.split('-');
          syncDateState(new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)));
          renderScheduleUI();
        });
      });
    }
  }

  window.cancelSchedule = function (id) {
    const item = schedulesCache.find(s => s.id === id);
    if (!item) return;
    if (isScheduleOccurrencePast(item, currentSelectedDate)) {
      window.UniStore.showToast('Buổi học / thi đã qua thời gian diễn ra, đã khóa thao tác.', 'warning');
      return;
    }
    const activeIso = window.UniStore.toISODate(currentSelectedDate);
    const activeDateFormatted = window.UniStore.formatShortDayMonth(activeIso);
    const isRegular = item.type === 'regular_class';

    window.UniStore.getSwalBootstrap().fire({
      title: 'Xác nhận hủy lịch?',
      text: isRegular
        ? `Buổi học "${item.course}" ngày ${activeDateFormatted} (${item.room}) sẽ bị hủy!`
        : `Lịch "${item.course}" (${item.room}) sẽ chuyển sang trạng thái Đã hủy!`,
      icon: 'warning',
      input: 'text',
      inputLabel: 'Lý do hủy lịch (không bắt buộc)',
      inputPlaceholder: 'VD: Giảng viên bận công tác, lớp nghỉ...',
      showCancelButton: true,
      confirmButtonText: 'Đồng ý, hủy lịch!',
      cancelButtonText: 'Không, giữ lại!',
      reverseButtons: true
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiJson(`/admin/schedules/${id}/cancel-date`, {
            method: 'POST',
            body: JSON.stringify({
              canceledDate: activeIso,
              reason: result.value ? result.value.trim() : ''
            })
          });
          await loadSchedulesData();
          window.UniStore.showToast('Đã hủy lịch!');
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      }
    });
  };

  window.restoreSchedule = async function (id) {
    const item = schedulesCache.find(s => s.id === id);
    if (item && isScheduleOccurrencePast(item, currentSelectedDate)) {
      window.UniStore.showToast('Buổi học / thi đã qua thời gian diễn ra, đã khóa thao tác.', 'warning');
      return;
    }
    const activeIso = window.UniStore.toISODate(currentSelectedDate);
    try {
      await apiJson(`/admin/schedules/${id}/cancel-date?date=${encodeURIComponent(activeIso)}`, {
        method: 'DELETE'
      });
      await loadSchedulesData();
      window.UniStore.showToast('Đã khôi phục buổi học!');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.deleteSchedule = function (id) {
    const item = schedulesCache.find(s => s.id === id);
    if (!item) return;
    if (isScheduleOccurrencePast(item, currentSelectedDate)) {
      window.UniStore.showToast('Lịch đã qua thời gian diễn ra, không thể xóa.', 'warning');
      return;
    }
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa vĩnh viễn lịch này?',
      text: `Bạn có chắc chắn muốn xóa lịch "${item.course}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Có, xóa ngay!',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiJson(`/admin/schedules/${id}`, { method: 'DELETE' });
          await loadSchedulesData();
          window.UniStore.showToast('Đã xóa lịch thành công!');
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      }
    });
  };

  function initAddScheduleModal() {
    const modalEl = document.getElementById('addScheduleModal');
    const modalTitleEl = document.getElementById('addScheduleModalLabel');
    const form = document.getElementById('formAddSchedule');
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
    const hourInput = document.getElementById('examHourInput');
    const minuteInput = document.getElementById('examMinuteInput');
    const previewBadge = document.getElementById('examTimeBadgePreview');
    const submitBtn = document.getElementById('btnSubmitAddSchedule');

    let currentScheduleType = null;
    let editingScheduleId = null;
    let isOpeningForEdit = false;
    if (!deptSelect || !courseSelect) return;

    const PERIOD_TIMES = {
      1: { start: '07:30', end: '08:15' }, 2: { start: '08:15', end: '09:00' },
      3: { start: '09:10', end: '09:55' }, 4: { start: '10:00', end: '10:45' },
      5: { start: '10:45', end: '11:30' }, 6: { start: '12:30', end: '13:15' },
      7: { start: '13:15', end: '14:00' }, 8: { start: '14:10', end: '14:55' },
      9: { start: '15:00', end: '15:45' }, 10: { start: '15:45', end: '16:30' },
      11: { start: '17:30', end: '18:15' }, 12: { start: '18:15', end: '19:00' },
      13: { start: '19:00', end: '19:45' }, 14: { start: '19:45', end: '20:30' },
      15: { start: '20:30', end: '21:15' }
    };

    function buildPeriodOptions(placeholder, minP = 1) {
      let html = `<option value="" selected disabled>${placeholder}</option>`;
      for (let p = minP; p <= 15; p++) {
        html += `<option value="${p}">Tiết ${p} (${PERIOD_TIMES[p].start} - ${PERIOD_TIMES[p].end})</option>`;
      }
      return html;
    }

    function clearErr(el, eid) {
      el?.classList.remove('is-invalid');
      document.getElementById(eid)?.classList.add('d-none');
    }

    function setErr(el, eid, msg) {
      el?.classList.add('is-invalid');
      const errEl = document.getElementById(eid);
      if (errEl) {
        if (msg) errEl.innerHTML = `<i class="bi bi-exclamation-circle-fill"></i> ${msg}`;
        errEl.classList.remove('d-none');
      }
      return el;
    }

    function applyScheduleTypeUI(type) {
      currentScheduleType = type;
      typeBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-type') === type));
      clearErr(document.getElementById('scheduleTypeSelector'), 'errorScheduleType');
      timeGroupEmptyHint?.classList.add('d-none');

      if (type === 'exam') {
        teacherClassGrid?.classList.add('exam-mode');
        proctor2ColWrapper?.classList.remove('d-none');
        if (teacherLabel) teacherLabel.innerHTML = '<i class="bi bi-person-badge me-1 text-primary"></i> Cán bộ coi thi / Giám thị 1 <span class="text-danger">*</span>';
        examOnlyFields.forEach(el => el.classList.remove('d-none'));
        timeGroupRegular?.classList.add('d-none');
        timeGroupSpecific?.classList.remove('d-none');
        if (labelSpecificDate) labelSpecificDate.innerHTML = 'Ngày diễn ra thi <span class="text-danger">*</span>';
        groupExamTime?.classList.remove('d-none');
        groupMakeupTimeDisplayWrap?.classList.add('d-none');
        groupMakeupTime?.classList.add('d-none');
      } else if (type === 'makeup_class') {
        teacherClassGrid?.classList.remove('exam-mode');
        proctor2ColWrapper?.classList.add('d-none');
        if (teacherLabel) teacherLabel.innerHTML = 'Giảng viên phụ trách <span class="text-danger">*</span>';
        examOnlyFields.forEach(el => el.classList.add('d-none'));
        timeGroupRegular?.classList.add('d-none');
        timeGroupSpecific?.classList.remove('d-none');
        if (labelSpecificDate) labelSpecificDate.innerHTML = 'Ngày học bù <span class="text-danger">*</span>';
        groupExamTime?.classList.add('d-none');
        groupMakeupTimeDisplayWrap?.classList.remove('d-none');
        groupMakeupTime?.classList.remove('d-none');
      } else {
        teacherClassGrid?.classList.remove('exam-mode');
        proctor2ColWrapper?.classList.add('d-none');
        if (teacherLabel) teacherLabel.innerHTML = 'Giảng viên phụ trách <span class="text-danger">*</span>';
        examOnlyFields.forEach(el => el.classList.add('d-none'));
        timeGroupRegular?.classList.remove('d-none');
        timeGroupSpecific?.classList.add('d-none');
      }
    }

    function populateCourseClassQuickSelect(preselectedId = '') {
      if (!modalCourseClassSelect) return;
      modalCourseClassSelect.innerHTML = '<option value="">-- Tự chọn thủ công bên dưới hoặc chọn Lớp học phần --</option>' +
        courseClassesCache.map(cc => `<option value="${cc.id}">${cc.code} — ${cc.subjectName} (${cc.lecturerName || 'Chưa phân công'} • ${cc.studentCount} SV)</option>`).join('');
      modalCourseClassSelect.value = preselectedId ? String(preselectedId) : '';
    }

    function populateDeptChildren(deptId, prefill = {}) {
      if (!deptId) {
        courseSelect.disabled = true;
        courseSelect.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Khoa trước --</option>';
        teacherSelect.disabled = true;
        teacherSelect.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Khoa trước --</option>';
        if (teacher2Select) { teacher2Select.disabled = true; teacher2Select.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Khoa trước --</option>'; }
        if (classSectionSelect) { classSectionSelect.disabled = true; classSectionSelect.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Khoa trước --</option>'; }
        return;
      }

      const deptSubjects = subjectsCache.filter(s => String(s.departmentId) === String(deptId));
      const deptLecturers = activeLecturersCache.filter(l => String(l.departmentId) === String(deptId));
      const deptCourseClasses = courseClassesCache.filter(c => String(c.departmentId) === String(deptId));

      courseSelect.disabled = false;
      courseSelect.innerHTML = '<option value="" selected disabled>-- Chọn Môn học --</option>' +
        deptSubjects.map(s => `<option value="${s.id}">${s.code} — ${s.name}</option>`).join('');
      courseSelect.value = prefill.subjectId ? String(prefill.subjectId) : '';
      clearErr(courseSelect, 'errorCourse');

      teacherSelect.disabled = false;
      teacherSelect.innerHTML = '<option value="" selected disabled>-- Chọn Giảng viên --</option>' +
        deptLecturers.map(t => `<option value="${t.id}">${t.fullName} (${t.code})</option>`).join('');
      teacherSelect.value = prefill.lecturerId ? String(prefill.lecturerId) : '';
      clearErr(teacherSelect, 'errorTeacher');

      if (teacher2Select) {
        teacher2Select.disabled = false;
        teacher2Select.innerHTML = '<option value="" selected disabled>-- Chọn Giám thị 2 --</option>' +
          deptLecturers.map(t => `<option value="${t.id}">${t.fullName} (${t.code})</option>`).join('');
        teacher2Select.value = prefill.proctor2LecturerId ? String(prefill.proctor2LecturerId) : '';
        clearErr(teacher2Select, 'errorTeacher2');
      }

      if (classSectionSelect) {
        classSectionSelect.disabled = false;
        classSectionSelect.innerHTML = '<option value="" selected disabled>-- Chọn Lớp học phần --</option>' +
          deptCourseClasses.map(cc => `<option value="${cc.id}">${cc.code} — ${cc.subjectName}</option>`).join('');
        classSectionSelect.value = prefill.courseClassId ? String(prefill.courseClassId) : '';
        clearErr(classSectionSelect, 'errorClassSection');
      }
    }

    function resolveBuildingId(buildingName) {
      if (!buildingName) return '';
      const norm = buildingName.trim().toLowerCase();
      if (norm === 'khu a' || norm === 'nhà a' || norm === 'tòa khu a') return 'toa_a';
      if (norm === 'khu b' || norm === 'nhà b' || norm === 'tòa khu b') return 'toa_b';
      if (norm === 'khu c' || norm === 'nhà c' || norm === 'tòa khu c') return 'toa_c';
      if (norm === 'khu d' || norm === 'nhà d' || norm === 'giảng đường d' || norm === 'tòa khu d') return 'toa_d';
      const found = window.UniStore.MOCK_INFRA.buildings.find(b => b.name.toLowerCase() === norm || b.id === norm);
      return found ? found.id : '';
    }

    function populateBuildingRooms(buildingId, prefillRoom = '') {
      if (!buildingId) {
        roomSelect.disabled = true;
        roomSelect.innerHTML = '<option value="" selected disabled>-- Chọn Phòng --</option>';
        return;
      }
      const rooms = window.UniStore.MOCK_INFRA.rooms[buildingId] || [];
      roomSelect.disabled = false;
      const roomNames = rooms.map(r => r.name);
      if (prefillRoom && !roomNames.includes(prefillRoom)) {
        roomNames.push(prefillRoom);
      }
      roomSelect.innerHTML = '<option value="" selected disabled>-- Chọn Phòng --</option>' +
        roomNames.map(name => `<option value="${name}">${name}</option>`).join('');
      roomSelect.value = prefillRoom && roomNames.includes(prefillRoom) ? prefillRoom : '';
      clearErr(roomSelect, 'errorRoom');
    }

    function resetModalState() {
      editingScheduleId = null;
      if (modalTitleEl) modalTitleEl.innerText = 'Thêm Lịch Học / Lịch Thi';
      document.querySelectorAll('#formAddSchedule .is-invalid').forEach(el => el.classList.remove('is-invalid'));
      document.querySelectorAll('#formAddSchedule .field-error-msg').forEach(el => el.classList.add('d-none'));
      document.getElementById('scheduleConflictAlertBanner')?.classList.add('d-none');

      currentScheduleType = null;
      typeBtns.forEach(b => b.classList.remove('active'));
      teacherClassGrid?.classList.remove('exam-mode');
      proctor2ColWrapper?.classList.add('d-none');
      timeGroupEmptyHint?.classList.remove('d-none');
      timeGroupRegular?.classList.add('d-none');
      timeGroupSpecific?.classList.add('d-none');
      examOnlyFields.forEach(el => el.classList.add('d-none'));

      populateCourseClassQuickSelect('');
      deptSelect.innerHTML = '<option value="" selected disabled>-- Chọn Khoa / Viện --</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      deptSelect.value = '';
      populateDeptChildren('');

      buildingSelect.innerHTML = '<option value="" selected disabled>-- Chọn Tòa nhà --</option>' +
        window.UniStore.MOCK_INFRA.buildings.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
      buildingSelect.value = '';
      populateBuildingRooms('');

      if (regularDaySelect) regularDaySelect.value = '';
      if (regularFromPeriod) { regularFromPeriod.innerHTML = buildPeriodOptions('-- Từ tiết --', 1); regularFromPeriod.value = ''; }
      if (regularToPeriod) { regularToPeriod.innerHTML = '<option value="" selected disabled>-- Chọn Từ tiết trước --</option>'; regularToPeriod.disabled = true; }
      if (regularTimeDisplay) regularTimeDisplay.innerText = '';
      if (regularStartDate) regularStartDate.value = '';
      if (regularEndDate) regularEndDate.value = '';
      if (specificDate) specificDate.value = '';
      if (makeupFromPeriod) { makeupFromPeriod.innerHTML = buildPeriodOptions('-- Từ tiết --', 1); makeupFromPeriod.value = ''; }
      if (makeupToPeriod) { makeupToPeriod.innerHTML = '<option value="" selected disabled>-- Chọn Từ tiết trước --</option>'; makeupToPeriod.disabled = true; }
      if (makeupTimeDisplay) makeupTimeDisplay.innerText = '';
      if (hourInput) hourInput.value = '07';
      if (minuteInput) minuteInput.value = '30';
      if (previewBadge) previewBadge.innerText = '07:30 - 09:00';
      if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-check-circle me-1"></i> Lưu Lịch';
    }

    window.editSchedule = function (id) {
      const item = schedulesCache.find(s => s.id === id);
      if (!item || !modalEl) return;
      if (isScheduleOccurrencePast(item, currentSelectedDate)) {
        window.UniStore.showToast('Lịch đã qua thời gian diễn ra, không thể chỉnh sửa.', 'warning');
        return;
      }
      isOpeningForEdit = true;
      resetModalState();
      editingScheduleId = id;
      if (modalTitleEl) modalTitleEl.innerText = 'Chỉnh Sửa Lịch Học / Lịch Thi';

      applyScheduleTypeUI(item.type);
      populateCourseClassQuickSelect(item.courseClassId || '');

      deptSelect.value = item.departmentId ? String(item.departmentId) : '';
      populateDeptChildren(item.departmentId, {
        subjectId: item.subjectId,
        lecturerId: item.lecturerId,
        proctor2LecturerId: item.proctor2LecturerId,
        courseClassId: item.courseClassId
      });

      const bldId = resolveBuildingId(item.building);
      buildingSelect.value = bldId;
      populateBuildingRooms(bldId, item.room);

      if (item.type === 'regular_class') {
        if (regularDaySelect && item.dayOfWeek) regularDaySelect.value = String(item.dayOfWeek);
        if (item.fromPeriod && item.toPeriod) {
          regularFromPeriod.value = String(item.fromPeriod);
          regularToPeriod.innerHTML = buildPeriodOptions('-- Đến tiết --', item.fromPeriod);
          regularToPeriod.disabled = false;
          regularToPeriod.value = String(item.toPeriod);
          regularTimeDisplay.innerText = `Khung giờ: ${PERIOD_TIMES[item.fromPeriod].start} - ${PERIOD_TIMES[item.toPeriod].end}`;
        }
        if (regularStartDate && item.startDate) regularStartDate.value = item.startDate;
        if (regularEndDate && item.endDate) regularEndDate.value = item.endDate;
      } else if (item.type === 'makeup_class') {
        if (specificDate && item.startDate) specificDate.value = item.startDate;
        if (item.fromPeriod && item.toPeriod) {
          makeupFromPeriod.value = String(item.fromPeriod);
          makeupToPeriod.innerHTML = buildPeriodOptions('-- Đến tiết --', item.fromPeriod);
          makeupToPeriod.disabled = false;
          makeupToPeriod.value = String(item.toPeriod);
          makeupTimeDisplay.innerText = `Khung giờ: ${PERIOD_TIMES[item.fromPeriod].start} - ${PERIOD_TIMES[item.toPeriod].end}`;
        }
      } else {
        if (specificDate && item.startDate) specificDate.value = item.startDate;
        if (item.startTime) {
          const parts = item.startTime.split(':');
          if (hourInput && minuteInput && parts.length === 2) {
            hourInput.value = parseInt(parts[0], 10);
            minuteInput.value = parseInt(parts[1], 10);
          }
          if (previewBadge) previewBadge.innerText = `${item.startTime} - ${item.endTime || ''}`;
        }
        const fmtEl = document.getElementById('modalExamFormat');
        const durEl = document.getElementById('modalExamDuration');
        if (fmtEl && item.examFormat) fmtEl.value = item.examFormat;
        if (durEl && item.examDurationMinutes) durEl.value = String(item.examDurationMinutes);
      }

      if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-check-circle me-1"></i> Lưu Thay Đổi';
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    };

    modalEl?.addEventListener('show.bs.modal', () => {
      if (isOpeningForEdit) { isOpeningForEdit = false; return; }
      resetModalState();
    });

    typeBtns.forEach(btn => btn.addEventListener('click', () => applyScheduleTypeUI(btn.getAttribute('data-type'))));

    modalCourseClassSelect?.addEventListener('change', () => {
      const cc = courseClassesCache.find(x => String(x.id) === String(modalCourseClassSelect.value));
      if (!cc) return;
      deptSelect.value = String(cc.departmentId);
      clearErr(deptSelect, 'errorDept');
      populateDeptChildren(cc.departmentId, {
        subjectId: cc.subjectId,
        lecturerId: cc.lecturerId,
        courseClassId: cc.id
      });
    });

    deptSelect.addEventListener('change', () => {
      clearErr(deptSelect, 'errorDept');
      populateDeptChildren(deptSelect.value);
    });
    buildingSelect.addEventListener('change', () => {
      clearErr(buildingSelect, 'errorBuilding');
      populateBuildingRooms(buildingSelect.value);
    });

    function wirePeriodRange(fromEl, toEl, displayEl) {
      if (!fromEl || !toEl) return;
      fromEl.addEventListener('change', () => {
        const f = parseInt(fromEl.value, 10);
        toEl.innerHTML = buildPeriodOptions('-- Đến tiết --', f);
        toEl.disabled = false;
        toEl.value = String(f);
        if (displayEl) displayEl.innerText = `Khung giờ: ${PERIOD_TIMES[f].start} - ${PERIOD_TIMES[f].end}`;
      });
      toEl.addEventListener('change', () => {
        const f = parseInt(fromEl.value, 10);
        const t = parseInt(toEl.value, 10);
        if (displayEl && PERIOD_TIMES[f] && PERIOD_TIMES[t]) {
          displayEl.innerText = `Khung giờ: ${PERIOD_TIMES[f].start} - ${PERIOD_TIMES[t].end}`;
        }
      });
    }
    wirePeriodRange(regularFromPeriod, regularToPeriod, regularTimeDisplay);
    wirePeriodRange(makeupFromPeriod, makeupToPeriod, makeupTimeDisplay);

    function computeExamEndTime(startH, startM, durationMins) {
      const total = startH * 60 + startM + durationMins;
      const eh = Math.floor(total / 60) % 24;
      const em = total % 60;
      return `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`;
    }

    function updateExamPreview() {
      const h = parseInt(hourInput?.value || '7', 10);
      const m = parseInt(minuteInput?.value || '30', 10);
      const dur = parseInt(document.getElementById('modalExamDuration')?.value || '90', 10);
      const startStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const endStr = computeExamEndTime(h, m, dur);
      if (previewBadge) previewBadge.innerText = `${startStr} - ${endStr}`;
    }
    [hourInput, minuteInput].forEach(inp => inp?.addEventListener('input', updateExamPreview));
    document.getElementById('modalExamDuration')?.addEventListener('change', updateExamPreview);

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const invalidEls = [];
      if (!currentScheduleType) invalidEls.push(setErr(document.getElementById('scheduleTypeSelector'), 'errorScheduleType', 'Vui lòng chọn loại lịch'));
      if (!deptSelect.value) invalidEls.push(setErr(deptSelect, 'errorDept'));
      if (!courseSelect.value) invalidEls.push(setErr(courseSelect, 'errorCourse'));
      if (!teacherSelect.value) invalidEls.push(setErr(teacherSelect, 'errorTeacher'));
      if (classSectionSelect && !classSectionSelect.value) invalidEls.push(setErr(classSectionSelect, 'errorClassSection'));
      if (!buildingSelect.value) invalidEls.push(setErr(buildingSelect, 'errorBuilding'));
      if (!roomSelect.value) invalidEls.push(setErr(roomSelect, 'errorRoom'));

      if (currentScheduleType === 'regular_class') {
        if (!regularDaySelect.value) invalidEls.push(setErr(regularDaySelect, 'errorRegularDay'));
        if (!regularFromPeriod.value) invalidEls.push(setErr(regularFromPeriod, 'errorRegularFrom'));
        if (!regularToPeriod.value) invalidEls.push(setErr(regularToPeriod, 'errorRegularTo'));
        if (!regularStartDate.value) invalidEls.push(setErr(regularStartDate, 'errorRegularStart'));
        if (!regularEndDate.value) invalidEls.push(setErr(regularEndDate, 'errorRegularEnd'));
      } else {
        if (!specificDate.value) invalidEls.push(setErr(specificDate, 'errorSpecificDate'));
      }
      if (invalidEls.length > 0) return;

      const bldName = window.UniStore.MOCK_INFRA.buildings.find(b => b.id === buildingSelect.value)?.name || buildingSelect.value;

      const payload = {
        courseClassId: classSectionSelect && classSectionSelect.value ? Number(classSectionSelect.value) : null,
        subjectId: Number(courseSelect.value),
        departmentId: Number(deptSelect.value),
        lecturerId: Number(teacherSelect.value),
        proctor2LecturerId: (currentScheduleType === 'exam' && teacher2Select && teacher2Select.value) ? Number(teacher2Select.value) : null,
        type: currentScheduleType,
        building: bldName,
        room: roomSelect.value,
        status: 'active'
      };

      if (currentScheduleType === 'regular_class') {
        const f = parseInt(regularFromPeriod.value, 10);
        const t = parseInt(regularToPeriod.value, 10);
        payload.dayOfWeek = parseInt(regularDaySelect.value, 10);
        payload.fromPeriod = f;
        payload.toPeriod = t;
        payload.startTime = PERIOD_TIMES[f].start;
        payload.endTime = PERIOD_TIMES[t].end;
        payload.startDate = regularStartDate.value;
        payload.endDate = regularEndDate.value;
      } else if (currentScheduleType === 'makeup_class') {
        const f = parseInt(makeupFromPeriod.value || '1', 10);
        const t = parseInt(makeupToPeriod.value || String(f), 10);
        payload.fromPeriod = f;
        payload.toPeriod = t;
        payload.startTime = PERIOD_TIMES[f].start;
        payload.endTime = PERIOD_TIMES[t].end;
        payload.startDate = specificDate.value;
        payload.endDate = specificDate.value;
      } else {
        const h = parseInt(hourInput?.value || '7', 10);
        const m = parseInt(minuteInput?.value || '30', 10);
        const dur = parseInt(document.getElementById('modalExamDuration')?.value || '90', 10);
        payload.startTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        payload.endTime = computeExamEndTime(h, m, dur);
        payload.startDate = specificDate.value;
        payload.endDate = specificDate.value;
        payload.examFormat = document.getElementById('modalExamFormat')?.value || 'Tự luận';
        payload.examDurationMinutes = dur;
      }

      try {
        document.getElementById('scheduleConflictAlertBanner')?.classList.add('d-none');
        if (editingScheduleId) {
          await apiJson(`/admin/schedules/${editingScheduleId}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
          await apiJson('/admin/schedules', { method: 'POST', body: JSON.stringify(payload) });
        }
        await loadSchedulesData();
        bootstrap.Modal.getInstance(modalEl)?.hide();
        window.UniStore.showToast(editingScheduleId ? 'Đã cập nhật lịch thành công!' : 'Đã thêm lịch mới thành công!', 'success');
      } catch (err) {
        const msg = err.message || 'Không thể lưu lịch học / lịch thi.';
        const banner = document.getElementById('scheduleConflictAlertBanner');
        const textEl = document.getElementById('scheduleConflictAlertText');
        if (textEl) textEl.textContent = msg;
        if (banner) {
          banner.classList.remove('d-none');
          banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        window.UniStore.showToast(msg, 'danger', 9000);
      }
    });

    resetModalState();
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncDateState(currentSelectedDate);

    document.querySelectorAll('#scheduleSegmentedNav .nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#scheduleSegmentedNav .nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.getAttribute('data-subview');
        document.querySelectorAll('.schedule-subview').forEach(v => v.classList.add('d-none'));
        document.getElementById(target)?.classList.remove('d-none');
      });
    });

    const pickerBtn = document.getElementById('monthYearPickerBtn');
    const pickerPopup = document.getElementById('monthYearPickerPopup');
    pickerBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      pickerPopup?.classList.toggle('show');
    });
    document.addEventListener('click', (e) => {
      if (pickerPopup && !pickerPopup.contains(e.target) && pickerBtn && !pickerBtn.contains(e.target)) {
        pickerPopup.classList.remove('show');
      }
    });
    document.getElementById('prevYearBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      syncDateState(new Date(currentSelectedYear - 1, currentSelectedMonth - 1, 1));
      renderScheduleUI();
    });
    document.getElementById('nextYearBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      syncDateState(new Date(currentSelectedYear + 1, currentSelectedMonth - 1, 1));
      renderScheduleUI();
    });
    document.querySelectorAll('.month-btn-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const m = parseInt(btn.getAttribute('data-month'), 10);
        syncDateState(new Date(currentSelectedYear, m - 1, 1));
        pickerPopup?.classList.remove('show');
        renderScheduleUI();
      });
    });

    document.getElementById('prevWeekBtn')?.addEventListener('click', () => {
      syncDateState(new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() - 7));
      renderScheduleUI();
    });
    document.getElementById('nextWeekBtn')?.addEventListener('click', () => {
      syncDateState(new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() + 7));
      renderScheduleUI();
    });
    document.querySelectorAll('.week-day-item').forEach(item => {
      item.addEventListener('click', () => {
        const iso = item.getAttribute('data-date-iso');
        if (iso) {
          const p = iso.split('-');
          syncDateState(new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)));
          renderScheduleUI();
        }
      });
    });

    document.getElementById('prevDayBtn')?.addEventListener('click', () => {
      syncDateState(new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() - 1));
      renderScheduleUI();
    });
    document.getElementById('nextDayBtn')?.addEventListener('click', () => {
      syncDateState(new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() + 1));
      renderScheduleUI();
    });

    initAddScheduleModal();
    loadSchedulesData();
  });
})(window);
