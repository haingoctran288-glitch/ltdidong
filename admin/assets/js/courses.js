// UniStudent Admin - Subjects & Course Classes Page Controller (REST API)
(function (window) {
  'use strict';

  let subjectsCache = [];
  let courseClassesCache = [];
  let departmentsCache = [];
  let activeLecturersCache = [];
  let activeStudentsCache = [];
  let adminClassesCache = [];

  let currentTab = 'subjects';
  let editingSubjectId = null;
  let editingCourseClassId = null;
  let currentDetailCourseClassId = null;
  let ccTempSelectedIds = new Set();
  let ccConflictStudentsMap = {};

  function hideConflictBanner() {
    const banner = document.getElementById('ccConflictAlertBanner');
    if (banner) banner.classList.add('d-none');
  }

  function getSelectedConflictedStudents() {
    const list = [];
    ccTempSelectedIds.forEach(sid => {
      const conflictCode = ccConflictStudentsMap[sid] || ccConflictStudentsMap[String(sid)];
      if (conflictCode) {
        const st = activeStudentsCache.find(s => s.id === sid);
        if (st) list.push({ ...st, conflictCode });
      }
    });
    return list;
  }

  function buildConflictBannerHtml(conflicts, classCode, semester, subjectLabel, fallbackMsg) {
    if (!conflicts || conflicts.length === 0) {
      return `<div class="fw-bold text-dark mb-1">${fallbackMsg || 'Phát hiện sinh viên trùng môn học'}</div>
        <div class="text-secondary">Bỏ chọn các sinh viên bị trùng khỏi lớp đang tạo/sửa hoặc chuyển lớp cho sinh viên ở màn hình quản lý lớp.</div>`;
    }
    const preview = conflicts.slice(0, 3).map(st => {
      const cls = st.administrativeClassCode || 'Chưa xếp lớp';
      return `<li class="mb-1"><strong>${st.code}</strong> - ${st.fullName} <span class="text-muted">(${cls})</span> → Đã có ở lớp <span class="badge bg-danger-subtle text-danger border border-danger-subtle">${st.conflictCode}</span></li>`;
    }).join('');
    const extra = conflicts.length > 3 ? `<div class="text-muted fst-italic mb-1">... và ${conflicts.length - 3} sinh viên khác.</div>` : '';
    return `
      <div class="fw-bold text-dark mb-1">
        Không thể lưu lớp ${classCode || '(mới)'} (${semester}) — Môn ${subjectLabel}:
      </div>
      <ul class="ps-3 mb-1">${preview}</ul>
      ${extra}
      <div class="text-secondary mt-1">Bỏ chọn các sinh viên này khỏi lớp đang tạo/sửa hoặc chuyển lớp cho sinh viên ở màn hình quản lý lớp.</div>
    `;
  }

  function buildConflictToastText(conflicts, classCode, semester, subjectLabel, fallbackMsg) {
    if (!conflicts || conflicts.length === 0) return fallbackMsg || 'Sinh viên bị trùng môn học.';
    const lines = conflicts.slice(0, 3).map(st => {
      const cls = st.administrativeClassCode || 'Chưa xếp lớp';
      return `• ${st.code} - ${st.fullName} (${cls}) → Đã có ở lớp ${st.conflictCode}`;
    });
    if (conflicts.length > 3) lines.push(`... và ${conflicts.length - 3} sinh viên khác.`);
    return `Không thể lưu lớp ${classCode || '(mới)'} (${semester}) — Môn ${subjectLabel}:\n${lines.join('\n')}\nBỏ chọn các sinh viên này khỏi lớp hoặc chuyển lớp cho sinh viên.`;
  }

  function showConflictBanner(conflicts, classCode, semester, subjectLabel, fallbackMsg) {
    const banner = document.getElementById('ccConflictAlertBanner');
    const textEl = document.getElementById('ccConflictAlertText');
    const removeBtn = document.getElementById('btnRemoveConflictedStudents');
    if (textEl) {
      textEl.innerHTML = buildConflictBannerHtml(conflicts, classCode, semester, subjectLabel, fallbackMsg);
    }
    if (removeBtn) {
      removeBtn.classList.toggle('d-none', !conflicts || conflicts.length === 0);
    }
    if (banner) banner.classList.remove('d-none');
  }

  async function loadSubjectStudentConflicts(subjectId, excludeId = null, dropConflictedFromSelection = false) {
    if (!subjectId) {
      ccConflictStudentsMap = {};
      renderChecklist();
      return;
    }
    try {
      const excludeParam = excludeId ? `&excludeCourseClassId=${excludeId}` : '';
      const data = await apiJson(`/admin/course-classes/conflicts?subjectId=${subjectId}&semester=HK1-2026${excludeParam}`);
      ccConflictStudentsMap = data || {};
      if (dropConflictedFromSelection) {
        Object.keys(ccConflictStudentsMap).forEach(sid => {
          ccTempSelectedIds.delete(Number(sid));
        });
      }
    } catch {
      ccConflictStudentsMap = {};
    }
    renderChecklist();
  }

  let currentSubjectPage = 1;
  let currentSubjectPageSize = 5;
  let currentCcPage = 1;
  let currentCcPageSize = 5;

  async function apiJson(url, options = {}) {
    const res = await window.UniAuth.authFetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Thao tác thất bại');
    }
    return data;
  }

  window.goToSubjectPage = function (p) {
    currentSubjectPage = p;
    renderSubjectsTable();
  };

  window.goToCourseClassPage = function (p) {
    currentCcPage = p;
    renderCourseClassesTable();
  };

  function switchTab(tab) {
    currentTab = tab;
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

  function populateDeptFilter() {
    const subjDeptF = document.getElementById('subjectDeptFilter');
    if (subjDeptF) {
      const prev = subjDeptF.value || 'all';
      subjDeptF.innerHTML = '<option value="all">Tất cả Khoa phụ trách</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      subjDeptF.value = prev;
    }
  }

  async function loadAllCoursesData() {
    try {
      const [subjects, classes, depts, lecturers, students, adminClasses] = await Promise.all([
        apiJson('/admin/subjects'),
        apiJson('/admin/course-classes'),
        apiJson('/admin/departments'),
        apiJson('/admin/lecturers?activeOnly=true'),
        apiJson('/admin/students?status=active'),
        apiJson('/admin/administrative-classes')
      ]);
      subjectsCache = Array.isArray(subjects) ? subjects : [];
      courseClassesCache = Array.isArray(classes) ? classes : [];
      departmentsCache = Array.isArray(depts) ? depts : [];
      activeLecturersCache = Array.isArray(lecturers) ? lecturers : [];
      activeStudentsCache = Array.isArray(students) ? students : [];
      adminClassesCache = Array.isArray(adminClasses) ? adminClasses : [];

      populateDeptFilter();
      renderSubjectsTable();
      renderCourseClassesTable();
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  }

  function renderSubjectsTable() {
    const tbody = document.getElementById('subjectsTableBody');
    const countBadge = document.getElementById('subjectCountBadge');
    if (!tbody) return;

    if (countBadge) countBadge.innerText = subjectsCache.length;

    const query = (document.getElementById('subjectSearchInput')?.value || '').trim().toLowerCase();
    const deptVal = document.getElementById('subjectDeptFilter')?.value || 'all';

    const filtered = subjectsCache.filter(sb => {
      const matchDept = deptVal === 'all' || String(sb.departmentId) === deptVal;
      const matchQuery = !query || (sb.code || '').toLowerCase().includes(query) || (sb.name || '').toLowerCase().includes(query);
      return matchDept && matchQuery;
    });

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / currentSubjectPageSize));
    if (currentSubjectPage > totalPages) currentSubjectPage = totalPages;
    if (currentSubjectPage < 1) currentSubjectPage = 1;
    const startIdx = (currentSubjectPage - 1) * currentSubjectPageSize;
    const endIdx = Math.min(startIdx + currentSubjectPageSize, totalItems);
    const pageItems = filtered.slice(startIdx, endIdx);

    const infoEl = document.getElementById('subjectPaginationInfo');
    if (infoEl) {
      infoEl.innerText = totalItems === 0 ? 'Hiển thị 0–0 trên tổng số 0 môn học' : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalItems} môn học`;
    }
    const pgEl = document.getElementById('subjectPaginationControls');
    if (pgEl) pgEl.innerHTML = window.UniLayout.renderPaginationHTML(currentSubjectPage, totalPages, 'goToSubjectPage');

    if (totalItems === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center py-5 text-muted"><i class="bi bi-book fs-3 d-block mb-2"></i>Không có môn học nào phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = pageItems.map(sb => `
      <tr>
        <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-bold px-2 py-1">${sb.code}</span></td>
        <td><div class="fw-bold text-dark">${sb.name}</div></td>
        <td class="text-center"><span class="badge bg-light text-dark border">${sb.credits} TC</span></td>
        <td class="small text-secondary">${sb.departmentName || '—'}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa môn học" onclick="window.openEditSubjectModal(${sb.id})"><i class="bi bi-pencil-square me-1"></i>Sửa</button>
          <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa môn học" onclick="window.deleteSubject(${sb.id})"><i class="bi bi-trash3 me-1"></i>Xóa</button>
        </td>
      </tr>
    `).join('');
  }

  window.openEditSubjectModal = function (id) {
    const sb = subjectsCache.find(x => x.id === id);
    const modalEl = document.getElementById('subjectFormModal');
    if (!sb || !modalEl) return;
    editingSubjectId = id;
    document.getElementById('subjectFormModalTitle').innerText = `Chỉnh sửa Môn học (${sb.code})`;
    document.getElementById('subjCodeInput').value = sb.code;
    document.getElementById('subjNameInput').value = sb.name;
    document.getElementById('subjCreditsInput').value = sb.credits;
    const deptSelect = document.getElementById('subjDeptSelect');
    if (deptSelect) {
      deptSelect.innerHTML = '<option value="" disabled>-- Chọn Khoa phụ trách --</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      deptSelect.value = sb.departmentId ? String(sb.departmentId) : '';
    }
    document.querySelectorAll('#formSubject .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formSubject .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.deleteSubject = function (id) {
    const sb = subjectsCache.find(x => x.id === id);
    if (!sb) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa môn học?',
      text: `Xác nhận xóa môn "${sb.code} — ${sb.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await apiJson(`/admin/subjects/${id}`, { method: 'DELETE' });
          await loadAllCoursesData();
          window.UniStore.showToast(`Đã xóa môn học "${sb.name}"!`);
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      }
    });
  };

  function renderCourseClassesTable() {
    const tbody = document.getElementById('courseClassesTableBody');
    const countBadge = document.getElementById('courseClassCountBadge');
    const searchInput = document.getElementById('courseClassSearchInput');
    if (!tbody) return;

    if (countBadge) countBadge.innerText = courseClassesCache.length;

    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const filtered = courseClassesCache.filter(cc => {
      if (!query) return true;
      return (cc.code || '').toLowerCase().includes(query) ||
        (cc.subjectName || '').toLowerCase().includes(query) ||
        (cc.lecturerName || '').toLowerCase().includes(query) ||
        (cc.departmentName || '').toLowerCase().includes(query);
    });

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / currentCcPageSize));
    if (currentCcPage > totalPages) currentCcPage = totalPages;
    if (currentCcPage < 1) currentCcPage = 1;
    const startIdx = (currentCcPage - 1) * currentCcPageSize;
    const endIdx = Math.min(startIdx + currentCcPageSize, totalItems);
    const pageItems = filtered.slice(startIdx, endIdx);

    const infoEl = document.getElementById('ccPaginationInfo');
    if (infoEl) {
      infoEl.innerText = totalItems === 0 ? 'Hiển thị 0–0 trên tổng số 0 lớp học phần' : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalItems} lớp học phần`;
    }
    const pgEl = document.getElementById('ccPaginationControls');
    if (pgEl) pgEl.innerHTML = window.UniLayout.renderPaginationHTML(currentCcPage, totalPages, 'goToCourseClassPage');

    if (totalItems === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-5 text-muted"><i class="bi bi-collection fs-3 d-block mb-2"></i>Chưa có lớp học phần nào phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = pageItems.map(cc => `
      <tr>
        <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 fw-bold">${cc.code}</span></td>
        <td><div class="fw-bold text-dark">${cc.subjectName || '—'}</div></td>
        <td><span class="text-secondary small">${cc.departmentName || '—'}</span></td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <i class="bi bi-person-workspace text-primary"></i>
            <span class="fw-semibold text-dark">${cc.lecturerName || 'Chưa phân công'}</span>
          </div>
        </td>
        <td class="text-center">
          <span class="badge bg-info-subtle text-info border border-info-subtle px-2 py-1">${cc.studentCount ?? 0} SV</span>
        </td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết lớp học phần" onclick="window.openCourseClassDetail(${cc.id})">
            <i class="bi bi-eye me-1"></i>Chi tiết
          </button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa lớp học phần" onclick="window.openEditCourseClassModal(${cc.id})">
            <i class="bi bi-pencil-square me-1"></i>Sửa
          </button>
          <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa lớp học phần" onclick="window.deleteCourseClass(${cc.id})">
            <i class="bi bi-trash3 me-1"></i>Xóa
          </button>
        </td>
      </tr>
    `).join('');
  }

  function updateSelectedBadge() {
    const badge = document.getElementById('ccSelectedCountBadge');
    if (badge) badge.innerText = `Đã chọn: ${ccTempSelectedIds.size} sinh viên`;
    if (ccTempSelectedIds.size > 0) {
      document.getElementById('errorCcStudents')?.classList.add('d-none');
      document.getElementById('ccStudentChecklist')?.classList.remove('border-danger');
    }
  }

  function getFilteredChecklistStudents() {
    const courseDeptId = document.getElementById('ccDeptSelect')?.value || '';
    const studentDeptVal = document.getElementById('ccStudentDeptFilter')?.value || 'all';
    const query = (document.getElementById('ccStudentSearchInput')?.value || '').trim().toLowerCase();
    const classVal = document.getElementById('ccStudentClassFilter')?.value || 'all';

    return activeStudentsCache
      .filter(st => {
        const matchDept = studentDeptVal === 'all' || String(st.departmentId) === String(studentDeptVal);
        const matchClass = classVal === 'all' || st.administrativeClassCode === classVal;
        const matchSearch = !query ||
          (st.fullName || '').toLowerCase().includes(query) ||
          (st.code || '').toLowerCase().includes(query);
        return matchDept && matchClass && matchSearch;
      })
      .sort((a, b) => {
        if (courseDeptId) {
          const aSame = String(a.departmentId) === String(courseDeptId) ? 0 : 1;
          const bSame = String(b.departmentId) === String(courseDeptId) ? 0 : 1;
          if (aSame !== bSame) return aSame - bSame;
        }
        return String(a.code || '').localeCompare(String(b.code || ''));
      });
  }

  function renderChecklist() {
    const listEl = document.getElementById('ccStudentChecklist');
    if (!listEl) return;
    const students = getFilteredChecklistStudents();
    if (students.length === 0) {
      listEl.innerHTML = '<div class="text-center py-4 text-muted small">Không có sinh viên đang hoạt động nào phù hợp bộ lọc.</div>';
      updateSelectedBadge();
      return;
    }
    listEl.innerHTML = students.map(st => {
      const isChecked = ccTempSelectedIds.has(st.id);
      const checked = isChecked ? 'checked' : '';
      const clsLabel = st.administrativeClassCode || 'Chưa xếp lớp';
      const deptLabel = st.departmentName || 'Chưa rõ khoa';
      const conflictClass = ccConflictStudentsMap[st.id] || ccConflictStudentsMap[String(st.id)] || '';
      const isLocked = Boolean(conflictClass) && !isChecked;
      const disabledAttr = isLocked ? 'disabled' : '';
      const rowCls = isLocked
        ? 'd-flex align-items-center justify-content-between gap-2 px-3 py-2 border-bottom mb-0 bg-light opacity-75'
        : 'd-flex align-items-center justify-content-between gap-2 px-3 py-2 border-bottom cursor-pointer mb-0';
      const conflictBadge = conflictClass
        ? `<span class="badge ${isChecked ? 'bg-danger-subtle text-danger border border-danger-subtle' : 'bg-warning-subtle text-danger border border-warning-subtle'} ms-1" style="font-size: 11px;">Trùng môn • Đã có ở ${conflictClass}</span>`
        : '';

      return `
        <label class="${rowCls}">
          <div class="d-flex align-items-center gap-2">
            <input type="checkbox" class="form-check-input mt-0 cc-student-cb" value="${st.id}" ${checked} ${disabledAttr}>
            <div>
              <div class="fw-semibold text-dark small">${st.fullName}${conflictBadge}</div>
              <div class="text-muted" style="font-size: 11px;">MSSV: ${st.code}</div>
            </div>
          </div>
          <span class="badge bg-light text-secondary border text-nowrap">${clsLabel} • ${deptLabel}</span>
        </label>
      `;
    }).join('');

    listEl.querySelectorAll('.cc-student-cb').forEach(cb => {
      cb.addEventListener('change', (e) => {
        const sid = Number(e.target.value);
        if (e.target.checked) ccTempSelectedIds.add(sid);
        else ccTempSelectedIds.delete(sid);
        updateSelectedBadge();
      });
    });
    updateSelectedBadge();
  }

  function refreshStudentClassFilterOptions(studentDeptVal = 'all') {
    const classEl = document.getElementById('ccStudentClassFilter');
    if (!classEl) return;
    classEl.disabled = false;
    const filteredClasses = studentDeptVal === 'all'
      ? adminClassesCache
      : adminClassesCache.filter(c => String(c.departmentId) === String(studentDeptVal));
    classEl.innerHTML = '<option value="all">Tất cả lớp hành chính</option>' +
      filteredClasses.map(c => `<option value="${c.code}">${c.code}</option>`).join('');
    classEl.value = 'all';
  }

  function populateCourseDropdownByDept(deptId = '', selectedSubjectId = '') {
    const courseEl = document.getElementById('ccCourseInput');
    if (!courseEl) return;
    const list = deptId
      ? subjectsCache.filter(sb => String(sb.departmentId) === String(deptId))
      : subjectsCache;
    courseEl.innerHTML = '<option value="" selected disabled>-- Chọn Môn học --</option>' +
      list.map(sb => `<option value="${sb.id}" data-dept-id="${sb.departmentId}">${sb.code} — ${sb.name}</option>`).join('');
    if (selectedSubjectId && list.some(sb => String(sb.id) === String(selectedSubjectId))) {
      courseEl.value = String(selectedSubjectId);
    } else {
      courseEl.value = '';
    }
  }

  function refreshCourseClassDepartmentControls(deptId, selectedLecturerId = '') {
    const teacherEl = document.getElementById('ccTeacherSelect');
    if (!deptId) {
      if (teacherEl) {
        teacherEl.disabled = true;
        teacherEl.innerHTML = '<option value="" selected disabled>-- Vui lòng chọn Khoa / Môn trước --</option>';
      }
      return;
    }

    if (teacherEl) {
      teacherEl.disabled = false;
      const filteredLecturers = activeLecturersCache.filter(l => String(l.departmentId) === String(deptId));
      teacherEl.innerHTML = '<option value="" selected disabled>-- Chọn Giảng viên --</option>' +
        filteredLecturers.map(l => `<option value="${l.id}">${l.fullName} (${l.code})</option>`).join('');
      if (selectedLecturerId) teacherEl.value = String(selectedLecturerId);
    }
  }

  function prepareCourseClassModal(cc = null) {
    const modalEl = document.getElementById('courseClassModal');
    const titleEl = document.getElementById('courseClassModalTitle');
    const codeEl = document.getElementById('ccCodeInput');
    const courseEl = document.getElementById('ccCourseInput');
    const deptEl = document.getElementById('ccDeptSelect');
    const searchEl = document.getElementById('ccStudentSearchInput');
    const submitBtn = document.getElementById('btnSubmitCourseClass');
    if (!modalEl) return;

    document.querySelectorAll('#formCourseClass .is-invalid').forEach(el => el.classList.remove('is-invalid'));
    document.querySelectorAll('#formCourseClass .field-error-msg').forEach(el => el.classList.add('d-none'));
    document.getElementById('ccStudentChecklist')?.classList.remove('border-danger');
    hideConflictBanner();

    if (deptEl) {
      deptEl.innerHTML = '<option value="" selected disabled>-- Chọn Khoa / Viện --</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
    }
    if (courseEl) {
      courseEl.innerHTML = '<option value="" selected disabled>-- Chọn Môn học --</option>' +
        subjectsCache.map(sb => `<option value="${sb.id}" data-dept-id="${sb.departmentId}">${sb.code} — ${sb.name}</option>`).join('');
    }
    const studentDeptEl = document.getElementById('ccStudentDeptFilter');
    if (studentDeptEl) {
      studentDeptEl.innerHTML = '<option value="all">Tất cả khoa</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      studentDeptEl.value = 'all';
    }
    refreshStudentClassFilterOptions('all');
    if (searchEl) searchEl.value = '';

    if (cc) {
      editingCourseClassId = cc.id;
      if (titleEl) titleEl.innerText = `Chỉnh sửa Lớp học phần (${cc.code})`;
      if (codeEl) codeEl.value = cc.code;
      if (deptEl) deptEl.value = cc.departmentId ? String(cc.departmentId) : '';
      if (courseEl) courseEl.value = cc.subjectId ? String(cc.subjectId) : '';
      refreshCourseClassDepartmentControls(cc.departmentId, cc.lecturerId);
      if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-check-circle me-1"></i> Lưu Thay Đổi';
      ccTempSelectedIds = new Set(cc.studentIds || []);
      ccConflictStudentsMap = {};
      renderChecklist();
      loadSubjectStudentConflicts(cc.subjectId, cc.id, false);
    } else {
      editingCourseClassId = null;
      if (titleEl) titleEl.innerText = 'Tạo Lớp học phần mới';
      if (codeEl) codeEl.value = '';
      if (courseEl) courseEl.value = '';
      if (deptEl) deptEl.value = '';
      refreshCourseClassDepartmentControls('', '');
      if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-check-circle me-1"></i> Lưu Lớp học phần';
      ccTempSelectedIds = new Set();
      ccConflictStudentsMap = {};
      renderChecklist();
    }

    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  window.openEditCourseClassModal = function (id) {
    const cc = courseClassesCache.find(x => x.id === id);
    if (cc) prepareCourseClassModal(cc);
  };

  window.deleteCourseClass = function (id) {
    const cc = courseClassesCache.find(x => x.id === id);
    if (!cc) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa Lớp học phần?',
      text: `Xác nhận xóa lớp "${cc.code} — ${cc.subjectName}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await apiJson(`/admin/course-classes/${id}`, { method: 'DELETE' });
          await loadAllCoursesData();
          window.UniStore.showToast(`Đã xóa lớp học phần "${cc.code}"!`);
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      }
    });
  };

  let detailStudentsCache = [];

  function renderDetailStudents() {
    const tbody = document.getElementById('ccDetailStudentsBody');
    const q = (document.getElementById('ccDetailStudentSearch')?.value || '').trim().toLowerCase();
    if (!tbody) return;

    const students = detailStudentsCache.filter(st =>
      !q || (st.fullName || '').toLowerCase().includes(q) || (st.code || '').toLowerCase().includes(q)
    );

    if (students.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted small">Không có sinh viên nào phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = students.map((s, idx) => `
      <tr>
        <td class="text-center text-muted fw-semibold">${idx + 1}</td>
        <td><strong class="text-dark">${s.code}</strong></td>
        <td class="fw-semibold text-dark">${s.fullName}</td>
        <td><span class="badge bg-light text-secondary border">${s.administrativeClassCode || 'Chưa xếp lớp'}</span></td>
      </tr>
    `).join('');
  }

  window.openCourseClassDetail = async function (id) {
    const modalEl = document.getElementById('courseClassDetailModal');
    if (!modalEl) return;
    try {
      const cc = await apiJson(`/admin/course-classes/${id}`);
      currentDetailCourseClassId = id;
      detailStudentsCache = cc.students || [];
      document.getElementById('ccDetailCodeBadge').innerText = cc.code;
      document.getElementById('ccDetailCourseTitle').innerText = cc.subjectName || '—';
      document.getElementById('ccDetailDeptText').innerText = cc.departmentName || '—';
      document.getElementById('ccDetailTeacher').innerText = cc.lecturerName || 'Chưa phân công';
      document.getElementById('ccDetailDept').innerText = cc.departmentName || '—';
      document.getElementById('ccDetailSizeBadge').innerText = `${detailStudentsCache.length} SV`;
      document.getElementById('ccDetailStudentSearch').value = '';
      renderDetailStudents();
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#coursesClassesTabNav [data-cc-main-tab]').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.ccMainTab));
    });

    document.getElementById('subjectSearchInput')?.addEventListener('input', () => { currentSubjectPage = 1; renderSubjectsTable(); });
    document.getElementById('subjectDeptFilter')?.addEventListener('change', () => { currentSubjectPage = 1; renderSubjectsTable(); });
    document.getElementById('subjectPageSizeSelect')?.addEventListener('change', (e) => {
      currentSubjectPageSize = parseInt(e.target.value, 10) || 5;
      currentSubjectPage = 1;
      renderSubjectsTable();
    });
    document.getElementById('ccPageSizeSelect')?.addEventListener('change', (e) => {
      currentCcPageSize = parseInt(e.target.value, 10) || 5;
      currentCcPage = 1;
      renderCourseClassesTable();
    });

    document.getElementById('btnOpenAddSubjectModal')?.addEventListener('click', () => {
      editingSubjectId = null;
      document.getElementById('subjectFormModalTitle').innerText = 'Thêm Môn học mới';
      document.getElementById('formSubject').reset();
      document.getElementById('subjCreditsInput').value = 3;
      const deptSelect = document.getElementById('subjDeptSelect');
      if (deptSelect) {
        deptSelect.innerHTML = '<option value="" selected disabled>-- Chọn Khoa phụ trách --</option>' +
          departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
        deptSelect.value = '';
      }
      document.querySelectorAll('#formSubject .is-invalid').forEach(e => e.classList.remove('is-invalid'));
      document.querySelectorAll('#formSubject .field-error-msg').forEach(e => e.classList.add('d-none'));
      bootstrap.Modal.getOrCreateInstance(document.getElementById('subjectFormModal')).show();
    });

    document.getElementById('formSubject')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const codeEl = document.getElementById('subjCodeInput');
      const nameEl = document.getElementById('subjNameInput');
      const creditsEl = document.getElementById('subjCreditsInput');
      const deptEl = document.getElementById('subjDeptSelect');
      let hasErr = false;
      [[codeEl, 'errorSubjCode'], [nameEl, 'errorSubjName'], [deptEl, 'errorSubjDept']].forEach(([el, eid]) => {
        const err = document.getElementById(eid);
        if (!el || !el.value.trim()) { el?.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
        else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
      });
      const creditsVal = parseInt(creditsEl?.value || '', 10);
      const errCredits = document.getElementById('errorSubjCredits');
      if (!Number.isInteger(creditsVal) || creditsVal < 1 || creditsVal > 10) {
        creditsEl?.classList.add('is-invalid');
        errCredits?.classList.remove('d-none');
        hasErr = true;
      } else {
        creditsEl?.classList.remove('is-invalid');
        errCredits?.classList.add('d-none');
      }
      if (hasErr) return;

      const payload = {
        code: codeEl.value.trim().toUpperCase(),
        name: nameEl.value.trim(),
        credits: creditsVal,
        departmentId: Number(deptEl.value)
      };

      try {
        if (editingSubjectId) {
          await apiJson(`/admin/subjects/${editingSubjectId}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
          await apiJson('/admin/subjects', { method: 'POST', body: JSON.stringify(payload) });
        }
        await loadAllCoursesData();
        bootstrap.Modal.getInstance(document.getElementById('subjectFormModal'))?.hide();
        window.UniStore.showToast(editingSubjectId ? 'Đã cập nhật môn học!' : 'Đã thêm môn học mới!');
      } catch (err) {
        window.UniStore.showToast(err.message, 'danger');
        window.UniStore.getSwalBootstrap().fire({
          icon: 'error',
          title: 'Không thể lưu lớp học phần',
          text: err.message
        });
      }
    });

    document.getElementById('courseClassSearchInput')?.addEventListener('input', () => { currentCcPage = 1; renderCourseClassesTable(); });
    document.getElementById('btnOpenCreateCourseClassModal')?.addEventListener('click', () => prepareCourseClassModal(null));
    document.getElementById('ccStudentSearchInput')?.addEventListener('input', renderChecklist);

    document.getElementById('ccCourseInput')?.addEventListener('change', (e) => {
      const opt = e.target.selectedOptions[0];
      const deptId = opt?.dataset?.deptId;
      if (deptId) {
        const deptEl = document.getElementById('ccDeptSelect');
        if (deptEl) deptEl.value = deptId;
        refreshCourseClassDepartmentControls(deptId, '');
      }
      loadSubjectStudentConflicts(e.target.value, editingCourseClassId, true);
    });

    document.getElementById('ccDeptSelect')?.addEventListener('change', (e) => {
      e.target.classList.remove('is-invalid');
      document.getElementById('errorCcDept')?.classList.add('d-none');
      const deptId = e.target.value;
      const currentSubjId = document.getElementById('ccCourseInput')?.value || '';
      populateCourseDropdownByDept(deptId, currentSubjId);
      refreshCourseClassDepartmentControls(deptId, '');
      const updatedSubjId = document.getElementById('ccCourseInput')?.value || '';
      if (updatedSubjId) {
        loadSubjectStudentConflicts(updatedSubjId, editingCourseClassId, true);
      } else {
        ccConflictStudentsMap = {};
        renderChecklist();
      }
    });

    document.getElementById('ccStudentDeptFilter')?.addEventListener('change', (e) => {
      refreshStudentClassFilterOptions(e.target.value || 'all');
      renderChecklist();
    });

    document.getElementById('ccStudentClassFilter')?.addEventListener('change', renderChecklist);
    document.getElementById('btnCcSelectAllFiltered')?.addEventListener('click', () => {
      getFilteredChecklistStudents().forEach(s => {
        const hasConflict = Boolean(ccConflictStudentsMap[s.id] || ccConflictStudentsMap[String(s.id)]);
        if (!hasConflict) ccTempSelectedIds.add(s.id);
      });
      renderChecklist();
    });
    document.getElementById('btnCcClearAllFiltered')?.addEventListener('click', () => {
      getFilteredChecklistStudents().forEach(s => ccTempSelectedIds.delete(s.id));
      renderChecklist();
    });
    document.getElementById('btnRemoveConflictedStudents')?.addEventListener('click', () => {
      const conflicts = getSelectedConflictedStudents();
      conflicts.forEach(st => ccTempSelectedIds.delete(st.id));
      hideConflictBanner();
      renderChecklist();
      window.UniStore.showToast(`Đã bỏ chọn ${conflicts.length} sinh viên bị trùng môn.`, 'info');
    });

    document.getElementById('formCourseClass')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const codeEl = document.getElementById('ccCodeInput');
      const courseEl = document.getElementById('ccCourseInput');
      const deptEl = document.getElementById('ccDeptSelect');
      const teacherEl = document.getElementById('ccTeacherSelect');
      let hasErr = false;

      [[codeEl, 'errorCcCode'], [courseEl, 'errorCcCourse'], [deptEl, 'errorCcDept'], [teacherEl, 'errorCcTeacher']].forEach(([el, eid]) => {
        const err = document.getElementById(eid);
        if (!el || !el.value.trim()) {
          el?.classList.add('is-invalid');
          err?.classList.remove('d-none');
          hasErr = true;
        } else {
          el.classList.remove('is-invalid');
          err?.classList.add('d-none');
        }
      });

      if (ccTempSelectedIds.size === 0) {
        document.getElementById('ccStudentChecklist')?.classList.add('border-danger');
        document.getElementById('errorCcStudents')?.classList.remove('d-none');
        hasErr = true;
      } else {
        document.getElementById('ccStudentChecklist')?.classList.remove('border-danger');
        document.getElementById('errorCcStudents')?.classList.add('d-none');
      }

      if (hasErr) return;

      const semester = 'HK1-2026';
      const subjectLabel = courseEl.selectedOptions[0]?.textContent?.trim() || '';
      const classCode = codeEl.value.trim().toUpperCase();
      const selectedConflicts = getSelectedConflictedStudents();
      if (selectedConflicts.length > 0) {
        const toastMsg = buildConflictToastText(selectedConflicts, classCode, semester, subjectLabel);
        showConflictBanner(selectedConflicts, classCode, semester, subjectLabel);
        window.UniStore.showToast(toastMsg, 'warning', 9000);
        return;
      }

      const payload = {
        code: classCode,
        subjectId: Number(courseEl.value),
        departmentId: Number(deptEl.value),
        lecturerId: Number(teacherEl.value),
        semester,
        studentIds: Array.from(ccTempSelectedIds)
      };

      try {
        if (editingCourseClassId) {
          await apiJson(`/admin/course-classes/${editingCourseClassId}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
          await apiJson('/admin/course-classes', { method: 'POST', body: JSON.stringify(payload) });
        }
        hideConflictBanner();
        await loadAllCoursesData();
        bootstrap.Modal.getInstance(document.getElementById('courseClassModal'))?.hide();
        window.UniStore.showToast(editingCourseClassId ? 'Đã cập nhật lớp học phần!' : 'Đã tạo lớp học phần mới!', 'success');
      } catch (err) {
        const errText = err.message || 'Không thể lưu lớp học phần.';
        showConflictBanner(selectedConflicts, classCode, semester, subjectLabel, errText);
        window.UniStore.showToast(errText, 'danger', 9000);
      }
    });

    document.getElementById('ccDetailStudentSearch')?.addEventListener('input', renderDetailStudents);
    document.getElementById('btnCcDetailEdit')?.addEventListener('click', () => {
      if (!currentDetailCourseClassId) return;
      const targetId = currentDetailCourseClassId;
      bootstrap.Modal.getInstance(document.getElementById('courseClassDetailModal'))?.hide();
      setTimeout(() => window.openEditCourseClassModal(targetId), 150);
    });

    const params = new URLSearchParams(window.location.search);
    switchTab(params.get('tab') === 'classes' ? 'classes' : 'subjects');
    loadAllCoursesData();
  });
})(window);
