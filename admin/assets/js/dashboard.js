// UniStudent Admin - Dashboard Page Controller
(function (window) {
  'use strict';

  function updateDashboardKPIs() {
    const st = window.UniStore.getState();
    const students = st.usersData.filter(u => u.role === 'STUDENT');
    const activeStudents = students.filter(u => u.status === 'active').length;
    const pendingStudents = students.filter(u => u.status === 'pending').length;
    const teachers = st.usersData.filter(u => u.role === 'TEACHER' || u.role === 'DEAN');
    const pendingTeachers = teachers.filter(u => u.status === 'pending').length;
    const pendingLost = st.lostFoundData.filter(i => i.approvalStatus === 'pending').length;
    const pendingMarket = st.marketData.filter(i => i.approvalStatus === 'pending').length;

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
    if (kpiTchSub) kpiTchSub.innerText = `Thuộc ${st.departmentsData.length} Khoa / Viện`;
    if (kpiCc) kpiCc.innerText = st.courseClassesData.length;
    if (kpiCcSub) kpiCcSub.innerText = `${st.subjectsData.length} môn học đang mở`;
    if (kpiPend) kpiPend.innerText = pendingLost + pendingMarket + pendingStudents + pendingTeachers;
    if (kpiPendSub) kpiPendSub.innerText = `${pendingLost} Đồ thất lạc • ${pendingMarket} Chợ SV • ${pendingStudents + pendingTeachers} TK`;
  }

  function renderDashboardCharts() {
    const attCanvas = document.getElementById('attendanceWeeklyChart');
    if (attCanvas && typeof Chart !== 'undefined') {
      new Chart(attCanvas.getContext('2d'), {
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
          plugins: { legend: { display: false } },
          scales: {
            y: { min: 80, max: 100, ticks: { callback: (val) => val + '%' } }
          }
        }
      });
    }

    const st = window.UniStore.getState();
    const pending = st.lostFoundData.filter(i => i.approvalStatus === 'pending').length;
    const approved = st.lostFoundData.filter(i => i.approvalStatus === 'approved' && !i.isReturned).length;
    const returned = st.lostFoundData.filter(i => i.isReturned).length;
    const total = st.lostFoundData.length;

    const totalBadge = document.getElementById('lostFoundChartTotalBadge');
    if (totalBadge) totalBadge.innerText = `${total} tin`;

    const legendEl = document.getElementById('lostFoundChartLegend');
    const items = [
      { label: 'Đợi duyệt', count: pending, color: '#f59e0b', badgeClass: 'bg-warning-subtle text-warning-emphasis border-warning-subtle' },
      { label: 'Đã duyệt (chưa trả)', count: approved, color: '#4f46e5', badgeClass: 'bg-primary-subtle text-primary border-primary-subtle' },
      { label: 'Đã trao trả', count: returned, color: '#10b981', badgeClass: 'bg-success-subtle text-success border-success-subtle' }
    ];
    if (legendEl) {
      legendEl.innerHTML = items.map(it => {
        const pct = total > 0 ? Math.round((it.count / total) * 100) : 0;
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

    const categoryCanvas = document.getElementById('categoryPieChart');
    if (categoryCanvas && typeof Chart !== 'undefined') {
      new Chart(categoryCanvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: ['Đợi duyệt', 'Đã duyệt (chưa trả)', 'Đã trao trả'],
          datasets: [{
            data: [pending, approved, returned],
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
                  const sum = context.dataset.data.reduce((a, b) => a + b, 0);
                  const pct = sum > 0 ? Math.round((val / sum) * 100) : 0;
                  return ` ${context.label}: ${val} tin (${pct}%)`;
                }
              }
            }
          }
        }
      });
    }
  }

  function renderTodaySchedulesTable() {
    const tbody = document.getElementById('scheduleTableBody');
    if (!tbody) return;
    const st = window.UniStore.getState();
    const todayIso = window.UniStore.getRealTodayISO();
    const todayObj = new Date();
    const todayDayKey = window.UniStore.getDayKeyFromDate(todayObj);
    const todayTime = new Date(todayObj.getFullYear(), todayObj.getMonth(), todayObj.getDate()).getTime();

    const todayItems = st.schedulesData.filter(s => {
      if (s.type === 'canceled') return s.dateStr === todayIso;
      if (s.type === 'makeup_class' || s.type === 'exam') return s.dateStr === todayIso;
      if (s.type === 'regular_class' && s.dayKey === todayDayKey) {
        if (!s.dateRange) return true;
        const delim = s.dateRange.includes('đến') ? 'đến' : ' - ';
        const p = s.dateRange.split(delim).map(x => x.trim());
        if (p.length === 2) {
          const sd = window.UniStore.parseVNDateToObj(p[0]);
          const ed = window.UniStore.parseVNDateToObj(p[1]);
          if (sd && ed) return todayTime >= sd.getTime() && todayTime <= ed.getTime();
        }
        return true;
      }
      return false;
    });

    const listToShow = todayItems.length > 0 ? todayItems : st.schedulesData.slice(0, 4);

    if (listToShow.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">Không có lịch học / thi nào hôm nay.</td></tr>';
      return;
    }

    tbody.innerHTML = listToShow.map(s => {
      const typeBadge = s.type === 'exam'
        ? '<span class="badge bg-success-subtle text-success">Lịch thi</span>'
        : s.type === 'canceled'
          ? '<span class="badge bg-danger-subtle text-danger">Đã hủy</span>'
          : '<span class="badge bg-warning-subtle text-warning-emphasis">Lịch học</span>';
      const attUrl = window.UniLayout.buildRouteUrl(
        'attendance',
        `?course=${encodeURIComponent(s.course)}&date=${encodeURIComponent(todayIso)}&periods=${encodeURIComponent(s.periods || '')}`
      );
      const actionHtml = (s.type === 'regular_class' || s.type === 'makeup_class')
        ? `<a href="${attUrl}" class="btn btn-sm btn-light text-primary"><i class="bi bi-qr-code-scan me-1"></i>Điểm danh</a>`
        : `<a href="${window.UniLayout.buildRouteUrl('schedules')}" class="btn btn-sm btn-light text-secondary">Xem lịch</a>`;

      return `
        <tr>
          <td>${typeBadge}</td>
          <td><strong>${s.course}</strong><div class="small text-muted">${s.classSection || ''}</div></td>
          <td class="small">${s.dept || ''}</td>
          <td class="small">${s.teacher || ''}</td>
          <td><span class="badge bg-light text-dark border">${s.room || ''}</span></td>
          <td class="small text-nowrap">${s.periods} (${s.timeRange})</td>
          <td><span class="badge bg-info-subtle text-info">${s.status || 'Đang diễn ra'}</span></td>
          <td class="text-end text-nowrap">${actionHtml}</td>
        </tr>
      `;
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const btnAllSched = document.getElementById('btnViewAllSchedules');
    if (btnAllSched && window.UniLayout) {
      btnAllSched.href = window.UniLayout.buildRouteUrl('schedules');
    }
    updateDashboardKPIs();
    renderDashboardCharts();
    renderTodaySchedulesTable();
  });
})(window);
