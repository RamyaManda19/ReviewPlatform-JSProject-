/* ==========================================================================
   Spotly — Business Details Page Logic (business.js)
   Photo gallery + lightbox, info sidebar, favorites, share & related places
   ========================================================================== */

(function () {
  'use strict';

  function renderNotFound() {
    const root = document.getElementById('business-page-root');
    if (!root) return;
    root.innerHTML = `
      <div class="container" style="padding:72px 24px;">
        <div class="empty-state">
          <div class="empty-state-icon">${Spotly.ICONS.pin}</div>
          <h3>Business not found</h3>
          <p>The listing you requested may have been moved or does not exist.</p>
          <a href="search.html" class="btn btn-primary">Explore All Businesses</a>
        </div>
      </div>
    `;
  }

  function updateDetailRatingUI(businessId) {
    const stats = Spotly.getBusinessStats(businessId);
    const meta = document.getElementById('detail-rating-meta');
    if (meta) {
      meta.innerHTML = `
        ${Spotly.renderStars(stats.avg, 'lg')}
        <strong style="font-size:16px;">${stats.count ? stats.avg.toFixed(1) : 'New'}</strong>
        <span style="color:var(--text-muted);">(${stats.count} ${stats.count === 1 ? 'review' : 'reviews'})</span>
      `;
    }
  }

  function getTodayShort() {
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  }

  function initBusinessPage() {
    const params = new URLSearchParams(window.location.search);
    const bizId = params.get('id') || 'b-1';
    const biz = Spotly.getBusinessById(bizId);

    if (!biz) {
      renderNotFound();
      return;
    }

    document.title = `${biz.name} — Spotly`;
    const category = Spotly.getCategoryById(biz.categoryId);
    const saved = Spotly.isFavorite(biz.id);
    const gallery = biz.gallery?.length ? biz.gallery : [biz.image];
    const today = getTodayShort();

    // Breadcrumb
    const bc = document.getElementById('detail-breadcrumb');
    if (bc) {
      bc.innerHTML = `
        <a href="index.html">Home</a>
        <span>/</span>
        <a href="search.html?cat=${encodeURIComponent(biz.categoryId)}">${Spotly.escapeHTML(category.name)}</a>
        <span>/</span>
        <span style="color:var(--text);font-weight:600;">${Spotly.escapeHTML(biz.name)}</span>
      `;
    }

    // Photo Gallery Mosaic
    const galEl = document.getElementById('detail-gallery');
    if (galEl) {
      const displayImgs = [...gallery];
      while (displayImgs.length < 5 && gallery.length > 0) {
        displayImgs.push(gallery[displayImgs.length % gallery.length]);
      }
      galEl.innerHTML = displayImgs.slice(0, 5).map((src, i) => `
        <div class="gallery-item" data-gallery-idx="${i % gallery.length}">
          <img src="${Spotly.escapeHTML(src)}" alt="${Spotly.escapeHTML(biz.name)} photo ${i + 1}">
          ${i === 4 ? `<span class="gallery-overlay-btn">View ${gallery.length} ${gallery.length === 1 ? 'Photo' : 'Photos'}</span>` : ''}
        </div>
      `).join('');
      galEl.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', () => {
          Spotly.openLightbox(gallery, Number(item.dataset.galleryIdx), biz.name);
        });
      });
    }

    // Header Title & Actions
    const headEl = document.getElementById('detail-header');
    if (headEl) {
      headEl.innerHTML = `
        <div class="detail-title-group">
          <h1>${Spotly.escapeHTML(biz.name)}</h1>
          <div class="detail-meta-row" id="detail-rating-meta"></div>
          <div class="detail-meta-row">
            <span class="badge ${biz.isOpen ? 'badge-open' : 'badge-closed'}">${biz.isOpen ? 'Open Now' : 'Closed'}</span>
            <span>${Spotly.escapeHTML(biz.todayHours)}</span>
            <span>&middot;</span>
            <strong>${Spotly.escapeHTML(biz.price)}</strong>
            <span>&middot;</span>
            <a href="search.html?cat=${encodeURIComponent(biz.categoryId)}" style="color:var(--red);font-weight:600;">${Spotly.escapeHTML(category.name)}</a>
            <span>&middot;</span>
            <span>${Spotly.escapeHTML(biz.subcategory)}</span>
          </div>
        </div>
        <div class="detail-actions">
          <a href="#write-review" class="btn btn-primary" id="jump-review-btn">${Spotly.ICONS.star} Write a Review</a>
          <button type="button" class="btn btn-outline ${saved ? 'is-saved' : ''}" data-toggle-fav="${Spotly.escapeHTML(biz.id)}" id="detail-fav-btn">
            ${saved ? Spotly.ICONS.heartFill : Spotly.ICONS.heart}
            <span>${saved ? 'Saved' : 'Add to Favorites'}</span>
          </button>
          <button type="button" class="btn btn-outline" id="detail-share-btn">${Spotly.ICONS.share} Share</button>
        </div>
      `;
      updateDetailRatingUI(biz.id);

      const favBtn = headEl.querySelector('#detail-fav-btn');
      favBtn?.addEventListener('click', () => {
        const nowSaved = Spotly.toggleFavorite(biz.id);
        favBtn.classList.toggle('is-saved', nowSaved);
        favBtn.innerHTML = `${nowSaved ? Spotly.ICONS.heartFill : Spotly.ICONS.heart}<span>${nowSaved ? 'Saved' : 'Add to Favorites'}</span>`;
      });

      headEl.querySelector('#detail-share-btn')?.addEventListener('click', async () => {
        const url = window.location.href;
        try {
          await navigator.clipboard.writeText(url);
          Spotly.showToast('Business link copied to clipboard!', 'success');
        } catch {
          Spotly.showToast('Share link ready: ' + biz.name);
        }
      });

      headEl.querySelector('#jump-review-btn')?.addEventListener('click', e => {
        e.preventDefault();
        const section = document.getElementById('write-review');
        if (section) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setTimeout(() => document.getElementById('review-title')?.focus(), 400);
        }
      });
    }

    // About & Highlights
    const aboutEl = document.getElementById('detail-about');
    if (aboutEl) {
      aboutEl.innerHTML = `
        <h2>About this Business</h2>
        <p class="detail-description">${Spotly.escapeHTML(biz.description)}</p>
        <div class="highlights-grid">
          ${(biz.tags || []).map(tag => `
            <div class="highlight-item">${Spotly.ICONS.check} <span>${Spotly.escapeHTML(tag)}</span></div>
          `).join('')}
        </div>
      `;
    }

    // Info Sidebar
    const sideEl = document.getElementById('detail-sidebar');
    if (sideEl) {
      sideEl.innerHTML = `
        <div class="map-preview">
          <svg class="map-grid-bg" viewBox="0 0 340 150" preserveAspectRatio="none" aria-hidden="true">
            <rect width="340" height="150" fill="#edf1f5"/>
            <path d="M0 35h340M0 80h340M0 120h340M65 0v150M145 0v150M235 0v150M300 0v150" stroke="#ffffff" stroke-width="6"/>
            <path d="M-10 135 L350 18" stroke="#fde68a" stroke-width="8"/>
            <rect x="75" y="42" width="60" height="30" rx="4" fill="#d1fae5"/>
            <rect x="245" y="88" width="48" height="25" rx="4" fill="#dbeafe"/>
          </svg>
          <span class="map-pin-badge">${Spotly.ICONS.pin} ${Spotly.escapeHTML(biz.neighborhood)}</span>
        </div>
        <div class="info-list">
          <div class="info-row">
            ${Spotly.ICONS.pin}
            <div>
              <strong>Address</strong>
              <span>${Spotly.escapeHTML(biz.address)}, ${Spotly.escapeHTML(biz.city)}</span><br>
              <span style="font-size:12.5px;color:var(--text-muted);">${biz.distance.toFixed(1)} miles away</span>
            </div>
          </div>
          <div class="info-row">
            ${Spotly.ICONS.phone}
            <div>
              <strong>Phone</strong>
              <a href="tel:${Spotly.escapeHTML(biz.phone.replace(/[^\d+]/g, ''))}">${Spotly.escapeHTML(biz.phone)}</a>
            </div>
          </div>
          <div class="info-row">
            ${Spotly.ICONS.globe}
            <div>
              <strong>Website</strong>
              <a href="${Spotly.escapeHTML(biz.website)}" target="_blank" rel="noopener noreferrer">${Spotly.escapeHTML(biz.website.replace(/^https?:\/\//, ''))}</a>
            </div>
          </div>
          <div class="info-row">
            ${Spotly.ICONS.clock}
            <div style="width:100%;">
              <strong>Opening Hours</strong>
              <table class="hours-table">
                ${biz.hours.map(h => `
                  <tr class="${h.day === today ? 'today' : ''}">
                    <td>${h.day}${h.day === today ? ' (Today)' : ''}</td>
                    <td>${Spotly.escapeHTML(h.time)}</td>
                  </tr>
                `).join('')}
              </table>
            </div>
          </div>
        </div>
        <button type="button" class="btn btn-outline-red" id="directions-btn" style="width:100%;">Get Directions</button>
      `;

      sideEl.querySelector('#directions-btn')?.addEventListener('click', () => {
        Spotly.openModal(`Directions to ${biz.name}`, `
          <p style="margin-bottom:14px;color:var(--text-secondary);">
            <strong>${Spotly.escapeHTML(biz.address)}</strong><br>
            ${Spotly.escapeHTML(biz.neighborhood)}, ${Spotly.escapeHTML(biz.city)}
          </p>
          <p style="font-size:13.5px;color:var(--text-muted);margin-bottom:18px;">
            Estimated distance: <strong>${biz.distance.toFixed(1)} miles</strong> from downtown center (~${Math.max(4, Math.round(biz.distance * 4.5))} min drive).
          </p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="copy-addr-btn">Copy Address</button>
            <a href="https://maps.google.com/?q=${encodeURIComponent(biz.address + ' ' + biz.city)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">Open in Google Maps</a>
          </div>
        `, modal => {
          modal.querySelector('#copy-addr-btn')?.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(`${biz.address}, ${biz.city}`);
              Spotly.showToast('Address copied!', 'success');
            } catch {
              Spotly.showToast(`${biz.address}, ${biz.city}`);
            }
          });
        });
      });
    }

    // Related Businesses
    const relatedEl = document.getElementById('related-businesses-grid');
    if (relatedEl) {
      const all = Spotly.getBusinessesWithStats().filter(b => b.id !== biz.id);
      const related = [
        ...all.filter(b => b.categoryId === biz.categoryId),
        ...all.filter(b => b.categoryId !== biz.categoryId && b.city === biz.city)
      ].filter((b, i, arr) => arr.findIndex(x => x.id === b.id) === i).slice(0, 3);

      relatedEl.innerHTML = related.map(b => Spotly.createBusinessCardHTML(b, 'grid')).join('');
      Spotly.bindFavoriteButtons(relatedEl);
    }

    // Initialize reviews section with callback so top header rating stays synced
    if (window.SpotlyReviews) {
      window.SpotlyReviews.initBusinessReviews(biz.id, () => updateDetailRatingUI(biz.id));
    }

    // Handle hash jump to #write-review
    if (window.location.hash === '#write-review') {
      setTimeout(() => document.getElementById('write-review')?.scrollIntoView({ behavior: 'smooth' }), 200);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.page === 'business') {
      initBusinessPage();
    }
  });
})();
