// UniStudent Admin - Lecturers Management Page Controller
(function (window) {
  'use strict';

  let currentTeacherTab = 'main';
  let currentTeacherPage = 1;
  let currentTeacherPageSize = 5;
  let editingTeacherId = null;
  let currentDetailUserId = null;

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

  function renderTeachersTable() {
    const tbody = document.getElementById('teacherTableBody');
    if (!tbody) return;

    const st = window.UniStore.getState();
    const isPending = currentTeacherTab === 'pending';
    const teachersAll = st.usersData.filter(u => u.role === 'TEACHER' || u.role === 'DEAN');
    const pendingCount = teachersAll.filter(u => u.status === 'pending').length;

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

    const filtered = teachersAll.filter(u => {
      const matchTab = isPending ? u.status === 'pending' : (u.status === 'active' || u.status === 'locked');
      const matchDept = deptVal === 'all' || u.dept === deptVal;
      const matchStatus = isPending || statusVal === 'all' || u.status === statusVal;
      const matchQuery = !query ||
        u.name.toLowerCase().includes(query) ||
        u.code.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query);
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
      tbody.innerHTML = '<tr><td colspan="5" class="text-center py-5 text-muted"><i class="bi bi-person-workspace fs-3 d-block mb-2"></i>Không có giảng viên nào phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = pageItems.map(u => {
      const initials = window.UniStore.getUserInitials(u.name);
      const deanBadge = u.role === 'DEAN'
        ? ' <span class="badge bg-info-subtle text-info border border-info-subtle ms-1" style="font-size:10px;">Trưởng khoa</span>'
        : '';
      let actions = '';
      if (isPending) {
        actions = `
          <button type="button" class="btn btn-sm btn-user-approve me-1" title="Duyệt" onclick="event.stopPropagation(); window.approveTeacher('${u.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt</button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); window.openTeacherDetail('${u.id}')"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-light text-danger" title="Từ chối / Xóa" onclick="event.stopPropagation(); window.rejectTeacher('${u.id}')"><i class="bi bi-trash3"></i></button>
        `;
      } else {
        const lockBtn = u.status === 'locked'
          ? `<button type="button" class="btn btn-sm btn-light text-danger me-1" title="Đang khóa — Mở khóa" onclick="event.stopPropagation(); window.toggleTeacherLock('${u.id}')"><i class="bi bi-lock-fill"></i></button>`
          : `<button type="button" class="btn btn-sm btn-light text-success me-1" title="Đang mở — Khóa" onclick="event.stopPropagation(); window.toggleTeacherLock('${u.id}')"><i class="bi bi-unlock-fill"></i></button>`;
        actions = `
          <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết" onclick="event.stopPropagation(); window.openTeacherDetail('${u.id}')"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa" onclick="event.stopPropagation(); window.openEditTeacherModal('${u.id}')"><i class="bi bi-pencil-square"></i></button>
          ${lockBtn}
          <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa" onclick="event.stopPropagation(); window.deleteTeacher('${u.id}')"><i class="bi bi-trash3"></i></button>
        `;
      }

      return `
        <tr class="user-row-clickable" onclick="window.openTeacherDetail('${u.id}')">
          <td class="text-nowrap"><strong>${u.code}</strong></td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="avatar-sm ${u.avatarBg || 'bg-warning text-dark'} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:34px;height:34px;font-size:11px;font-weight:700">${initials}</div>
              <div class="min-w-0">
                <div class="fw-bold text-dark text-nowrap">${u.name}${deanBadge}</div>
                <div class="text-muted text-truncate" style="font-size:12px;">${u.email || '—'}</div>
              </div>
            </div>
          </td>
          <td class="small text-secondary text-nowrap">${u.dept || '—'}</td>
          <td class="text-nowrap">${window.UniStore.getUserStatusBadge(u.status)}</td>
          <td class="text-end text-nowrap">${actions}</td>
        </tr>
      `;
    }).join('');
  }

  function populateDetailModal(u) {
    if (!u) return;
    document.getElementById('detailUserAvatar').className = `rounded-circle ${u.avatarBg || 'bg-warning text-dark'} d-flex align-items-center justify-content-center fw-bold shadow-sm`;
    document.getElementById('detailUserAvatar').innerText = window.UniStore.getUserInitials(u.name);
    document.getElementById('detailUserName').innerText = u.name;
    document.getElementById('detailUserBadges').innerHTML = `${window.UniStore.getUserRoleBadge(u.role)} ${window.UniStore.getUserStatusBadge(u.status)}`;
    document.getElementById('detailUserCode').innerText = u.code;
    document.getElementById('detailUserPhone').innerText = u.phone || '—';
    document.getElementById('detailUserEmail').innerText = u.email;
    document.getElementById('detailUserRoleText').innerText = window.UniStore.getUserRoleLabel(u.role);
    document.getElementById('detailUserClass').innerText = 'Không áp dụng';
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
          <button type="button" class="btn btn-outline-danger fw-semibold px-3 me-2" onclick="window.rejectTeacher('${u.id}')"><i class="bi bi-trash3 me-1"></i>Từ chối / Xóa</button>
          <button type="button" class="btn btn-success fw-semibold px-3" onclick="window.approveTeacher('${u.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt tài khoản</button>
        `;
      } else if (u.status === 'locked') {
        actionsEl.innerHTML = `<button type="button" class="btn btn-success fw-semibold px-3" onclick="window.toggleTeacherLock('${u.id}')"><i class="bi bi-unlock-fill me-1"></i>Mở khóa tài khoản</button>`;
      } else {
        actionsEl.innerHTML = `<button type="button" class="btn btn-danger fw-semibold px-3" onclick="window.toggleTeacherLock('${u.id}')"><i class="bi bi-lock-fill me-1"></i>Khóa tài khoản</button>`;
      }
    }
  }

  window.openTeacherDetail = function (id) {
    const st = window.UniStore.getState();
    const u = st.usersData.find(x => x.id === id);
    const modalEl = document.getElementById('userDetailModal');
    if (!u || !modalEl) return;
    currentDetailUserId = id;
    populateDetailModal(u);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.openEditTeacherModal = function (id) {
    const st = window.UniStore.getState();
    const u = st.usersData.find(x => x.id === id);
    const modalEl = document.getElementById('teacherFormModal');
    if (!u || !modalEl) return;
    editingTeacherId = id;
    document.getElementById('teacherFormModalTitle').innerText = `Chỉnh sửa Giảng viên (${u.code})`;
    document.getElementById('tchCodeInput').value = u.code;
    document.getElementById('tchNameInput').value = u.name;
    document.getElementById('tchEmailInput').value = u.email;
    document.getElementById('tchPhoneInput').value = u.phone || '';
    document.getElementById('tchDeptSelect').innerHTML = window.UniStore.getDepartmentOptionsHTML(u.dept);
    document.getElementById('tchPositionSelect').value = u.role === 'DEAN' ? 'DEAN' : 'TEACHER';
    document.getElementById('tchStatusSelect').value = u.status === 'locked' ? 'locked' : 'active';
    document.querySelectorAll('#formTeacher .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formTeacher .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.approveTeacher = function (id) {
    const st = window.UniStore.getState();
    const u = st.usersData.find(x => x.id === id);
    if (!u) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Duyệt tài khoản giảng viên?',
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
        renderTeachersTable();
        window.UniLayout.updateSidebarBadges();
        if (currentDetailUserId === id) populateDetailModal(u);
        window.UniStore.showToast(`Đã duyệt tài khoản "${u.name}"!`);
      }
    });
  };

  window.rejectTeacher = function (id) {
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
        renderTeachersTable();
        window.UniLayout.updateSidebarBadges();
        window.UniStore.showToast(`Đã xóa tài khoản chờ duyệt "${u.name}".`);
      }
    });
  };

  window.toggleTeacherLock = function (id) {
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
        const nextStatus = isLocked ? 'active' : 'locked';
        u.status = nextStatus;
        let extraMsg = '';
        if (nextStatus === 'locked' && u.role === 'DEAN') {
          u.role = 'TEACHER';
          st.departmentsData.forEach(d => {
            if (d.name === u.dept && d.headTeacher === u.name) d.headTeacher = '';
          });
          extraMsg = ' (đã thôi giữ chức vụ Trưởng khoa)';
        }
        window.UniStore.saveState();
        renderTeachersTable();
        if (currentDetailUserId === id) populateDetailModal(u);
        window.UniStore.showToast(isLocked ? `Đã mở khóa "${u.name}"!` : `Đã tạm khóa "${u.name}"${extraMsg}!`);
      }
    });
  };

  window.deleteTeacher = function (id) {
    const st = window.UniStore.getState();
    const u = st.usersData.find(x => x.id === id);
    if (!u) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa giảng viên?',
      text: `Xác nhận xóa "${u.name}" (${u.code}) khỏi hệ thống?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(res => {
      if (res.isConfirmed) {
        if (u.role === 'DEAN') {
          st.departmentsData.forEach(d => {
            if (d.name === u.dept && d.headTeacher === u.name) d.headTeacher = '';
          });
        }
        st.usersData = st.usersData.filter(x => x.id !== id);
        window.UniStore.saveState();
        renderTeachersTable();
        window.UniLayout.updateSidebarBadges();
        window.UniStore.showToast(`Đã xóa giảng viên "${u.name}"!`);
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'pending') currentTeacherTab = 'pending';

    const deptF = document.getElementById('teacherDeptFilter');
    if (deptF) deptF.innerHTML = window.UniStore.getDepartmentOptionsHTML('all', true, 'Tất cả Khoa trực thuộc');

    document.querySelectorAll('#teacherTabNav [data-tch-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentTeacherTab = btn.dataset.tchTab;
        currentTeacherPage = 1;
        renderTeachersTable();
      });
    });

    ['teacherSearchInput', 'teacherDeptFilter', 'teacherStatusFilter'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(id === 'teacherSearchInput' ? 'input' : 'change', () => { currentTeacherPage = 1; renderTeachersTable(); });
    });

    document.getElementById('teacherPageSizeSelect')?.addEventListener('change', (e) => {
      currentTeacherPageSize = parseInt(e.target.value, 10) || 5;
      currentTeacherPage = 1;
      renderTeachersTable();
    });

    document.getElementById('formTeacher')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const codeEl = document.getElementById('tchCodeInput');
      const nameEl = document.getElementById('tchNameInput');
      const emailEl = document.getElementById('tchEmailInput');
      const posEl = document.getElementById('tchPositionSelect');
      const statusEl = document.getElementById('tchStatusSelect');
      const deptEl = document.getElementById('tchDeptSelect');

      let hasErr = false;
      [[codeEl, 'errorTchCode'], [nameEl, 'errorTchName'], [emailEl, 'errorTchEmail']].forEach(([el, eid]) => {
        const err = document.getElementById(eid);
        if (!el.value.trim()) { el.classList.add('is-invalid'); err?.classList.remove('d-none'); hasErr = true; }
        else { el.classList.remove('is-invalid'); err?.classList.add('d-none'); }
      });

      const desiredPosition = posEl ? posEl.value : 'TEACHER';
      const desiredStatus = statusEl ? statusEl.value : 'active';
      const targetDept = deptEl ? deptEl.value : '';
      const errPosEl = document.getElementById('errorTchPosition');
      if (desiredPosition === 'DEAN' && desiredStatus !== 'active') {
        posEl?.classList.add('is-invalid');
        errPosEl?.classList.remove('d-none');
        hasErr = true;
      } else {
        posEl?.classList.remove('is-invalid');
        errPosEl?.classList.add('d-none');
      }
      if (hasErr) return;

      const fullName = nameEl.value.trim();
      const st = window.UniStore.getState();

      const applySave = () => {
        const existingUser = st.usersData.find(x => x.id === editingTeacherId);
        const oldDept = existingUser ? existingUser.dept : '';
        const oldName = existingUser ? existingUser.name : '';
        const wasDean = existingUser ? existingUser.role === 'DEAN' : false;

        const idx = st.usersData.findIndex(x => x.id === editingTeacherId);
        if (idx !== -1) {
          st.usersData[idx] = {
            ...st.usersData[idx],
            code: codeEl.value.trim(),
            name: fullName,
            phone: document.getElementById('tchPhoneInput').value.trim(),
            email: emailEl.value.trim(),
            role: desiredPosition,
            dept: targetDept,
            status: desiredStatus,
            avatarBg: desiredPosition === 'DEAN' ? 'bg-dark text-white' : 'bg-warning text-dark'
          };
        }

        if (wasDean && (oldDept !== targetDept || desiredPosition !== 'DEAN')) {
          const oldDeptObj = st.departmentsData.find(d => d.name === oldDept);
          if (oldDeptObj && oldDeptObj.headTeacher === oldName) oldDeptObj.headTeacher = '';
        }

        if (desiredPosition === 'DEAN') {
          window.UniStore.assignDepartmentHead(targetDept, fullName, editingTeacherId);
        } else {
          window.UniStore.saveState();
        }

        renderTeachersTable();
        window.UniLayout.updateSidebarBadges();
        bootstrap.Modal.getInstance(document.getElementById('teacherFormModal'))?.hide();
        window.UniStore.showToast('Đã cập nhật thông tin giảng viên!');
      };

      const existingDean = desiredPosition === 'DEAN'
        ? st.usersData.find(u => u.role === 'DEAN' && u.dept === targetDept && u.id !== editingTeacherId)
        : null;

      if (existingDean) {
        window.UniStore.getSwalBootstrap().fire({
          title: 'Thay đổi Trưởng khoa?',
          text: `${targetDept} hiện đang có Trưởng khoa là "${existingDean.name}". Xác nhận chuyển "${existingDean.name}" về chức vụ Giảng viên và bổ nhiệm "${fullName}" làm Trưởng khoa?`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Đồng ý, bổ nhiệm',
          cancelButtonText: 'Hủy',
          reverseButtons: true
        }).then(res => { if (res.isConfirmed) applySave(); });
      } else {
        applySave();
      }
    });

    renderTeachersTable();
  });
})(window);
