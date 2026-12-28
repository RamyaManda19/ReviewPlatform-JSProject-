/* ==========================================================================
   Spotly — Search Results Page Logic (search.js)
   Handles URL query params, live multi-criteria filtering, sorting & views
   ========================================================================== */

(function () {
  'use strict';

  const state = {
    q: '',
    loc: '',
    cat: 'all',
    minRating: 0,
    prices: [], // e.g. [1, 2]
    maxDist: 0, // 0 = any
    openNow: false,
    sort: 'recommended',
    view: localStorage.getItem(Spotly.STORAGE_KEYS.VIEW_MODE) || 'list'
  };

  function readParamsIntoState() {
    const p = new URLSearchParams(window.location.search);
    state.q = (p.get('q') || '').trim();
    state.loc = (p.get('loc') || '').trim();
    state.cat = (p.get('cat') || 'all').trim();
    state.minRating = Number(p.get('rating')) || 0;
    state.prices = p.get('price')
      ? p.get('price').split(',').map(Number).filter(Boolean)
      : [];
    state.maxDist = Number(p.get('dist')) || 0;
    state.openNow = p.get('open') === '1';
    state.sort = p.get('sort') || 'recommended';
  }

  function syncURL() {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.loc) p.set('loc', state.loc);
    if (state.cat && state.cat !== 'all') p.set('cat', state.cat);
    if (state.minRating) p.set('rating', state.minRating);
    if (state.prices.length) p.set('price', state.prices.join(','));
    if (state.maxDist) p.set('dist', state.maxDist);
    if (state.openNow) p.set('open', '1');
    if (state.sort !== 'recommended') p.set('sort', state.sort);
    const qs = p.toString();
    window.history.replaceState({}, '', qs ? `search.html?${qs}` : 'search.html');
  }

  function renderCategoryFilters() {
    const list = document.getElementById('filter-categories');
    if (!list) return;
    const allBiz = Spotly.getBusinessesWithStats();
    const cats = Spotly.getCategories();

    let html = `
      <label class="filter-option">
        <input type="radio" name="filter-cat" value="all" ${state.cat === 'all' ? 'checked' : ''}>
        <span>All Categories</span>
        <span class="count">${allBiz.length}</span>
      </label>
    `;
    cats.forEach(c => {
      const count = allBiz.filter(b => b.categoryId === c.id).length;
      html += `
        <label class="filter-option">
          <input type="radio" name="filter-cat" value="${Spotly.escapeHTML(c.id)}" ${state.cat === c.id ? 'checked' : ''}>
          <span>${Spotly.escapeHTML(c.name)}</span>
          <span class="count">${count}</span>
        </label>
      `;
    });
    list.innerHTML = html;

    list.querySelectorAll('input[name="filter-cat"]').forEach(radio => {
      radio.addEventListener('change', () => {
        state.cat = radio.value;
        applyAndRender();
      });
    });
  }

  function syncFilterUI() {
    document.querySelectorAll('input[name="filter-cat"]').forEach(r => {
      r.checked = r.value === state.cat;
    });
    document.querySelectorAll('input[name="filter-rating"]').forEach(r => {
      r.checked = Number(r.value) === state.minRating;
    });
    document.querySelectorAll('input[name="filter-dist"]').forEach(r => {
      r.checked = Number(r.value) === state.maxDist;
    });
    document.querySelectorAll('[data-price-pill]').forEach(btn => {
      const lvl = Number(btn.dataset.pricePill);
      btn.classList.toggle('active', state.prices.includes(lvl));
    });
    const openToggle = document.getElementById('filter-open-now');
    if (openToggle) openToggle.checked = state.openNow;

    const sortSel = document.getElementById('sort-select');
    if (sortSel) sortSel.value = state.sort;

    document.querySelectorAll('[data-view-btn]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.viewBtn === state.view);
    });
  }

  function filterBusinesses() {
    const query = state.q.toLowerCase();
    const loc = state.loc.toLowerCase();

    let results = Spotly.getBusinessesWithStats().filter(b => {
      if (state.cat !== 'all' && b.categoryId !== state.cat) return false;
      if (state.minRating && b.rating < state.minRating) return false;
      if (state.prices.length && !state.prices.includes(b.priceLevel)) return false;
      if (state.maxDist && b.distance > state.maxDist) return false;
      if (state.openNow && !b.isOpen) return false;

      if (query) {
        const haystack = [
          b.name,
          b.categoryName,
          b.subcategory,
          b.description,
          b.neighborhood,
          ...(b.tags || [])
        ].join(' ').toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (loc) {
        const locHay = `${b.city} ${b.neighborhood} ${b.address}`.toLowerCase();
        if (!locHay.includes(loc)) return false;
      }

      return true;
    });

    if (state.sort === 'rating') {
      results.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else if (state.sort === 'reviews') {
      results.sort((a, b) => b.reviewCount - a.reviewCount || b.rating - a.rating);
    } else if (state.sort === 'distance') {
      results.sort((a, b) => a.distance - b.distance);
    } else {
      // Recommended blend
      results.sort((a, b) => {
        const scoreA = a.rating * 1.4 + Math.min(a.reviewCount, 10) * 0.15 + (a.featured ? 0.5 : 0);
        const scoreB = b.rating * 1.4 + Math.min(b.reviewCount, 10) * 0.15 + (b.featured ? 0.5 : 0);
        return scoreB - scoreA;
      });
    }

    return results;
  }

  function renderChips() {
    const wrap = document.getElementById('active-chips');
    if (!wrap) return;
    const chips = [];

    if (state.q) {
      chips.push({ label: `"${state.q}"`, clear: () => { state.q = ''; const inp = document.querySelector('#header-search-form input[name="q"]'); if (inp) inp.value = ''; } });
    }
    if (state.loc) {
      chips.push({ label: `Near ${state.loc}`, clear: () => { state.loc = ''; const inp = document.querySelector('#header-search-form input[name="loc"]'); if (inp) inp.value = ''; } });
    }
    if (state.cat !== 'all') {
      chips.push({ label: Spotly.getCategoryById(state.cat).name, clear: () => { state.cat = 'all'; } });
    }
    if (state.minRating) {
      chips.push({ label: `${state.minRating}+ Stars`, clear: () => { state.minRating = 0; } });
    }
    if (state.prices.length) {
      chips.push({ label: `Price: ${state.prices.sort().map(p => '$'.repeat(p)).join(', ')}`, clear: () => { state.prices = []; } });
    }
    if (state.maxDist) {
      chips.push({ label: `Within ${state.maxDist} mi`, clear: () => { state.maxDist = 0; } });
    }
    if (state.openNow) {
      chips.push({ label: 'Open Now', clear: () => { state.openNow = false; } });
    }

    wrap.innerHTML = chips.map((c, idx) => `
      <span class="filter-chip">${Spotly.escapeHTML(c.label)} <button type="button" data-remove-chip="${idx}" aria-label="Remove filter">&times;</button></span>
    `).join('');

    wrap.querySelectorAll('[data-remove-chip]').forEach(btn => {
      btn.addEventListener('click', () => {
        chips[Number(btn.dataset.removeChip)].clear();
        applyAndRender();
      });
    });
  }

  function applyAndRender() {
    syncURL();
    syncFilterUI();
    renderChips();

    const results = filterBusinesses();
    const titleEl = document.getElementById('results-heading');
    const countEl = document.getElementById('results-count');
    const container = document.getElementById('results-container');

    if (titleEl) {
      if (state.q && state.loc) titleEl.textContent = `"${state.q}" near ${state.loc}`;
      else if (state.q) titleEl.textContent = `Results for "${state.q}"`;
      else if (state.cat !== 'all') titleEl.textContent = Spotly.getCategoryById(state.cat).name;
      else if (state.loc) titleEl.textContent = `Businesses near ${state.loc}`;
      else titleEl.textContent = 'Explore Local Businesses';
    }

    if (countEl) {
      countEl.textContent = `Showing ${results.length} ${results.length === 1 ? 'place' : 'places'}`;
    }

    if (!container) return;

    if (!results.length) {
      container.className = '';
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">${Spotly.ICONS.search}</div>
          <h3>No businesses match your filters</h3>
          <p>Try broadening your distance, clearing a price tier, or searching for another neighborhood like San Francisco, Oakland, Berkeley, or Austin.</p>
          <button type="button" class="btn btn-primary" id="empty-reset-btn">Reset All Filters</button>
        </div>
      `;
      container.querySelector('#empty-reset-btn')?.addEventListener('click', resetAllFilters);
      return;
    }

    container.className = state.view === 'grid' ? 'cards-grid' : 'results-list';
    container.innerHTML = results.map(b => Spotly.createBusinessCardHTML(b, state.view === 'grid' ? 'grid' : 'row')).join('');
    Spotly.bindFavoriteButtons(container);
  }

  function resetAllFilters() {
    state.q = '';
    state.loc = '';
    state.cat = 'all';
    state.minRating = 0;
    state.prices = [];
    state.maxDist = 0;
    state.openNow = false;
    state.sort = 'recommended';
    const qInp = document.querySelector('#header-search-form input[name="q"]');
    const lInp = document.querySelector('#header-search-form input[name="loc"]');
    if (qInp) qInp.value = '';
    if (lInp) lInp.value = '';
    applyAndRender();
  }

  function bindControls() {
    document.querySelectorAll('input[name="filter-rating"]').forEach(r => {
      r.addEventListener('change', () => {
        state.minRating = Number(r.value);
        applyAndRender();
      });
    });

    document.querySelectorAll('input[name="filter-dist"]').forEach(r => {
      r.addEventListener('change', () => {
        state.maxDist = Number(r.value);
        applyAndRender();
      });
    });

    document.querySelectorAll('[data-price-pill]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lvl = Number(btn.dataset.pricePill);
        const idx = state.prices.indexOf(lvl);
        if (idx >= 0) state.prices.splice(idx, 1);
        else state.prices.push(lvl);
        applyAndRender();
      });
    });

    document.getElementById('filter-open-now')?.addEventListener('change', e => {
      state.openNow = e.target.checked;
      applyAndRender();
    });

    document.getElementById('sort-select')?.addEventListener('change', e => {
      state.sort = e.target.value;
      applyAndRender();
    });

    document.querySelectorAll('[data-view-btn]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.viewBtn;
        localStorage.setItem(Spotly.STORAGE_KEYS.VIEW_MODE, state.view);
        applyAndRender();
      });
    });

    document.getElementById('clear-filters-btn')?.addEventListener('click', resetAllFilters);

    // Mobile filter drawer
    const sidebar = document.getElementById('filter-sidebar');
    const backdrop = document.getElementById('filter-backdrop');
    const closeDrawer = () => {
      sidebar?.classList.remove('open');
      backdrop?.classList.remove('open');
    };
    document.getElementById('mobile-filter-btn')?.addEventListener('click', () => {
      sidebar?.classList.add('open');
      backdrop?.classList.add('open');
    });
    document.getElementById('filter-close-btn')?.addEventListener('click', closeDrawer);
    backdrop?.addEventListener('click', closeDrawer);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.page !== 'search') return;
    readParamsIntoState();
    renderCategoryFilters();
    bindControls();
    applyAndRender();
  });
})();
