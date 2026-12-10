// UniStudent Admin - Lost & Found Page Controller
(function (window) {
  'use strict';

  let currentTab = 'pending';
  let currentDetailId = null;
  let currentLfPage = 1;
  let currentLfPageSize = 6;

  window.goToLostFoundPage = function (p) {
    currentLfPage = p;
    renderGrid();
  };

  function getStatusBadgeHtml(item) {
    if (item.isReturned) return '<span class="badge bg-success-subtle text-success border border-success-subtle">Đã trao trả</span>';
    if (item.approvalStatus === 'approved') return '<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Đã duyệt</span>';
    return '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Đợi duyệt</span>';
  }

  function renderGrid() {
    const grid = document.getElementById('lostFoundGrid');
    if (!grid) return;

    const st = window.UniStore.getState();
    const pendingTotal = st.lostFoundData.filter(i => i.approvalStatus === 'pending').length;
    const approvedTotal = st.lostFoundData.filter(i => i.approvalStatus === 'approved' && !i.isReturned).length;
    const returnedTotal = st.lostFoundData.filter(i => i.isReturned).length;

    const pBadge = document.getElementById('lfPendingTabCount');
    const aBadge = document.getElementById('lfApprovedTabCount');
    const rBadge = document.getElementById('lfReturnedTabCount');
    if (pBadge) pBadge.innerText = pendingTotal;
    if (aBadge) aBadge.innerText = approvedTotal;
    if (rBadge) rBadge.innerText = returnedTotal;

    document.querySelectorAll('#lostFoundTabNav [data-lf-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lfTab === currentTab);
    });

    const query = (document.getElementById('lostFoundSearchInput')?.value || '').trim().toLowerCase();
    const areaVal = document.getElementById('lostFoundAreaFilter')?.value || 'all';

    const filtered = st.lostFoundData.filter(item => {
      const matchTab = currentTab === 'pending'
        ? item.approvalStatus === 'pending'
        : currentTab === 'approved'
          ? (item.approvalStatus === 'approved' && !item.isReturned)
          : item.isReturned;
      const matchArea = areaVal === 'all' || item.area === areaVal;
      const matchSearch = !query ||
        item.title.toLowerCase().includes(query) ||
        item.locationText.toLowerCase().includes(query) ||
        item.area.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        (item.authorName && item.authorName.toLowerCase().includes(query)) ||
        (item.authorMssv && item.authorMssv.toLowerCase().includes(query));
      return matchTab && matchArea && matchSearch;
    });

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / currentLfPageSize));
    if (currentLfPage > totalPages) currentLfPage = totalPages;
    if (currentLfPage < 1) currentLfPage = 1;
    const startIdx = (currentLfPage - 1) * currentLfPageSize;
    const endIdx = Math.min(startIdx + currentLfPageSize, totalItems);
    const pageItems = filtered.slice(startIdx, endIdx);

    const infoEl = document.getElementById('lfPaginationInfo');
    if (infoEl) {
      infoEl.innerText = totalItems === 0 ? 'Hiển thị 0–0 trên tổng số 0 bài đăng' : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalItems} bài đăng`;
    }
    const pgEl = document.getElementById('lfPaginationControls');
    if (pgEl) pgEl.innerHTML = window.UniLayout.renderPaginationHTML(currentLfPage, totalPages, 'goToLostFoundPage');

    if (totalItems === 0) {
      const emptyMsg = currentTab === 'pending'
        ? 'Không có tin đồ thất lạc nào đang đợi duyệt.'
        : currentTab === 'approved'
          ? 'Không có tin đã duyệt nào chưa trao trả.'
          : 'Chưa có tin nào được đánh dấu đã trao trả.';
      grid.innerHTML = `<div class="col-12"><div class="text-center py-5 text-muted"><i class="bi bi-search-heart fs-3 d-block mb-2"></i>${emptyMsg}</div></div>`;
      return;
    }

    grid.innerHTML = pageItems.map(item => {
      const typeBadge = item.type === 'found'
        ? '<span class="badge bg-success-subtle text-success">Nhặt được đồ</span>'
        : '<span class="badge bg-danger-subtle text-danger">Báo mất đồ</span>';
      const statusBadge = getStatusBadgeHtml(item);
      const locPrefix = item.type === 'found' ? 'Khu vực:' : 'Rơi tại:';

      let actionBtns = '';
      if (currentTab === 'pending') {
        actionBtns = `
          <button type="button" class="btn btn-sm btn-primary-custom flex-grow-1" onclick="window.approveLostFoundItem('${item.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt tin</button>
          <button type="button" class="btn btn-sm btn-outline-primary" title="Xem chi tiết" onclick="window.openLostFoundDetail('${item.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Xóa tin" onclick="window.deleteLostFoundItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;
      } else if (currentTab === 'approved') {
        actionBtns = `
          <button type="button" class="btn btn-sm btn-outline-success flex-grow-1" onclick="window.markLostFoundReturned('${item.id}')"><i class="bi bi-check-lg me-1"></i>Đã trao trả</button>
          <button type="button" class="btn btn-sm btn-outline-primary" title="Xem chi tiết" onclick="window.openLostFoundDetail('${item.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Xóa tin" onclick="window.deleteLostFoundItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;
      } else {
        actionBtns = `
          <button type="button" class="btn btn-sm btn-outline-primary flex-grow-1" title="Xem chi tiết" onclick="window.openLostFoundDetail('${item.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Xóa tin" onclick="window.deleteLostFoundItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;
      }

      return `
        <div class="col-md-6 col-xl-4">
          <div class="item-card h-100 d-flex flex-column">
            <img src="${item.image}" alt="${item.title}" class="item-card-img" style="cursor: pointer;" onclick="window.openLostFoundDetail('${item.id}')">
            <div class="item-card-body d-flex flex-column flex-grow-1">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2 flex-wrap">
                <div class="d-flex align-items-center gap-1 flex-wrap">${typeBadge}${statusBadge}</div>
                <small class="text-muted text-nowrap"><i class="bi bi-clock me-1"></i>${item.timeLabel}</small>
              </div>
              <h6 class="fw-bold mb-1" style="cursor: pointer;" onclick="window.openLostFoundDetail('${item.id}')">${item.title}</h6>
              <p class="text-muted small mb-1"><i class="bi bi-geo-alt-fill text-danger me-1"></i>${locPrefix} <strong>${item.locationText}</strong></p>
              <p class="text-muted small mb-2"><i class="bi bi-person me-1"></i>${item.authorName} <span class="text-secondary">(${item.authorMssv})</span></p>
              <p class="small text-secondary mb-3 flex-grow-1" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${item.description}</p>
              <div class="d-flex gap-2 mt-auto">${actionBtns}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function populateDetailModal(item) {
    if (!item) return;
    document.getElementById('postDetailModalTitle').innerText = 'Chi tiết tin Đồ thất lạc';
    document.getElementById('postDetailModalSubtitle').innerText = 'Thông tin bài đăng Tìm đồ thất lạc / Nhặt được đồ';
    document.getElementById('postDetailImg').src = item.image;
    document.getElementById('postDetailImg').alt = item.title;
    document.getElementById('postDetailTitle').innerText = item.title;
    document.getElementById('postDetailDesc').innerText = item.description || 'Không có mô tả chi tiết.';
    document.getElementById('postDetailAuthorInitials').innerText = window.UniStore.getUserInitials(item.authorName || 'SV');
    document.getElementById('postDetailAuthorName').innerText = item.authorName || '—';
    document.getElementById('postDetailAuthorMssv').innerText = item.authorMssv || '—';
    document.getElementById('postDetailCategoryBadge').innerHTML = item.type === 'found'
      ? '<span class="badge bg-success-subtle text-success">Nhặt được đồ</span>'
      : '<span class="badge bg-danger-subtle text-danger">Báo mất đồ</span>';
    document.getElementById('postDetailStatusBadge').innerHTML = getStatusBadgeHtml(item);
    document.getElementById('postDetailPriceRow').classList.add('d-none');

    const locPrefix = item.type === 'found' ? 'Khu vực:' : 'Rơi tại:';
    document.getElementById('postDetailMetaRow').innerHTML = `
      <span class="me-3"><i class="bi bi-geo-alt-fill text-danger me-1"></i>${locPrefix} <strong>${item.locationText}</strong></span>
      <span><i class="bi bi-clock me-1"></i>${item.timeLabel}</span>
    `;

    let btns = '';
    if (item.approvalStatus === 'pending') {
      btns += `<button type="button" class="btn btn-primary-custom px-3 fw-semibold" onclick="window.approveLostFoundItem('${item.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt tin</button>`;
    } else if (!item.isReturned) {
      btns += `<button type="button" class="btn btn-success px-3 fw-semibold" onclick="window.markLostFoundReturned('${item.id}')"><i class="bi bi-check-lg me-1"></i>Đánh dấu đã trao trả</button>`;
    }
    btns += `<button type="button" class="btn btn-outline-danger px-3 fw-semibold" onclick="window.deleteLostFoundItem('${item.id}')"><i class="bi bi-trash me-1"></i>Xóa tin</button>`;
    document.getElementById('postDetailActions').innerHTML = btns;
  }

  window.openLostFoundDetail = function (id) {
    const st = window.UniStore.getState();
    const item = st.lostFoundData.find(x => x.id === id);
    const modalEl = document.getElementById('postDetailModal');
    if (!item || !modalEl) return;
    currentDetailId = id;
    populateDetailModal(item);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.approveLostFoundItem = function (id) {
    const st = window.UniStore.getState();
    const item = st.lostFoundData.find(x => x.id === id);
    if (!item) return;
    item.approvalStatus = 'approved';
    window.UniStore.saveState();
    renderGrid();
    window.UniLayout.updateSidebarBadges();
    if (currentDetailId === id) populateDetailModal(item);
    window.UniStore.showToast(`Đã duyệt tin "${item.title}"!`);
  };

  window.markLostFoundReturned = function (id) {
    const st = window.UniStore.getState();
    const item = st.lostFoundData.find(x => x.id === id);
    if (!item) return;
    item.approvalStatus = 'approved';
    item.isReturned = true;
    window.UniStore.saveState();
    renderGrid();
    window.UniLayout.updateSidebarBadges();
    if (currentDetailId === id) populateDetailModal(item);
    window.UniStore.showToast(`Đã chuyển "${item.title}" sang mục Đã trao trả!`);
  };

  window.deleteLostFoundItem = function (id) {
    const st = window.UniStore.getState();
    const item = st.lostFoundData.find(x => x.id === id);
    if (!item) return;
    st.lostFoundData = st.lostFoundData.filter(x => x.id !== id);
    window.UniStore.saveState();
    if (currentDetailId === id) {
      currentDetailId = null;
      bootstrap.Modal.getInstance(document.getElementById('postDetailModal'))?.hide();
    }
    renderGrid();
    window.UniLayout.updateSidebarBadges();
    window.UniStore.showToast(`Đã xóa tin "${item.title}"!`);
  };

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (['pending', 'approved', 'returned'].includes(params.get('tab'))) {
      currentTab = params.get('tab');
    }

    document.querySelectorAll('#lostFoundTabNav [data-lf-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentTab = btn.dataset.lfTab;
        currentLfPage = 1;
        renderGrid();
      });
    });

    document.getElementById('lostFoundSearchInput')?.addEventListener('input', () => { currentLfPage = 1; renderGrid(); });
    document.getElementById('lostFoundAreaFilter')?.addEventListener('change', () => { currentLfPage = 1; renderGrid(); });
    document.getElementById('lfPageSizeSelect')?.addEventListener('change', (e) => {
      currentLfPageSize = parseInt(e.target.value, 10) || 6;
      currentLfPage = 1;
      renderGrid();
    });
    renderGrid();
  });
})(window);
