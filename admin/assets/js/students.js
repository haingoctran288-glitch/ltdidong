// UniStudent Admin - Students Management Page Controller (REST API)
(function (window) {
  'use strict';

  let studentsCache = [];
  let departmentsCache = [];
  let classesCache = [];
  let currentStudentTab = 'main';
  let currentStudentPage = 1;
  let currentStudentPageSize = 5;
  let editingStudentId = null;
  let currentDetailUserId = null;

  async function apiJson(url, options = {}) {
    const res = await window.UniAuth.authFetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Thao tác thất bại');
    }
    return data;
  }

  function populateDepartmentSelects() {
    const filterEl = document.getElementById('studentDeptFilter');
    if (filterEl) {
      const prev = filterEl.value || 'all';
      filterEl.innerHTML = '<option value="all">Tất cả Khoa / Viện</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      filterEl.value = prev;
    }
  }

  async function loadStudentsData() {
    const tbody = document.getElementById('studentTableBody');
    try {
      const [students, depts, classes] = await Promise.all([
        apiJson('/admin/students'),
        apiJson('/admin/departments'),
        apiJson('/admin/administrative-classes')
      ]);
      studentsCache = Array.isArray(students) ? students : [];
      departmentsCache = Array.isArray(depts) ? depts : [];
      classesCache = Array.isArray(classes) ? classes : [];
      populateDepartmentSelects();
      renderStudentsTable();
      window.UniLayout?.updateSidebarBadges();
    } catch (err) {
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-5 text-danger"><i class="bi bi-exclamation-triangle fs-3 d-block mb-2"></i>${err.message}</td></tr>`;
      }
      window.UniStore.showToast(err.message, 'danger');
    }
  }

  function renderPagination(currentPage, totalPages) {
    return window.UniLayout.renderPaginationHTML(currentPage, totalPages, 'goToStudentPage');
  }

  window.goToStudentPage = function (p) {
    currentStudentPage = p;
    renderStudentsTable();
  };

  function renderStudentsTable() {
    const tbody = document.getElementById('studentTableBody');
    if (!tbody) return;

    const isPending = currentStudentTab === 'pending';
    const pendingCount = studentsCache.filter(s => s.status === 'pending').length;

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

    const filtered = studentsCache.filter(s => {
      const matchTab = isPending ? s.status === 'pending' : (s.status === 'active' || s.status === 'locked');
      const matchDept = deptVal === 'all' || String(s.departmentId) === deptVal;
      const matchStatus = isPending || statusVal === 'all' || s.status === statusVal;
      const matchQuery = !query ||
        (s.fullName || '').toLowerCase().includes(query) ||
        (s.code || '').toLowerCase().includes(query) ||
        (s.email || '').toLowerCase().includes(query) ||
        (s.administrativeClassCode && s.administrativeClassCode.toLowerCase().includes(query)) ||
        (s.administrativeClassName && s.administrativeClassName.toLowerCase().includes(query));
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
    if (pgEl) pgEl.innerHTML = renderPagination(currentStudentPage, totalPages);

    if (totalItems === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-5 text-muted"><i class="bi bi-people fs-3 d-block mb-2"></i>Không có sinh viên nào phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = pageItems.map(s => {
      const initials = window.UniStore.getUserInitials(s.fullName);
      let actions = '';
      if (isPending) {
        actions = `
          <button type="button" class="btn btn-sm btn-user-approve me-1" title="Duyệt" onclick="event.stopPropagation(); window.approveStudent(${s.id})"><i class="bi bi-check2-circle me-1"></i>Duyệt</button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); window.openStudentDetail(${s.id})"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-light text-danger" title="Từ chối / Xóa" onclick="event.stopPropagation(); window.rejectStudent(${s.id})"><i class="bi bi-trash3"></i></button>
        `;
      } else {
        const lockBtn = s.status === 'locked'
          ? `<button type="button" class="btn btn-sm btn-light text-danger me-1" title="Đang khóa — Mở khóa" onclick="event.stopPropagation(); window.toggleStudentLock(${s.id})"><i class="bi bi-lock-fill"></i></button>`
          : `<button type="button" class="btn btn-sm btn-light text-success me-1" title="Đang mở — Khóa" onclick="event.stopPropagation(); window.toggleStudentLock(${s.id})"><i class="bi bi-unlock-fill"></i></button>`;
        actions = `
          <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); window.openStudentDetail(${s.id})"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa" onclick="event.stopPropagation(); window.openEditStudentModal(${s.id})"><i class="bi bi-pencil-square"></i></button>
          ${lockBtn}
          <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa" onclick="event.stopPropagation(); window.deleteStudent(${s.id})"><i class="bi bi-trash3"></i></button>
        `;
      }
      const avatarBg = s.status === 'locked' ? 'bg-secondary text-white' : 'bg-primary text-white';
      return `
        <tr class="user-row-clickable" onclick="window.openStudentDetail(${s.id})">
          <td class="text-nowrap"><strong>${s.code}</strong></td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="avatar-sm ${avatarBg} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:34px;height:34px;font-size:11px;font-weight:700">${initials}</div>
              <div class="min-w-0">
                <div class="fw-bold text-dark text-nowrap">${s.fullName}</div>
                <div class="text-muted text-truncate" style="font-size:12px;">${s.email || '—'}</div>
              </div>
            </div>
          </td>
          <td class="text-nowrap">${s.administrativeClassCode ? `<span class="badge bg-light text-dark border">${s.administrativeClassCode}</span>` : '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Chưa xếp lớp</span>'}</td>
          <td class="small text-secondary text-nowrap">${s.departmentName || '—'}</td>
          <td class="text-nowrap">${window.UniStore.getUserStatusBadge(s.status)}</td>
          <td class="text-end text-nowrap">${actions}</td>
        </tr>
      `;
    }).join('');
  }

  function populateDetailModal(s) {
    if (!s) return;
    document.getElementById('detailUserAvatar').className = `rounded-circle ${s.status === 'locked' ? 'bg-secondary text-white' : 'bg-primary text-white'} d-flex align-items-center justify-content-center fw-bold shadow-sm`;
    document.getElementById('detailUserAvatar').innerText = window.UniStore.getUserInitials(s.fullName);
    document.getElementById('detailUserName').innerText = s.fullName;
    document.getElementById('detailUserBadges').innerHTML = `${window.UniStore.getUserRoleBadge('STUDENT')} ${window.UniStore.getUserStatusBadge(s.status)}`;
    document.getElementById('detailUserCode').innerText = s.code;
    document.getElementById('detailUserPhone').innerText = s.phone || '—';
    document.getElementById('detailUserEmail').innerText = s.email;
    document.getElementById('detailUserRoleText').innerText = 'Sinh viên';
    document.getElementById('detailUserClass').innerText = s.administrativeClassCode ? `${s.administrativeClassCode} (${s.administrativeClassName || ''})` : 'Chưa xếp lớp';
    document.getElementById('detailUserDept').innerText = s.departmentName || '—';
    document.getElementById('detailUserStatusText').innerHTML = s.status === 'locked'
      ? '<span class="text-danger"><i class="bi bi-lock-fill me-1"></i>Đang bị khóa</span>'
      : s.status === 'pending'
        ? '<span class="text-warning"><i class="bi bi-hourglass-split me-1"></i>Chờ duyệt</span>'
        : '<span class="text-success"><i class="bi bi-unlock-fill me-1"></i>Đang hoạt động (Đang mở)</span>';

    const actionsEl = document.getElementById('detailUserActions');
    if (actionsEl) {
      if (s.status === 'pending') {
        actionsEl.innerHTML = `
          <button type="button" class="btn btn-outline-danger fw-semibold px-3 me-2" onclick="window.rejectStudent(${s.id})"><i class="bi bi-trash3 me-1"></i>Từ chối / Xóa</button>
          <button type="button" class="btn btn-success fw-semibold px-3" onclick="window.approveStudent(${s.id})"><i class="bi bi-check2-circle me-1"></i>Duyệt tài khoản</button>
        `;
      } else if (s.status === 'locked') {
        actionsEl.innerHTML = `<button type="button" class="btn btn-success fw-semibold px-3" onclick="window.toggleStudentLock(${s.id})"><i class="bi bi-unlock-fill me-1"></i>Mở khóa tài khoản</button>`;
      } else {
        actionsEl.innerHTML = `<button type="button" class="btn btn-danger fw-semibold px-3" onclick="window.toggleStudentLock(${s.id})"><i class="bi bi-lock-fill me-1"></i>Khóa tài khoản</button>`;
      }
    }
  }

  window.openStudentDetail = function (id) {
    const s = studentsCache.find(x => x.id === id);
    const modalEl = document.getElementById('userDetailModal');
    if (!s || !modalEl) return;
    currentDetailUserId = id;
    populateDetailModal(s);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  function populateStudentClassSelect(deptId, selectedClassId = '') {
    const classSelect = document.getElementById('stuClassSelect');
    if (!classSelect) return;
    const filtered = deptId
      ? classesCache.filter(c => String(c.departmentId) === String(deptId))
      : classesCache;
    classSelect.innerHTML = '<option value="">-- Chưa xếp lớp --</option>' +
      filtered.map(c => `<option value="${c.id}">${c.code} — ${c.name}</option>`).join('');
    classSelect.value = selectedClassId ? String(selectedClassId) : '';
  }

  window.openEditStudentModal = function (id) {
    const s = studentsCache.find(x => x.id === id);
    const modalEl = document.getElementById('studentFormModal');
    if (!s || !modalEl) return;
    editingStudentId = id;
    document.getElementById('studentFormModalTitle').innerText = `Chỉnh sửa Sinh viên (${s.code})`;
    document.getElementById('stuCodeInput').value = s.code;
    document.getElementById('stuNameInput').value = s.fullName;
    document.getElementById('stuEmailInput').value = s.email;
    document.getElementById('stuPhoneInput').value = s.phone || '';
    const deptSelect = document.getElementById('stuDeptSelect');
    if (deptSelect) {
      deptSelect.innerHTML = '<option value="">-- Chưa thuộc khoa --</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      deptSelect.value = s.departmentId ? String(s.departmentId) : '';
    }
    populateStudentClassSelect(s.departmentId, s.administrativeClassId);
    document.getElementById('stuStatusSelect').value = s.status === 'locked' ? 'locked' : 'active';
    document.querySelectorAll('#formStudent .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formStudent .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.approveStudent = async function (id) {
    const s = studentsCache.find(x => x.id === id);
    if (!s) return;
    try {
      await apiJson(`/admin/students/${id}/approve`, { method: 'PATCH' });
      await loadStudentsData();
      if (currentDetailUserId === id) {
        const updated = studentsCache.find(x => x.id === id);
        if (updated) populateDetailModal(updated);
      }
      window.UniStore.showToast(`Đã duyệt sinh viên "${s.fullName}"!`);
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.toggleStudentLock = async function (id) {
    const s = studentsCache.find(x => x.id === id);
    if (!s) return;
    const isLocked = s.status === 'locked';
    try {
      await apiJson(`/admin/students/${id}/toggle-lock`, { method: 'PATCH' });
      await loadStudentsData();
      if (currentDetailUserId === id) {
        const updated = studentsCache.find(x => x.id === id);
        if (updated) populateDetailModal(updated);
      }
      window.UniStore.showToast(isLocked ? `Đã mở khóa "${s.fullName}"!` : `Đã tạm khóa "${s.fullName}"!`, isLocked ? 'success' : 'warning');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.rejectStudent = function (id) {
    const s = studentsCache.find(x => x.id === id);
    if (!s) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Từ chối yêu cầu đăng ký?',
      text: `Xóa tài khoản chờ duyệt của "${s.fullName}" (${s.code})?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Từ chối & Xóa',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await apiJson(`/admin/students/${id}`, { method: 'DELETE' });
          if (currentDetailUserId === id) bootstrap.Modal.getInstance(document.getElementById('userDetailModal'))?.hide();
          await loadStudentsData();
          window.UniStore.showToast(`Đã từ chối tài khoản "${s.fullName}".`, 'warning');
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      }
    });
  };

  window.deleteStudent = function (id) {
    const s = studentsCache.find(x => x.id === id);
    if (!s) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa Sinh viên?',
      text: `Xác nhận xóa sinh viên "${s.fullName}" (${s.code}) khỏi hệ thống?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await apiJson(`/admin/students/${id}`, { method: 'DELETE' });
          await loadStudentsData();
          window.UniStore.showToast(`Đã xóa sinh viên "${s.fullName}"!`);
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('tab') === 'pending') currentStudentTab = 'pending';

    document.querySelectorAll('#studentTabNav [data-stu-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentStudentTab = btn.dataset.stuTab;
        currentStudentPage = 1;
        renderStudentsTable();
      });
    });

    document.getElementById('studentSearchInput')?.addEventListener('input', () => { currentStudentPage = 1; renderStudentsTable(); });
    document.getElementById('studentDeptFilter')?.addEventListener('change', () => { currentStudentPage = 1; renderStudentsTable(); });
    document.getElementById('studentStatusFilter')?.addEventListener('change', () => { currentStudentPage = 1; renderStudentsTable(); });
    document.getElementById('studentPageSizeSelect')?.addEventListener('change', (e) => {
      currentStudentPageSize = parseInt(e.target.value, 10) || 5;
      currentStudentPage = 1;
      renderStudentsTable();
    });

    document.getElementById('stuDeptSelect')?.addEventListener('change', (e) => {
      populateStudentClassSelect(e.target.value, '');
    });

    document.getElementById('formStudent')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!editingStudentId) return;

      const codeEl = document.getElementById('stuCodeInput');
      const nameEl = document.getElementById('stuNameInput');
      const emailEl = document.getElementById('stuEmailInput');
      let hasErr = false;
      [[codeEl, 'errorStuCode'], [nameEl, 'errorStuName'], [emailEl, 'errorStuEmail']].forEach(([el, eid]) => {
        const err = document.getElementById(eid);
        if (!el.value.trim()) { el.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
        else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
      });
      if (hasErr) return;

      const deptVal = document.getElementById('stuDeptSelect').value;
      const classVal = document.getElementById('stuClassSelect')?.value || '';
      try {
        await apiJson(`/admin/students/${editingStudentId}`, {
          method: 'PUT',
          body: JSON.stringify({
            code: codeEl.value.trim(),
            fullName: nameEl.value.trim(),
            email: emailEl.value.trim(),
            phone: document.getElementById('stuPhoneInput').value.trim(),
            administrativeClassId: classVal ? Number(classVal) : null,
            departmentId: deptVal ? Number(deptVal) : null,
            status: document.getElementById('stuStatusSelect').value
          })
        });
        await loadStudentsData();
        bootstrap.Modal.getInstance(document.getElementById('studentFormModal'))?.hide();
        window.UniStore.showToast('Đã cập nhật thông tin sinh viên!');
      } catch (err) {
        window.UniStore.showToast(err.message, 'danger');
      }
    });

    loadStudentsData();
  });
})(window);
