// UniStudent Admin - Administrative Classes Management Controller (REST API)
(function (window) {
  'use strict';

  let classesCache = [];
  let departmentsCache = [];
  let activeLecturersCache = [];
  let editingClassId = null;
  let currentAssignClassId = null;
  let currentAvailableStudents = [];
  let selectedAssignIds = new Set();
  let currentClassPage = 1;
  let currentClassPageSize = 10;

  window.goToClassPage = function (p) {
    currentClassPage = p;
    renderClassesTable();
  };

  async function apiJson(url, options = {}) {
    const res = await window.UniAuth.authFetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Thao tác thất bại');
    }
    return data;
  }

  function populateDeptControls() {
    const filterEl = document.getElementById('classDeptFilter');
    if (filterEl) {
      const prev = filterEl.value || 'all';
      filterEl.innerHTML = '<option value="all">Tất cả Khoa / Viện</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      filterEl.value = prev;
    }
    const modalDeptEl = document.getElementById('classDeptSelect');
    if (modalDeptEl) {
      modalDeptEl.innerHTML = '<option value="">-- Chọn Khoa / Viện --</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
    }
  }

  function populateAdvisorSelect(deptId, selectedAdvisorId = '') {
    const advisorEl = document.getElementById('classAdvisorSelect');
    if (!advisorEl) return;
    const filteredLecturers = deptId
      ? activeLecturersCache.filter(l => String(l.departmentId) === String(deptId))
      : [];
    advisorEl.innerHTML = '<option value="">-- Chưa phân công cố vấn --</option>' +
      filteredLecturers.map(l => `<option value="${l.id}">${l.fullName} (${l.code})</option>`).join('');
    advisorEl.value = selectedAdvisorId ? String(selectedAdvisorId) : '';
  }

  async function loadClassesData() {
    const tbody = document.getElementById('classTableBody');
    try {
      const [classes, depts, lecturers] = await Promise.all([
        apiJson('/admin/administrative-classes'),
        apiJson('/admin/departments'),
        apiJson('/admin/lecturers?activeOnly=true')
      ]);
      classesCache = Array.isArray(classes) ? classes : [];
      departmentsCache = Array.isArray(depts) ? depts : [];
      activeLecturersCache = Array.isArray(lecturers) ? lecturers : [];
      populateDeptControls();
      renderClassesTable();
    } catch (err) {
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-5 text-danger"><i class="bi bi-exclamation-triangle fs-3 d-block mb-2"></i>${err.message}</td></tr>`;
      }
      window.UniStore.showToast(err.message, 'danger');
    }
  }

  function renderClassesTable() {
    const tbody = document.getElementById('classTableBody');
    if (!tbody) return;

    const query = (document.getElementById('classSearchInput')?.value || '').trim().toLowerCase();
    const deptVal = document.getElementById('classDeptFilter')?.value || 'all';

    const filtered = classesCache.filter(c => {
      const matchDept = deptVal === 'all' || String(c.departmentId) === deptVal;
      const matchQuery = !query ||
        (c.code || '').toLowerCase().includes(query) ||
        (c.name || '').toLowerCase().includes(query) ||
        (c.advisorLecturerName && c.advisorLecturerName.toLowerCase().includes(query));
      return matchDept && matchQuery;
    });

    const countBadge = document.getElementById('classCountBadge');
    if (countBadge) countBadge.innerText = `${filtered.length} lớp`;

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / currentClassPageSize));
    if (currentClassPage > totalPages) currentClassPage = totalPages;
    if (currentClassPage < 1) currentClassPage = 1;
    const startIdx = (currentClassPage - 1) * currentClassPageSize;
    const endIdx = Math.min(startIdx + currentClassPageSize, totalItems);
    const pageItems = filtered.slice(startIdx, endIdx);

    const infoEl = document.getElementById('classPaginationInfo');
    if (infoEl) {
      infoEl.innerText = totalItems === 0 ? 'Hiển thị 0–0 trên tổng số 0 lớp' : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalItems} lớp`;
    }
    const pgEl = document.getElementById('classPaginationControls');
    if (pgEl) pgEl.innerHTML = window.UniLayout.renderPaginationHTML(currentClassPage, totalPages, 'goToClassPage');

    if (totalItems === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center py-5 text-muted"><i class="bi bi-diagram-3 fs-3 d-block mb-2"></i>Chưa có lớp hành chính nào phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = pageItems.map(c => `
      <tr>
        <td class="text-nowrap"><span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-bold px-2 py-1">${c.code}</span></td>
        <td><div class="fw-bold text-dark">${c.name}</div></td>
        <td class="text-nowrap small text-secondary">${c.academicYear || '—'}</td>
        <td class="small text-secondary text-nowrap">${c.departmentName || '—'}</td>
        <td class="small text-dark text-nowrap">${c.advisorLecturerName || '<span class="text-muted">Chưa phân công</span>'}</td>
        <td class="text-center text-nowrap"><span class="badge bg-info-subtle text-info border border-info-subtle">${c.studentCount ?? 0} SV</span></td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-outline-success me-1 fw-semibold" title="Xếp sinh viên vào lớp" onclick="window.openAssignStudentsModal(${c.id})">
            <i class="bi bi-people me-1"></i>Xếp SV
          </button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa" onclick="window.openEditClassModal(${c.id})">
            <i class="bi bi-pencil-square"></i>
          </button>
          <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa" onclick="window.deleteAdminClass(${c.id})">
            <i class="bi bi-trash3"></i>
          </button>
        </td>
      </tr>
    `).join('');
  }

  function renderAssignModalLists(data) {
    const cls = data.classInfo;
    const assigned = data.assignedStudents || [];
    currentAvailableStudents = data.availableStudents || [];

    document.getElementById('assignModalClassCode').innerText = cls.code;
    document.getElementById('assignModalClassName').innerText = cls.name;
    document.getElementById('assignModalSubtitle').innerText = `${cls.departmentName || ''} • Cố vấn: ${cls.advisorLecturerName || 'Chưa phân công'}`;
    document.getElementById('assignedCountBadge').innerText = `${assigned.length} SV`;

    const assignedEl = document.getElementById('assignedStudentsList');
    if (assigned.length === 0) {
      assignedEl.innerHTML = '<div class="text-center py-4 text-muted small">Lớp hiện chưa có sinh viên nào.</div>';
    } else {
      assignedEl.innerHTML = assigned.map(s => `
        <div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
          <div>
            <div class="fw-semibold text-dark small">${s.fullName}</div>
            <div class="text-muted" style="font-size: 11px;">${s.code} • ${s.email}</div>
          </div>
          <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="window.removeStudentFromClass(${s.id})">
            <i class="bi bi-x-lg me-1"></i>Gỡ
          </button>
        </div>
      `).join('');
    }

    renderAvailableStudentsChecklist();
  }

  function renderAvailableStudentsChecklist() {
    const query = (document.getElementById('assignStudentSearchInput')?.value || '').trim().toLowerCase();
    const filtered = currentAvailableStudents.filter(s => {
      if (!query) return true;
      return (s.fullName || '').toLowerCase().includes(query) ||
        (s.code || '').toLowerCase().includes(query);
    });

    document.getElementById('selectedAssignBadge').innerText = `Đã chọn: ${selectedAssignIds.size}`;
    const listEl = document.getElementById('availableStudentsList');
    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="text-center py-4 text-muted small">Không còn sinh viên active cùng Khoa để thêm.</div>';
      return;
    }

    listEl.innerHTML = filtered.map(s => {
      const checked = selectedAssignIds.has(s.id) ? 'checked' : '';
      const currentClsTag = s.administrativeClassCode
        ? `<span class="badge bg-warning-subtle text-warning border border-warning-subtle ms-1" style="font-size:10px;">Đang ở ${s.administrativeClassCode}</span>`
        : '<span class="badge bg-light text-muted border ms-1" style="font-size:10px;">Chưa xếp lớp</span>';
      return `
        <label class="d-flex align-items-center gap-2 px-3 py-2 border-bottom cursor-pointer mb-0">
          <input type="checkbox" class="form-check-input mt-0 assign-stu-cb" value="${s.id}" ${checked}>
          <div class="flex-grow-1 min-w-0">
            <div class="fw-semibold text-dark small">${s.fullName} ${currentClsTag}</div>
            <div class="text-muted" style="font-size: 11px;">MSSV: ${s.code}</div>
          </div>
        </label>
      `;
    }).join('');

    listEl.querySelectorAll('.assign-stu-cb').forEach(cb => {
      cb.addEventListener('change', (e) => {
        const sid = Number(e.target.value);
        if (e.target.checked) selectedAssignIds.add(sid);
        else selectedAssignIds.delete(sid);
        document.getElementById('selectedAssignBadge').innerText = `Đã chọn: ${selectedAssignIds.size}`;
      });
    });
  }

  window.openAssignStudentsModal = async function (classId) {
    currentAssignClassId = classId;
    selectedAssignIds = new Set();
    const searchEl = document.getElementById('assignStudentSearchInput');
    if (searchEl) searchEl.value = '';
    try {
      const data = await apiJson(`/admin/administrative-classes/${classId}/students`);
      renderAssignModalLists(data);
      bootstrap.Modal.getOrCreateInstance(document.getElementById('assignStudentsModal')).show();
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.removeStudentFromClass = async function (studentId) {
    if (!currentAssignClassId) return;
    try {
      const data = await apiJson(`/admin/administrative-classes/${currentAssignClassId}/students/${studentId}`, {
        method: 'DELETE'
      });
      renderAssignModalLists(data);
      await loadClassesData();
      window.UniStore.showToast('Đã gỡ sinh viên khỏi lớp hành chính!');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.openEditClassModal = function (id) {
    const c = classesCache.find(x => x.id === id);
    const modalEl = document.getElementById('classFormModal');
    if (!c || !modalEl) return;
    editingClassId = id;
    document.getElementById('classFormModalTitle').innerText = `Chỉnh sửa Lớp hành chính (${c.code})`;
    document.getElementById('classCodeInput').value = c.code;
    document.getElementById('classNameInput').value = c.name;
    document.getElementById('classAcademicYearInput').value = c.academicYear || '';
    document.getElementById('classDeptSelect').value = c.departmentId ? String(c.departmentId) : '';
    populateAdvisorSelect(c.departmentId, c.advisorLecturerId);
    document.querySelectorAll('#formAdminClass .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formAdminClass .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.deleteAdminClass = function (id) {
    const c = classesCache.find(x => x.id === id);
    if (!c) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa Lớp hành chính?',
      text: `Xác nhận xóa lớp "${c.code} - ${c.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await apiJson(`/admin/administrative-classes/${id}`, { method: 'DELETE' });
          await loadClassesData();
          window.UniStore.showToast(`Đã xóa lớp "${c.code}"!`);
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('classSearchInput')?.addEventListener('input', () => { currentClassPage = 1; renderClassesTable(); });
    document.getElementById('classDeptFilter')?.addEventListener('change', () => { currentClassPage = 1; renderClassesTable(); });
    document.getElementById('classPageSizeSelect')?.addEventListener('change', (e) => {
      currentClassPageSize = parseInt(e.target.value, 10) || 10;
      currentClassPage = 1;
      renderClassesTable();
    });

    document.getElementById('classDeptSelect')?.addEventListener('change', (e) => {
      populateAdvisorSelect(e.target.value, '');
    });

    document.getElementById('assignStudentSearchInput')?.addEventListener('input', renderAvailableStudentsChecklist);

    document.getElementById('btnConfirmAssignStudents')?.addEventListener('click', async () => {
      if (!currentAssignClassId) return;
      if (selectedAssignIds.size === 0) {
        window.UniStore.showToast('Vui lòng tick chọn ít nhất 1 sinh viên!', 'warning');
        return;
      }
      try {
        const data = await apiJson(`/admin/administrative-classes/${currentAssignClassId}/students`, {
          method: 'POST',
          body: JSON.stringify({ studentIds: Array.from(selectedAssignIds) })
        });
        selectedAssignIds = new Set();
        renderAssignModalLists(data);
        await loadClassesData();
        window.UniStore.showToast('Đã xếp sinh viên vào lớp hành chính!');
      } catch (err) {
        window.UniStore.showToast(err.message, 'danger');
      }
    });

    document.getElementById('btnOpenAddClassModal')?.addEventListener('click', () => {
      editingClassId = null;
      document.getElementById('classFormModalTitle').innerText = 'Tạo Lớp hành chính mới';
      document.getElementById('formAdminClass').reset();
      const firstDeptId = departmentsCache[0]?.id || '';
      document.getElementById('classDeptSelect').value = firstDeptId ? String(firstDeptId) : '';
      populateAdvisorSelect(firstDeptId, '');
      document.querySelectorAll('#formAdminClass .is-invalid').forEach(e => e.classList.remove('is-invalid'));
      document.querySelectorAll('#formAdminClass .field-error-msg').forEach(e => e.classList.add('d-none'));
      bootstrap.Modal.getOrCreateInstance(document.getElementById('classFormModal')).show();
    });

    document.getElementById('formAdminClass')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const codeEl = document.getElementById('classCodeInput');
      const nameEl = document.getElementById('classNameInput');
      const deptEl = document.getElementById('classDeptSelect');
      let hasErr = false;
      [[codeEl, 'errorClassCode'], [nameEl, 'errorClassName'], [deptEl, 'errorClassDept']].forEach(([el, eid]) => {
        const err = document.getElementById(eid);
        if (!el.value.trim()) { el.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
        else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
      });
      if (hasErr) return;

      const advisorVal = document.getElementById('classAdvisorSelect').value;
      const payload = {
        code: codeEl.value.trim().toUpperCase(),
        name: nameEl.value.trim(),
        academicYear: document.getElementById('classAcademicYearInput').value.trim(),
        departmentId: Number(deptEl.value),
        advisorLecturerId: advisorVal ? Number(advisorVal) : null
      };

      try {
        if (editingClassId) {
          await apiJson(`/admin/administrative-classes/${editingClassId}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
        } else {
          await apiJson('/admin/administrative-classes', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        }
        await loadClassesData();
        bootstrap.Modal.getInstance(document.getElementById('classFormModal'))?.hide();
        window.UniStore.showToast(editingClassId ? 'Đã cập nhật lớp hành chính!' : 'Đã tạo lớp hành chính mới!');
      } catch (err) {
        window.UniStore.showToast(err.message, 'danger');
      }
    });

    loadClassesData();
  });
})(window);
