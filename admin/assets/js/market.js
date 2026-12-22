// UniStudent Admin - Student Market Page Controller (REST API)
(function (window) {
  'use strict';

  let currentTab = 'pending';
  let currentDetailId = null;
  let currentMkPage = 1;
  let currentMkPageSize = 8;
  let marketItems = [];

  async function apiJson(url, options = {}) {
    const res = await window.UniAuth.authFetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Thao tác thất bại');
    }
    return data;
  }

  function resolveAdminMediaUrl(rawUrl) {
    if (!rawUrl) return 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=60';
    if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
    const host = (window.UniAuth?.API_BASE || 'http://localhost:8080/api').replace(/\/api\/?$/, '');
    return rawUrl.startsWith('/') ? `${host}${rawUrl}` : `${host}/${rawUrl}`;
  }

  function isVideoMedia(item) {
    if (item.mediaType === 'VIDEO') return true;
    return /\.(mp4|mov|webm)(\?|$)/i.test(item.image || '');
  }

  function mapPost(p) {
    const resolvedImage = resolveAdminMediaUrl(p.imageUrl);
    return {
      id: String(p.id),
      title: p.title || '',
      category: p.category || 'Đồ dùng',
      priceVnd: p.priceVnd ?? 0,
      priceText: p.priceLabel || '0đ',
      itemCondition: p.itemCondition || 'Còn tốt',
      description: p.description || '',
      contactPhone: p.contactPhone || '',
      image: resolvedImage,
      mediaType: p.mediaType || (/\.(mp4|mov|webm)(\?|$)/i.test(resolvedImage) ? 'VIDEO' : 'IMAGE'),
      approvalStatus: p.moderationStatus || 'pending',
      seller: p.authorName || 'Sinh viên',
      authorName: p.authorName || 'Sinh viên',
      authorMssv: p.authorMssv || '—',
      createdAtFormatted: p.createdAtFormatted || ''
    };
  }

  async function loadMarketData() {
    const grid = document.getElementById('marketGrid');
    try {
      const data = await apiJson('/admin/marketplace');
      marketItems = Array.isArray(data) ? data.map(mapPost) : [];
      syncCategoryOptions();
      renderGrid();
      window.UniLayout?.updateSidebarBadges?.();
    } catch (err) {
      if (grid) {
        grid.innerHTML = `<div class="col-12"><div class="text-center py-5 text-danger"><i class="bi bi-exclamation-triangle fs-3 d-block mb-2"></i>${err.message}</div></div>`;
      }
      window.UniStore.showToast(err.message, 'danger');
    }
  }

  function syncCategoryOptions() {
    const sel = document.getElementById('marketCategoryFilter');
    if (!sel) return;
    const prev = sel.value || 'all';
    const cats = Array.from(new Set(marketItems.map(i => i.category).filter(Boolean))).sort();
    sel.innerHTML = '<option value="all">Tất cả danh mục</option>' +
      cats.map(c => `<option value="${c}">${c}</option>`).join('');
    if (cats.includes(prev)) sel.value = prev;
  }

  window.goToMarketPage = function (p) {
    currentMkPage = p;
    renderGrid();
  };

  function getStatusBadgeHtml(status) {
    if (status === 'sold') {
      return '<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle">Đã bán</span>';
    }
    if (status === 'approved') {
      return '<span class="badge bg-success-subtle text-success border border-success-subtle">Đã duyệt</span>';
    }
    return '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Đợi duyệt</span>';
  }

  function getCategoryBadgeHtml(category) {
    if (category === 'Giáo trình') return '<span class="badge bg-primary-subtle text-primary">Giáo trình</span>';
    if (category === 'Đồ điện tử' || category === 'Thiết bị') return `<span class="badge bg-warning-subtle text-warning">${category}</span>`;
    return `<span class="badge bg-info-subtle text-info">${category}</span>`;
  }

  function renderGrid() {
    const grid = document.getElementById('marketGrid');
    if (!grid) return;

    const pendingTotal = marketItems.filter(i => i.approvalStatus === 'pending').length;
    const approvedTotal = marketItems.filter(i => i.approvalStatus === 'approved').length;
    const soldTotal = marketItems.filter(i => i.approvalStatus === 'sold').length;

    const pBadge = document.getElementById('mkPendingTabCount');
    const aBadge = document.getElementById('mkApprovedTabCount');
    const sBadge = document.getElementById('mkSoldTabCount');
    if (pBadge) pBadge.innerText = pendingTotal;
    if (aBadge) aBadge.innerText = approvedTotal;
    if (sBadge) sBadge.innerText = soldTotal;

    document.querySelectorAll('#marketTabNav [data-mk-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mkTab === currentTab);
    });

    const query = (document.getElementById('marketSearchInput')?.value || '').trim().toLowerCase();
    const catVal = document.getElementById('marketCategoryFilter')?.value || 'all';

    const filtered = marketItems.filter(item => {
      const matchTab = item.approvalStatus === currentTab;
      const matchCat = catVal === 'all' || item.category === catVal;
      const matchSearch = !query ||
        item.title.toLowerCase().includes(query) ||
        item.seller.toLowerCase().includes(query) ||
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
        : currentTab === 'approved'
          ? 'Không có bài đăng đã duyệt nào phù hợp với bộ lọc.'
          : 'Chưa có bài đăng nào được đánh dấu đã bán.';
      grid.innerHTML = `<div class="col-12"><div class="text-center py-5 text-muted"><i class="bi bi-shop fs-3 d-block mb-2"></i>${emptyMsg}</div></div>`;
      return;
    }

    grid.innerHTML = pageItems.map(item => {
      const catBadge = getCategoryBadgeHtml(item.category);
      const approvalBadge = getStatusBadgeHtml(item.approvalStatus);

      let footerActions = '';
      if (currentTab === 'pending') {
        footerActions = `
          <button type="button" class="btn btn-sm btn-primary-custom flex-grow-1" onclick="window.approveMarketItem('${item.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt bài</button>
          <button type="button" class="btn btn-sm btn-outline-primary" title="Xem chi tiết" onclick="window.openMarketDetail('${item.id}')"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Gỡ bài" onclick="window.deleteMarketItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;
      } else if (currentTab === 'approved') {
        footerActions = `
          <button type="button" class="btn btn-sm btn-outline-success flex-grow-1" onclick="window.markMarketItemSold('${item.id}')"><i class="bi bi-bag-check me-1"></i>Đã bán</button>
          <button type="button" class="btn btn-sm btn-outline-primary" title="Xem chi tiết" onclick="window.openMarketDetail('${item.id}')"><i class="bi bi-eye"></i></button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Gỡ bài" onclick="window.deleteMarketItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;
      } else {
        footerActions = `
          <button type="button" class="btn btn-sm btn-outline-primary flex-grow-1" onclick="window.openMarketDetail('${item.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Gỡ bài" onclick="window.deleteMarketItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;
      }

      const mediaHtml = isVideoMedia(item)
        ? `<video src="${item.image}" class="item-card-img" controls muted playsinline style="object-fit: cover; background: #0f172a;"></video>`
        : `<img src="${item.image}" alt="${item.title}" class="item-card-img" style="cursor: pointer;" onclick="window.openMarketDetail('${item.id}')">`;

      return `
        <div class="col-md-6 col-xl-3">
          <div class="item-card h-100 d-flex flex-column">
            ${mediaHtml}
            <div class="item-card-body d-flex flex-column flex-grow-1">
              <div class="d-flex justify-content-between align-items-center gap-1 mb-2 flex-wrap">${catBadge}${approvalBadge}</div>
              <h6 class="fw-bold mb-1 text-truncate" style="cursor: pointer;" title="${item.title}" onclick="window.openMarketDetail('${item.id}')">${item.title}</h6>
              <div class="text-danger fw-bold fs-6 mb-1">${item.priceText}</div>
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
    const imgEl = document.getElementById('postDetailImg');
    if (imgEl) {
      const existingVid = document.getElementById('postDetailVideo');
      if (isVideoMedia(item)) {
        imgEl.classList.add('d-none');
        if (existingVid) {
          existingVid.src = item.image;
          existingVid.classList.remove('d-none');
        } else {
          const vid = document.createElement('video');
          vid.id = 'postDetailVideo';
          vid.src = item.image;
          vid.controls = true;
          vid.className = 'w-100 rounded-4 border';
          vid.style.height = '260px';
          vid.style.background = '#0f172a';
          imgEl.parentNode.insertBefore(vid, imgEl);
        }
      } else {
        if (existingVid) existingVid.classList.add('d-none');
        imgEl.classList.remove('d-none');
        imgEl.src = item.image;
        imgEl.alt = item.title;
      }
    }
    document.getElementById('postDetailTitle').innerText = item.title;
    document.getElementById('postDetailDesc').innerText = item.description || 'Không có mô tả chi tiết.';
    document.getElementById('postDetailAuthorInitials').innerText = window.UniStore.getUserInitials(item.authorName || 'SV');
    document.getElementById('postDetailAuthorName').innerText = item.authorName || item.seller || '—';
    document.getElementById('postDetailAuthorMssv').innerText = item.authorMssv || '—';
    document.getElementById('postDetailCategoryBadge').innerHTML = getCategoryBadgeHtml(item.category);
    document.getElementById('postDetailStatusBadge').innerHTML = getStatusBadgeHtml(item.approvalStatus);

    const priceRow = document.getElementById('postDetailPriceRow');
    priceRow.classList.remove('d-none');
    priceRow.innerHTML = `<span class="text-danger fw-bold fs-5">${item.priceText}</span>`;
    const phoneHtml = item.contactPhone ? `<span class="ms-3"><i class="bi bi-telephone text-primary me-1"></i>${item.contactPhone}</span>` : '';
    document.getElementById('postDetailMetaRow').innerHTML = `
      <span><i class="bi bi-tag me-1"></i>Danh mục: <strong>${item.category}</strong></span>
      <span class="ms-3"><i class="bi bi-stars me-1"></i>Tình trạng: <strong>${item.itemCondition}</strong></span>
      ${phoneHtml}
    `;

    let btns = '';
    if (item.approvalStatus === 'pending') {
      btns += `<button type="button" class="btn btn-primary-custom px-3 fw-semibold" onclick="window.approveMarketItem('${item.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt bài</button>`;
    } else if (item.approvalStatus === 'approved') {
      btns += `<button type="button" class="btn btn-success px-3 fw-semibold" onclick="window.markMarketItemSold('${item.id}')"><i class="bi bi-bag-check me-1"></i>Đánh dấu đã bán</button>`;
    }
    btns += `<button type="button" class="btn btn-outline-danger px-3 fw-semibold" onclick="window.deleteMarketItem('${item.id}')"><i class="bi bi-trash me-1"></i>Gỡ bài</button>`;
    document.getElementById('postDetailActions').innerHTML = btns;
  }

  window.openMarketDetail = function (id) {
    const item = marketItems.find(x => x.id === String(id));
    const modalEl = document.getElementById('postDetailModal');
    if (!item || !modalEl) return;
    currentDetailId = String(id);
    populateDetailModal(item);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.approveMarketItem = async function (id) {
    try {
      const updated = mapPost(await apiJson(`/admin/marketplace/${id}/approve`, { method: 'PUT' }));
      await loadMarketData();
      if (currentDetailId === String(id)) populateDetailModal(updated);
      window.UniStore.showToast(`Đã duyệt bài "${updated.title}"!`, 'success');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.markMarketItemSold = async function (id) {
    try {
      const updated = mapPost(await apiJson(`/admin/marketplace/${id}/sold`, { method: 'PUT' }));
      await loadMarketData();
      if (currentDetailId === String(id)) populateDetailModal(updated);
      window.UniStore.showToast(`Đã đánh dấu "${updated.title}" là Đã bán!`, 'success');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.deleteMarketItem = async function (id) {
    const item = marketItems.find(x => x.id === String(id));
    try {
      await apiJson(`/admin/marketplace/${id}`, { method: 'DELETE' });
      if (currentDetailId === String(id)) {
        currentDetailId = null;
        bootstrap.Modal.getInstance(document.getElementById('postDetailModal'))?.hide();
      }
      await loadMarketData();
      window.UniStore.showToast(`Đã gỡ bài "${item ? item.title : id}"!`, 'success');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (['pending', 'approved', 'sold'].includes(params.get('tab'))) {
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
    loadMarketData();
  });
})(window);
