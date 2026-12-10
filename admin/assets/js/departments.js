// UniStudent Admin - Departments Management Page Controller (REST API)
(function (window) {
  'use strict';

  let departmentsCache = [];
  let activeLecturersCache = [];
  let editingDepartmentId = null;
  let currentDeptPage = 1;
  let currentDeptPageSize = 5;

  window.goToDeptPage = function (p) {
    currentDeptPage = p;
    renderDepartmentsTable();
  };

  async function apiJson(url, options = {}) {
    const res = await window.UniAuth.authFetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Thao tác thất bại');
    }
    return data;
  }

  async function loadDepartmentsData() {
    const tbody = document.getElementById('departmentTableBody');
    try {
      const [depts, activeLecturers] = await Promise.all([
        apiJson('/admin/departments'),
        apiJson('/admin/lecturers?activeOnly=true')
      ]);
      departmentsCache = Array.isArray(depts) ? depts : [];
      activeLecturersCache = Array.isArray(activeLecturers) ? activeLecturers : [];
      renderDepartmentsTable();
    } catch (err) {
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-5 text-danger"><i class="bi bi-exclamation-triangle fs-3 d-block mb-2"></i>${err.message}</td></tr>`;
      }
      window.UniStore.showToast(err.message, 'danger');
    }
  }

  function renderDepartmentsTable() {
    const tbody = document.getElementById('departmentTableBody');
    if (!tbody) return;

    const query = (document.getElementById('deptSearchInput')?.value || '').trim().toLowerCase();
    const filtered = departmentsCache.filter(d => {
      if (!query) return true;
      return (d.code || '').toLowerCase().includes(query) ||
        (d.name || '').toLowerCase().includes(query) ||
        (d.headLecturerName && d.headLecturerName.toLowerCase().includes(query));
    });

    const countBadge = document.getElementById('deptCountBadge');
    if (countBadge) countBadge.innerText = `${filtered.length} khoa`;

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / currentDeptPageSize));
    if (currentDeptPage > totalPages) currentDeptPage = totalPages;
    if (currentDeptPage < 1) currentDeptPage = 1;
    const startIdx = (currentDeptPage - 1) * currentDeptPageSize;
    const endIdx = Math.min(startIdx + currentDeptPageSize, totalItems);
    const pageItems = filtered.slice(startIdx, endIdx);

    const infoEl = document.getElementById('deptPaginationInfo');
    if (infoEl) {
      infoEl.innerText = totalItems === 0 ? 'Hiển thị 0–0 trên tổng số 0 khoa' : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalItems} khoa`;
    }
    const pgEl = document.getElementById('deptPaginationControls');
    if (pgEl) pgEl.innerHTML = window.UniLayout.renderPaginationHTML(currentDeptPage, totalPages, 'goToDeptPage');

    if (totalItems === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center py-5 text-muted"><i class="bi bi-building fs-3 d-block mb-2"></i>Không tìm thấy khoa/viện nào.</td></tr>';
      return;
    }

    tbody.innerHTML = pageItems.map(d => {
      const statusBadge = d.status === 'active'
        ? '<span class="badge bg-success-subtle text-success border border-success-subtle">Đang hoạt động</span>'
        : '<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle">Tạm ngưng</span>';

      return `
        <tr>
          <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-bold px-2 py-1">${d.code}</span></td>
          <td><div class="fw-bold text-dark">${d.name}</div></td>
          <td><span class="fw-semibold text-dark">${d.headLecturerName || 'Chưa phân công'}</span></td>
          <td class="text-center"><span class="badge bg-light text-dark border">${d.teacherCount ?? 0} GV</span></td>
          <td class="text-center"><span class="badge bg-info-subtle text-info border border-info-subtle">${d.studentCount ?? 0} SV</span></td>
          <td>${statusBadge}</td>
          <td class="text-end text-nowrap">
            <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết" onclick="window.openDepartmentDetail(${d.id})"><i class="bi bi-eye me-1"></i>Chi tiết</button>
            <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa" onclick="window.openEditDepartmentModal(${d.id})"><i class="bi bi-pencil-square me-1"></i>Sửa</button>
            <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa" onclick="window.deleteDepartment(${d.id})"><i class="bi bi-trash3"></i></button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function populateHeadSelect(selectedHeadId = '') {
    const headEl = document.getElementById('deptHeadSelect');
    if (!headEl) return;
    headEl.innerHTML = '<option value="">-- Chưa phân công --</option>' +
      activeLecturersCache.map(l => {
        const deptHint = l.departmentName ? ` (${l.departmentName})` : '';
        return `<option value="${l.id}">${l.fullName}${deptHint}</option>`;
      }).join('');
    headEl.value = selectedHeadId ? String(selectedHeadId) : '';
  }

  window.openDepartmentDetail = async function (id) {
    const modalEl = document.getElementById('departmentDetailModal');
    if (!modalEl) return;
    try {
      const d = await apiJson(`/admin/departments/${id}`);
      const teachers = d.teachers || [];
      const students = d.students || [];

      document.getElementById('deptDetailCodeBadge').innerText = d.code;
      document.getElementById('deptDetailNameTitle').innerText = d.name;
      document.getElementById('deptDetailHeadSubtitle').innerText = `Trưởng khoa phụ trách: ${d.headLecturerName || 'Chưa phân công'}`;
      document.getElementById('deptDetailTeacherCount').innerText = teachers.length;
      document.getElementById('deptDetailStudentCount').innerText = students.length;

      document.getElementById('deptDetailTeacherList').innerHTML = teachers.length === 0
        ? '<div class="text-center py-3 text-muted small">Chưa có giảng viên thuộc khoa này.</div>'
        : teachers.map(t => `<div class="d-flex justify-content-between align-items-center py-1 px-2 border-bottom small"><div><strong>${t.fullName}</strong>${t.position === 'Trưởng khoa' ? ' <span class="badge bg-info-subtle text-info" style="font-size:10px;">Trưởng khoa</span>' : ''}<div class="text-muted" style="font-size:11px;">${t.code} • ${t.email}</div></div>${window.UniStore.getUserStatusBadge(t.status)}</div>`).join('');

      document.getElementById('deptDetailStudentList').innerHTML = students.length === 0
        ? '<div class="text-center py-3 text-muted small">Chưa có sinh viên thuộc khoa này.</div>'
        : students.map(s => `<div class="d-flex justify-content-between align-items-center py-1 px-2 border-bottom small"><div><strong>${s.fullName}</strong><div class="text-muted" style="font-size:11px;">${s.code} • ${s.studentClass || '—'}</div></div>${window.UniStore.getUserStatusBadge(s.status)}</div>`).join('');

      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.openEditDepartmentModal = function (id) {
    const d = departmentsCache.find(x => x.id === id);
    const modalEl = document.getElementById('departmentFormModal');
    if (!d || !modalEl) return;
    editingDepartmentId = id;
    document.getElementById('deptFormModalTitle').innerText = `Chỉnh sửa Khoa (${d.code})`;
    document.getElementById('deptCodeInput').value = d.code;
    document.getElementById('deptNameInput').value = d.name;
    populateHeadSelect(d.headLecturerId);
    document.getElementById('deptStatusSelect').value = d.status || 'active';
    document.querySelectorAll('#formDepartment .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formDepartment .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.deleteDepartment = function (id) {
    const d = departmentsCache.find(x => x.id === id);
    if (!d) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa Khoa / Viện?',
      text: `Xác nhận xóa "${d.name}" (${d.code})?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await apiJson(`/admin/departments/${id}`, { method: 'DELETE' });
          await loadDepartmentsData();
          window.UniStore.showToast(`Đã xóa "${d.name}"!`);
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('deptSearchInput')?.addEventListener('input', () => {
      currentDeptPage = 1;
      renderDepartmentsTable();
    });
    document.getElementById('deptPageSizeSelect')?.addEventListener('change', (e) => {
      currentDeptPageSize = parseInt(e.target.value, 10) || 5;
      currentDeptPage = 1;
      renderDepartmentsTable();
    });

    document.getElementById('btnOpenAddDeptModal')?.addEventListener('click', () => {
      editingDepartmentId = null;
      document.getElementById('deptFormModalTitle').innerText = 'Thêm Khoa / Viện mới';
      document.getElementById('formDepartment').reset();
      populateHeadSelect('');
      document.querySelectorAll('#formDepartment .is-invalid').forEach(e => e.classList.remove('is-invalid'));
      document.querySelectorAll('#formDepartment .field-error-msg').forEach(e => e.classList.add('d-none'));
      bootstrap.Modal.getOrCreateInstance(document.getElementById('departmentFormModal')).show();
    });

    document.getElementById('formDepartment')?.addEventListener('submit', async (e) => {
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

      const headVal = document.getElementById('deptHeadSelect').value;
      const payload = {
        code: codeEl.value.trim().toUpperCase(),
        name: nameEl.value.trim(),
        headLecturerId: headVal ? Number(headVal) : null,
        status: document.getElementById('deptStatusSelect').value
      };

      try {
        if (editingDepartmentId) {
          await apiJson(`/admin/departments/${editingDepartmentId}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
        } else {
          await apiJson('/admin/departments', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        }
        await loadDepartmentsData();
        bootstrap.Modal.getInstance(document.getElementById('departmentFormModal'))?.hide();
        window.UniStore.showToast(editingDepartmentId ? 'Đã cập nhật Khoa / Viện!' : 'Đã thêm Khoa / Viện mới!');
      } catch (err) {
        window.UniStore.showToast(err.message, 'danger');
      }
    });

    loadDepartmentsData();
  });
})(window);
