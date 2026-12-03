(() => {
  'use strict';

  /* ---------- Data ---------- */
  const CATEGORY_LABELS = {
    architecture: 'Architecture',
    nature: 'Nature',
    portraits: 'Portraits',
    travel: 'Travel',
    street: 'Street Photography',
  };

  // width / height ratio used to size each tile in the masonry grid
  const SHAPE_RATIOS = {
    landscape: 3 / 2,
    portrait: 4 / 5,
    tall: 2 / 3,
    square: 1,
  };

  const unsplash = (id, width) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

  const photo = (id, title, category, shape, alt) => ({
    title,
    category,
    shape,
    alt,
    thumb: unsplash(id, 900),
    full: unsplash(id, 2000),
  });

  // Ordered so "All" mixes categories and shapes
  const PHOTOS = [
    photo('1486718448742-163732cd1544', 'Curved Facade', 'architecture', 'landscape', 'A sweeping curved white building facade against the sky'),
    photo('1470071459604-3b5ec3a7fe05', 'Morning Fog', 'nature', 'tall', 'Mist drifting through a mountain forest at sunrise'),
    photo('1494790108377-be9c29b29330', 'Quiet Gaze', 'portraits', 'portrait', 'Portrait of a woman looking calmly toward the camera'),
    photo('1449824913935-59a10b8d2000', 'Crossing Hour', 'street', 'square', 'A busy city street with pedestrians and traffic'),
    photo('1476514525535-07fb3b4ae5f1', 'Lakeside Departure', 'travel', 'landscape', 'A travel scene beside a calm lake framed by mountains'),
    photo('1441974231531-c6227db76b6e', 'Canopy Light', 'nature', 'portrait', 'Sunlight breaking through tall trees in a green forest'),
    photo('1487958449943-2429e8be8625', 'Concrete Study', 'architecture', 'square', 'Modern architecture with strong geometric lines'),
    photo('1507003211169-0a1dd7228f2d', 'Weathered Profile', 'portraits', 'tall', 'Portrait of a bearded man in natural light'),
    photo('1477959858617-67f85cf4f1df', 'Afternoon Grid', 'street', 'landscape', 'City buildings and streets seen from above in afternoon light'),
    photo('1502602898657-3e91760cbb34', 'Iron Lace', 'travel', 'tall', 'The Eiffel Tower rising above the Paris skyline'),
    photo('1506905925346-21bda4d32df4', 'High Ridge', 'nature', 'landscape', 'A rugged mountain range under a wide sky'),
    photo('1545324418-cc1a3fa10c00', 'Vertical Rhythm', 'architecture', 'portrait', 'Repeating vertical lines on a contemporary building'),
    photo('1514565131-fce0801e5785', 'After Dark', 'street', 'portrait', 'A city lit up at night with glowing lights'),
    photo('1438761681033-6461ffad8d80', 'Soft Light', 'portraits', 'portrait', 'Portrait of a smiling woman in warm daylight'),
    photo('1507525428034-b723cf961d3e', 'Shoreline', 'travel', 'square', 'A tropical beach with turquoise water and white sand'),
    photo('1469474968028-56623f02e42e', 'Golden Valley', 'nature', 'square', 'Warm sunlight spreading over a misty valley'),
    photo('1518005020951-eccb494ad742', 'Glass and Steel', 'architecture', 'landscape', 'A tall building with a reflective glass exterior'),
    photo('1480714378408-67cf0d13bc1b', 'Skyline Pause', 'street', 'tall', 'A city skyline with towers rising above the streets'),
    photo('1500648767791-00dcc994a43e', 'Direct Look', 'portraits', 'square', 'Studio style portrait of a man with a steady expression'),
    photo('1469854523086-cc02fe5d8800', 'Open Road', 'travel', 'portrait', 'A winding road leading through a scenic landscape'),
  ];

  const FALLBACK_SRC =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">' +
      '<rect width="800" height="600" fill="#e7e4da"/>' +
      '<g fill="none" stroke="#9a968a" stroke-width="2">' +
      '<rect x="300" y="200" width="200" height="150"/><circle cx="360" cy="252" r="14"/>' +
      '<path d="M300 350l60-55 45 40 35-30 60 45"/></g>' +
      '<text x="400" y="405" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#7b776c">Image unavailable</text></svg>'
    );

  /* ---------- DOM ---------- */
  const $ = (selector) => document.querySelector(selector);

  const header = $('#site-header');
  const menuToggle = $('#menu-toggle');
  const grid = $('#gallery-grid');
  const emptyState = $('#empty');
  const statusEl = $('#status');
  const headerCount = $('#header-count');
  const heroTotal = $('#hero-total');
  const searchInput = $('#search');
  const filterButtons = [...document.querySelectorAll('.filter')];
  const resetButton = $('#reset-filters');

  const lightbox = $('#lightbox');
  const lbImage = $('#lb-image');
  const lbTitle = $('#lb-title');
  const lbCategory = $('#lb-category');
  const lbCounter = $('#lb-counter');
  const lbClose = $('#lb-close');
  const lbPrev = $('#lb-prev');
  const lbNext = $('#lb-next');
  const lbFigure = $('#lb-figure');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- State ---------- */
  const state = { category: 'all', query: '' };
  let visiblePhotos = PHOTOS.slice();

  /* ---------- Helpers ---------- */
  const pad = (n) => String(n).padStart(2, '0');

  const matchesQuery = (item, query) => {
    if (!query) return true;
    const haystack = `${item.title} ${CATEGORY_LABELS[item.category]}`.toLowerCase();
    return haystack.includes(query);
  };

  const getFiltered = () => {
    const query = state.query.trim().toLowerCase();
    return PHOTOS.filter(
      (item) =>
        (state.category === 'all' || item.category === state.category) &&
        matchesQuery(item, query)
    );
  };

  function trackImage(img) {
    img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
    img.addEventListener('error', () => {
      if (img.dataset.failed) return;
      img.dataset.failed = '1';
      img.src = FALLBACK_SRC;
    }, { once: true });
  }

  /* ---------- Gallery rendering ---------- */
  function createTile(item, index) {
    const li = document.createElement('li');
    li.className = 'tile';
    li.dataset.ratio = SHAPE_RATIOS[item.shape];

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile__btn';
    button.dataset.index = index;
    button.setAttribute('aria-label', `View ${item.title}, ${CATEGORY_LABELS[item.category]}`);

    const img = new Image();
    img.alt = item.alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    trackImage(img);
    img.src = item.thumb;

    const meta = document.createElement('span');
    meta.className = 'tile__meta';

    const title = document.createElement('span');
    title.className = 'tile__title';
    title.textContent = item.title;

    const category = document.createElement('span');
    category.className = 'tile__cat';
    category.textContent = CATEGORY_LABELS[item.category];

    meta.append(title, category);
    button.append(img, meta);
    li.append(button);
    return li;
  }

  function renderGallery() {
    const fragment = document.createDocumentFragment();
    visiblePhotos.forEach((item, index) => fragment.append(createTile(item, index)));
    grid.replaceChildren(fragment);

    const isEmpty = visiblePhotos.length === 0;
    grid.hidden = isEmpty;
    emptyState.hidden = !isEmpty;

    layoutGrid();
  }

  /* Masonry: convert each tile's aspect ratio into a grid-row span */
  const ROW_UNIT = 4;
  let lastGridWidth = 0;

  function layoutGrid() {
    lastGridWidth = grid.clientWidth;
    grid.querySelectorAll('.tile').forEach((tile) => {
      const width = tile.getBoundingClientRect().width;
      if (!width) return;
      const gap = parseFloat(getComputedStyle(tile).paddingBottom) || 0;
      const height = width / Number(tile.dataset.ratio);
      const span = Math.max(1, Math.round((height + gap) / ROW_UNIT));
      tile.style.gridRowEnd = `span ${span}`;
    });
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (grid.clientWidth !== lastGridWidth) layoutGrid();
    }).observe(grid);
  } else {
    window.addEventListener('resize', layoutGrid);
  }

  /* ---------- Counts, status ---------- */
  function updateCounts() {
    const query = state.query.trim().toLowerCase();
    const matching = PHOTOS.filter((item) => matchesQuery(item, query));

    document.querySelectorAll('[data-count]').forEach((el) => {
      const key = el.dataset.count;
      el.textContent =
        key === 'all'
          ? matching.length
          : matching.filter((item) => item.category === key).length;
    });
  }

  function updateStatus() {
    const count = visiblePhotos.length;
    const noun = count === 1 ? 'photograph' : 'photographs';
    let text =
      state.category === 'all'
        ? `${count} of ${PHOTOS.length} ${noun}`
        : `${CATEGORY_LABELS[state.category]} · ${count} ${noun}`;
    if (state.query.trim()) text += ` matching “${state.query.trim()}”`;

    statusEl.textContent = text;
    headerCount.textContent = `${pad(count)} / ${pad(PHOTOS.length)}`;
  }

  /* ---------- Filtering ---------- */
  let switchTimer = null;

  function applyFilters({ animate = true } = {}) {
    const run = () => {
      visiblePhotos = getFiltered();
      renderGallery();
      updateCounts();
      updateStatus();
    };

    clearTimeout(switchTimer);

    if (!animate || reduceMotion.matches) {
      run();
      return;
    }

    grid.classList.add('is-switching');
    switchTimer = setTimeout(() => {
      run();
      requestAnimationFrame(() => grid.classList.remove('is-switching'));
    }, 180);
  }

  function setCategory(category) {
    state.category = category;
    filterButtons.forEach((btn) =>
      btn.setAttribute('aria-pressed', String(btn.dataset.category === category))
    );
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.category === state.category) return;
      setCategory(btn.dataset.category);
      applyFilters();
    });
  });

  searchInput.addEventListener('input', () => {
    state.query = searchInput.value;
    updateCounts();
    applyFilters();
  });

  resetButton.addEventListener('click', () => {
    searchInput.value = '';
    state.query = '';
    setCategory('all');
    applyFilters();
  });

  /* ---------- Lightbox ---------- */
  let currentList = [];
  let currentIndex = 0;
  let lastTrigger = null;
  let closeTimer = null;
  let loadToken = 0;

  function lockScroll() {
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--scrollbar', `${scrollbar}px`);
    document.body.classList.add('is-locked');
  }

  function unlockScroll() {
    document.body.classList.remove('is-locked');
    document.documentElement.style.removeProperty('--scrollbar');
  }

  function preload(index) {
    const item = currentList[index];
    if (item) new Image().src = item.full;
  }

  function showPhoto(index) {
    const item = currentList[index];
    if (!item) return;

    currentIndex = index;
    const token = ++loadToken;

    lbImage.classList.add('is-loading');
    lbImage.onload = () => {
      if (token === loadToken) lbImage.classList.remove('is-loading');
    };
    lbImage.onerror = () => {
      lbImage.onerror = null;
      lbImage.src = FALLBACK_SRC;
    };
    lbImage.alt = item.alt;
    lbImage.src = item.full;
    if (lbImage.complete && lbImage.naturalWidth) lbImage.classList.remove('is-loading');

    lbTitle.textContent = item.title;
    lbCategory.textContent = CATEGORY_LABELS[item.category];
    lbCounter.textContent = `${pad(index + 1)} / ${pad(currentList.length)}`;

    const single = currentList.length < 2;
    lbPrev.disabled = single;
    lbNext.disabled = single;

    const total = currentList.length;
    preload((index + 1) % total);
    preload((index - 1 + total) % total);
  }

  const step = (direction) => {
    if (currentList.length < 2) return;
    const total = currentList.length;
    showPhoto((currentIndex + direction + total) % total);
  };

  function openLightbox(index, trigger) {
    clearTimeout(closeTimer);
    // Snapshot of the *filtered* list so navigation respects the active category/search
    currentList = visiblePhotos.slice();
    lastTrigger = trigger;

    lockScroll();
    lightbox.hidden = false;
    showPhoto(index);
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    lbClose.focus({ preventScroll: true });
    document.addEventListener('keydown', onLightboxKeydown);
  }

  function closeLightbox() {
    document.removeEventListener('keydown', onLightboxKeydown);
    lightbox.classList.remove('is-open');
    unlockScroll();

    closeTimer = setTimeout(() => {
      lightbox.hidden = true;
      lbImage.removeAttribute('src');
      if (lastTrigger && document.contains(lastTrigger)) {
        lastTrigger.focus({ preventScroll: true });
      }
    }, reduceMotion.matches ? 0 : 250);
  }

  function onLightboxKeydown(event) {
    switch (event.key) {
      case 'Escape':
        closeLightbox();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        step(-1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        step(1);
        break;
      case 'Tab': {
        const focusable = [lbClose, lbPrev, lbNext].filter((el) => !el.disabled);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
        break;
      }
      default:
    }
  }

  grid.addEventListener('click', (event) => {
    const button = event.target.closest('.tile__btn');
    if (!button) return;
    openLightbox(Number(button.dataset.index), button);
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => step(-1));
  lbNext.addEventListener('click', () => step(1));

  // Click on the dark backdrop (anything that isn't the image, caption or a button) closes
  lightbox.addEventListener('click', (event) => {
    if (event.target.closest('img, button, figcaption')) return;
    closeLightbox();
  });

  // Swipe navigation on touch devices
  let touchStartX = 0;
  let touchStartY = 0;
  lbFigure.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
  }, { passive: true });
  lbFigure.addEventListener('touchend', (event) => {
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ---------- Mobile navigation ---------- */
  function setMenu(open) {
    header.classList.toggle('is-menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  menuToggle.addEventListener('click', () => {
    setMenu(!header.classList.contains('is-menu-open'));
  });

  document.querySelectorAll('#primary-nav a').forEach((link) =>
    link.addEventListener('click', () => setMenu(false))
  );

  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('is-menu-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  window.matchMedia('(min-width: 761px)').addEventListener('change', (event) => {
    if (event.matches) setMenu(false);
  });

  /* ---------- Init ---------- */
  heroTotal.textContent = PHOTOS.length;
  $('#year').textContent = new Date().getFullYear();
  applyFilters({ animate: false });
})();