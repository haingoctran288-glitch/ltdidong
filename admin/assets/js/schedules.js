// UniStudent Admin - Schedules & Exams Page Controller
(function (window) {
  'use strict';

  const _now = new Date();
  let currentSelectedDate = new Date(_now.getFullYear(), _now.getMonth(), _now.getDate());
  let currentSelectedYear = currentSelectedDate.getFullYear();
  let currentSelectedMonth = currentSelectedDate.getMonth() + 1;
  let currentSelectedDayKey = window.UniStore.getDayKeyFromDate(currentSelectedDate);
  let currentSelectedDayLabel = window.UniStore.formatShortDayLabel(currentSelectedDate);

  function syncDateState(newDate) {
    currentSelectedDate = new Date(newDate.getFullYear(), newDate.getMonth(), newDate.getDate());
    currentSelectedYear = currentSelectedDate.getFullYear();
    currentSelectedMonth = currentSelectedDate.getMonth() + 1;
    currentSelectedDayKey = window.UniStore.getDayKeyFromDate(currentSelectedDate);
    currentSelectedDayLabel = window.UniStore.formatShortDayLabel(currentSelectedDate);
  }

  function getSchedulesForDate(dateObj) {
    const st = window.UniStore.getState();
    const iso = window.UniStore.toISODate(dateObj);
    const dayKey = window.UniStore.getDayKeyFromDate(dateObj);
    const targetTime = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()).getTime();
    const results = [];

    st.schedulesData.forEach(s => {
      if (s.type !== 'regular_class' && s.dateStr && s.dateStr === iso) {
        results.push(s);
        return;
      }
      const isRegular = s.type === 'regular_class' || (s.type === 'canceled' && s.originalType === 'regular_class');
      if (isRegular && s.dayKey === dayKey) {
        let inRange = true;
        if (s.dateRange) {
          const delim = s.dateRange.includes('đến') ? 'đến' : ' - ';
          const p = s.dateRange.split(delim).map(x => x.trim());
          if (p.length === 2) {
            const sd = window.UniStore.parseVNDateToObj(p[0]);
            const ed = window.UniStore.parseVNDateToObj(p[1]);
            if (sd && ed) inRange = targetTime >= sd.getTime() && targetTime <= ed.getTime();
          }
        }
        if (inRange) {
          if (Array.isArray(s.canceledDates) && s.canceledDates.includes(iso)) {
            results.push({
              ...s,
              type: 'canceled',
              dateStr: iso,
              status: 'Đã báo hủy buổi này',
              canceledReason: (s.canceledReasons && s.canceledReasons[iso]) || 'Lịch học buổi này đã được báo hủy.'
            });
          } else {
            results.push(s);
          }
        }
      }
    });
    return results;
  }

  function buildScheduleCardHTML(s) {
    if (s.type === 'canceled') {
      return `
        <div class="schedule-item-card type-canceled">
          <div class="schedule-card-inner">
            <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
              <span class="badge-schedule-canceled"><i class="bi bi-x-circle-fill"></i> Đã hủy lịch</span>
              <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-light text-secondary p-1 px-2" title="Chỉnh sửa / Khôi phục" onclick="window.editSchedule('${s.id}')"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-light text-danger p-1 px-2" title="Xóa vĩnh viễn" onclick="window.deleteSchedule('${s.id}')"><i class="bi bi-trash"></i></button>
                <i class="bi bi-calendar-x text-danger fs-5 ms-1"></i>
              </div>
            </div>
            <h5 class="schedule-course-title">${s.course}</h5>
            <div class="row g-2">
              <div class="col-md-6">
                <div class="schedule-info-row"><span class="schedule-info-label">Tiết dự kiến:</span><span class="schedule-info-val">${s.periods}</span></div>
                <div class="schedule-info-row"><span class="schedule-info-label">Giờ:</span><span class="schedule-info-val">${s.timeRange}</span></div>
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
        <div class="schedule-item-card type-exam">
          <div class="schedule-card-inner">
            <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
              <span class="badge-schedule-exam"><i class="bi bi-circle-fill"></i> Lịch thi</span>
              <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-schedule-cancel px-2 py-1" title="Báo hủy lịch" onclick="window.cancelSchedule('${s.id}')"><i class="bi bi-calendar-x me-1"></i>Hủy lịch</button>
                <button class="btn btn-sm btn-light text-secondary p-1 px-2" title="Chỉnh sửa" onclick="window.editSchedule('${s.id}')"><i class="bi bi-pencil"></i></button>
                <span class="vr text-muted opacity-25"></span>
                <button class="btn btn-sm btn-light text-danger p-1 px-2" title="Xóa vĩnh viễn" onclick="window.deleteSchedule('${s.id}')"><i class="bi bi-trash"></i></button>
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
                <div class="schedule-info-row"><span class="schedule-info-label">Phòng thi:</span><span class="schedule-info-val text-danger">${s.room}</span></div>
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
    const attUrl = window.UniLayout.buildRouteUrl(
      'attendance',
      `?course=${encodeURIComponent(s.course)}&date=${encodeURIComponent(window.UniStore.toISODate(currentSelectedDate))}&periods=${encodeURIComponent(s.periods || '')}`
    );

    return `
      <div class="schedule-item-card type-class">
        <div class="schedule-card-inner">
          <div class="d-flex justify-content-between align-items-center mb-1 flex-wrap gap-2">
            ${badgeHTML}
            <div class="d-flex align-items-center gap-2">
              <a href="${attUrl}" class="btn btn-sm btn-light text-primary p-1 px-2" title="Điểm danh QR"><i class="bi bi-qr-code-scan me-1"></i> Điểm danh</a>
              <button class="btn btn-sm btn-schedule-cancel px-2 py-1" title="Báo hủy lịch" onclick="window.cancelSchedule('${s.id}')"><i class="bi bi-calendar-x me-1"></i>Hủy lịch</button>
              <button class="btn btn-sm btn-light text-secondary p-1 px-2" title="Chỉnh sửa" onclick="window.editSchedule('${s.id}')"><i class="bi bi-pencil"></i></button>
              <span class="vr text-muted opacity-25"></span>
              <button class="btn btn-sm btn-light text-danger p-1 px-2" title="Xóa vĩnh viễn" onclick="window.deleteSchedule('${s.id}')"><i class="bi bi-trash"></i></button>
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
              <div class="schedule-info-row"><span class="schedule-info-label">Phòng:</span><span class="schedule-info-val text-primary">${s.room}</span></div>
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

    // Week Day Strip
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
    const st = window.UniStore.getState();
    const item = st.schedulesData.find(s => s.id === id);
    if (!item) return;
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
    }).then((result) => {
      if (result.isConfirmed) {
        if (isRegular) {
          if (!Array.isArray(item.canceledDates)) item.canceledDates = [];
          if (!item.canceledDates.includes(activeIso)) item.canceledDates.push(activeIso);
          if (!item.canceledReasons || typeof item.canceledReasons !== 'object') item.canceledReasons = {};
          item.canceledReasons[activeIso] = result.value ? result.value.trim() : 'Lịch học buổi này đã được báo hủy.';
        } else {
          item.originalType = item.type;
          item.type = 'canceled';
          item.status = 'Đã báo hủy';
          item.canceledReason = result.value ? result.value.trim() : 'Lịch đã được hủy theo thông báo của Đào tạo.';
        }
        window.UniStore.saveState();
        renderScheduleUI();
        window.UniStore.showToast('Đã hủy lịch!');
      }
    });
  };

  window.deleteSchedule = function (id) {
    const st = window.UniStore.getState();
    const item = st.schedulesData.find(s => s.id === id);
    if (!item) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa vĩnh viễn lịch này?',
      text: `Bạn có chắc chắn muốn xóa lịch "${item.course}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Có, xóa ngay!',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        st.schedulesData = st.schedulesData.filter(s => s.id !== id);
        window.UniStore.saveState();
        renderScheduleUI();
        window.UniStore.showToast('Đã xóa lịch thành công!');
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

    function populateCourseClassQuickSelect(preselectedCode = '') {
      const st = window.UniStore.getState();
      if (!modalCourseClassSelect) return;
      modalCourseClassSelect.innerHTML = '<option value="">-- Tự chọn thủ công bên dưới hoặc chọn Lớp học phần --</option>' +
        st.courseClassesData.map(cc => `<option value="${cc.id}">${cc.code} — ${cc.course} (${cc.teacher} • ${(cc.studentMssvs || []).length} SV)</option>`).join('');
      if (preselectedCode) {
        const matched = st.courseClassesData.find(cc => cc.code === preselectedCode);
        modalCourseClassSelect.value = matched ? matched.id : '';
      } else {
        modalCourseClassSelect.value = '';
      }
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
      const st = window.UniStore.getState();
      const deptObj = st.departmentsData.find(d => d.id === deptId);
      const deptName = deptObj ? deptObj.name : '';

      const courses = [...new Set([...st.subjectsData.filter(s => s.dept === deptName).map(s => s.name), ...st.courseClassesData.filter(c => c.dept === deptName).map(c => c.course), ...(prefill.course ? [prefill.course] : [])])];
      const teachers = [...new Set([...window.UniStore.getSystemTeachersList(), ...(prefill.teacher ? [prefill.teacher] : [])])];
      const sections = [...new Set([...st.courseClassesData.filter(c => c.dept === deptName).map(c => c.code), ...(prefill.classSection ? [prefill.classSection] : [])])];

      courseSelect.disabled = false;
      courseSelect.innerHTML = '<option value="" selected disabled>-- Chọn Môn học --</option>' + courses.map(c => `<option value="${c}">${c}</option>`).join('');
      courseSelect.value = prefill.course || '';
      clearErr(courseSelect, 'errorCourse');

      teacherSelect.disabled = false;
      teacherSelect.innerHTML = '<option value="" selected disabled>-- Chọn Giảng viên --</option>' + teachers.map(t => `<option value="${t}">${t}</option>`).join('');
      teacherSelect.value = prefill.teacher || '';
      clearErr(teacherSelect, 'errorTeacher');

      if (teacher2Select) {
        teacher2Select.disabled = false;
        teacher2Select.innerHTML = '<option value="" selected disabled>-- Chọn Giám thị 2 --</option>' + teachers.map(t => `<option value="${t}">${t}</option>`).join('');
        teacher2Select.value = prefill.teacher2 || '';
        clearErr(teacher2Select, 'errorTeacher2');
      }

      if (classSectionSelect) {
        classSectionSelect.disabled = false;
        classSectionSelect.innerHTML = '<option value="" selected disabled>-- Chọn Lớp học phần --</option>' + sections.map(sec => `<option value="${sec}">${sec}</option>`).join('');
        classSectionSelect.value = prefill.classSection || '';
        clearErr(classSectionSelect, 'errorClassSection');
      }
    }

    function populateBuildingRooms(buildingId, prefillRoom = '') {
      if (!buildingId) {
        roomSelect.disabled = true;
        roomSelect.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Tòa nhà trước --</option>';
        return;
      }
      const rooms = window.UniStore.MOCK_INFRA.rooms[buildingId] || [];
      roomSelect.disabled = false;
      roomSelect.innerHTML = '<option value="" selected disabled>-- Chọn Phòng --</option>' + rooms.map(r => `<option value="${r.name}">${r.name}</option>`).join('');
      roomSelect.value = prefillRoom || '';
      clearErr(roomSelect, 'errorRoom');
    }

    function resetModalState() {
      editingScheduleId = null;
      if (modalTitleEl) modalTitleEl.innerText = 'Thêm Lịch Học / Lịch Thi';
      document.querySelectorAll('#formAddSchedule .is-invalid').forEach(el => el.classList.remove('is-invalid'));
      document.querySelectorAll('#formAddSchedule .field-error-msg').forEach(el => el.classList.add('d-none'));

      currentScheduleType = null;
      typeBtns.forEach(b => b.classList.remove('active'));
      teacherClassGrid?.classList.remove('exam-mode');
      proctor2ColWrapper?.classList.add('d-none');
      timeGroupEmptyHint?.classList.remove('d-none');
      timeGroupRegular?.classList.add('d-none');
      timeGroupSpecific?.classList.add('d-none');
      examOnlyFields.forEach(el => el.classList.add('d-none'));

      const st = window.UniStore.getState();
      populateCourseClassQuickSelect('');
      deptSelect.innerHTML = '<option value="" selected disabled>-- Chọn Khoa / Viện --</option>' +
        st.departmentsData.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      deptSelect.value = '';
      populateDeptChildren('');

      buildingSelect.innerHTML = '<option value="" selected disabled>-- Chọn Tòa nhà --</option>' +
        window.UniStore.MOCK_INFRA.buildings.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
      buildingSelect.value = '';
      populateBuildingRooms('');

      if (regularDaySelect) regularDaySelect.value = '';
      if (regularFromPeriod) { regularFromPeriod.innerHTML = buildPeriodOptions('-- Từ tiết --', 1); regularFromPeriod.value = ''; }
      if (regularToPeriod) { regularToPeriod.innerHTML = '<option value="" selected disabled>-- Chọn Từ tiết trước --</option>'; regularToPeriod.disabled = true; }
      if (regularTimeDisplay) regularTimeDisplay.value = '-- : --';
      if (regularStartDate) { regularStartDate.value = ''; delete regularStartDate.dataset.iso; }
      if (regularEndDate) { regularEndDate.value = ''; delete regularEndDate.dataset.iso; }
      if (specificDate) specificDate.value = '';
      if (makeupFromPeriod) { makeupFromPeriod.innerHTML = buildPeriodOptions('-- Từ tiết --', 1); makeupFromPeriod.value = ''; }
      if (makeupToPeriod) { makeupToPeriod.innerHTML = '<option value="" selected disabled>-- Chọn Từ tiết trước --</option>'; makeupToPeriod.disabled = true; }
      if (makeupTimeDisplay) makeupTimeDisplay.value = '-- : --';
      if (hourInput) hourInput.value = '';
      if (minuteInput) minuteInput.value = '';
      if (previewBadge) previewBadge.innerText = '--h--';
      if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-check-circle me-1"></i> Lưu &amp; Thêm Lịch';
    }

    window.editSchedule = function (id) {
      const st = window.UniStore.getState();
      const item = st.schedulesData.find(s => s.id === id);
      if (!item || !modalEl) return;
      isOpeningForEdit = true;
      resetModalState();
      editingScheduleId = id;
      if (modalTitleEl) modalTitleEl.innerText = 'Chỉnh Sửa Lịch Học / Lịch Thi';

      const editType = item.type === 'canceled' ? (item.originalType || 'regular_class') : item.type;
      applyScheduleTypeUI(editType);
      populateCourseClassQuickSelect(item.classSection || '');

      const matchedDept = st.departmentsData.find(d => d.name === item.dept) || st.departmentsData[0];
      const deptId = matchedDept ? matchedDept.id : 'cntt';
      deptSelect.value = deptId;
      populateDeptChildren(deptId, { course: item.course, teacher: item.teacher, teacher2: item.teacher2 || '', classSection: item.classSection || '' });

      const matchedBld = window.UniStore.MOCK_INFRA.buildings.find(b => b.name === item.building) || window.UniStore.MOCK_INFRA.buildings[0];
      const bldId = matchedBld ? matchedBld.id : 'toa_a';
      buildingSelect.value = bldId;
      populateBuildingRooms(bldId, item.room);

      if (editType === 'regular_class') {
        if (regularDaySelect && item.dayLabel) regularDaySelect.value = item.dayLabel;
        const pNums = (item.periods || '').match(/\d+/g);
        if (pNums && pNums.length >= 2) {
          regularFromPeriod.value = pNums[0];
          regularToPeriod.innerHTML = buildPeriodOptions('-- Đến tiết --', parseInt(pNums[0], 10));
          regularToPeriod.disabled = false;
          regularToPeriod.value = pNums[1];
          regularTimeDisplay.value = `${PERIOD_TIMES[pNums[0]].start} - ${PERIOD_TIMES[pNums[1]].end}`;
        }
        if (item.dateRange) {
          const parts = item.dateRange.split(item.dateRange.includes('đến') ? 'đến' : ' - ').map(x => x.trim());
          if (parts.length === 2) {
            const sd = window.UniStore.parseVNDateToObj(parts[0]);
            const ed = window.UniStore.parseVNDateToObj(parts[1]);
            if (sd && regularStartDate) { regularStartDate.dataset.iso = window.UniStore.toISODate(sd); regularStartDate.value = window.UniStore.formatVNDate(sd); }
            if (ed && regularEndDate) { regularEndDate.dataset.iso = window.UniStore.toISODate(ed); regularEndDate.value = window.UniStore.formatVNDate(ed); }
          }
        }
      } else if (editType === 'makeup_class') {
        if (specificDate && item.dateStr) specificDate.value = item.dateStr;
        const pNums = (item.periods || '').match(/\d+/g);
        if (pNums && pNums.length >= 2) {
          makeupFromPeriod.value = pNums[0];
          makeupToPeriod.innerHTML = buildPeriodOptions('-- Đến tiết --', parseInt(pNums[0], 10));
          makeupToPeriod.disabled = false;
          makeupToPeriod.value = pNums[1];
          makeupTimeDisplay.value = `${PERIOD_TIMES[pNums[0]].start} - ${PERIOD_TIMES[pNums[1]].end}`;
        }
      } else {
        if (specificDate && item.dateStr) specificDate.value = item.dateStr;
        const m = (item.timeRange || '').match(/(\d{1,2})h(\d{2})/);
        if (m && hourInput && minuteInput) {
          hourInput.value = m[1];
          minuteInput.value = m[2];
          if (previewBadge) previewBadge.innerText = `${m[1].padStart(2, '0')}h${m[2]}`;
        }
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
      const st = window.UniStore.getState();
      const cc = st.courseClassesData.find(x => x.id === modalCourseClassSelect.value);
      if (!cc) return;
      const matchedDept = st.departmentsData.find(d => d.name === cc.dept) || st.departmentsData[0];
      if (matchedDept) {
        deptSelect.value = matchedDept.id;
        clearErr(deptSelect, 'errorDept');
        populateDeptChildren(matchedDept.id, { course: cc.course, teacher: cc.teacher, classSection: cc.code });
      }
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
        if (displayEl) displayEl.value = `${PERIOD_TIMES[f].start} - ${PERIOD_TIMES[f].end}`;
      });
      toEl.addEventListener('change', () => {
        const f = parseInt(fromEl.value, 10);
        const t = parseInt(toEl.value, 10);
        if (displayEl && PERIOD_TIMES[f] && PERIOD_TIMES[t]) {
          displayEl.value = `${PERIOD_TIMES[f].start} - ${PERIOD_TIMES[t].end}`;
        }
      });
    }
    wirePeriodRange(regularFromPeriod, regularToPeriod, regularTimeDisplay);
    wirePeriodRange(makeupFromPeriod, makeupToPeriod, makeupTimeDisplay);

    [hourInput, minuteInput].forEach(inp => inp?.addEventListener('input', () => {
      const h = (hourInput.value || '').padStart(2, '0');
      const m = (minuteInput.value || '').padStart(2, '0');
      if (previewBadge) previewBadge.innerText = (hourInput.value && minuteInput.value) ? `${h}h${m}` : '--h--';
    }));

    // Simple native date picker fallback on regularStartDate / regularEndDate
    [regularStartDate, regularEndDate].forEach(inp => {
      if (!inp) return;
      inp.removeAttribute('readonly');
      inp.type = 'date';
      inp.addEventListener('change', () => {
        inp.dataset.iso = inp.value;
      });
    });

    form?.addEventListener('submit', (e) => {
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

      const st = window.UniStore.getState();
      const deptName = st.departmentsData.find(d => d.id === deptSelect.value)?.name || '';
      const bldName = window.UniStore.MOCK_INFRA.buildings.find(b => b.id === buildingSelect.value)?.name || '';
      const dayMap = { 'Thứ 2': 'th2', 'Thứ 3': 'th3', 'Thứ 4': 'th4', 'Thứ 5': 'th5', 'Thứ 6': 'th6', 'Thứ 7': 'th7', 'Chủ Nhật': 'cn' };

      let payload = {
        id: editingScheduleId || ('SCH_' + Date.now()),
        type: currentScheduleType,
        course: courseSelect.value,
        classSection: classSectionSelect ? classSectionSelect.value : '',
        dept: deptName,
        teacher: teacherSelect.value,
        teacher2: currentScheduleType === 'exam' && teacher2Select ? teacher2Select.value : '',
        room: roomSelect.value,
        building: bldName,
        status: currentScheduleType === 'exam' ? 'Sắp thi' : 'Đang diễn ra'
      };

      if (currentScheduleType === 'regular_class') {
        const f = parseInt(regularFromPeriod.value, 10);
        const t = parseInt(regularToPeriod.value, 10);
        payload.dayLabel = regularDaySelect.value;
        payload.dayKey = dayMap[regularDaySelect.value] || 'th4';
        payload.periods = `${f} - ${t}`;
        payload.timeRange = `${PERIOD_TIMES[f].start} - ${PERIOD_TIMES[t].end}`;
        const sd = window.UniStore.parseVNDateToObj(regularStartDate.value);
        const ed = window.UniStore.parseVNDateToObj(regularEndDate.value);
        payload.dateRange = (sd && ed) ? `${window.UniStore.formatVNStandardDate(window.UniStore.toISODate(sd))} đến ${window.UniStore.formatVNStandardDate(window.UniStore.toISODate(ed))}` : '';
        payload.dateStr = regularStartDate.value;
      } else if (currentScheduleType === 'makeup_class') {
        const f = parseInt(makeupFromPeriod.value, 10);
        const t = parseInt(makeupToPeriod.value, 10);
        const dObj = window.UniStore.parseVNDateToObj(specificDate.value);
        payload.dateStr = specificDate.value;
        payload.dayKey = dObj ? window.UniStore.getDayKeyFromDate(dObj) : 'th4';
        payload.periods = `${f} - ${t}`;
        payload.timeRange = `${PERIOD_TIMES[f].start} - ${PERIOD_TIMES[t].end}`;
      } else {
        const dObj = window.UniStore.parseVNDateToObj(specificDate.value);
        payload.dateStr = specificDate.value;
        payload.dayKey = dObj ? window.UniStore.getDayKeyFromDate(dObj) : 'th5';
        payload.periods = 'Ca thi';
        payload.timeRange = `${(hourInput.value || '12').padStart(2, '0')}h${(minuteInput.value || '30').padStart(2, '0')}`;
        payload.examFormat = document.getElementById('modalExamFormat')?.value || 'Tự luận';
        payload.examDuration = document.getElementById('modalExamDuration')?.value || '90 phút';
      }

      if (editingScheduleId) {
        const idx = st.schedulesData.findIndex(x => x.id === editingScheduleId);
        if (idx !== -1) st.schedulesData[idx] = payload;
      } else {
        st.schedulesData.unshift(payload);
      }

      window.UniStore.saveState();
      renderScheduleUI();
      bootstrap.Modal.getInstance(modalEl)?.hide();
      window.UniStore.showToast(editingScheduleId ? 'Đã cập nhật lịch thành công!' : 'Đã thêm lịch mới thành công!');
    });

    resetModalState();
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncDateState(currentSelectedDate);

    // Segmented Subviews [ Ngày | Tuần | Tháng ]
    document.querySelectorAll('#scheduleSegmentedNav .nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#scheduleSegmentedNav .nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.getAttribute('data-subview');
        document.querySelectorAll('.schedule-subview').forEach(v => v.classList.add('d-none'));
        document.getElementById(target)?.classList.remove('d-none');
      });
    });

    // Month/Year Picker
    const pickerBtn = document.getElementById('monthYearPickerBtn');
    const pickerPopup = document.getElementById('monthYearPickerPopup');
    pickerBtn?.addEventListener('click', (e) => { e.stopPropagation(); pickerPopup?.classList.toggle('show'); });
    document.addEventListener('click', (e) => {
      if (pickerPopup && !pickerPopup.contains(e.target) && e.target !== pickerBtn) pickerPopup.classList.remove('show');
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

    // Week Day Strip & Prev/Next Week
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

    // Day View Prev/Next
    document.getElementById('prevDayBtn')?.addEventListener('click', () => {
      syncDateState(new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() - 1));
      renderScheduleUI();
    });
    document.getElementById('nextDayBtn')?.addEventListener('click', () => {
      syncDateState(new Date(currentSelectedDate.getFullYear(), currentSelectedDate.getMonth(), currentSelectedDate.getDate() + 1));
      renderScheduleUI();
    });

    initAddScheduleModal();
    renderScheduleUI();
  });
})(window);
