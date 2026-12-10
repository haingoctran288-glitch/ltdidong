// UniStudent Admin - Student Market Page Controller
(function (window) {
  'use strict';

  let currentTab = 'pending';
  let currentDetailId = null;
  let currentMkPage = 1;
  let currentMkPageSize = 8;

  window.goToMarketPage = function (p) {
    currentMkPage = p;
    renderGrid();
  };

  function getStatusBadgeHtml(status) {
    return status === 'approved'
      ? '<span class="badge bg-success-subtle text-success border border-success-subtle">Đã duyệt</span>'
      : '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Đợi duyệt</span>';
  }

  function getCategoryBadgeHtml(category) {
    if (category === 'Giáo trình') return '<span class="badge bg-primary-subtle text-primary">Giáo trình</span>';
    if (category === 'Thiết bị') return '<span class="badge bg-warning-subtle text-warning">Thiết bị</span>';
    return '<span class="badge bg-info-subtle text-info">Đồ phòng trọ</span>';
  }

  function renderGrid() {
    const grid = document.getElementById('marketGrid');
    if (!grid) return;

    const st = window.UniStore.getState();
    const pendingTotal = st.marketData.filter(i => i.approvalStatus === 'pending').length;
    const approvedTotal = st.marketData.filter(i => i.approvalStatus === 'approved').length;

    const pBadge = document.getElementById('mkPendingTabCount');
    const aBadge = document.getElementById('mkApprovedTabCount');
    if (pBadge) pBadge.innerText = pendingTotal;
    if (aBadge) aBadge.innerText = approvedTotal;

    document.querySelectorAll('#marketTabNav [data-mk-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mkTab === currentTab);
    });

    const query = (document.getElementById('marketSearchInput')?.value || '').trim().toLowerCase();
    const catVal = document.getElementById('marketCategoryFilter')?.value || 'all';

    const filtered = st.marketData.filter(item => {
      const matchTab = currentTab === 'pending' ? item.approvalStatus === 'pending' : item.approvalStatus === 'approved';
      const matchCat = catVal === 'all' || item.category === catVal;
      const matchSearch = !query ||
        item.title.toLowerCase().includes(query) ||
        item.seller.toLowerCase().includes(query) ||
        (item.authorName && item.authorName.toLowerCase().includes(query)) ||
        (item.authorMssv && item.authorMssv.toLowerCase().includes(query)) ||
        item.category.toLowerCase().includes(query);
      return matchTab && matchCat && matchSearch;
    });

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / currentMkPageSize));
    if (currentMkPage > totalPages) currentMkPage = totalPages;
    if (currentMkPage < 1) currentMkPage = 1;
    const startIdx = (currentMkPage - 1) * currentMkPageSize;
    const endIdx = Math.min(startIdx + currentMkPageSize, totalItems);
    const pageItems = filtered.slice(startIdx, endIdx);

    const infoEl = document.getElementById('mkPaginationInfo');
    if (infoEl) {
      infoEl.innerText = totalItems === 0 ? 'Hiển thị 0–0 trên tổng số 0 bài đăng' : `Hiển thị ${startIdx + 1}–${endIdx} trên tổng số ${totalItems} bài đăng`;
    }
    const pgEl = document.getElementById('mkPaginationControls');
    if (pgEl) pgEl.innerHTML = window.UniLayout.renderPaginationHTML(currentMkPage, totalPages, 'goToMarketPage');

    if (totalItems === 0) {
      const emptyMsg = currentTab === 'pending'
        ? 'Không có bài đăng chợ sinh viên nào đang đợi duyệt.'
        : 'Không có bài đăng đã duyệt nào phù hợp với bộ lọc.';
      grid.innerHTML = `<div class="col-12"><div class="text-center py-5 text-muted"><i class="bi bi-shop fs-3 d-block mb-2"></i>${emptyMsg}</div></div>`;
      return;
    }

    grid.innerHTML = pageItems.map(item => {
      const catBadge = getCategoryBadgeHtml(item.category);
      const approvalBadge = getStatusBadgeHtml(item.approvalStatus);
      const oldPriceHtml = item.oldPriceText ? ` <span class="text-muted text-decoration-line-through small fw-normal">${item.oldPriceText}</span>` : '';

      const footerActions = currentTab === 'pending'
        ? `
          <button type="button" class="btn btn-sm btn-primary-custom flex-grow-1" onclick="window.approveMarketItem('${item.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt bài</button>
          <button type="button" class="btn btn-sm btn-outline-primary" title="Xem chi tiết" onclick="window.openMarketDetail('${item.id}')"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Gỡ bài" onclick="window.deleteMarketItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `
        : `
          <button type="button" class="btn btn-sm btn-outline-primary flex-grow-1" onclick="window.openMarketDetail('${item.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Gỡ bài" onclick="window.deleteMarketItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;

      return `
        <div class="col-md-6 col-xl-3">
          <div class="item-card h-100 d-flex flex-column">
            <img src="${item.image}" alt="${item.title}" class="item-card-img" style="cursor: pointer;" onclick="window.openMarketDetail('${item.id}')">
            <div class="item-card-body d-flex flex-column flex-grow-1">
              <div class="d-flex justify-content-between align-items-center gap-1 mb-2 flex-wrap">${catBadge}${approvalBadge}</div>
              <h6 class="fw-bold mb-1 text-truncate" style="cursor: pointer;" title="${item.title}" onclick="window.openMarketDetail('${item.id}')">${item.title}</h6>
              <div class="text-danger fw-bold fs-6 mb-1">${item.priceText}${oldPriceHtml}</div>
              <div class="small text-muted mb-3 flex-grow-1"><i class="bi bi-person me-1"></i>${item.authorName} <span class="text-secondary">(${item.authorMssv})</span></div>
              <div class="d-flex gap-1 mt-auto">${footerActions}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function populateDetailModal(item) {
    if (!item) return;
    document.getElementById('postDetailModalTitle').innerText = 'Chi tiết bài Chợ sinh viên';
    document.getElementById('postDetailModalSubtitle').innerText = 'Thông tin bài đăng thanh lý đồ dùng, giáo trình';
    document.getElementById('postDetailImg').src = item.image;
    document.getElementById('postDetailImg').alt = item.title;
    document.getElementById('postDetailTitle').innerText = item.title;
    document.getElementById('postDetailDesc').innerText = item.description || 'Không có mô tả chi tiết.';
    document.getElementById('postDetailAuthorInitials').innerText = window.UniStore.getUserInitials(item.authorName || 'SV');
    document.getElementById('postDetailAuthorName').innerText = item.authorName || item.seller || '—';
    document.getElementById('postDetailAuthorMssv').innerText = item.authorMssv || '—';
    document.getElementById('postDetailCategoryBadge').innerHTML = getCategoryBadgeHtml(item.category);
    document.getElementById('postDetailStatusBadge').innerHTML = getStatusBadgeHtml(item.approvalStatus);

    const oldPriceHtml = item.oldPriceText ? ` <span class="text-muted text-decoration-line-through small fw-normal ms-1">${item.oldPriceText}</span>` : '';
    const priceRow = document.getElementById('postDetailPriceRow');
    priceRow.classList.remove('d-none');
    priceRow.innerHTML = `<span class="text-danger fw-bold fs-5">${item.priceText}</span>${oldPriceHtml}`;
    document.getElementById('postDetailMetaRow').innerHTML = `<span><i class="bi bi-tag me-1"></i>Danh mục: <strong>${item.category}</strong></span>`;

    let btns = '';
    if (item.approvalStatus === 'pending') {
      btns += `<button type="button" class="btn btn-primary-custom px-3 fw-semibold" onclick="window.approveMarketItem('${item.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt bài</button>`;
    }
    btns += `<button type="button" class="btn btn-outline-danger px-3 fw-semibold" onclick="window.deleteMarketItem('${item.id}')"><i class="bi bi-trash me-1"></i>Gỡ bài</button>`;
    document.getElementById('postDetailActions').innerHTML = btns;
  }

  window.openMarketDetail = function (id) {
    const st = window.UniStore.getState();
    const item = st.marketData.find(x => x.id === id);
    const modalEl = document.getElementById('postDetailModal');
    if (!item || !modalEl) return;
    currentDetailId = id;
    populateDetailModal(item);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.approveMarketItem = function (id) {
    const st = window.UniStore.getState();
    const item = st.marketData.find(x => x.id === id);
    if (!item) return;
    item.approvalStatus = 'approved';
    window.UniStore.saveState();
    renderGrid();
    window.UniLayout.updateSidebarBadges();
    if (currentDetailId === id) populateDetailModal(item);
    window.UniStore.showToast(`Đã duyệt bài "${item.title}"!`);
  };

  window.deleteMarketItem = function (id) {
    const st = window.UniStore.getState();
    const item = st.marketData.find(x => x.id === id);
    if (!item) return;
    st.marketData = st.marketData.filter(x => x.id !== id);
    window.UniStore.saveState();
    if (currentDetailId === id) {
      currentDetailId = null;
      bootstrap.Modal.getInstance(document.getElementById('postDetailModal'))?.hide();
    }
    renderGrid();
    window.UniLayout.updateSidebarBadges();
    window.UniStore.showToast(`Đã gỡ bài "${item.title}"!`);
  };

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (['pending', 'approved'].includes(params.get('tab'))) {
      currentTab = params.get('tab');
    }

    document.querySelectorAll('#marketTabNav [data-mk-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentTab = btn.dataset.mkTab;
        currentMkPage = 1;
        renderGrid();
      });
    });

    document.getElementById('marketSearchInput')?.addEventListener('input', () => { currentMkPage = 1; renderGrid(); });
    document.getElementById('marketCategoryFilter')?.addEventListener('change', () => { currentMkPage = 1; renderGrid(); });
    document.getElementById('mkPageSizeSelect')?.addEventListener('change', (e) => {
      currentMkPageSize = parseInt(e.target.value, 10) || 8;
      currentMkPage = 1;
      renderGrid();
    });
    renderGrid();
  });
})(window);
