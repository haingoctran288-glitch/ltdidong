// UniStudent Admin - Lost & Found Page Controller (REST API)
(function (window) {
  'use strict';

  let currentTab = 'pending';
  let currentDetailId = null;
  let currentLfPage = 1;
  let currentLfPageSize = 6;
  let lostFoundItems = [];

  async function apiJson(url, options = {}) {
    const res = await window.UniAuth.authFetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Thao tác thất bại');
    }
    return data;
  }

  function resolveAdminMediaUrl(rawUrl) {
    if (!rawUrl) return 'https://images.unsplash.com/photo-1586769852044-692d6e3703f0?w=600&auto=format&fit=crop&q=60';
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
      type: p.postType || 'lost',
      title: p.title || '',
      area: p.area || '',
      locationText: p.area || '',
      timeLabel: p.eventTimeText || p.createdAtFormatted || '',
      description: p.description || '',
      contactPhone: p.contactPhone || '',
      image: resolvedImage,
      mediaType: p.mediaType || (/\.(mp4|mov|webm)(\?|$)/i.test(resolvedImage) ? 'VIDEO' : 'IMAGE'),
      approvalStatus: p.moderationStatus === 'returned' ? 'approved' : (p.moderationStatus || 'pending'),
      rawStatus: p.moderationStatus || 'pending',
      isReturned: p.moderationStatus === 'returned',
      isHidden: p.moderationStatus === 'hidden',
      handoverMode: p.handoverMode || 'SELF_HOLD',
      disputeStatus: p.disputeStatus || 'NONE',
      disputeReason: p.disputeReason || '',
      disputeResolutionNote: p.disputeResolutionNote || '',
      authorName: p.authorName || 'Sinh viên',
      authorMssv: p.authorMssv || '—',
      pendingClaimCount: p.pendingClaimCount || 0,
      approvedClaimCount: p.approvedClaimCount || 0,
      claimedByName: p.claimedByName || '',
      claimedByMssv: p.claimedByMssv || '',
      returnedAtFormatted: p.returnedAtFormatted || ''
    };
  }

  async function loadLostFoundData() {
    const grid = document.getElementById('lostFoundGrid');
    try {
      const data = await apiJson('/admin/lost-found');
      lostFoundItems = Array.isArray(data) ? data.map(mapPost) : [];
      syncAreaFilterOptions();
      renderGrid();
      window.UniLayout?.updateSidebarBadges?.();
    } catch (err) {
      if (grid) {
        grid.innerHTML = `<div class="col-12"><div class="text-center py-5 text-danger"><i class="bi bi-exclamation-triangle fs-3 d-block mb-2"></i>${err.message}</div></div>`;
      }
      window.UniStore.showToast(err.message, 'danger');
    }
  }

  function syncAreaFilterOptions() {
    const sel = document.getElementById('lostFoundAreaFilter');
    if (!sel) return;
    const prev = sel.value || 'all';
    const areas = Array.from(new Set(lostFoundItems.map(i => i.area).filter(Boolean))).sort();
    sel.innerHTML = '<option value="all">Tất cả khu vực</option>' +
      areas.map(a => `<option value="${a}">${a}</option>`).join('');
    if (areas.includes(prev)) sel.value = prev;
  }

  window.goToLostFoundPage = function (p) {
    currentLfPage = p;
    renderGrid();
  };

  function getStatusBadgeHtml(item) {
    if (item.isHidden) return '<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle">Đã ẩn</span>';
    if (item.isReturned) return '<span class="badge bg-success-subtle text-success border border-success-subtle">Đã trao trả</span>';
    if (item.approvalStatus === 'approved') return '<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Đã duyệt</span>';
    return '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Đợi duyệt</span>';
  }

  function renderGrid() {
    const grid = document.getElementById('lostFoundGrid');
    if (!grid) return;

    const pendingTotal = lostFoundItems.filter(i => i.rawStatus === 'pending').length;
    const approvedTotal = lostFoundItems.filter(i => i.rawStatus === 'approved').length;
    const returnedTotal = lostFoundItems.filter(i => i.isReturned).length;
    const disputeTotal = lostFoundItems.filter(i => i.disputeStatus === 'OPEN' || i.isHidden).length;

    const pBadge = document.getElementById('lfPendingTabCount');
    const aBadge = document.getElementById('lfApprovedTabCount');
    const rBadge = document.getElementById('lfReturnedTabCount');
    const dBadge = document.getElementById('lfDisputeTabCount');
    if (pBadge) pBadge.innerText = pendingTotal;
    if (aBadge) aBadge.innerText = approvedTotal;
    if (rBadge) rBadge.innerText = returnedTotal;
    if (dBadge) dBadge.innerText = disputeTotal;

    document.querySelectorAll('#lostFoundTabNav [data-lf-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lfTab === currentTab);
    });

    const query = (document.getElementById('lostFoundSearchInput')?.value || '').trim().toLowerCase();
    const areaVal = document.getElementById('lostFoundAreaFilter')?.value || 'all';

    const filtered = lostFoundItems.filter(item => {
      const matchTab = currentTab === 'pending'
        ? item.rawStatus === 'pending'
        : currentTab === 'approved'
          ? item.rawStatus === 'approved'
          : currentTab === 'returned'
            ? item.isReturned
            : (item.disputeStatus === 'OPEN' || item.isHidden);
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
          : currentTab === 'returned'
            ? 'Chưa có tin nào được đánh dấu đã trao trả.'
            : 'Không có tin tranh chấp / khiếu nại hoặc bị ẩn.';
      grid.innerHTML = `<div class="col-12"><div class="text-center py-5 text-muted"><i class="bi bi-search-heart fs-3 d-block mb-2"></i>${emptyMsg}</div></div>`;
      return;
    }

    grid.innerHTML = pageItems.map(item => {
      const typeBadge = item.type === 'found'
        ? '<span class="badge bg-success-subtle text-success">Nhặt được đồ</span>'
        : '<span class="badge bg-danger-subtle text-danger">Báo mất đồ</span>';
      const statusBadge = getStatusBadgeHtml(item);
      const claimBadge = item.type === 'found' && !item.isReturned && item.pendingClaimCount > 0
        ? `<span class="badge bg-info-subtle text-info border border-info-subtle">${item.pendingClaimCount} yêu cầu nhận</span>`
        : '';
      const disputeBadge = item.disputeStatus === 'OPEN'
        ? '<span class="badge bg-danger text-white">Có khiếu nại</span>'
        : '';
      const handoverBadge = item.handoverMode === 'OFFICE_HOLD'
        ? '<span class="badge bg-dark-subtle text-dark">Gửi tại VP/CTSV</span>'
        : '';
      const locPrefix = item.type === 'found' ? 'Khu vực:' : 'Rơi tại:';
      const canAdminReturn = item.handoverMode === 'OFFICE_HOLD' || item.disputeStatus === 'OPEN';

      let actionBtns = '';
      if (currentTab === 'pending') {
        actionBtns = `
          <button type="button" class="btn btn-sm btn-primary-custom flex-grow-1" onclick="window.approveLostFoundItem('${item.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt tin</button>
          <button type="button" class="btn btn-sm btn-outline-primary" title="Xem chi tiết" onclick="window.openLostFoundDetail('${item.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Xóa tin" onclick="window.deleteLostFoundItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;
      } else if (currentTab === 'approved') {
        actionBtns = `
          ${canAdminReturn ? `<button type="button" class="btn btn-sm btn-outline-success flex-grow-1" onclick="window.markLostFoundReturned('${item.id}')"><i class="bi bi-check-lg me-1"></i>Chốt VP/CTSV</button>` : ''}
          <button type="button" class="btn btn-sm btn-outline-primary ${canAdminReturn ? '' : 'flex-grow-1'}" title="Xem chi tiết" onclick="window.openLostFoundDetail('${item.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
          <button type="button" class="btn btn-sm btn-outline-warning" title="Ẩn bài vi phạm" onclick="window.hideLostFoundItem('${item.id}')"><i class="bi bi-eye-slash"></i></button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Xóa tin" onclick="window.deleteLostFoundItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;
      } else if (currentTab === 'dispute') {
        actionBtns = `
          ${item.disputeStatus === 'OPEN' ? `<button type="button" class="btn btn-sm btn-danger flex-grow-1" onclick="window.resolveLostFoundDispute('${item.id}')"><i class="bi bi-shield-exclamation me-1"></i>Xử lý</button>` : ''}
          ${item.isHidden ? `<button type="button" class="btn btn-sm btn-outline-success flex-grow-1" onclick="window.unhideLostFoundItem('${item.id}')"><i class="bi bi-eye me-1"></i>Hiện lại</button>` : ''}
          <button type="button" class="btn btn-sm btn-outline-primary" title="Xem chi tiết" onclick="window.openLostFoundDetail('${item.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Xóa tin" onclick="window.deleteLostFoundItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;
      } else {
        actionBtns = `
          <button type="button" class="btn btn-sm btn-outline-primary flex-grow-1" title="Xem chi tiết" onclick="window.openLostFoundDetail('${item.id}')"><i class="bi bi-eye me-1"></i>Chi tiết</button>
          <button type="button" class="btn btn-sm btn-outline-danger" title="Xóa tin" onclick="window.deleteLostFoundItem('${item.id}')"><i class="bi bi-trash"></i></button>
        `;
      }

      const mediaHtml = isVideoMedia(item)
        ? `<video src="${item.image}" class="item-card-img" controls muted playsinline style="object-fit: cover; background: #0f172a;"></video>`
        : `<img src="${item.image}" alt="${item.title}" class="item-card-img" style="cursor: pointer;" onclick="window.openLostFoundDetail('${item.id}')">`;

      return `
        <div class="col-md-6 col-xl-4">
          <div class="item-card h-100 d-flex flex-column">
            ${mediaHtml}
            <div class="item-card-body d-flex flex-column flex-grow-1">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2 flex-wrap">
                <div class="d-flex align-items-center gap-1 flex-wrap">${typeBadge}${statusBadge}${claimBadge}${disputeBadge}${handoverBadge}</div>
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
    document.getElementById('postDetailAuthorName').innerText = item.authorName || '—';
    document.getElementById('postDetailAuthorMssv').innerText = item.authorMssv || '—';
    document.getElementById('postDetailCategoryBadge').innerHTML = item.type === 'found'
      ? '<span class="badge bg-success-subtle text-success">Nhặt được đồ</span>'
      : '<span class="badge bg-danger-subtle text-danger">Báo mất đồ</span>';
    document.getElementById('postDetailStatusBadge').innerHTML = getStatusBadgeHtml(item);
    document.getElementById('postDetailPriceRow').classList.add('d-none');

    const locPrefix = item.type === 'found' ? 'Khu vực:' : 'Rơi tại:';
    const phoneHtml = item.contactPhone ? `<span class="ms-3"><i class="bi bi-telephone text-primary me-1"></i>${item.contactPhone}</span>` : '';
    const returnedInfoHtml = item.isReturned && item.claimedByName
      ? `<div class="alert alert-success py-2 px-3 small mt-2 mb-0"><i class="bi bi-person-check-fill me-1"></i>Đã trao trả cho: <strong>${item.claimedByName}</strong> (${item.claimedByMssv})${item.returnedAtFormatted ? ` • ${item.returnedAtFormatted}` : ''}</div>`
      : '';
    const handoverNoteHtml = item.handoverMode === 'OFFICE_HOLD'
      ? '<span class="ms-3 badge bg-dark-subtle text-dark">Đang gửi tại Văn phòng / CTSV</span>'
      : '<span class="ms-3 badge bg-light text-secondary border">Sinh viên tự giữ &amp; xác nhận</span>';
    const disputeHtml = item.disputeStatus === 'OPEN'
      ? `<div class="alert alert-danger py-2 px-3 small mt-2 mb-0"><i class="bi bi-exclamation-triangle-fill me-1"></i><strong>Tranh chấp / Khiếu nại:</strong> ${item.disputeReason || 'Cần Admin xác minh'}</div>`
      : item.disputeStatus === 'RESOLVED' && item.disputeResolutionNote
        ? `<div class="alert alert-info py-2 px-3 small mt-2 mb-0"><i class="bi bi-shield-check me-1"></i><strong>Kết luận xử lý:</strong> ${item.disputeResolutionNote}</div>`
        : '';
    document.getElementById('postDetailMetaRow').innerHTML = `
      <span class="me-3"><i class="bi bi-geo-alt-fill text-danger me-1"></i>${locPrefix} <strong>${item.locationText}</strong></span>
      <span><i class="bi bi-clock me-1"></i>${item.timeLabel}</span>
      ${phoneHtml}
      ${handoverNoteHtml}
      ${returnedInfoHtml}
      ${disputeHtml}
      <div id="lfClaimsContainer" class="mt-3"></div>
    `;

    if (item.type === 'found') {
      loadPostClaims(item.id);
    }

    let btns = '';
    if (item.rawStatus === 'pending') {
      btns += `<button type="button" class="btn btn-primary-custom px-3 fw-semibold" onclick="window.approveLostFoundItem('${item.id}')"><i class="bi bi-check2-circle me-1"></i>Duyệt tin</button>`;
      btns += `<button type="button" class="btn btn-outline-warning px-3 fw-semibold" onclick="window.hideLostFoundItem('${item.id}')"><i class="bi bi-eye-slash me-1"></i>Ẩn bài</button>`;
    } else if (item.isHidden) {
      btns += `<button type="button" class="btn btn-outline-success px-3 fw-semibold" onclick="window.unhideLostFoundItem('${item.id}')"><i class="bi bi-eye me-1"></i>Khôi phục hiển thị</button>`;
    } else if (!item.isReturned) {
      if (item.disputeStatus === 'OPEN') {
        btns += `<button type="button" class="btn btn-danger px-3 fw-semibold" onclick="window.resolveLostFoundDispute('${item.id}')"><i class="bi bi-shield-exclamation me-1"></i>Xử lý tranh chấp</button>`;
      }
      if (item.handoverMode === 'OFFICE_HOLD' || item.disputeStatus === 'OPEN') {
        btns += `<button type="button" class="btn btn-success px-3 fw-semibold" onclick="window.markLostFoundReturned('${item.id}')"><i class="bi bi-check-lg me-1"></i>Chốt trao trả (VP/CTSV)</button>`;
      }
      btns += `<button type="button" class="btn btn-outline-warning px-3 fw-semibold" onclick="window.hideLostFoundItem('${item.id}')"><i class="bi bi-eye-slash me-1"></i>Ẩn bài vi phạm</button>`;
    }
    btns += `<button type="button" class="btn btn-outline-danger px-3 fw-semibold" onclick="window.deleteLostFoundItem('${item.id}')"><i class="bi bi-trash me-1"></i>Xóa tin</button>`;
    document.getElementById('postDetailActions').innerHTML = btns;
  }

  async function loadPostClaims(postId) {
    const container = document.getElementById('lfClaimsContainer');
    if (!container) return;
    container.innerHTML = '<div class="small text-muted">Đang tải yêu cầu nhận đồ...</div>';
    try {
      const claims = await apiJson(`/admin/lost-found/${postId}/claims`);
      if (!claims || claims.length === 0) {
        container.innerHTML = '<div class="small text-muted border rounded-3 p-2 bg-light">Chưa có sinh viên nào gửi yêu cầu nhận đồ cho tin này.</div>';
        return;
      }
      container.innerHTML = `
        <div class="fw-bold small text-dark mb-2"><i class="bi bi-shield-check text-primary me-1"></i>Yêu cầu nhận đồ (${claims.length})</div>
        <div class="d-flex flex-column gap-2">
          ${claims.map(c => {
            const stBadge = c.status === 'APPROVED'
              ? `<span class="badge bg-success-subtle text-success">Đã duyệt • Mã: <strong>${c.verifyCode}</strong></span>`
              : c.status === 'REJECTED'
                ? '<span class="badge bg-danger-subtle text-danger">Đã từ chối</span>'
                : '<span class="badge bg-warning-subtle text-warning">Chờ đối chiếu</span>';
            const btns = c.status === 'PENDING'
              ? `<div class="d-flex gap-1 mt-2">
                  <button type="button" class="btn btn-xs btn-sm btn-primary-custom" onclick="window.approveLostFoundClaim('${c.id}', '${postId}')">Duyệt &amp; cấp mã</button>
                  <button type="button" class="btn btn-xs btn-sm btn-outline-danger" onclick="window.rejectLostFoundClaim('${c.id}', '${postId}')">Từ chối</button>
                </div>`
              : '';
            return `
              <div class="border rounded-3 p-2 bg-light small">
                <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                  <strong>${c.claimantName || 'Sinh viên'} (${c.claimantMssv || '—'})</strong>
                  ${stBadge}
                </div>
                <div class="text-secondary mt-1">Đặc điểm xác minh: ${c.verificationNote}</div>
                <div class="text-muted">SĐT: ${c.contactPhone} • ${c.createdAtFormatted} • ${c.messageCount || 0} tin nhắn</div>
                ${btns}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<div class="small text-danger">${err.message}</div>`;
    }
  }

  window.approveLostFoundClaim = async function (claimId, postId) {
    try {
      const updated = await apiJson(`/admin/lost-found/claims/${claimId}/approve`, { method: 'PUT' });
      await loadLostFoundData();
      await loadPostClaims(postId);
      window.UniStore.showToast(`Đã duyệt yêu cầu & cấp mã xác nhận: ${updated.verifyCode}`, 'success', 8000);
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.rejectLostFoundClaim = async function (claimId, postId) {
    try {
      await apiJson(`/admin/lost-found/claims/${claimId}/reject`, { method: 'PUT' });
      await loadLostFoundData();
      await loadPostClaims(postId);
      window.UniStore.showToast('Đã từ chối yêu cầu nhận đồ.', 'warning');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.openLostFoundDetail = function (id) {
    const item = lostFoundItems.find(x => x.id === String(id));
    const modalEl = document.getElementById('postDetailModal');
    if (!item || !modalEl) return;
    currentDetailId = String(id);
    populateDetailModal(item);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.approveLostFoundItem = async function (id) {
    try {
      const updated = mapPost(await apiJson(`/admin/lost-found/${id}/approve`, { method: 'PUT' }));
      await loadLostFoundData();
      if (currentDetailId === String(id)) populateDetailModal(updated);
      window.UniStore.showToast(`Đã duyệt tin "${updated.title}"!`, 'success');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.markLostFoundReturned = async function (id) {
    const item = lostFoundItems.find(x => x.id === String(id));
    let verifyCode = '';
    if (item && item.type === 'found') {
      const res = await window.UniStore.getSwalBootstrap().fire({
        title: 'Xác nhận trao trả đồ',
        text: 'Nhập mã xác nhận 6 số của sinh viên đã được duyệt yêu cầu nhận đồ:',
        input: 'text',
        inputPlaceholder: 'Ví dụ: 123456',
        showCancelButton: true,
        confirmButtonText: 'Xác nhận trao trả',
        cancelButtonText: 'Hủy'
      });
      if (!res.isConfirmed) return;
      verifyCode = (res.value || '').trim();
    }

    try {
      const updated = mapPost(await apiJson(`/admin/lost-found/${id}/return`, {
        method: 'PUT',
        body: JSON.stringify({ verifyCode })
      }));
      await loadLostFoundData();
      if (currentDetailId === String(id)) populateDetailModal(updated);
      window.UniStore.showToast(`Đã chuyển "${updated.title}" sang mục Đã trao trả!`, 'success');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger', 8000);
    }
  };

  window.hideLostFoundItem = async function (id) {
    try {
      const updated = mapPost(await apiJson(`/admin/lost-found/${id}/hide`, { method: 'PUT' }));
      await loadLostFoundData();
      if (currentDetailId === String(id)) populateDetailModal(updated);
      window.UniStore.showToast(`Đã ẩn bài "${updated.title}".`, 'warning');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.unhideLostFoundItem = async function (id) {
    try {
      const updated = mapPost(await apiJson(`/admin/lost-found/${id}/unhide`, { method: 'PUT' }));
      await loadLostFoundData();
      if (currentDetailId === String(id)) populateDetailModal(updated);
      window.UniStore.showToast(`Đã khôi phục hiển thị "${updated.title}".`, 'success');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.resolveLostFoundDispute = async function (id) {
    const res = await window.UniStore.getSwalBootstrap().fire({
      title: 'Xử lý tranh chấp / khiếu nại',
      input: 'textarea',
      inputLabel: 'Kết luận xử lý của Quản trị viên',
      inputPlaceholder: 'Nhập kết luận đối chiếu giữa hai bên...',
      showCancelButton: true,
      confirmButtonText: 'Lưu kết luận & đóng khiếu nại',
      cancelButtonText: 'Hủy'
    });
    if (!res.isConfirmed || !res.value?.trim()) return;
    try {
      const updated = mapPost(await apiJson(`/admin/lost-found/${id}/resolve-dispute`, {
        method: 'PUT',
        body: JSON.stringify({ resolutionNote: res.value.trim(), action: 'CLOSE_DISPUTE' })
      }));
      await loadLostFoundData();
      if (currentDetailId === String(id)) populateDetailModal(updated);
      window.UniStore.showToast('Đã lưu kết luận xử lý tranh chấp.', 'success');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
  };

  window.deleteLostFoundItem = async function (id) {
    const item = lostFoundItems.find(x => x.id === String(id));
    try {
      await apiJson(`/admin/lost-found/${id}`, { method: 'DELETE' });
      if (currentDetailId === String(id)) {
        currentDetailId = null;
        bootstrap.Modal.getInstance(document.getElementById('postDetailModal'))?.hide();
      }
      await loadLostFoundData();
      window.UniStore.showToast(`Đã xóa tin "${item ? item.title : id}"!`, 'success');
    } catch (err) {
      window.UniStore.showToast(err.message, 'danger');
    }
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
    loadLostFoundData();
  });
})(window);
