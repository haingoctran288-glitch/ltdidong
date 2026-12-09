// UniStudent Admin - Students Management Page Controller
(function (window) {
  'use strict';

  let currentStudentTab = 'main';
  let currentStudentPage = 1;
  let currentStudentPageSize = 5;
  let editingStudentId = null;
  let currentDetailUserId = null;

  function renderPagination(currentPage, totalPages) {
    if (totalPages <= 1) {
      return `
        <li class="page-item disabled"><span class="page-link">Trang trước</span></li>
        <li class="page-item active"><span class="page-link">1</span></li>
        <li class="page-item disabled"><span class="page-link">Trang sau</span></li>
      `;
    }
    let html = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><button type="button" class="page-link" onclick="window.goToStudentPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>Trang trước</button></li>`;
    for (let p = 1; p <= totalPages; p++) {
      html += `<li class="page-item ${p === currentPage ? 'active' : ''}"><button type="button" class="page-link" onclick="window.goToStudentPage(${p})">${p}</button></li>`;
    }
    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}"><button type="button" class="page-link" onclick="window.goToStudentPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>Trang sau</button></li>`;
    return html;
  }

  window.goToStudentPage = function (p) {
    currentStudentPage = p;
    renderStudentsTable();
  };

  function renderStudentsTable() {
    const tbody = document.getElementById('studentTableBody');
    if (!tbody) return;

    const st = window.UniStore.getState();
    const isPending = currentStudentTab === 'pending';
    const studentsAll = st.usersData.filter(u => u.role === 'STUDENT');
    const pendingCount = studentsAll.filter(u => u.status === 'pending').length;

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

    const filtered = studentsAll.filter(u => {
      const matchTab = isPending ? u.status === 'pending' : (u.status === 'active' || u.status === 'locked');
      const matchDept = deptVal === 'all' || u.dept === deptVal;
      const matchStatus = isPending || statusVal === 'all' || u.status === statusVal;
      const matchQuery = !query ||
        u.name.toLowerCase().includes(query) ||
        u.code.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        (u.studentClass && u.studentClass.toLowerCase().includes(query));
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

    tbody.innerHTML = pageItems.map(u => {
      const initials = window.UniStore.getUserInitials(u.name);
      let actions = '';
      if (isPending) {
        actions = `
          <button type="button" class="btn btn-sm btn-user-approve me-1" title="Duyệt" onclick="event.stopPropagation(); window.approveStudent('${u.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt</button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); window.openStudentDetail('${u.id}')"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-light text-danger" title="Từ chối / Xóa" onclick="event.stopPropagation(); window.rejectStudent('${u.id}')"><i class="bi bi-trash3"></i></button>
        `;
      } else {
        const lockBtn = u.status === 'locked'
          ? `<button type="button" class="btn btn-sm btn-light text-danger me-1" title="Đang khóa — Mở khóa" onclick="event.stopPropagation(); window.toggleStudentLock('${u.id}')"><i class="bi bi-lock-fill"></i></button>`
          : `<button type="button" class="btn btn-sm btn-light text-success me-1" title="Đang mở — Khóa" onclick="event.stopPropagation(); window.toggleStudentLock('${u.id}')"><i class="bi bi-unlock-fill"></i></button>`;
        actions = `
          <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); window.openStudentDetail('${u.id}')"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa" onclick="event.stopPropagation(); window.openEditStudentModal('${u.id}')"><i class="bi bi-pencil-square"></i></button>
          ${lockBtn}
          <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa" onclick="event.stopPropagation(); window.deleteStudent('${u.id}')"><i class="bi bi-trash3"></i></button>
        `;
      }
      return `
        <tr class="user-row-clickable" onclick="window.openStudentDetail('${u.id}')">
          <td class="text-nowrap"><strong>${u.code}</strong></td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="avatar-sm ${u.avatarBg || 'bg-primary text-white'} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:34px;height:34px;font-size:11px;font-weight:700">${initials}</div>
              <div class="min-w-0">
                <div class="fw-bold text-dark text-nowrap">${u.name}</div>
                <div class="text-muted text-truncate" style="font-size:12px;">${u.email || '—'}</div>
              </div>
            </div>
          </td>
          <td class="text-nowrap"><span class="badge bg-light text-dark border">${u.studentClass || '—'}</span></td>
          <td class="small text-secondary text-nowrap">${u.dept || '—'}</td>
          <td class="text-nowrap">${window.UniStore.getUserStatusBadge(u.status)}</td>
          <td class="text-end text-nowrap">${actions}</td>
        </tr>
      `;
    }).join('');
  }

  function populateDetailModal(u) {
    if (!u) return;
    document.getElementById('detailUserAvatar').className = `rounded-circle ${u.avatarBg || 'bg-primary text-white'} d-flex align-items-center justify-content-center fw-bold shadow-sm`;
    document.getElementById('detailUserAvatar').innerText = window.UniStore.getUserInitials(u.name);
    document.getElementById('detailUserName').innerText = u.name;
    document.getElementById('detailUserBadges').innerHTML = `${window.UniStore.getUserRoleBadge(u.role)} ${window.UniStore.getUserStatusBadge(u.status)}`;
    document.getElementById('detailUserCode').innerText = u.code;
    document.getElementById('detailUserPhone').innerText = u.phone || '—';
    document.getElementById('detailUserEmail').innerText = u.email;
    document.getElementById('detailUserRoleText').innerText = 'Sinh viên';
    document.getElementById('detailUserClass').innerText = u.studentClass || 'Chưa cập nhật';
    document.getElementById('detailUserDept').innerText = u.dept || '—';
    document.getElementById('detailUserStatusText').innerHTML = u.status === 'locked'
      ? '<span class="text-danger"><i class="bi bi-lock-fill me-1"></i>Đang bị khóa</span>'
      : u.status === 'pending'
        ? '<span class="text-warning"><i class="bi bi-hourglass-split me-1"></i>Chờ duyệt</span>'
        : '<span class="text-success"><i class="bi bi-unlock-fill me-1"></i>Đang hoạt động (Đang mở)</span>';

    const actionsEl = document.getElementById('detailUserActions');
    if (actionsEl) {
      if (u.status === 'pending') {
        actionsEl.innerHTML = `
          <button type="button" class="btn btn-outline-danger fw-semibold px-3 me-2" onclick="window.rejectStudent('${u.id}')"><i class="bi bi-trash3 me-1"></i>Từ chối / Xóa</button>
          <button type="button" class="btn btn-success fw-semibold px-3" onclick="window.approveStudent('${u.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt tài khoản</button>
        `;
      } else if (u.status === 'locked') {
        actionsEl.innerHTML = `<button type="button" class="btn btn-success fw-semibold px-3" onclick="window.toggleStudentLock('${u.id}')"><i class="bi bi-unlock-fill me-1"></i>Mở khóa tài khoản</button>`;
      } else {
        actionsEl.innerHTML = `<button type="button" class="btn btn-danger fw-semibold px-3" onclick="window.toggleStudentLock('${u.id}')"><i class="bi bi-lock-fill me-1"></i>Khóa tài khoản</button>`;
      }
    }
  }

  window.openStudentDetail = function (id) {
    const st = window.UniStore.getState();
    const u = st.usersData.find(x => x.id === id);
    const modalEl = document.getElementById('userDetailModal');
    if (!u || !modalEl) return;
    currentDetailUserId = id;
    populateDetailModal(u);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.openEditStudentModal = function (id) {
    const st = window.UniStore.getState();
    const u = st.usersData.find(x => x.id === id);
    const modalEl = document.getElementById('studentFormModal');
    if (!u || !modalEl) return;
    editingStudentId = id;
    document.getElementById('studentFormModalTitle').innerText = `Chỉnh sửa Sinh viên (${u.code})`;
    document.getElementById('stuCodeInput').value = u.code;
    document.getElementById('stuNameInput').value = u.name;
    document.getElementById('stuEmailInput').value = u.email;
    document.getElementById('stuPhoneInput').value = u.phone || '';
    document.getElementById('stuClassInput').value = u.studentClass || '';
    document.getElementById('stuDeptSelect').innerHTML = window.UniStore.getDepartmentOptionsHTML(u.dept);
    document.getElementById('stuStatusSelect').value = u.status;
    document.querySelectorAll('#formStudent .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formStudent .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.approveStudent = function (id) {
    const st = window.UniStore.getState();
    const u = st.usersData.find(x => x.id === id);
    if (!u) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Duyệt tài khoản sinh viên?',
      text: `Xác nhận kích hoạt tài khoản "${u.name}" (${u.code})?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Đồng ý, duyệt!',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(res => {
      if (res.isConfirmed) {
        u.status = 'active';
        window.UniStore.saveState();
        renderStudentsTable();
        window.UniLayout.updateSidebarBadges();
        if (currentDetailUserId === id) populateDetailModal(u);
        window.UniStore.showToast(`Đã duyệt tài khoản "${u.name}"!`);
      }
    });
  };

  window.rejectStudent = function (id) {
    const st = window.UniStore.getState();
    const u = st.usersData.find(x => x.id === id);
    if (!u) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Từ chối & xóa tài khoản?',
      text: `Bạn có chắc muốn từ chối và xóa yêu cầu của "${u.name}" (${u.code})?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Từ chối & Xóa',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(res => {
      if (res.isConfirmed) {
        st.usersData = st.usersData.filter(x => x.id !== id);
        window.UniStore.saveState();
        if (currentDetailUserId === id) {
          currentDetailUserId = null;
          bootstrap.Modal.getInstance(document.getElementById('userDetailModal'))?.hide();
        }
        renderStudentsTable();
        window.UniLayout.updateSidebarBadges();
        window.UniStore.showToast(`Đã xóa tài khoản chờ duyệt "${u.name}".`);
      }
    });
  };

  window.toggleStudentLock = function (id) {
    const st = window.UniStore.getState();
    const u = st.usersData.find(x => x.id === id);
    if (!u) return;
    const isLocked = u.status === 'locked';
    window.UniStore.getSwalBootstrap().fire({
      title: isLocked ? 'Mở khóa tài khoản?' : 'Khóa tài khoản?',
      text: isLocked ? `Mở khóa để "${u.name}" (${u.code}) hoạt động trở lại?` : `Tạm khóa tài khoản "${u.name}" (${u.code})?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: isLocked ? 'Mở khóa ngay!' : 'Khóa tài khoản!',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(res => {
      if (res.isConfirmed) {
        u.status = isLocked ? 'active' : 'locked';
        window.UniStore.saveState();
        renderStudentsTable();
        if (currentDetailUserId === id) populateDetailModal(u);
        window.UniStore.showToast(isLocked ? `Đã mở khóa "${u.name}"!` : `Đã tạm khóa "${u.name}"!`);
      }
    });
  };

  window.deleteStudent = function (id) {
    const st = window.UniStore.getState();
    const u = st.usersData.find(x => x.id === id);
    if (!u) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa sinh viên?',
      text: `Xác nhận xóa "${u.name}" (${u.code}) khỏi hệ thống?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(res => {
      if (res.isConfirmed) {
        st.usersData = st.usersData.filter(x => x.id !== id);
        window.UniStore.saveState();
        renderStudentsTable();
        window.UniLayout.updateSidebarBadges();
        window.UniStore.showToast(`Đã xóa sinh viên "${u.name}"!`);
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'pending') currentStudentTab = 'pending';

    const deptF = document.getElementById('studentDeptFilter');
    if (deptF) deptF.innerHTML = window.UniStore.getDepartmentOptionsHTML('all', true, 'Tất cả Khoa / Viện');

    document.querySelectorAll('#studentTabNav [data-stu-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentStudentTab = btn.dataset.stuTab;
        currentStudentPage = 1;
        renderStudentsTable();
      });
    });

    ['studentSearchInput', 'studentDeptFilter', 'studentStatusFilter'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(id === 'studentSearchInput' ? 'input' : 'change', () => { currentStudentPage = 1; renderStudentsTable(); });
    });

    document.getElementById('studentPageSizeSelect')?.addEventListener('change', (e) => {
      currentStudentPageSize = parseInt(e.target.value, 10) || 5;
      currentStudentPage = 1;
      renderStudentsTable();
    });

    document.getElementById('formStudent')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const codeEl = document.getElementById('stuCodeInput');
      const nameEl = document.getElementById('stuNameInput');
      const emailEl = document.getElementById('stuEmailInput');
      const classEl = document.getElementById('stuClassInput');
      let hasErr = false;
      [[codeEl, 'errorStuCode'], [nameEl, 'errorStuName'], [emailEl, 'errorStuEmail'], [classEl, 'errorStuClass']].forEach(([el, eid]) => {
        const err = document.getElementById(eid);
        if (!el.value.trim()) { el.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
        else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
      });
      if (hasErr) return;

      const st = window.UniStore.getState();
      const idx = st.usersData.findIndex(x => x.id === editingStudentId);
      if (idx !== -1) {
        st.usersData[idx] = {
          ...st.usersData[idx],
          code: codeEl.value.trim(),
          name: nameEl.value.trim(),
          phone: document.getElementById('stuPhoneInput').value.trim(),
          email: emailEl.value.trim(),
          studentClass: classEl.value.trim(),
          dept: document.getElementById('stuDeptSelect').value,
          status: document.getElementById('stuStatusSelect').value
        };
        window.UniStore.saveState();
      }
      renderStudentsTable();
      window.UniLayout.updateSidebarBadges();
      bootstrap.Modal.getInstance(document.getElementById('studentFormModal'))?.hide();
      window.UniStore.showToast('Đã cập nhật thông tin sinh viên!');
    });

    renderStudentsTable();
  });
})(window);
