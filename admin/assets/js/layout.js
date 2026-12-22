// UniStudent Admin - Shared Multi-Page Layout (Sidebar, Topbar, Notifications, Reset)
(function (window) {
  'use strict';

  const MODULE_ROUTES = ['students', 'lecturers', 'departments', 'classes', 'courses', 'schedules', 'attendance', 'lost-found', 'market', 'login'];
  const AUTH_TOKEN_KEY = 'unistudent_access_token';
  const AUTH_USER_KEY = 'unistudent_auth_user';
  const API_BASE_URL = 'http://localhost:8080/api';

  function getToken() {
    return localStorage.getItem(AUTH_TOKEN_KEY) || '';
  }

  function getAuthUser() {
    try {
      const raw = localStorage.getItem(AUTH_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function clearAuthSession() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  }

  async function logout() {
    const token = getToken();
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
    } catch {
      // Ignore network error on client-side logout
    }
    clearAuthSession();
    window.location.replace(buildRouteUrl('login'));
  }

  async function authFetch(endpoint, options = {}) {
    const token = getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      clearAuthSession();
      window.location.replace(buildRouteUrl('login'));
    }
    return res;
  }

  function enforceAdminRouteGuard() {
    const activeKey = getActivePageKey();
    if (activeKey === 'login') return true;
    const token = getToken();
    if (!token) {
      window.location.replace(buildRouteUrl('login'));
      return false;
    }
    // Verify token asynchronously with backend if available
    fetch(`${API_BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401 || res.status === 403) {
          clearAuthSession();
          window.location.replace(buildRouteUrl('login'));
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then(user => {
        if (user && user.email) {
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
          const nameEl = document.getElementById('sidebarUserName');
          const emailEl = document.getElementById('sidebarUserEmail');
          if (nameEl) nameEl.textContent = user.fullName || 'Ban Quản Trị Đào Tạo';
          if (emailEl) emailEl.textContent = user.email;
        }
      })
      .catch(() => {
        // Backend may be offline during static preview; keep local token
      });
    return true;
  }

  function getAdminBaseUrl() {
    let path = window.location.pathname || '/';
    // Loại bỏ index.html nếu có
    path = path.replace(/\/index\.html$/i, '');
    // Loại bỏ trailing slash
    path = path.replace(/\/+$/, '');

    // Kiểm tra nếu đang ở trong 1 thư mục module con (/students, /lecturers, ...)
    const parts = path.split('/');
    const lastSeg = parts[parts.length - 1];
    if (MODULE_ROUTES.includes(lastSeg)) {
      parts.pop();
      path = parts.join('/');
    }
    return path || '';
  }

  function getActivePageKey() {
    let path = (window.location.pathname || '/').replace(/\/index\.html$/i, '').replace(/\/+$/, '');
    const lastSeg = path.split('/').pop();
    if (MODULE_ROUTES.includes(lastSeg)) return lastSeg;
    return 'dashboard';
  }

  function buildRouteUrl(routeKey, query = '') {
    const base = getAdminBaseUrl();
    if (!routeKey || routeKey === 'dashboard') {
      return `${base}/${query}`;
    }
    return `${base}/${routeKey}/${query}`;
  }

  const PAGE_TITLES = {
    dashboard: 'Tổng quan hệ thống',
    students: 'Quản lý Sinh viên',
    lecturers: 'Quản lý Giảng viên',
    departments: 'Quản lý Khoa / Viện đào tạo',
    classes: 'Quản lý Lớp hành chính',
    courses: 'Quản lý Môn học & Lớp học phần',
    schedules: 'Quản lý Lịch học & Lịch thi',
    attendance: 'Quản lý Điểm danh & Tạo mã QR',
    'lost-found': 'Quản lý Tin tìm đồ thất lạc',
    market: 'Quản lý Chợ sinh viên nội bộ'
  };

  function renderLayout() {
    const activeKey = getActivePageKey();
    const sidebarHost = document.getElementById('app-sidebar-host');
    const headerHost = document.getElementById('app-header-host');

    if (sidebarHost) {
      sidebarHost.innerHTML = `
        <aside class="sidebar" id="sidebar">
          <div class="sidebar-brand">
            <div class="brand-logo">
              <i class="bi bi-mortarboard-fill"></i>
            </div>
            <div>
              <div class="brand-title">UniStudent</div>
              <div class="brand-subtitle">Trang Quản Trị Hệ Thống</div>
            </div>
          </div>

          <div class="sidebar-menu">
            <div class="menu-label">Bảng điều khiển</div>
            <a class="nav-link-custom ${activeKey === 'dashboard' ? 'active' : ''}" href="${buildRouteUrl('dashboard')}">
              <i class="bi bi-grid-1x2-fill"></i>
              <span>Tổng quan</span>
            </a>

            <div class="menu-label">Quản lý đào tạo</div>
            <a class="nav-link-custom ${activeKey === 'students' ? 'active' : ''}" href="${buildRouteUrl('students')}">
              <i class="bi bi-people-fill"></i>
              <span>Quản lý Sinh viên</span>
              <span class="badge bg-warning text-dark ms-auto d-none" id="studentsSidebarBadge">0</span>
            </a>
            <a class="nav-link-custom ${activeKey === 'lecturers' ? 'active' : ''}" href="${buildRouteUrl('lecturers')}">
              <i class="bi bi-person-workspace"></i>
              <span>Quản lý Giảng viên</span>
              <span class="badge bg-warning text-dark ms-auto d-none" id="teachersSidebarBadge">0</span>
            </a>
            <a class="nav-link-custom ${activeKey === 'departments' ? 'active' : ''}" href="${buildRouteUrl('departments')}">
              <i class="bi bi-building"></i>
              <span>Quản lý Khoa / Viện</span>
            </a>
            <a class="nav-link-custom ${activeKey === 'classes' ? 'active' : ''}" href="${buildRouteUrl('classes')}">
              <i class="bi bi-diagram-3-fill"></i>
              <span>Quản lý Lớp hành chính</span>
            </a>
            <a class="nav-link-custom ${activeKey === 'courses' ? 'active' : ''}" href="${buildRouteUrl('courses')}">
              <i class="bi bi-journal-bookmark-fill"></i>
              <span>Môn học &amp; Lớp học phần</span>
            </a>
            <a class="nav-link-custom ${activeKey === 'schedules' ? 'active' : ''}" href="${buildRouteUrl('schedules')}">
              <i class="bi bi-calendar3"></i>
              <span>Lịch học &amp; Lịch thi</span>
            </a>
            <a class="nav-link-custom ${activeKey === 'attendance' ? 'active' : ''}" href="${buildRouteUrl('attendance')}">
              <i class="bi bi-qr-code-scan"></i>
              <span>Điểm danh &amp; QR Code</span>
            </a>

            <div class="menu-label">Tiện ích sinh viên</div>
            <a class="nav-link-custom ${activeKey === 'lost-found' ? 'active' : ''}" href="${buildRouteUrl('lost-found')}">
              <i class="bi bi-search-heart-fill"></i>
              <span>Tìm đồ thất lạc</span>
              <span class="badge bg-danger ms-auto" id="lostFoundSidebarBadge">0 mới</span>
            </a>
            <a class="nav-link-custom ${activeKey === 'market' ? 'active' : ''}" href="${buildRouteUrl('market')}">
              <i class="bi bi-shop"></i>
              <span>Chợ sinh viên</span>
              <span class="badge bg-primary ms-auto" id="marketSidebarBadge">0 tin</span>
            </a>
          </div>

          <div class="px-3 pb-2">
            <button type="button" class="btn btn-sm btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-1" id="btnResetDemoData" title="Khôi phục dữ liệu mẫu ban đầu">
              <i class="bi bi-arrow-counterclockwise"></i>
              <span style="font-size: 0.78rem;">Reset dữ liệu mẫu</span>
            </button>
          </div>

          <div class="sidebar-user">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" alt="Admin" class="user-avatar">
            <div class="flex-grow-1 overflow-hidden">
              <div class="fw-bold text-truncate" id="sidebarUserName" style="font-size: 0.88rem;">${(getAuthUser()?.fullName) || 'Ban Quản Trị Đào Tạo'}</div>
              <div class="text-muted text-truncate" id="sidebarUserEmail" style="font-size: 0.75rem;">${(getAuthUser()?.email) || 'admin@school.edu.vn'}</div>
            </div>
            <button type="button" class="btn btn-link text-secondary p-0 border-0" id="btnLogoutAdmin" title="Đăng xuất"><i class="bi bi-box-arrow-right fs-5"></i></button>
          </div>
        </aside>
      `;
    }

    if (headerHost) {
      headerHost.innerHTML = `
        <header class="top-header">
          <div class="d-flex align-items-center gap-3">
            <button class="btn btn-light d-lg-none p-1 px-2 border" id="menuToggle">
              <i class="bi bi-list fs-5"></i>
            </button>
            <h5 class="mb-0 fw-bold text-dark" id="current-page-title">${PAGE_TITLES[activeKey] || 'UniStudent Admin'}</h5>
          </div>

          <div class="d-flex align-items-center gap-3">
            <div class="dropdown">
              <button class="btn btn-light rounded-circle p-2 border position-relative" type="button" id="notificationBellBtn" data-bs-toggle="dropdown" aria-expanded="false" title="Thông báo">
                <i class="bi bi-bell fs-6"></i>
                <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" id="notificationUnreadBadge" style="font-size: 0.65rem;">0</span>
              </button>
              <div class="dropdown-menu dropdown-menu-end shadow-lg border-0 p-0" style="width: 340px; border-radius: 14px; overflow: hidden;">
                <div class="d-flex align-items-center justify-content-between px-3 py-2 border-bottom bg-light">
                  <span class="fw-bold text-dark small">Thông báo mới nhất</span>
                  <button type="button" class="btn btn-link btn-sm text-decoration-none p-0 fw-semibold" id="btnMarkAllNotificationsRead" style="font-size: 12px;">
                    <i class="bi bi-check2-all me-1"></i>Đánh dấu tất cả đã đọc
                  </button>
                </div>
                <div id="notificationListContainer" style="max-height: 320px; overflow-y: auto;"></div>
              </div>
            </div>
          </div>
        </header>
      `;
    }

    // Mobile sidebar toggle
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    if (menuToggle && sidebar) {
      menuToggle.addEventListener('click', () => sidebar.classList.toggle('show'));
    }

    // Logout button
    const btnLogout = document.getElementById('btnLogoutAdmin');
    if (btnLogout) {
      btnLogout.addEventListener('click', () => {
        logout();
      });
    }

    // Reset Demo Data button
    const btnReset = document.getElementById('btnResetDemoData');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        const swal = window.UniStore.getSwalBootstrap();
        if (swal) {
          swal.fire({
            title: 'Khôi phục dữ liệu mẫu?',
            text: 'Toàn bộ thay đổi hiện tại sẽ được đặt lại về trạng thái mặc định ban đầu.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Khôi phục ngay',
            cancelButtonText: 'Hủy',
            reverseButtons: true
          }).then(res => {
            if (res.isConfirmed) {
              window.UniStore.resetState();
              window.location.reload();
            }
          });
        } else {
          window.UniStore.resetState();
          window.location.reload();
        }
      });
    }

    // Notifications Mark All Read
    const markAllBtn = document.getElementById('btnMarkAllNotificationsRead');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const st = window.UniStore.getState();
        st.notificationsData.forEach(n => { n.read = true; });
        window.UniStore.saveState();
        renderNotifications();
        window.UniStore.showToast('Đã đánh dấu tất cả thông báo là đã đọc!');
      });
    }

    updateSidebarBadges();
    renderNotifications();
  }

  function updateSidebarBadges() {
    const st = window.UniStore.getState();
    const pendingStudents = st.usersData.filter(u => u.role === 'STUDENT' && u.status === 'pending').length;
    const pendingTeachers = st.usersData.filter(u => (u.role === 'TEACHER' || u.role === 'DEAN') && u.status === 'pending').length;
    const pendingLost = st.lostFoundData.filter(i => i.approvalStatus === 'pending').length;
    const totalMarket = st.marketData.length;

    const stuBadge = document.getElementById('studentsSidebarBadge');
    if (stuBadge) {
      stuBadge.innerText = pendingStudents;
      stuBadge.classList.toggle('d-none', pendingStudents === 0);
    }
    const tchBadge = document.getElementById('teachersSidebarBadge');
    if (tchBadge) {
      tchBadge.innerText = pendingTeachers;
      tchBadge.classList.toggle('d-none', pendingTeachers === 0);
    }

    // Đồng bộ số lượng chờ duyệt thật từ Backend MySQL
    if (getToken()) {
      authFetch('/admin/badges')
        .then(res => (res && res.ok ? res.json() : null))
        .then(data => {
          if (!data) return;
          if (stuBadge && typeof data.pendingStudents === 'number') {
            stuBadge.innerText = data.pendingStudents;
            stuBadge.classList.toggle('d-none', data.pendingStudents === 0);
          }
          if (tchBadge && typeof data.pendingLecturers === 'number') {
            tchBadge.innerText = data.pendingLecturers;
            tchBadge.classList.toggle('d-none', data.pendingLecturers === 0);
          }
          const lfBadgeEl = document.getElementById('lostFoundSidebarBadge');
          if (lfBadgeEl && typeof data.pendingLostFound === 'number') {
            lfBadgeEl.innerText = `${data.pendingLostFound} mới`;
            lfBadgeEl.classList.toggle('d-none', data.pendingLostFound === 0);
          }
          const mkBadgeEl = document.getElementById('marketSidebarBadge');
          if (mkBadgeEl && typeof data.pendingMarket === 'number') {
            mkBadgeEl.innerText = data.pendingMarket > 0 ? `${data.pendingMarket} mới` : `${data.totalMarket ?? 0} tin`;
          }
        })
        .catch(() => {});
    }
    const lfBadge = document.getElementById('lostFoundSidebarBadge');
    if (lfBadge && !getToken()) lfBadge.innerText = `${pendingLost} mới`;
    const mkBadge = document.getElementById('marketSidebarBadge');
    if (mkBadge && !getToken()) mkBadge.innerText = `${totalMarket} tin`;
  }

  function renderNotifications() {
    const st = window.UniStore.getState();
    const badgeEl = document.getElementById('notificationUnreadBadge');
    const listEl = document.getElementById('notificationListContainer');
    const markAllBtn = document.getElementById('btnMarkAllNotificationsRead');
    if (!listEl) return;

    const unreadCount = st.notificationsData.filter(n => !n.read).length;
    if (badgeEl) {
      badgeEl.innerText = unreadCount;
      badgeEl.classList.toggle('d-none', unreadCount === 0);
    }
    if (markAllBtn) {
      markAllBtn.disabled = unreadCount === 0;
      markAllBtn.classList.toggle('text-muted', unreadCount === 0);
    }

    if (st.notificationsData.length === 0) {
      listEl.innerHTML = '<div class="text-center py-4 text-muted small">Không có thông báo nào.</div>';
      return;
    }

    listEl.innerHTML = st.notificationsData.map(n => `
      <a href="#" class="dropdown-item py-2 px-3 border-bottom d-flex align-items-start gap-2 ${n.read ? 'opacity-75' : 'bg-primary-subtle bg-opacity-25'}" style="white-space: normal;" onclick="event.preventDefault(); window.UniLayout.handleNotificationClick('${n.id}')">
        <div class="mt-1"><i class="bi ${n.icon}"></i></div>
        <div class="flex-grow-1">
          <div class="${n.read ? 'fw-normal text-secondary' : 'fw-semibold text-dark'}" style="font-size: 13px; line-height: 1.35;">${n.title}</div>
          <span class="text-muted" style="font-size: 11px;">${n.time}</span>
        </div>
        ${n.read ? '' : '<span class="rounded-circle bg-primary mt-2 flex-shrink-0" style="width: 7px; height: 7px;"></span>'}
      </a>
    `).join('');
  }

  function handleNotificationClick(id) {
    const st = window.UniStore.getState();
    const ntf = st.notificationsData.find(n => n.id === id);
    if (!ntf) return;
    ntf.read = true;
    window.UniStore.saveState();
    window.location.href = buildRouteUrl(ntf.route, ntf.query || '');
  }

  function renderPaginationHTML(currentPage, totalPages, goToFnName) {
    if (totalPages <= 1) {
      return `
        <li class="page-item disabled"><span class="page-link">Trang trước</span></li>
        <li class="page-item active"><span class="page-link">1</span></li>
        <li class="page-item disabled"><span class="page-link">Trang sau</span></li>
      `;
    }
    let html = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><button type="button" class="page-link" onclick="window.${goToFnName}(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>Trang trước</button></li>`;
    const pages = [];
    for (let p = 1; p <= totalPages; p++) {
      if (p === 1 || p === totalPages || (p >= currentPage - 1 && p <= currentPage + 1)) {
        pages.push(p);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    pages.forEach(p => {
      if (p === '...') {
        html += `<li class="page-item"><button type="button" class="page-link" title="Bấm để nhập số trang muốn đến" onclick="window.UniLayout.promptJumpPage(${totalPages}, '${goToFnName}', ${currentPage})">...</button></li>`;
      } else {
        html += `<li class="page-item ${p === currentPage ? 'active' : ''}"><button type="button" class="page-link" onclick="window.${goToFnName}(${p})">${p}</button></li>`;
      }
    });
    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}"><button type="button" class="page-link" onclick="window.${goToFnName}(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>Trang sau</button></li>`;
    return html;
  }

  function promptJumpPage(totalPages, goToFnName, currentPage = 1) {
    const fn = window[goToFnName];
    if (typeof fn !== 'function') return;

    const swal = window.UniStore?.getSwalBootstrap ? window.UniStore.getSwalBootstrap() : null;
    if (swal) {
      swal.fire({
        title: 'Chuyển đến trang',
        text: `Nhập số trang tồn tại (từ 1 đến ${totalPages})`,
        input: 'number',
        inputValue: currentPage,
        inputAttributes: {
          min: 1,
          max: totalPages,
          step: 1,
          autocomplete: 'off'
        },
        showCancelButton: true,
        confirmButtonText: 'Đi đến trang',
        cancelButtonText: 'Hủy',
        reverseButtons: true,
        inputValidator: (value) => {
          const raw = (value || '').toString().trim();
          const num = Number(raw);
          if (!raw || !Number.isInteger(num) || num < 1 || num > totalPages) {
            return `Số trang không hợp lệ! Chỉ được nhập từ 1 đến ${totalPages}.`;
          }
          return null;
        }
      }).then(res => {
        if (res.isConfirmed) {
          fn(Number(res.value));
        }
      });
    } else {
      const raw = window.prompt(`Nhập số trang muốn đến (1 - ${totalPages}):`, String(currentPage));
      if (raw === null) return;
      const num = Number(raw.trim());
      if (!Number.isInteger(num) || num < 1 || num > totalPages) {
        window.alert(`Số trang không hợp lệ! Chỉ được nhập từ 1 đến ${totalPages}.`);
        return;
      }
      fn(num);
    }
  }

  window.UniLayout = {
    getAdminBaseUrl,
    getActivePageKey,
    buildRouteUrl,
    updateSidebarBadges,
    renderNotifications,
    handleNotificationClick,
    renderPaginationHTML,
    promptJumpPage
  };

  window.UniAuth = {
    API_BASE_URL,
    getToken,
    getAuthUser,
    logout,
    authFetch
  };

  if (enforceAdminRouteGuard()) {
    document.addEventListener('DOMContentLoaded', renderLayout);
  }
})(window);
