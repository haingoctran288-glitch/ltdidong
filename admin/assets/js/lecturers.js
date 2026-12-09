// UniStudent Admin - Lecturers Management Page Controller (REST API)
(function (window) {
  'use strict';

  let lecturersCache = [];
  let departmentsCache = [];
  let currentTeacherTab = 'main';
  let currentTeacherPage = 1;
  let currentTeacherPageSize = 5;
  let editingTeacherId = null;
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
    const filterEl = document.getElementById('teacherDeptFilter');
    if (filterEl) {
      const prev = filterEl.value || 'all';
      filterEl.innerHTML = '<option value="all">Tất cả Khoa trực thuộc</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      filterEl.value = prev;
    }
  }

  async function loadLecturersData() {
    const tbody = document.getElementById('teacherTableBody');
    try {
      const [lecturers, depts] = await Promise.all([
        apiJson('/admin/lecturers'),
        apiJson('/admin/departments')
      ]);
      lecturersCache = Array.isArray(lecturers) ? lecturers : [];
      departmentsCache = Array.isArray(depts) ? depts : [];
      populateDepartmentSelects();
      renderTeachersTable();
      window.UniLayout?.updateSidebarBadges();
    } catch (err) {
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-5 text-danger"><i class="bi bi-exclamation-triangle fs-3 d-block mb-2"></i>${err.message}</td></tr>`;
      }
      window.UniStore.showToast(err.message, 'danger');
    }
  }

  function renderPagination(currentPage, totalPages) {
    if (totalPages <= 1) {
      return `
        <li class="page-item disabled"><span class="page-link">Trang trước</span></li>
        <li class="page-item active"><span class="page-link">1</span></li>
        <li class="page-item disabled"><span class="page-link">Trang sau</span></li>
      `;
    }
    let html = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><button type="button" class="page-link" onclick="window.goToTeacherPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>Trang trước</button></li>`;
    for (let p = 1; p <= totalPages; p++) {
      html += `<li class="page-item ${p === currentPage ? 'active' : ''}"><button type="button" class="page-link" onclick="window.goToTeacherPage(${p})">${p}</button></li>`;
    }
    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}"><button type="button" class="page-link" onclick="window.goToTeacherPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>Trang sau</button></li>`;
    return html;
  }

  window.goToTeacherPage = function (p) {
    currentTeacherPage = p;
    renderTeachersTable();
  };

  function getRoleKey(l) {
    return l.position === 'Trưởng khoa' ? 'DEAN' : 'TEACHER';
  }

  function renderTeachersTable() {
    const tbody = document.getElementById('teacherTableBody');
    if (!tbody) return;

    const isPending = currentTeacherTab === 'pending';
    const pendingCount = lecturersCache.filter(l => l.status === 'pending').length;

    const tabBadge = document.getElementById('pendingTeachersTabBadge');
    if (tabBadge) tabBadge.innerText = pendingCount;

    document.querySelectorAll('#teacherTabNav [data-tch-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tchTab === currentTeacherTab);
    });

    const statusFilter = document.getElementById('teacherStatusFilter');
    if (statusFilter) statusFilter.classList.toggle('d-none', isPending);

    const query = (document.getElementById('teacherSearchInput')?.value || '').trim().toLowerCase();
    const deptVal = document.getElementById('teacherDeptFilter')?.value || 'all';
    const statusVal = statusFilter?.value || 'all';

    const filtered = lecturersCache.filter(l => {
      const matchTab = isPending ? l.status === 'pending' : (l.status === 'active' || l.status === 'locked');
      const matchDept = deptVal === 'all' || String(l.departmentId) === deptVal;
      const matchStatus = isPending || statusVal === 'all' || l.status === statusVal;
      const matchQuery = !query ||
        (l.fullName || '').toLowerCase().includes(query) ||
        (l.code || '').toLowerCase().includes(query) ||
        (l.email || '').toLowerCase().includes(query);
      return matchTab && matchDept && matchStatus && matchQuery;
    });

    const countBadge = document.getElementById('teacherCountBadge');
    if (countBadge) countBadge.innerText = isPending ? `${filtered.length} chờ duyệt` : `${filtered.length} giảng viên`;

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / currentTeacherPageSize));
    if (currentTeacherPage > totalPages) currentTeacherPage = totalPages;
    if (currentTeacherPage < 1) currentTeacherPage = 1;

    const startIdx = (currentTeacherPage - 1) * currentTeacherPageSize;
    const endIdx = Math.min(startIdx + currentTeacherPageSize, totalItems);
    const pageItems = filtered.slice(startIdx, endIdx);

    const infoEl = document.getElementById('teacherPaginationInfo');
    if (infoEl) {
      infoEl.innerText = totalItems === 0 ? 'Hiển thị 0–0 trên tổng số 0 giảng viên' : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalItems} giảng viên`;
    }
    const pgEl = document.getElementById('teacherPaginationControls');
    if (pgEl) pgEl.innerHTML = renderPagination(currentTeacherPage, totalPages);

    if (totalItems === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-5 text-muted"><i class="bi bi-person-workspace fs-3 d-block mb-2"></i>Không có giảng viên nào phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = pageItems.map(l => {
      const initials = window.UniStore.getUserInitials(l.fullName);
      const isDean = l.position === 'Trưởng khoa';
      const avatarBg = isDean ? 'bg-dark text-white' : 'bg-warning text-dark';
      const deanBadge = isDean ? '<span class="badge bg-info-subtle text-info border border-info-subtle ms-1" style="font-size:10px;">Trưởng khoa</span>' : '';

      let actions = '';
      if (isPending) {
        actions = `
          <button type="button" class="btn btn-sm btn-user-approve me-1" title="Duyệt" onclick="event.stopPropagation(); window.approveTeacher(${l.id})"><i class="bi bi-check2-circle me-1"></i>Duyệt</button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); window.openTeacherDetail(${l.id})"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-light text-danger" title="Từ chối / Xóa" onclick="event.stopPropagation(); window.rejectTeacher(${l.id})"><i class="bi bi-trash3"></i></button>
        `;
      } else {
        const lockBtn = l.status === 'locked'
          ? `<button type="button" class="btn btn-sm btn-light text-danger me-1" title="Đang khóa — Mở khóa" onclick="event.stopPropagation(); window.toggleTeacherLock(${l.id})"><i class="bi bi-lock-fill"></i></button>`
          : `<button type="button" class="btn btn-sm btn-light text-success me-1" title="Đang mở — Khóa" onclick="event.stopPropagation(); window.toggleTeacherLock(${l.id})"><i class="bi bi-unlock-fill"></i></button>`;
        actions = `
          <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); window.openTeacherDetail(${l.id})"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa" onclick="event.stopPropagation(); window.openEditTeacherModal(${l.id})"><i class="bi bi-pencil-square"></i></button>
          ${lockBtn}
          <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa" onclick="event.stopPropagation(); window.deleteTeacher(${l.id})"><i class="bi bi-trash3"></i></button>
        `;
      }

      return `
        <tr class="user-row-clickable" onclick="window.openTeacherDetail(${l.id})">
          <td class="text-nowrap"><strong>${l.code}</strong></td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="avatar-sm ${avatarBg} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:34px;height:34px;font-size:11px;font-weight:700">${initials}</div>
              <div class="min-w-0">
                <div class="fw-bold text-dark text-nowrap">${l.fullName}${deanBadge}</div>
                <div class="text-muted text-truncate" style="font-size:12px;">${l.email || '—'}</div>
              </div>
            </div>
          </td>
          <td class="small text-secondary text-nowrap">${l.departmentName || '—'}</td>
          <td class="text-nowrap">${isDean ? '<span class="badge bg-info-subtle text-info border border-info-subtle">Trưởng khoa</span>' : '<span class="badge bg-light text-dark border">Giảng viên</span>'}</td>
          <td class="text-nowrap">${window.UniStore.getUserStatusBadge(l.status)}</td>
          <td class="text-end text-nowrap">${actions}</td>
        </tr>
      `;
    }).join('');
  }

  function populateDetailModal(l) {
    if (!l) return;
    const roleKey = getRoleKey(l);
    document.getElementById('detailUserAvatar').className = `rounded-circle ${roleKey === 'DEAN' ? 'bg-dark text-white' : 'bg-warning text-dark'} d-flex align-items-center justify-content-center fw-bold shadow-sm`;
    document.getElementById('detailUserAvatar').innerText = window.UniStore.getUserInitials(l.fullName);
    document.getElementById('detailUserName').innerText = l.fullName;
    document.getElementById('detailUserBadges').innerHTML = `${window.UniStore.getUserRoleBadge(roleKey)} ${window.UniStore.getUserStatusBadge(l.status)}`;
    document.getElementById('detailUserCode').innerText = l.code;
    document.getElementById('detailUserPhone').innerText = l.phone || '—';
    document.getElementById('detailUserEmail').innerText = l.email;
    document.getElementById('detailUserRoleText').innerText = l.position || 'Giảng viên';
    document.getElementById('detailUserClass').innerText = 'Không áp dụng';
    document.getElementById('detailUserDept').innerText = l.departmentName || '—';
    document.getElementById('detailUserStatusText').innerHTML = l.status === 'locked'
      ? '<span class="text-danger"><i class="bi bi-lock-fill me-1"></i>Đang bị khóa</span>'
      : l.status === 'pending'
        ? '<span class="text-warning"><i class="bi bi-hourglass-split me-1"></i>Chờ duyệt</span>'
        : '<span class="text-success"><i class="bi bi-unlock-fill me-1"></i>Đang hoạt động (Đang mở)</span>';

    const actionsEl = document.getElementById('detailUserActions');
    if (actionsEl) {
      if (l.status === 'pending') {
        actionsEl.innerHTML = `
          <button type="button" class="btn btn-outline-danger fw-semibold px-3 me-2" onclick="window.rejectTeacher(${l.id})"><i class="bi bi-trash3 me-1"></i>Từ chối / Xóa</button>
          <button type="button" class="btn btn-success fw-semibold px-3" onclick="window.approveTeacher(${l.id})"><i class="bi bi-check2-circle me-1"></i>Duyệt tài khoản</button>
        `;
      } else if (l.status === 'locked') {
        actionsEl.innerHTML = `<button type="button" class="btn btn-success fw-semibold px-3" onclick="window.toggleTeacherLock(${l.id})"><i class="bi bi-unlock-fill me-1"></i>Mở khóa tài khoản</button>`;
      } else {
        actionsEl.innerHTML = `<button type="button" class="btn btn-danger fw-semibold px-3" onclick="window.toggleTeacherLock(${l.id})"><i class="bi bi-lock-fill me-1"></i>Khóa tài khoản</button>`;
      }
    }
  }

  window.openTeacherDetail = function (id) {
    const l = lecturersCache.find(x => x.id === id);
    const modalEl = document.getElementById('userDetailModal');
    if (!l || !modalEl) return;
    currentDetailUserId = id;
    populateDetailModal(l);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.openEditTeacherModal = function (id) {
    const l = lecturersCache.find(x => x.id === id);
    const modalEl = document.getElementById('teacherFormModal');
    if (!l || !modalEl) return;
    editingTeacherId = id;
    document.getElementById('teacherFormModalTitle').innerText = `Chỉnh sửa Giảng viên (${l.code})`;
    document.getElementById('tchCodeInput').value = l.code;
    document.getElementById('tchNameInput').value = l.fullName;
    document.getElementById('tchEmailInput').value = l.email;
    document.getElementById('tchPhoneInput').value = l.phone || '';
    const deptSelect = document.getElementById('tchDeptSelect');
    if (deptSelect) {
      deptSelect.innerHTML = '<option value="">-- Chưa thuộc khoa --</option>' +
        departmentsCache.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
      deptSelect.value = l.departmentId ? String(l.departmentId) : '';
    }
    document.getElementById('tchPositionSelect').value = l.position === 'Trưởng khoa' ? 'DEAN' : 'TEACHER';
    document.getElementById('tchStatusSelect').value = l.status === 'locked' ? 'locked' : 'active';
    document.querySelectorAll('#formTeacher .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formTeacher .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.approveTeacher = async function (id) {
    const l = lecturersCache.find(x => x.id === id);
    if (!l) return;
    try {
      await apiJson(`/admin/lecturers/${id}/approve`, { method: 'PATCH' });
      await loadLecturersData();
      if (currentDetailUserId === id) {
        const updated = lecturersCache.find(x => x.id === id);
        if (updated) populateDetailModal(updated);
      }
      window.UniStore.showToast(`Đã duyệt tài khoản "${l.fullName}"!`);
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.toggleTeacherLock = async function (id) {
    const l = lecturersCache.find(x => x.id === id);
    if (!l) return;
    const isLocked = l.status === 'locked';
    try {
      await apiJson(`/admin/lecturers/${id}/toggle-lock`, { method: 'PATCH' });
      await loadLecturersData();
      if (currentDetailUserId === id) {
        const updated = lecturersCache.find(x => x.id === id);
        if (updated) populateDetailModal(updated);
      }
      window.UniStore.showToast(isLocked ? `Đã mở khóa "${l.fullName}"!` : `Đã tạm khóa "${l.fullName}"!`, isLocked ? 'success' : 'warning');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.rejectTeacher = function (id) {
    const l = lecturersCache.find(x => x.id === id);
    if (!l) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Từ chối yêu cầu đăng ký?',
      text: `Xóa tài khoản chờ duyệt của "${l.fullName}" (${l.code})?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Từ chối & Xóa',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await apiJson(`/admin/lecturers/${id}`, { method: 'DELETE' });
          if (currentDetailUserId === id) bootstrap.Modal.getInstance(document.getElementById('userDetailModal'))?.hide();
          await loadLecturersData();
          window.UniStore.showToast(`Đã từ chối tài khoản "${l.fullName}".`, 'warning');
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      }
    });
  };

  window.deleteTeacher = function (id) {
    const l = lecturersCache.find(x => x.id === id);
    if (!l) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa Giảng viên?',
      text: `Xác nhận xóa "${l.fullName}" (${l.code}) khỏi hệ thống?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await apiJson(`/admin/lecturers/${id}`, { method: 'DELETE' });
          await loadLecturersData();
          window.UniStore.showToast(`Đã xóa "${l.fullName}"!`);
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#teacherTabNav [data-tch-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentTeacherTab = btn.dataset.tchTab;
        currentTeacherPage = 1;
        renderTeachersTable();
      });
    });

    document.getElementById('teacherSearchInput')?.addEventListener('input', () => { currentTeacherPage = 1; renderTeachersTable(); });
    document.getElementById('teacherDeptFilter')?.addEventListener('change', () => { currentTeacherPage = 1; renderTeachersTable(); });
    document.getElementById('teacherStatusFilter')?.addEventListener('change', () => { currentTeacherPage = 1; renderTeachersTable(); });
    document.getElementById('teacherPageSizeSelect')?.addEventListener('change', (e) => {
      currentTeacherPageSize = parseInt(e.target.value, 10) || 5;
      currentTeacherPage = 1;
      renderTeachersTable();
    });

    document.getElementById('formTeacher')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!editingTeacherId) return;

      const codeEl = document.getElementById('tchCodeInput');
      const nameEl = document.getElementById('tchNameInput');
      const emailEl = document.getElementById('tchEmailInput');
      const deptEl = document.getElementById('tchDeptSelect');
      const posEl = document.getElementById('tchPositionSelect');
      const statusEl = document.getElementById('tchStatusSelect');
      const errPosEl = document.getElementById('errorTchPosition');

      let hasErr = false;
      [[codeEl, 'errorTchCode'], [nameEl, 'errorTchName'], [emailEl, 'errorTchEmail']].forEach(([el, eid]) => {
        const err = document.getElementById(eid);
        if (!el.value.trim()) { el.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
        else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
      });

      const desiredPosVal = posEl ? posEl.value : 'TEACHER';
      const desiredStatus = statusEl ? statusEl.value : 'active';
      const desiredDeptId = deptEl && deptEl.value ? Number(deptEl.value) : null;

      if (desiredPosVal === 'DEAN' && desiredStatus !== 'active') {
        posEl?.classList.add('is-invalid');
        errPosEl?.classList.remove('d-none');
        hasErr = true;
      } else {
        posEl?.classList.remove('is-invalid');
        errPosEl?.classList.add('d-none');
      }
      if (hasErr) return;

      const targetDeptObj = departmentsCache.find(d => d.id === desiredDeptId);
      const existingUser = lecturersCache.find(x => x.id === editingTeacherId);
      const existingDean = desiredPosVal === 'DEAN' && desiredDeptId
        ? lecturersCache.find(x => x.id !== editingTeacherId && x.departmentId === desiredDeptId && x.position === 'Trưởng khoa')
        : null;

      const applySave = async () => {
        try {
          await apiJson(`/admin/lecturers/${editingTeacherId}`, {
            method: 'PUT',
            body: JSON.stringify({
              code: codeEl.value.trim(),
              fullName: nameEl.value.trim(),
              email: emailEl.value.trim(),
              phone: document.getElementById('tchPhoneInput').value.trim(),
              departmentId: desiredDeptId,
              position: desiredPosVal === 'DEAN' ? 'Trưởng khoa' : 'Giảng viên',
              status: desiredStatus
            })
          });
          await loadLecturersData();
          bootstrap.Modal.getInstance(document.getElementById('teacherFormModal'))?.hide();
          window.UniStore.showToast('Đã cập nhật thông tin giảng viên!');
        } catch (err) {
          window.UniStore.showToast(err.message, 'danger');
        }
      };

      if (existingDean) {
        window.UniStore.getSwalBootstrap().fire({
          title: 'Thay đổi Trưởng khoa?',
          text: `${targetDeptObj ? targetDeptObj.name : 'Khoa này'} hiện đang có Trưởng khoa là ${existingDean.fullName}. Bổ nhiệm ${nameEl.value.trim()} sẽ tự động chuyển ${existingDean.fullName} về chức vụ Giảng viên.`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Đồng ý chuyển đổi',
          cancelButtonText: 'Hủy',
          reverseButtons: true
        }).then(res => { if (res.isConfirmed) applySave(); });
      } else {
        applySave();
      }
    });

    loadLecturersData();
  });
})(window);
