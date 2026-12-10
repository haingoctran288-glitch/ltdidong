// UniStudent Admin - Subjects & Course Classes Page Controller
(function (window) {
  'use strict';

  let currentTab = 'subjects';
  let editingSubjectId = null;
  let editingCourseClassId = null;
  let currentDetailCourseClassId = null;
  let ccTempSelectedMssvs = new Set();
  let currentSubjectPage = 1;
  let currentSubjectPageSize = 5;
  let currentCcPage = 1;
  let currentCcPageSize = 5;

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

  function renderSubjectsTable() {
    const tbody = document.getElementById('subjectsTableBody');
    const countBadge = document.getElementById('subjectCountBadge');
    if (!tbody) return;

    const st = window.UniStore.getState();
    if (countBadge) countBadge.innerText = st.subjectsData.length;

    const query = (document.getElementById('subjectSearchInput')?.value || '').trim().toLowerCase();
    const deptVal = document.getElementById('subjectDeptFilter')?.value || 'all';

    const filtered = st.subjectsData.filter(sb => {
      const matchDept = deptVal === 'all' || sb.dept === deptVal;
      const matchQuery = !query || sb.code.toLowerCase().includes(query) || sb.name.toLowerCase().includes(query);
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
        <td class="small text-secondary">${sb.dept}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa môn học" onclick="window.openEditSubjectModal('${sb.id}')"><i class="bi bi-pencil-square me-1"></i>Sửa</button>
          <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa môn học" onclick="window.deleteSubject('${sb.id}')"><i class="bi bi-trash3 me-1"></i>Xóa</button>
        </td>
      </tr>
    `).join('');
  }

  window.openEditSubjectModal = function (id) {
    const st = window.UniStore.getState();
    const sb = st.subjectsData.find(x => x.id === id);
    const modalEl = document.getElementById('subjectFormModal');
    if (!sb || !modalEl) return;
    editingSubjectId = id;
    document.getElementById('subjectFormModalTitle').innerText = `Chỉnh sửa Môn học (${sb.code})`;
    document.getElementById('subjCodeInput').value = sb.code;
    document.getElementById('subjNameInput').value = sb.name;
    document.getElementById('subjCreditsInput').value = sb.credits;
    document.getElementById('subjDeptSelect').innerHTML = window.UniStore.getDepartmentOptionsHTML(sb.dept);
    document.querySelectorAll('#formSubject .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formSubject .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.deleteSubject = function (id) {
    const st = window.UniStore.getState();
    const sb = st.subjectsData.find(x => x.id === id);
    if (!sb) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa môn học?',
      text: `Xác nhận xóa môn "${sb.code} — ${sb.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(res => {
      if (res.isConfirmed) {
        st.subjectsData = st.subjectsData.filter(x => x.id !== id);
        window.UniStore.saveState();
        renderSubjectsTable();
        window.UniStore.showToast(`Đã xóa môn học "${sb.name}"!`);
      }
    });
  };

  function renderCourseClassesTable() {
    const tbody = document.getElementById('courseClassesTableBody');
    const countBadge = document.getElementById('courseClassCountBadge');
    const searchInput = document.getElementById('courseClassSearchInput');
    if (!tbody) return;

    const st = window.UniStore.getState();
    if (countBadge) countBadge.innerText = st.courseClassesData.length;

    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const filtered = st.courseClassesData.filter(cc => {
      if (!query) return true;
      return cc.code.toLowerCase().includes(query) ||
        cc.course.toLowerCase().includes(query) ||
        cc.teacher.toLowerCase().includes(query) ||
        cc.dept.toLowerCase().includes(query);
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
        <td><div class="fw-bold text-dark">${cc.course}</div></td>
        <td><span class="text-secondary small">${cc.dept}</span></td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <i class="bi bi-person-workspace text-primary"></i>
            <span class="fw-semibold text-dark">${cc.teacher}</span>
          </div>
        </td>
        <td class="text-center">
          <span class="badge bg-info-subtle text-info border border-info-subtle px-2 py-1">${(cc.studentMssvs || []).length} SV</span>
        </td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết lớp học phần" onclick="window.openCourseClassDetail('${cc.id}')">
            <i class="bi bi-eye me-1"></i>Chi tiết
          </button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa lớp học phần" onclick="window.openEditCourseClassModal('${cc.id}')">
            <i class="bi bi-pencil-square me-1"></i>Sửa
          </button>
          <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa lớp học phần" onclick="window.deleteCourseClass('${cc.id}')">
            <i class="bi bi-trash3 me-1"></i>Xóa
          </button>
        </td>
      </tr>
    `).join('');
  }

  function updateSelectedBadge() {
    const badge = document.getElementById('ccSelectedCountBadge');
    if (badge) badge.innerText = `Đã chọn: ${ccTempSelectedMssvs.size} sinh viên`;
    if (ccTempSelectedMssvs.size > 0) {
      document.getElementById('errorCcStudents')?.classList.add('d-none');
      document.getElementById('ccStudentChecklist')?.classList.remove('border-danger');
    }
  }

  function getFilteredChecklistStudents() {
    const query = (document.getElementById('ccStudentSearchInput')?.value || '').trim().toLowerCase();
    const classVal = document.getElementById('ccStudentClassFilter')?.value || 'all';
    return window.UniStore.getEligibleCourseClassStudents().filter(st => {
      const matchClass = classVal === 'all' || st.className === classVal;
      const matchSearch = !query || st.name.toLowerCase().includes(query) || st.mssv.toLowerCase().includes(query);
      return matchClass && matchSearch;
    });
  }

  function renderChecklist() {
    const container = document.getElementById('ccStudentChecklist');
    if (!container) return;
    const filtered = getFilteredChecklistStudents();
    updateSelectedBadge();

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
        updateSelectedBadge();
      });
    });
  }

  let adminClassesApiCache = [];

  async function refreshCourseClassAdminClasses(deptName = '') {
    const classEl = document.getElementById('ccStudentClassFilter');
    if (!classEl) return;
    try {
      if (adminClassesApiCache.length === 0 && window.UniAuth?.getToken()) {
        const res = await window.UniAuth.authFetch('/admin/administrative-classes');
        if (res && res.ok) {
          adminClassesApiCache = await res.json();
        }
      }
    } catch {
      // Fallback to local eligible classes
    }

    if (adminClassesApiCache.length > 0) {
      const filtered = deptName
        ? adminClassesApiCache.filter(c => c.departmentName === deptName)
        : adminClassesApiCache;
      classEl.innerHTML = '<option value="all">Tất cả lớp hành chính</option>' +
        filtered.map(c => `<option value="${c.code}">${c.code}</option>`).join('');
      classEl.value = 'all';
    } else {
      const uniqueClasses = [...new Set(window.UniStore.getEligibleCourseClassStudents().map(s => s.className))].sort();
      classEl.innerHTML = '<option value="all">Tất cả lớp hành chính</option>' +
        uniqueClasses.map(c => `<option value="${c}">${c}</option>`).join('');
      classEl.value = 'all';
    }
  }

  function prepareCourseClassModal(cc = null) {
    const st = window.UniStore.getState();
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
    document.getElementById('ccStudentChecklist')?.classList.remove('border-danger');

    if (deptEl) deptEl.innerHTML = window.UniStore.getDepartmentOptionsHTML();
    if (courseEl) {
      courseEl.innerHTML = '<option value="" selected disabled>-- Chọn Môn học --</option>' +
        st.subjectsData.map(sb => `<option value="${sb.name}">${sb.code} — ${sb.name}</option>`).join('');
    }
    if (teacherEl) {
      const teachers = window.UniStore.getSystemTeachersList();
      teacherEl.innerHTML = '<option value="" selected disabled>-- Chọn Giảng viên --</option>' +
        teachers.map(t => `<option value="${t}">${t}</option>`).join('');
    }
    if (classEl) {
      const uniqueClasses = [...new Set(window.UniStore.getEligibleCourseClassStudents().map(s => s.className))].sort();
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
      if (teacherEl) teacherEl.value = '';
      if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-check-circle me-1"></i> Lưu Lớp học phần';
      ccTempSelectedMssvs = new Set();
    }

    refreshCourseClassAdminClasses(deptEl ? deptEl.value : '');
    renderChecklist();
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  window.openEditCourseClassModal = function (id) {
    const st = window.UniStore.getState();
    const cc = st.courseClassesData.find(x => x.id === id);
    if (cc) prepareCourseClassModal(cc);
  };

  window.deleteCourseClass = function (id) {
    const st = window.UniStore.getState();
    const cc = st.courseClassesData.find(x => x.id === id);
    if (!cc) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa lớp học phần?',
      text: `Xác nhận xóa lớp "${cc.code} — ${cc.course}" khỏi hệ thống?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(res => {
      if (res.isConfirmed) {
        st.courseClassesData = st.courseClassesData.filter(x => x.id !== id);
        window.UniStore.saveState();
        renderCourseClassesTable();
        window.UniStore.showToast(`Đã xóa lớp học phần "${cc.code}"!`);
      }
    });
  };

  function renderDetailStudents() {
    const tbody = document.getElementById('ccDetailStudentsBody');
    const searchEl = document.getElementById('ccDetailStudentSearch');
    if (!tbody || !currentDetailCourseClassId) return;

    const st = window.UniStore.getState();
    const cc = st.courseClassesData.find(x => x.id === currentDetailCourseClassId);
    if (!cc) return;

    const allowed = new Set(cc.studentMssvs || []);
    const query = (searchEl?.value || '').trim().toLowerCase();
    const students = window.UniStore.getAttendanceStudentsPool()
      .filter(s => allowed.has(s.mssv))
      .filter(s => !query || s.name.toLowerCase().includes(query) || s.mssv.toLowerCase().includes(query));

    if (students.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted small">Không tìm thấy sinh viên nào phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = students.map((s, idx) => `
      <tr>
        <td class="text-center text-muted fw-semibold">${idx + 1}</td>
        <td><strong class="text-dark">${s.mssv}</strong></td>
        <td class="fw-semibold text-dark">${s.name}</td>
        <td><span class="badge bg-light text-secondary border">${s.className}</span></td>
      </tr>
    `).join('');
  }

  window.openCourseClassDetail = function (id) {
    const st = window.UniStore.getState();
    const cc = st.courseClassesData.find(x => x.id === id);
    const modalEl = document.getElementById('courseClassDetailModal');
    if (!cc || !modalEl) return;
    currentDetailCourseClassId = id;
    document.getElementById('ccDetailCodeBadge').innerText = cc.code;
    document.getElementById('ccDetailCourseTitle').innerText = cc.course;
    document.getElementById('ccDetailDeptText').innerText = cc.dept;
    document.getElementById('ccDetailTeacher').innerText = cc.teacher;
    document.getElementById('ccDetailDept').innerText = cc.dept;
    document.getElementById('ccDetailSizeBadge').innerText = `${(cc.studentMssvs || []).length} SV`;
    document.getElementById('ccDetailStudentSearch').value = '';
    renderDetailStudents();
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  document.addEventListener('DOMContentLoaded', () => {
    const subjDeptF = document.getElementById('subjectDeptFilter');
    if (subjDeptF) subjDeptF.innerHTML = window.UniStore.getDepartmentOptionsHTML('all', true, 'Tất cả Khoa phụ trách');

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
      document.getElementById('subjDeptSelect').innerHTML = window.UniStore.getDepartmentOptionsHTML();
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

      const st = window.UniStore.getState();
      const payload = {
        id: editingSubjectId || ('SUBJ_' + Date.now()),
        code: codeEl.value.trim().toUpperCase(),
        name: nameEl.value.trim(),
        credits: parseInt(document.getElementById('subjCreditsInput').value, 10) || 3,
        dept: document.getElementById('subjDeptSelect').value
      };
      if (editingSubjectId) {
        const idx = st.subjectsData.findIndex(x => x.id === editingSubjectId);
        if (idx !== -1) st.subjectsData[idx] = payload;
      } else {
        st.subjectsData.unshift(payload);
      }
      window.UniStore.saveState();
      renderSubjectsTable();
      bootstrap.Modal.getInstance(document.getElementById('subjectFormModal'))?.hide();
      window.UniStore.showToast(editingSubjectId ? 'Đã cập nhật môn học!' : 'Đã thêm môn học mới!');
    });

    document.getElementById('courseClassSearchInput')?.addEventListener('input', renderCourseClassesTable);
    document.getElementById('btnOpenCreateCourseClassModal')?.addEventListener('click', () => prepareCourseClassModal(null));
    document.getElementById('ccStudentSearchInput')?.addEventListener('input', renderChecklist);
    document.getElementById('ccDeptSelect')?.addEventListener('change', (e) => {
      refreshCourseClassAdminClasses(e.target.value);
      renderChecklist();
    });
    document.getElementById('ccStudentClassFilter')?.addEventListener('change', renderChecklist);
    document.getElementById('btnCcSelectAllFiltered')?.addEventListener('click', () => {
      getFilteredChecklistStudents().forEach(s => ccTempSelectedMssvs.add(s.mssv));
      renderChecklist();
    });
    document.getElementById('btnCcClearAllFiltered')?.addEventListener('click', () => {
      getFilteredChecklistStudents().forEach(s => ccTempSelectedMssvs.delete(s.mssv));
      renderChecklist();
    });

    document.getElementById('formCourseClass')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const codeEl = document.getElementById('ccCodeInput');
      const courseEl = document.getElementById('ccCourseInput');
      const deptEl = document.getElementById('ccDeptSelect');
      const teacherEl = document.getElementById('ccTeacherSelect');

      let hasErr = false;
      [[codeEl, 'errorCcCode'], [courseEl, 'errorCcCourse'], [teacherEl, 'errorCcTeacher']].forEach(([el, eid]) => {
        const err = document.getElementById(eid);
        if (!el || !el.value.trim()) { el?.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
        else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
      });

      const errStudentsEl = document.getElementById('errorCcStudents');
      const checklistBoxEl = document.getElementById('ccStudentChecklist');
      if (ccTempSelectedMssvs.size === 0) {
        errStudentsEl?.classList.remove('d-none');
        checklistBoxEl?.classList.add('border-danger');
        hasErr = true;
      } else {
        errStudentsEl?.classList.add('d-none');
        checklistBoxEl?.classList.remove('border-danger');
      }
      if (hasErr) return;

      const st = window.UniStore.getState();
      const codeVal = codeEl.value.trim();
      const dup = st.courseClassesData.find(x => x.code.toLowerCase() === codeVal.toLowerCase() && x.id !== editingCourseClassId);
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
        const idx = st.courseClassesData.findIndex(x => x.id === editingCourseClassId);
        const oldCode = idx !== -1 ? st.courseClassesData[idx].code : '';
        if (idx !== -1) st.courseClassesData[idx] = payload;
        st.schedulesData.forEach(s => {
          if (s.classSection === oldCode || s.classSection === payload.code) {
            s.classSection = payload.code;
            s.course = payload.course;
            s.teacher = payload.teacher;
            s.dept = payload.dept;
          }
        });
      } else {
        st.courseClassesData.unshift(payload);
      }

      window.UniStore.saveState();
      renderCourseClassesTable();
      bootstrap.Modal.getInstance(document.getElementById('courseClassModal'))?.hide();
      window.UniStore.showToast(editingCourseClassId ? 'Đã cập nhật lớp học phần!' : 'Đã tạo lớp học phần mới!');
    });

    document.getElementById('ccDetailStudentSearch')?.addEventListener('input', renderDetailStudents);
    document.getElementById('btnCcDetailEdit')?.addEventListener('click', () => {
      if (!currentDetailCourseClassId) return;
      const targetId = currentDetailCourseClassId;
      bootstrap.Modal.getInstance(document.getElementById('courseClassDetailModal'))?.hide();
      setTimeout(() => window.openEditCourseClassModal(targetId), 150);
    });

    renderSubjectsTable();
    renderCourseClassesTable();
    const params = new URLSearchParams(window.location.search);
    switchTab(params.get('tab') === 'classes' ? 'classes' : 'subjects');
  });
})(window);
