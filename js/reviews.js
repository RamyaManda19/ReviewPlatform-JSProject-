/* ==========================================================================
   Spotly — Reviews, Star Rating Picker, Image Upload & Admin Moderation
   Covers Submit Review, Edit/Delete Review, Rating Breakdown & Admin Panel
   ========================================================================== */

window.SpotlyReviews = (function () {
  'use strict';

  const RATING_LABELS = {
    1: 'Not good',
    2: 'Could be better',
    3: 'OK',
    4: 'Good!',
    5: 'Great — loved it!'
  };

  /* ------------------------------------------------------------------------
     Interactive 1–5 Star Picker Component
     ------------------------------------------------------------------------ */
  function createStarPicker(container, initialValue = 0, onChange = null) {
    if (!container) return { getValue: () => 0, setValue: () => {} };
    let selected = initialValue;

    container.innerHTML = `
      <div class="star-picker" data-rating="${selected}">
        ${[1, 2, 3, 4, 5].map(v => `
          <button type="button" class="star-picker-btn" data-val="${v}" aria-label="${v} stars">
            ${Spotly.ICONS.star}
          </button>
        `).join('')}
        <span class="star-picker-label">${selected ? RATING_LABELS[selected] : 'Select your rating'}</span>
      </div>
    `;

    const picker = container.querySelector('.star-picker');
    const btns = picker.querySelectorAll('.star-picker-btn');
    const label = picker.querySelector('.star-picker-label');

    const paint = val => {
      picker.dataset.rating = val;
      btns.forEach(b => b.classList.toggle('active', Number(b.dataset.val) <= val));
      label.textContent = val ? RATING_LABELS[val] : 'Select your rating';
    };

    btns.forEach(btn => {
      const val = Number(btn.dataset.val);
      btn.addEventListener('mouseenter', () => paint(val));
      btn.addEventListener('click', () => {
        selected = val;
        paint(selected);
        if (onChange) onChange(selected);
      });
    });

    picker.addEventListener('mouseleave', () => paint(selected));
    paint(selected);

    return {
      getValue: () => selected,
      setValue: v => {
        selected = v;
        paint(selected);
      }
    };
  }

  /* ------------------------------------------------------------------------
     Compress Optional Review Images via Canvas for Safe localStorage Save
     ------------------------------------------------------------------------ */
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = ev => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const maxDim = 640;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ------------------------------------------------------------------------
     Edit & Delete Review Modals (Shared between Business Page & Profile)
     ------------------------------------------------------------------------ */
  function openEditReviewModal(reviewId, onUpdated) {
    const reviews = Spotly.getAllReviewsRaw();
    const review = reviews.find(r => r.id === reviewId);
    if (!review) return;

    Spotly.openModal('Edit Your Review', `
      <form id="edit-review-form">
        <div class="form-group">
          <label>Your Rating</label>
          <div id="edit-star-picker"></div>
        </div>
        <div class="form-group">
          <label for="edit-review-title">Review Title</label>
          <input type="text" id="edit-review-title" class="form-control" value="${Spotly.escapeHTML(review.title)}" required>
        </div>
        <div class="form-group">
          <label for="edit-review-text">Review Details</label>
          <textarea id="edit-review-text" class="form-control" required>${Spotly.escapeHTML(review.text)}</textarea>
        </div>
        <div class="alert alert-error" id="edit-review-error"></div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-outline" id="edit-cancel-btn">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
      </form>
    `, modal => {
      const picker = createStarPicker(modal.querySelector('#edit-star-picker'), review.rating);
      modal.querySelector('#edit-cancel-btn').addEventListener('click', Spotly.closeModal);
      modal.querySelector('#edit-review-form').addEventListener('submit', e => {
        e.preventDefault();
        const err = modal.querySelector('#edit-review-error');
        const newRating = picker.getValue();
        const newTitle = modal.querySelector('#edit-review-title').value.trim();
        const newText = modal.querySelector('#edit-review-text').value.trim();
        if (!newRating || newTitle.length < 3 || newText.length < 10) {
          err.textContent = 'Please provide a rating, title, and at least 10 characters of feedback.';
          err.classList.add('visible');
          return;
        }
        review.rating = newRating;
        review.title = newTitle;
        review.text = newText;
        review.updatedAt = new Date().toISOString();
        Spotly.saveReviews(reviews);
        Spotly.closeModal();
        Spotly.showToast('Review updated!', 'success');
        if (onUpdated) onUpdated();
      });
    });
  }

  function confirmDeleteReview(reviewId, onDeleted) {
    Spotly.openModal('Delete Review?', `
      <p style="color:var(--text-secondary);margin-bottom:20px;">Are you sure you want to permanently remove this review? This will immediately recalculate the business rating.</p>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button type="button" class="btn btn-outline" id="del-cancel-btn">Cancel</button>
        <button type="button" class="btn btn-danger" id="del-confirm-btn">Delete Review</button>
      </div>
    `, modal => {
      modal.querySelector('#del-cancel-btn').addEventListener('click', Spotly.closeModal);
      modal.querySelector('#del-confirm-btn').addEventListener('click', () => {
        const next = Spotly.getAllReviewsRaw().filter(r => r.id !== reviewId);
        Spotly.saveReviews(next);
        Spotly.closeModal();
        Spotly.showToast('Review deleted.');
        if (onDeleted) onDeleted();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Business Details Page Reviews Initialization
     ------------------------------------------------------------------------ */
  function initBusinessReviews(businessId, onStatsChanged) {
    let filterStar = 0; // 0 = all
    let sortMode = 'newest';
    let uploadedPhotos = [];

    const renderSummary = () => {
      const box = document.getElementById('rating-summary-box');
      if (!box) return;
      const stats = Spotly.getBusinessStats(businessId);
      box.innerHTML = `
        <div class="rating-big">
          <div class="rating-big-value">${stats.count ? stats.avg.toFixed(1) : '—'}</div>
          ${Spotly.renderStars(stats.avg, 'sm')}
          <div class="rating-big-sub">${stats.count} ${stats.count === 1 ? 'review' : 'reviews'}</div>
        </div>
        <div class="rating-bars">
          ${[5, 4, 3, 2, 1].map(star => {
            const count = stats.breakdown[star] || 0;
            const pct = stats.count ? Math.round((count / stats.count) * 100) : 0;
            return `
              <div class="rating-bar-row" data-filter-star="${star}" title="Show ${star}-star reviews">
                <span>${star} star${star === 1 ? '' : 's'}</span>
                <div class="rating-bar-track"><div class="rating-bar-fill" style="width:${pct}%"></div></div>
                <span style="text-align:right;color:var(--text-muted);">${count}</span>
              </div>
            `;
          }).join('')}
        </div>
      `;

      box.querySelectorAll('[data-filter-star]').forEach(row => {
        row.addEventListener('click', () => {
          const val = Number(row.dataset.filterStar);
          filterStar = filterStar === val ? 0 : val;
          renderList();
        });
      });
    };

    const renderList = () => {
      const listEl = document.getElementById('business-reviews-list');
      const filterBanner = document.getElementById('review-filter-banner');
      if (!listEl) return;

      const user = Spotly.getCurrentUser();
      const helpfulVotes = Spotly.getHelpfulVotes();
      let revs = Spotly.getReviews(false).filter(r => r.businessId === businessId);

      if (filterStar) {
        revs = revs.filter(r => Math.round(r.rating) === filterStar);
      }

      if (filterBanner) {
        filterBanner.innerHTML = filterStar
          ? `<span class="filter-chip">Filtered by ${filterStar} Stars <button type="button" id="clear-star-filter">&times;</button></span>`
          : '';
        filterBanner.querySelector('#clear-star-filter')?.addEventListener('click', () => {
          filterStar = 0;
          renderList();
        });
      }

      if (sortMode === 'highest') revs.sort((a, b) => b.rating - a.rating || new Date(b.createdAt) - new Date(a.createdAt));
      else if (sortMode === 'lowest') revs.sort((a, b) => a.rating - b.rating || new Date(b.createdAt) - new Date(a.createdAt));
      else if (sortMode === 'helpful') revs.sort((a, b) => (b.helpful || 0) - (a.helpful || 0));
      else revs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      if (!revs.length) {
        listEl.innerHTML = `
          <div class="empty-state" style="padding:36px 20px;">
            <h3>${filterStar ? `No ${filterStar}-star reviews yet` : 'No reviews yet'}</h3>
            <p>${filterStar ? 'Try clearing the star filter to see all feedback.' : 'Be the first to share your experience!'}</p>
          </div>
        `;
        return;
      }

      listEl.innerHTML = revs.map(r => {
        const isAuthor = user && r.userId === user.id;
        const isAdmin = user && user.role === 'admin';
        const voted = helpfulVotes.includes(r.id);
        return `
          <article class="review-card">
            <div class="review-card-head">
              <div class="review-author">
                <span class="avatar avatar-md">${Spotly.escapeHTML(Spotly.getInitials(r.author))}</span>
                <div>
                  <strong>${Spotly.escapeHTML(r.author)} ${isAuthor ? '<span class="badge badge-red">You</span>' : ''}</strong>
                  <span>${r.visitDate ? `Visited ${Spotly.formatDate(r.visitDate)}` : Spotly.formatDate(r.createdAt)}</span>
                </div>
              </div>
              <span style="font-size:12.5px;color:var(--text-muted);">${Spotly.formatDate(r.createdAt)}</span>
            </div>
            <div class="review-rating-row">
              ${Spotly.renderStars(r.rating, 'sm')}
              <span style="font-weight:600;color:var(--text-secondary);">${r.rating}.0 / 5</span>
            </div>
            <h4 class="review-title">${Spotly.escapeHTML(r.title)}</h4>
            <p class="review-body">${Spotly.escapeHTML(r.text)}</p>
            ${r.photos?.length ? `
              <div class="review-photos">
                ${r.photos.map((p, idx) => `<img src="${p}" class="review-photo-thumb" data-rev-photo="${Spotly.escapeHTML(r.id)}" data-photo-idx="${idx}" alt="Customer review photo">`).join('')}
              </div>
            ` : ''}
            <div class="review-card-actions">
              <button type="button" class="btn btn-outline btn-sm ${voted ? 'is-saved' : ''}" data-helpful-btn="${Spotly.escapeHTML(r.id)}">
                ${Spotly.ICONS.thumb} Helpful (<span data-helpful-count>${r.helpful || 0}</span>)
              </button>
              ${isAuthor ? `<button type="button" class="btn btn-ghost btn-sm" data-edit-rev="${Spotly.escapeHTML(r.id)}">Edit</button>` : ''}
              ${isAuthor || isAdmin ? `<button type="button" class="btn btn-ghost btn-sm" style="color:var(--red);" data-del-rev="${Spotly.escapeHTML(r.id)}">Delete</button>` : ''}
            </div>
          </article>
        `;
      }).join('');

      listEl.querySelectorAll('[data-helpful-btn]').forEach(btn => {
        btn.addEventListener('click', () => {
          const res = Spotly.toggleHelpful(btn.dataset.helpfulBtn);
          if (!res) return;
          btn.classList.toggle('is-saved', res.active);
          btn.querySelector('[data-helpful-count]').textContent = res.count;
        });
      });

      listEl.querySelectorAll('[data-rev-photo]').forEach(img => {
        img.addEventListener('click', () => {
          const rev = revs.find(x => x.id === img.dataset.revPhoto);
          if (rev?.photos?.length) {
            Spotly.openLightbox(rev.photos, Number(img.dataset.photoIdx), `Photo by ${rev.author}`);
          }
        });
      });

      listEl.querySelectorAll('[data-edit-rev]').forEach(btn => {
        btn.addEventListener('click', () => openEditReviewModal(btn.dataset.editRev, refreshAll));
      });

      listEl.querySelectorAll('[data-del-rev]').forEach(btn => {
        btn.addEventListener('click', () => confirmDeleteReview(btn.dataset.delRev, refreshAll));
      });
    };

    const refreshAll = () => {
      renderSummary();
      renderList();
      if (onStatsChanged) onStatsChanged();
    };

    // Sort selector
    document.getElementById('review-sort-select')?.addEventListener('change', e => {
      sortMode = e.target.value;
      renderList();
    });

    // Review Submission Form
    const formCard = document.getElementById('write-review');
    if (formCard) {
      const currentUser = Spotly.getCurrentUser();
      const authorInp = document.getElementById('review-author');
      if (authorInp && currentUser) {
        authorInp.value = currentUser.name;
      }

      const picker = createStarPicker(document.getElementById('review-star-picker'), 0);

      // Optional photo uploads
      const fileInp = document.getElementById('review-photos-input');
      const previewsWrap = document.getElementById('review-photo-previews');
      const renderPreviews = () => {
        if (!previewsWrap) return;
        previewsWrap.innerHTML = uploadedPhotos.map((src, i) => `
          <div class="upload-preview-item">
            <img src="${src}" alt="Upload preview">
            <button type="button" class="upload-remove-btn" data-remove-upload="${i}" aria-label="Remove image">&times;</button>
          </div>
        `).join('');
        previewsWrap.querySelectorAll('[data-remove-upload]').forEach(b => {
          b.addEventListener('click', () => {
            uploadedPhotos.splice(Number(b.dataset.removeUpload), 1);
            renderPreviews();
          });
        });
      };

      fileInp?.addEventListener('change', async () => {
        const files = Array.from(fileInp.files || []).slice(0, 3 - uploadedPhotos.length);
        for (const f of files) {
          if (!f.type.startsWith('image/')) continue;
          try {
            const dataUrl = await compressImage(f);
            uploadedPhotos.push(dataUrl);
          } catch {
            Spotly.showToast('Could not process one of the selected images.', 'error');
          }
        }
        fileInp.value = '';
        renderPreviews();
      });

      const form = document.getElementById('review-form');
      form?.addEventListener('submit', e => {
        e.preventDefault();
        const alertEl = document.getElementById('review-form-alert');
        alertEl.className = 'alert';

        const rating = picker.getValue();
        const author = (authorInp?.value || '').trim();
        const title = document.getElementById('review-title').value.trim();
        const text = document.getElementById('review-comment').value.trim();
        const visitDate = document.getElementById('review-visit-date')?.value || '';

        if (!rating) {
          alertEl.className = 'alert alert-error visible';
          alertEl.textContent = 'Please select a star rating between 1 and 5.';
          return;
        }
        if (author.length < 2) {
          alertEl.className = 'alert alert-error visible';
          alertEl.textContent = 'Please enter your name.';
          return;
        }
        if (title.length < 3) {
          alertEl.className = 'alert alert-error visible';
          alertEl.textContent = 'Please add a short headline for your review.';
          return;
        }
        if (text.length < 15) {
          alertEl.className = 'alert alert-error visible';
          alertEl.textContent = 'Please write at least 15 characters describing your experience.';
          return;
        }

        const user = Spotly.getCurrentUser();
        const newReview = {
          id: 'r-' + Date.now(),
          businessId,
          userId: user ? user.id : 'guest-' + Date.now(),
          author,
          rating,
          title,
          text,
          visitDate,
          createdAt: new Date().toISOString(),
          helpful: 0,
          status: 'approved',
          photos: [...uploadedPhotos]
        };

        const all = Spotly.getAllReviewsRaw();
        all.unshift(newReview);
        Spotly.saveReviews(all);

        // Reset form
        form.reset();
        if (user && authorInp) authorInp.value = user.name;
        picker.setValue(0);
        uploadedPhotos = [];
        renderPreviews();

        alertEl.className = 'alert alert-success visible';
        alertEl.textContent = 'Thank you! Your review has been published and ratings have been updated.';
        Spotly.showToast('Review submitted!', 'success');
        filterStar = 0;
        refreshAll();
      });
    }

    refreshAll();
  }

  /* ------------------------------------------------------------------------
     Admin Dashboard (admin.html) — Review Moderation & Category Management
     ------------------------------------------------------------------------ */
  function initAdminPage() {
    let modFilter = 'all';

    const renderMetrics = () => {
      const revs = Spotly.getAllReviewsRaw();
      const flagged = revs.filter(r => r.status === 'flagged').length;
      const cats = Spotly.getCategories().length;
      const el = document.getElementById('admin-metrics');
      if (!el) return;
      el.innerHTML = `
        <div class="metric-card"><span>Total Businesses</span><strong>${Spotly.BUSINESSES.length}</strong></div>
        <div class="metric-card"><span>Total Reviews</span><strong>${revs.length}</strong></div>
        <div class="metric-card"><span>Flagged for Review</span><strong style="color:var(--red);">${flagged}</strong></div>
        <div class="metric-card"><span>Active Categories</span><strong>${cats}</strong></div>
      `;
    };

    const renderModerationTable = () => {
      const tbody = document.getElementById('moderation-tbody');
      if (!tbody) return;
      let revs = [...Spotly.getAllReviewsRaw()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      if (modFilter === 'approved') revs = revs.filter(r => r.status !== 'flagged');
      if (modFilter === 'flagged') revs = revs.filter(r => r.status === 'flagged');

      if (!revs.length) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:32px;">No reviews match this filter.</td></tr>`;
        return;
      }

      tbody.innerHTML = revs.map(r => {
        const biz = Spotly.getBusinessById(r.businessId);
        const isFlagged = r.status === 'flagged';
        return `
          <tr>
            <td><strong>${biz ? Spotly.escapeHTML(biz.name) : r.businessId}</strong></td>
            <td>${Spotly.escapeHTML(r.author)}<br><span style="font-size:12px;color:var(--text-muted);">${Spotly.formatDate(r.createdAt)}</span></td>
            <td>${Spotly.renderStars(r.rating, 'sm')}</td>
            <td style="max-width:300px;"><strong>${Spotly.escapeHTML(r.title)}</strong><br><span style="color:var(--text-secondary);font-size:13px;">${Spotly.escapeHTML(r.text.slice(0, 120))}${r.text.length > 120 ? '…' : ''}</span></td>
            <td><span class="badge ${isFlagged ? 'badge-amber' : 'badge-open'}">${isFlagged ? 'Flagged' : 'Approved'}</span></td>
            <td>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${isFlagged
                  ? `<button type="button" class="btn btn-outline btn-sm" data-mod-approve="${r.id}">Approve</button>`
                  : `<button type="button" class="btn btn-outline btn-sm" data-mod-flag="${r.id}">Flag</button>`}
                <button type="button" class="btn btn-danger btn-sm" data-mod-del="${r.id}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('[data-mod-approve]').forEach(btn => {
        btn.addEventListener('click', () => {
          const all = Spotly.getAllReviewsRaw();
          const t = all.find(x => x.id === btn.dataset.modApprove);
          if (t) t.status = 'approved';
          Spotly.saveReviews(all);
          Spotly.showToast('Review approved!', 'success');
          renderMetrics();
          renderModerationTable();
        });
      });

      tbody.querySelectorAll('[data-mod-flag]').forEach(btn => {
        btn.addEventListener('click', () => {
          const all = Spotly.getAllReviewsRaw();
          const t = all.find(x => x.id === btn.dataset.modFlag);
          if (t) t.status = 'flagged';
          Spotly.saveReviews(all);
          Spotly.showToast('Review flagged for moderation.');
          renderMetrics();
          renderModerationTable();
        });
      });

      tbody.querySelectorAll('[data-mod-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          confirmDeleteReview(btn.dataset.modDel, () => {
            renderMetrics();
            renderModerationTable();
          });
        });
      });
    };

    const renderCategoriesTable = () => {
      const tbody = document.getElementById('categories-tbody');
      if (!tbody) return;
      const cats = Spotly.getCategories();
      const allBiz = Spotly.BUSINESSES;

      tbody.innerHTML = cats.map(c => {
        const count = allBiz.filter(b => b.categoryId === c.id).length;
        return `
          <tr>
            <td><div style="display:flex;align-items:center;gap:10px;"><span class="category-icon" style="width:36px;height:36px;margin:0;border-radius:10px;">${Spotly.getCategoryIcon(c.icon)}</span><strong>${Spotly.escapeHTML(c.name)}</strong></div></td>
            <td><code style="background:var(--bg-subtle);padding:2px 7px;border-radius:4px;font-size:12.5px;">${Spotly.escapeHTML(c.id)}</code></td>
            <td style="color:var(--text-secondary);">${Spotly.escapeHTML(c.description || '')}</td>
            <td>${count}</td>
            <td>
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn btn-outline btn-sm" data-cat-edit="${Spotly.escapeHTML(c.id)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-cat-del="${Spotly.escapeHTML(c.id)}" ${count > 0 ? 'title="Cannot delete category with active listings"' : ''}>Remove</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('[data-cat-edit]').forEach(btn => {
        btn.addEventListener('click', () => {
          const catsList = Spotly.getCategories();
          const cat = catsList.find(x => x.id === btn.dataset.catEdit);
          if (!cat) return;
          Spotly.openModal('Edit Category', `
            <form id="edit-cat-form">
              <div class="form-group">
                <label for="edit-cat-name">Category Name</label>
                <input type="text" id="edit-cat-name" class="form-control" value="${Spotly.escapeHTML(cat.name)}" required>
              </div>
              <div class="form-group">
                <label for="edit-cat-desc">Description</label>
                <textarea id="edit-cat-desc" class="form-control" style="min-height:80px;">${Spotly.escapeHTML(cat.description || '')}</textarea>
              </div>
              <div style="display:flex;justify-content:flex-end;gap:10px;">
                <button type="button" class="btn btn-outline" id="cat-cancel">Cancel</button>
                <button type="submit" class="btn btn-primary">Save</button>
              </div>
            </form>
          `, modal => {
            modal.querySelector('#cat-cancel').addEventListener('click', Spotly.closeModal);
            modal.querySelector('#edit-cat-form').addEventListener('submit', e => {
              e.preventDefault();
              cat.name = modal.querySelector('#edit-cat-name').value.trim() || cat.name;
              cat.description = modal.querySelector('#edit-cat-desc').value.trim();
              Spotly.saveCategories(catsList);
              Spotly.closeModal();
              Spotly.showToast('Category updated!', 'success');
              renderCategoriesTable();
            });
          });
        });
      });

      tbody.querySelectorAll('[data-cat-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.catDel;
          const used = Spotly.BUSINESSES.filter(b => b.categoryId === id).length;
          if (used > 0) {
            Spotly.showToast(`Cannot remove: ${used} businesses currently use this category.`, 'error');
            return;
          }
          const next = Spotly.getCategories().filter(x => x.id !== id);
          Spotly.saveCategories(next);
          Spotly.showToast('Category removed.');
          renderMetrics();
          renderCategoriesTable();
        });
      });
    };

    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${btn.dataset.tab}`));
      });
    });

    // Moderation filter
    document.getElementById('mod-filter-select')?.addEventListener('change', e => {
      modFilter = e.target.value;
      renderModerationTable();
    });

    // Add category form
    document.getElementById('add-category-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const nameInp = document.getElementById('new-cat-name');
      const descInp = document.getElementById('new-cat-desc');
      const iconSel = document.getElementById('new-cat-icon');
      const name = nameInp.value.trim();
      if (name.length < 2) {
        Spotly.showToast('Please enter a valid category name.', 'error');
        return;
      }
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const cats = Spotly.getCategories();
      if (cats.some(c => c.id === slug)) {
        Spotly.showToast('That category already exists.', 'error');
        return;
      }
      cats.push({ id: slug, name, icon: iconSel.value || 'tag', description: descInp.value.trim() });
      Spotly.saveCategories(cats);
      e.target.reset();
      Spotly.showToast(`Category "${name}" added!`, 'success');
      renderMetrics();
      renderCategoriesTable();
    });

    renderMetrics();
    renderModerationTable();
    renderCategoriesTable();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.page === 'admin') {
      initAdminPage();
    }
  });

  return {
    initBusinessReviews,
    openEditReviewModal,
    confirmDeleteReview
  };
})();
