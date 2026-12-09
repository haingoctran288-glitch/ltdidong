// UniStudent Admin - Departments Management Page Controller
(function (window) {
  'use strict';

  let editingDepartmentId = null;

  function renderDepartmentsTable() {
    const tbody = document.getElementById('departmentTableBody');
    if (!tbody) return;

    const st = window.UniStore.getState();
    const query = (document.getElementById('deptSearchInput')?.value || '').trim().toLowerCase();
    const filtered = st.departmentsData.filter(d => {
      if (!query) return true;
      return d.code.toLowerCase().includes(query) ||
        d.name.toLowerCase().includes(query) ||
        (d.headTeacher && d.headTeacher.toLowerCase().includes(query));
    });

    const countBadge = document.getElementById('deptCountBadge');
    if (countBadge) countBadge.innerText = `${filtered.length} khoa`;

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center py-5 text-muted"><i class="bi bi-building fs-3 d-block mb-2"></i>Không tìm thấy khoa/viện nào.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(d => {
      const teacherCount = st.usersData.filter(u => (u.role === 'TEACHER' || u.role === 'DEAN') && u.dept === d.name).length;
      const studentCount = st.usersData.filter(u => u.role === 'STUDENT' && u.dept === d.name).length;
      const statusBadge = d.status === 'active'
        ? '<span class="badge bg-success-subtle text-success border border-success-subtle">Đang hoạt động</span>'
        : '<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle">Tạm ngưng</span>';

      return `
        <tr>
          <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-bold px-2 py-1">${d.code}</span></td>
          <td><div class="fw-bold text-dark">${d.name}</div></td>
          <td><span class="fw-semibold text-dark">${d.headTeacher || 'Chưa phân công'}</span></td>
          <td class="text-center"><span class="badge bg-light text-dark border">${teacherCount} GV</span></td>
          <td class="text-center"><span class="badge bg-info-subtle text-info border border-info-subtle">${studentCount} SV</span></td>
          <td>${statusBadge}</td>
          <td class="text-end text-nowrap">
            <button type="button" class="btn btn-sm btn-light text-secondary me-1" title="Xem chi tiết" onclick="window.openDepartmentDetail('${d.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
            <button type="button" class="btn btn-sm btn-light text-primary me-1" title="Sửa" onclick="window.openEditDepartmentModal('${d.id}')"><i class="bi bi-pencil-square me-1"></i>Sửa</button>
            <button type="button" class="btn btn-sm btn-light text-danger" title="Xóa" onclick="window.deleteDepartment('${d.id}')"><i class="bi bi-trash3"></i></button>
          </td>
        </tr>
      `;
    }).join('');
  }

  window.openDepartmentDetail = function (id) {
    const st = window.UniStore.getState();
    const d = st.departmentsData.find(x => x.id === id);
    const modalEl = document.getElementById('departmentDetailModal');
    if (!d || !modalEl) return;

    const teachers = st.usersData.filter(u => (u.role === 'TEACHER' || u.role === 'DEAN') && u.dept === d.name);
    const students = st.usersData.filter(u => u.role === 'STUDENT' && u.dept === d.name);

    document.getElementById('deptDetailCodeBadge').innerText = d.code;
    document.getElementById('deptDetailNameTitle').innerText = d.name;
    document.getElementById('deptDetailHeadSubtitle').innerText = `Trưởng khoa phụ trách: ${d.headTeacher || 'Chưa phân công'}`;
    document.getElementById('deptDetailTeacherCount').innerText = teachers.length;
    document.getElementById('deptDetailStudentCount').innerText = students.length;

    document.getElementById('deptDetailTeacherList').innerHTML = teachers.length === 0
      ? '<div class="text-center py-3 text-muted small">Chưa có giảng viên thuộc khoa này.</div>'
      : teachers.map(t => `<div class="d-flex justify-content-between align-items-center py-1 px-2 border-bottom small"><div><strong>${t.name}</strong>${t.role === 'DEAN' ? ' <span class="badge bg-info-subtle text-info" style="font-size:10px;">Trưởng khoa</span>' : ''}<div class="text-muted" style="font-size:11px;">${t.code} • ${t.email}</div></div>${window.UniStore.getUserStatusBadge(t.status)}</div>`).join('');

    document.getElementById('deptDetailStudentList').innerHTML = students.length === 0
      ? '<div class="text-center py-3 text-muted small">Chưa có sinh viên thuộc khoa này.</div>'
      : students.map(s => `<div class="d-flex justify-content-between align-items-center py-1 px-2 border-bottom small"><div><strong>${s.name}</strong><div class="text-muted" style="font-size:11px;">${s.code} • ${s.studentClass || '—'}</div></div>${window.UniStore.getUserStatusBadge(s.status)}</div>`).join('');

    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.openEditDepartmentModal = function (id) {
    const st = window.UniStore.getState();
    const d = st.departmentsData.find(x => x.id === id);
    const modalEl = document.getElementById('departmentFormModal');
    if (!d || !modalEl) return;
    editingDepartmentId = id;
    document.getElementById('deptFormModalTitle').innerText = `Chỉnh sửa Khoa (${d.code})`;
    document.getElementById('deptCodeInput').value = d.code;
    document.getElementById('deptNameInput').value = d.name;
    const teachers = window.UniStore.getSystemTeachersList();
    const headEl = document.getElementById('deptHeadSelect');
    headEl.innerHTML = '<option value="">-- Chưa phân công --</option>' + teachers.map(t => `<option value="${t}">${t}</option>`).join('');
    if (d.headTeacher && !teachers.includes(d.headTeacher)) headEl.add(new Option(d.headTeacher, d.headTeacher));
    headEl.value = d.headTeacher || '';
    document.getElementById('deptStatusSelect').value = d.status || 'active';
    document.querySelectorAll('#formDepartment .is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.querySelectorAll('#formDepartment .field-error-msg').forEach(e => e.classList.add('d-none'));
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.deleteDepartment = function (id) {
    const st = window.UniStore.getState();
    const d = st.departmentsData.find(x => x.id === id);
    if (!d) return;
    window.UniStore.getSwalBootstrap().fire({
      title: 'Xóa Khoa / Viện?',
      text: `Xác nhận xóa "${d.name}" (${d.code})?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    }).then(res => {
      if (res.isConfirmed) {
        st.departmentsData = st.departmentsData.filter(x => x.id !== id);
        window.UniStore.saveState();
        renderDepartmentsTable();
        window.UniStore.showToast(`Đã xóa "${d.name}"!`);
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('deptSearchInput')?.addEventListener('input', renderDepartmentsTable);

    document.getElementById('btnOpenAddDeptModal')?.addEventListener('click', () => {
      editingDepartmentId = null;
      document.getElementById('deptFormModalTitle').innerText = 'Thêm Khoa / Viện mới';
      document.getElementById('formDepartment').reset();
      const teachers = window.UniStore.getSystemTeachersList();
      document.getElementById('deptHeadSelect').innerHTML = '<option value="">-- Chưa phân công --</option>' + teachers.map(t => `<option value="${t}">${t}</option>`).join('');
      document.querySelectorAll('#formDepartment .is-invalid').forEach(e => e.classList.remove('is-invalid'));
      document.querySelectorAll('#formDepartment .field-error-msg').forEach(e => e.classList.add('d-none'));
      bootstrap.Modal.getOrCreateInstance(document.getElementById('departmentFormModal')).show();
    });

    document.getElementById('formDepartment')?.addEventListener('submit', (e) => {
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

      const st = window.UniStore.getState();
      const oldName = editingDepartmentId ? (st.departmentsData.find(x => x.id === editingDepartmentId)?.name || '') : '';
      const newName = nameEl.value.trim();
      const payload = {
        id: editingDepartmentId || codeEl.value.trim().toLowerCase().replace(/[^a-z0-9]/g, ''),
        code: codeEl.value.trim().toUpperCase(),
        name: newName,
        headTeacher: document.getElementById('deptHeadSelect').value,
        status: document.getElementById('deptStatusSelect').value
      };

      if (editingDepartmentId) {
        const idx = st.departmentsData.findIndex(x => x.id === editingDepartmentId);
        if (idx !== -1) st.departmentsData[idx] = payload;
        if (oldName && oldName !== newName) {
          st.usersData.forEach(u => { if (u.dept === oldName) u.dept = newName; });
          st.subjectsData.forEach(s => { if (s.dept === oldName) s.dept = newName; });
          st.courseClassesData.forEach(cc => { if (cc.dept === oldName) cc.dept = newName; });
        }
      } else {
        st.departmentsData.push(payload);
      }
      window.UniStore.assignDepartmentHead(newName, payload.headTeacher);
      renderDepartmentsTable();
      bootstrap.Modal.getInstance(document.getElementById('departmentFormModal'))?.hide();
      window.UniStore.showToast(editingDepartmentId ? 'Đã cập nhật Khoa / Viện!' : 'Đã thêm Khoa / Viện mới!');
    });

    renderDepartmentsTable();
  });
})(window);
