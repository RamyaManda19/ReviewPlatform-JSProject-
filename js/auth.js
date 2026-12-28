/* ==========================================================================
   Spotly — Authentication & User Profile Dashboard (auth.js)
   Handles Login, Registration + Profile Creation, Validation & Profile Mgmt
   ========================================================================== */

(function () {
  'use strict';

  const AVATAR_COLORS = ['#d32323', '#1d4ed8', '#057a55', '#7c3aed', '#b45309', '#0f766e'];

  function showAlert(id, message, type = 'error') {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = `alert alert-${type} visible`;
    el.textContent = message;
  }

  function hideAlert(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = 'alert';
    el.textContent = '';
  }

  function setFieldError(inputId, msg) {
    const inp = document.getElementById(inputId);
    const err = document.getElementById(`${inputId}-error`);
    if (inp) inp.classList.toggle('is-invalid', Boolean(msg));
    if (err) {
      err.textContent = msg || '';
      err.classList.toggle('visible', Boolean(msg));
    }
  }

  function bindPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.togglePassword);
        if (!target) return;
        const show = target.type === 'password';
        target.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Hide' : 'Show';
      });
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ------------------------------------------------------------------------
     Login Page
     ------------------------------------------------------------------------ */
  function initLoginPage() {
    bindPasswordToggles();

    // Quick demo fill buttons
    document.getElementById('fill-demo-user')?.addEventListener('click', () => {
      document.getElementById('login-email').value = 'alex@spotly.demo';
      document.getElementById('login-password').value = 'demo1234';
      hideAlert('login-alert');
      Spotly.showToast('Demo user credentials filled!');
    });

    document.getElementById('fill-demo-admin')?.addEventListener('click', () => {
      document.getElementById('login-email').value = 'admin@spotly.demo';
      document.getElementById('login-password').value = 'admin1234';
      hideAlert('login-alert');
      Spotly.showToast('Demo admin credentials filled!');
    });

    const form = document.getElementById('login-form');
    if (!form) return;

    form.addEventListener('submit', e => {
      e.preventDefault();
      hideAlert('login-alert');
      setFieldError('login-email', '');
      setFieldError('login-password', '');

      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const password = document.getElementById('login-password').value;

      let valid = true;
      if (!email || !isValidEmail(email)) {
        setFieldError('login-email', 'Please enter a valid email address.');
        valid = false;
      }
      if (!password || password.length < 4) {
        setFieldError('login-password', 'Please enter your password.');
        valid = false;
      }
      if (!valid) return;

      const user = Spotly.getUsers().find(u => u.email.toLowerCase() === email && u.password === password);
      if (!user) {
        showAlert('login-alert', 'Invalid email or password. Try one of the demo accounts below.');
        return;
      }

      Spotly.setSession(user.id);
      Spotly.showToast(`Welcome back, ${user.name.split(' ')[0]}!`, 'success');
      const params = new URLSearchParams(window.location.search);
      const next = params.get('next');
      setTimeout(() => {
        if (next) window.location.href = next;
        else if (user.role === 'admin') window.location.href = 'admin.html';
        else window.location.href = 'profile.html';
      }, 450);
    });
  }

  /* ------------------------------------------------------------------------
     Registration + Create Profile Page
     ------------------------------------------------------------------------ */
  function initRegisterPage() {
    bindPasswordToggles();

    const favCatSel = document.getElementById('reg-category');
    if (favCatSel) {
      favCatSel.innerHTML = Spotly.getCategories()
        .map(c => `<option value="${Spotly.escapeHTML(c.id)}">${Spotly.escapeHTML(c.name)}</option>`)
        .join('');
    }

    const form = document.getElementById('register-form');
    if (!form) return;

    form.addEventListener('submit', e => {
      e.preventDefault();
      hideAlert('register-alert');
      ['reg-name', 'reg-email', 'reg-city', 'reg-password', 'reg-confirm'].forEach(id => setFieldError(id, ''));

      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const city = document.getElementById('reg-city').value.trim();
      const favoriteCategory = document.getElementById('reg-category')?.value || 'restaurants';
      const bio = document.getElementById('reg-bio')?.value.trim() || '';
      const password = document.getElementById('reg-password').value;
      const confirm = document.getElementById('reg-confirm').value;

      let valid = true;
      if (name.length < 2) {
        setFieldError('reg-name', 'Please enter your full name (at least 2 characters).');
        valid = false;
      }
      if (!email || !isValidEmail(email)) {
        setFieldError('reg-email', 'Please enter a valid email address.');
        valid = false;
      }
      if (city.length < 2) {
        setFieldError('reg-city', 'Please enter your city or neighborhood.');
        valid = false;
      }
      if (password.length < 6) {
        setFieldError('reg-password', 'Password must be at least 6 characters.');
        valid = false;
      }
      if (password !== confirm) {
        setFieldError('reg-confirm', 'Passwords do not match.');
        valid = false;
      }
      if (!valid) return;

      const users = Spotly.getUsers();
      if (users.some(u => u.email.toLowerCase() === email)) {
        showAlert('register-alert', 'An account with this email already exists. Try logging in instead.');
        return;
      }

      const newUser = {
        id: 'u-' + Date.now(),
        name,
        email,
        password,
        city,
        favoriteCategory,
        bio: bio || 'Local explorer sharing honest neighborhood reviews.',
        role: 'user',
        joinedAt: new Date().toISOString().slice(0, 10),
        color: AVATAR_COLORS[users.length % AVATAR_COLORS.length]
      };

      users.push(newUser);
      Spotly.saveUsers(users);
      Spotly.setSession(newUser.id);
      Spotly.showToast('Account & profile created! Welcome to Spotly.', 'success');
      setTimeout(() => {
        window.location.href = 'profile.html';
      }, 500);
    });
  }

  /* ------------------------------------------------------------------------
     User Dashboard / Profile Page (profile.html)
     ------------------------------------------------------------------------ */
  function initProfilePage() {
    const user = Spotly.getCurrentUser();
    const guestWrap = document.getElementById('profile-guest');
    const authWrap = document.getElementById('profile-authenticated');

    if (!user) {
      if (guestWrap) guestWrap.style.display = 'block';
      if (authWrap) authWrap.style.display = 'none';
      // Still let guests preview saved favorites on the guest screen!
      const guestFavGrid = document.getElementById('guest-favorites-grid');
      if (guestFavGrid) {
        const favIds = Spotly.getFavorites();
        const favBiz = Spotly.getBusinessesWithStats().filter(b => favIds.includes(b.id));
        if (favBiz.length) {
          guestFavGrid.innerHTML = favBiz.map(b => Spotly.createBusinessCardHTML(b, 'grid')).join('');
          Spotly.bindFavoriteButtons(guestFavGrid);
        } else {
          guestFavGrid.innerHTML = `<p style="color:var(--text-muted);grid-column:1/-1;">No favorites saved yet. Explore local spots and tap the heart icon!</p>`;
        }
      }
      return;
    }

    if (guestWrap) guestWrap.style.display = 'none';
    if (authWrap) authWrap.style.display = 'block';

    // Tab switching
    const params = new URLSearchParams(window.location.search);
    const initialTab = ['reviews', 'favorites', 'settings'].includes(params.get('tab')) ? params.get('tab') : 'reviews';

    const activateTab = tabName => {
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
      });
      document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.toggle('active', panel.id === `tab-${tabName}`);
      });
    };

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => activateTab(btn.dataset.tab));
    });
    activateTab(initialTab);

    const renderProfileHeader = current => {
      const myRevs = Spotly.getAllReviewsRaw().filter(r => r.userId === current.id);
      const favCount = Spotly.getFavorites().length;
      const helpfulSum = myRevs.reduce((acc, r) => acc + (r.helpful || 0), 0);
      const head = document.getElementById('profile-header');
      if (!head) return;
      head.innerHTML = `
        <div class="profile-identity">
          <span class="avatar avatar-lg" style="background:${Spotly.escapeHTML(current.color || '#d32323')}">${Spotly.escapeHTML(Spotly.getInitials(current.name))}</span>
          <div>
            <h1>${Spotly.escapeHTML(current.name)} ${current.role === 'admin' ? '<span class="badge badge-blue">Admin</span>' : ''}</h1>
            <p>${Spotly.escapeHTML(current.city || 'Explorer')} &middot; Joined ${Spotly.formatDate(current.joinedAt)}</p>
            <p style="margin-top:4px;color:var(--text-secondary);max-width:520px;">${Spotly.escapeHTML(current.bio || '')}</p>
          </div>
        </div>
        <div class="profile-stats">
          <div class="profile-stat"><strong>${myRevs.length}</strong><span>Reviews</span></div>
          <div class="profile-stat"><strong>${favCount}</strong><span>Favorites</span></div>
          <div class="profile-stat"><strong>${helpfulSum}</strong><span>Helpful</span></div>
        </div>
      `;
    };

    const renderMyReviews = () => {
      const wrap = document.getElementById('profile-reviews-list');
      if (!wrap) return;
      const myRevs = Spotly.getAllReviewsRaw()
        .filter(r => r.userId === user.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      if (!myRevs.length) {
        wrap.innerHTML = `
          <div class="empty-state">
            <h3>You haven't written any reviews yet</h3>
            <p>Share your experience at a favorite cafe, restaurant, or local service to help the community.</p>
            <a href="search.html" class="btn btn-primary">Find a Place to Review</a>
          </div>
        `;
        return;
      }

      wrap.innerHTML = `<div class="review-list">${myRevs.map(r => {
        const biz = Spotly.getBusinessById(r.businessId);
        return `
          <article class="review-card">
            <div class="review-card-head">
              <div>
                <a href="business.html?id=${encodeURIComponent(r.businessId)}" style="font-size:17px;font-weight:700;color:var(--red);">
                  ${biz ? Spotly.escapeHTML(biz.name) : 'Local Business'}
                </a>
                <div class="review-rating-row" style="margin-top:6px;">
                  ${Spotly.renderStars(r.rating, 'sm')}
                  <span>${Spotly.formatDate(r.createdAt)}</span>
                  ${r.status === 'flagged' ? '<span class="badge badge-amber">Under Moderation</span>' : ''}
                </div>
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-outline btn-sm" data-edit-review="${Spotly.escapeHTML(r.id)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-delete-review="${Spotly.escapeHTML(r.id)}">Delete</button>
              </div>
            </div>
            <h4 class="review-title">${Spotly.escapeHTML(r.title)}</h4>
            <p class="review-body">${Spotly.escapeHTML(r.text)}</p>
            ${r.photos?.length ? `<div class="review-photos">${r.photos.map(p => `<img src="${p}" class="review-photo-thumb" alt="Review photo">`).join('')}</div>` : ''}
          </article>
        `;
      }).join('')}</div>`;

      wrap.querySelectorAll('[data-edit-review]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.SpotlyReviews?.openEditReviewModal(btn.dataset.editReview, () => {
            renderMyReviews();
            renderProfileHeader(Spotly.getCurrentUser());
          });
        });
      });

      wrap.querySelectorAll('[data-delete-review]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.SpotlyReviews?.confirmDeleteReview(btn.dataset.deleteReview, () => {
            renderMyReviews();
            renderProfileHeader(Spotly.getCurrentUser());
          });
        });
      });
    };

    const renderFavorites = () => {
      const wrap = document.getElementById('profile-favorites-grid');
      if (!wrap) return;
      const favIds = Spotly.getFavorites();
      const favBiz = Spotly.getBusinessesWithStats().filter(b => favIds.includes(b.id));
      if (!favBiz.length) {
        wrap.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1;">
            <h3>No saved favorites yet</h3>
            <p>Tap the heart icon on any restaurant, boutique, or spa to bookmark it here.</p>
            <a href="search.html" class="btn btn-primary">Explore Businesses</a>
          </div>
        `;
        return;
      }
      wrap.innerHTML = favBiz.map(b => Spotly.createBusinessCardHTML(b, 'grid')).join('');
      Spotly.bindFavoriteButtons(wrap);
      // Re-render list when user unhearts inside profile favorites tab
      wrap.querySelectorAll('[data-toggle-fav]').forEach(btn => {
        btn.addEventListener('click', () => {
          setTimeout(() => {
            renderFavorites();
            renderProfileHeader(Spotly.getCurrentUser());
          }, 80);
        });
      });
    };

    // Edit Profile Form
    const initSettingsForm = () => {
      const nameInp = document.getElementById('prof-name');
      const cityInp = document.getElementById('prof-city');
      const catSel = document.getElementById('prof-category');
      const bioInp = document.getElementById('prof-bio');
      if (catSel) {
        catSel.innerHTML = Spotly.getCategories()
          .map(c => `<option value="${Spotly.escapeHTML(c.id)}">${Spotly.escapeHTML(c.name)}</option>`)
          .join('');
      }
      if (nameInp) nameInp.value = user.name;
      if (cityInp) cityInp.value = user.city || '';
      if (catSel) catSel.value = user.favoriteCategory || 'restaurants';
      if (bioInp) bioInp.value = user.bio || '';

      document.getElementById('profile-settings-form')?.addEventListener('submit', e => {
        e.preventDefault();
        hideAlert('profile-alert');
        const newName = nameInp.value.trim();
        const newCity = cityInp.value.trim();
        if (newName.length < 2) {
          showAlert('profile-alert', 'Display name must be at least 2 characters.');
          return;
        }
        const users = Spotly.getUsers();
        const target = users.find(u => u.id === user.id);
        if (target) {
          target.name = newName;
          target.city = newCity || target.city;
          target.favoriteCategory = catSel.value;
          target.bio = bioInp.value.trim();
          Spotly.saveUsers(users);
          // Sync author name on existing reviews by this user
          const revs = Spotly.getAllReviewsRaw();
          revs.forEach(r => { if (r.userId === user.id) r.author = newName; });
          Spotly.saveReviews(revs);
          renderProfileHeader(target);
          renderMyReviews();
          Spotly.renderHeader();
          showAlert('profile-alert', 'Your profile changes have been saved.', 'success');
          Spotly.showToast('Profile updated!', 'success');
        }
      });
    };

    renderProfileHeader(user);
    renderMyReviews();
    renderFavorites();
    initSettingsForm();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'login') initLoginPage();
    if (page === 'register') initRegisterPage();
    if (page === 'profile') initProfilePage();
  });
})();
