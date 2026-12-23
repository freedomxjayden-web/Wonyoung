import { LANGUAGES, UI_STRINGS } from './i18n.js';
import {
  OFFICIAL_PHOTOS,
  PROFILE_FIELDS,
  PD48_ITEMS,
  CONCEPT_ERAS,
  PRECIOUS_HIGHLIGHTS,
  INDUSTRY_PRAISE,
  CUTE_THINGS,
  QUOTES,
  FANSIGN_AND_INNER,
  ARCHIVE_DATA,
  COMMUNITY_DIRECTORY
} from './data.js';

const state = {
  lang: localStorage.getItem('wonyoung_lang') || 'zh-CN',
  eraFilter: 'all',
  cuteFilter: 'all',
  archiveTab: 'fancam',
  archiveQuery: '',
  lightboxIndex: -1
};

if (!UI_STRINGS[state.lang]) state.lang = 'zh-CN';

const weiboSearchUrl = (q) => `https://s.weibo.com/weibo?q=${encodeURIComponent(q)}`;
const weiboUserUrl = (handle) => `https://s.weibo.com/user?q=${encodeURIComponent(handle)}`;
const youtubeSearchUrl = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

function t(path) {
  const dict = UI_STRINGS[state.lang] || UI_STRINGS['zh-CN'];
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : path), dict);
}

function loc(obj) {
  if (!obj) return '';
  return obj[state.lang] || obj['zh-CN'] || obj['en'] || '';
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// ============================================================================
// Renderers
// ============================================================================
function renderLangSwitcher() {
  const container = document.getElementById('langSwitcher');
  container.innerHTML = LANGUAGES.map(
    (l) => `
      <button
        type="button"
        class="lang-btn ${l.code === state.lang ? 'active' : ''}"
        data-lang="${l.code}"
        title="${l.fullName}"
        aria-pressed="${l.code === state.lang}"
      >${l.label}</button>
    `
  ).join('');
}

function applyStaticI18n() {
  const langMeta = LANGUAGES.find((l) => l.code === state.lang);
  if (langMeta) document.documentElement.lang = langMeta.htmlLang;
  document.title = t('pageTitle');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });

  const searchInput = document.getElementById('archiveSearch');
  if (searchInput) searchInput.placeholder = t('sections.archive.searchPlaceholder');
}

function renderProfile() {
  const dl = document.getElementById('profileDossier');
  dl.innerHTML = PROFILE_FIELDS.map((field) => {
    const val = escapeHtml(loc(field.value));
    const renderedVal = field.href
      ? `<a href="${field.href}" target="_blank" rel="noopener noreferrer" class="mono">${val} ↗</a>`
      : val;
    return `
      <div class="dossier-row">
        <dt>${escapeHtml(loc(field.label))}</dt>
        <dd>${renderedVal}</dd>
      </div>
    `;
  }).join('');
}

function renderEraFilters() {
  const filters = [
    { key: 'all', label: t('sections.eras.eraAll') },
    { key: '2025', label: t('sections.eras.era2025') },
    { key: '2024', label: t('sections.eras.era2024') },
    { key: 'editorial', label: t('sections.eras.eraEditorial') },
    { key: 'early', label: t('sections.eras.eraEarly') }
  ];
  const wrap = document.getElementById('eraFilterPills');
  wrap.innerHTML = filters.map(
    (f) => `
      <button type="button" class="pill-btn ${state.eraFilter === f.key ? 'active' : ''}" data-era="${f.key}">
        ${escapeHtml(f.label)}
      </button>
    `
  ).join('');
}

function renderOfficialGallery() {
  const grid = document.getElementById('officialGallery');
  const photos = state.eraFilter === 'all'
    ? OFFICIAL_PHOTOS
    : state.eraFilter === 'editorial'
      ? OFFICIAL_PHOTOS.filter((p) => p.luxury)
      : OFFICIAL_PHOTOS.filter((p) => p.era === state.eraFilter);

  grid.innerHTML = photos.map((p) => `
    <figure class="gallery-card" data-photo-id="${p.id}" tabindex="0" role="button" aria-label="${escapeHtml(loc(p.title))}">
      <div class="gallery-img-wrap">
        <img src="${p.src}" alt="${escapeHtml(loc(p.title))}" loading="lazy" />
        <span class="gallery-date-badge mono">${p.date}</span>
      </div>
      <figcaption class="gallery-card-body">
        <h4 class="gallery-card-title">${escapeHtml(loc(p.title))}</h4>
        <p class="gallery-card-caption">${escapeHtml(loc(p.caption))}</p>
      </figcaption>
    </figure>
  `).join('');
}

function renderPd48AndConcepts() {
  const pd48Grid = document.getElementById('pd48Grid');
  pd48Grid.innerHTML = PD48_ITEMS.map((item) => `
    <div class="pd48-card">
      <div>
        <div class="pd48-tag mono">${item.tag}</div>
        <div class="pd48-title">${escapeHtml(loc(item.title))}</div>
      </div>
      <div class="pd48-links">
        <a href="${weiboSearchUrl(item.query)}" target="_blank" rel="noopener noreferrer" class="mini-link">${escapeHtml(t('sections.archive.openWeibo'))} ↗</a>
        <a href="${youtubeSearchUrl(item.ytQuery)}" target="_blank" rel="noopener noreferrer" class="mini-link">YouTube ↗</a>
      </div>
    </div>
  `).join('');

  const conceptStack = document.getElementById('conceptStack');
  conceptStack.innerHTML = CONCEPT_ERAS.map((era) => `
    <article class="concept-card">
      <div class="concept-top">
        <span class="concept-era mono">${era.eraBadge}</span>
        <a href="${weiboSearchUrl(era.query)}" target="_blank" rel="noopener noreferrer" class="mini-link">${escapeHtml(t('sections.archive.openWeibo'))} ↗</a>
      </div>
      <h4 class="concept-title">${escapeHtml(loc(era.title))}</h4>
      <p class="concept-desc">${escapeHtml(loc(era.desc))}</p>
      <div class="chip-row">
        ${era.chips.map((c) => `<span class="era-chip">${escapeHtml(c)}</span>`).join('')}
      </div>
    </article>
  `).join('');
}

function renderPreciousAndCute() {
  const pGrid = document.getElementById('preciousGrid');
  pGrid.innerHTML = PRECIOUS_HIGHLIGHTS.map((item) => `
    <article class="precious-card">
      <span class="precious-icon" aria-hidden="true">${item.icon}</span>
      <h4 class="precious-title">${escapeHtml(loc(item.title))}</h4>
      <p class="precious-desc">${escapeHtml(loc(item.desc))}</p>
      <div>
        <a href="${weiboSearchUrl(item.query)}" target="_blank" rel="noopener noreferrer" class="mini-link">${escapeHtml(t('sections.archive.openWeibo'))} ↗</a>
      </div>
    </article>
  `).join('');

  const praiseGrid = document.getElementById('praiseGrid');
  praiseGrid.innerHTML = INDUSTRY_PRAISE.map((item) => `
    <a href="${weiboSearchUrl(item.query)}" target="_blank" rel="noopener noreferrer" class="praise-card">
      <span class="praise-role">${escapeHtml(loc(item.role))} ↗</span>
      <p class="praise-quote">${escapeHtml(loc(item.quote))}</p>
    </a>
  `).join('');

  const cuteFilters = [
    { key: 'all', label: t('sections.precious.filterAll') },
    { key: 'visual', label: t('sections.precious.filterVisual') },
    { key: 'charm', label: t('sections.precious.filterCharm') },
    { key: 'variety', label: t('sections.precious.filterVariety') },
    { key: 'warmth', label: t('sections.precious.filterWarmth') }
  ];
  document.getElementById('cuteFilterPills').innerHTML = cuteFilters.map(
    (f) => `
      <button type="button" class="pill-btn ${state.cuteFilter === f.key ? 'active' : ''}" data-cute="${f.key}">
        ${escapeHtml(f.label)}
      </button>
    `
  ).join('');

  const filteredCute = state.cuteFilter === 'all'
    ? CUTE_THINGS
    : CUTE_THINGS.filter((c) => c.cat === state.cuteFilter);

  document.getElementById('cuteGrid').innerHTML = filteredCute.map((item) => `
    <a href="${weiboSearchUrl(item.query)}" target="_blank" rel="noopener noreferrer" class="cute-pill-card">
      <span>${escapeHtml(loc(item.title))}</span>
      <span class="cute-arrow" aria-hidden="true">↗</span>
    </a>
  `).join('');
}

function renderQuotesAndPillars() {
  document.getElementById('quotesGrid').innerHTML = QUOTES.map((q) => `
    <article class="quote-card">
      <div>
        <div class="quote-tag mono">${q.tag}</div>
        <blockquote class="quote-text">${escapeHtml(loc(q.text))}</blockquote>
        <p class="quote-sub">${escapeHtml(loc(q.sub))}</p>
      </div>
      <div>
        <a href="${weiboSearchUrl(q.query)}" target="_blank" rel="noopener noreferrer" class="mini-link">${escapeHtml(t('sections.archive.openWeibo'))} ↗</a>
      </div>
    </article>
  `).join('');

  const renderPillarList = (id, items) => {
    document.getElementById(id).innerHTML = items.map((item) => `
      <li class="pillar-item">
        <a href="${weiboSearchUrl(item.query)}" target="_blank" rel="noopener noreferrer">
          <span>${escapeHtml(loc(item.title))}</span>
          <span class="cute-arrow" aria-hidden="true">↗</span>
        </a>
      </li>
    `).join('');
  };

  renderPillarList('fansignList', FANSIGN_AND_INNER.fansign);
  renderPillarList('innerList', FANSIGN_AND_INNER.inner);
  renderPillarList('destinyList', FANSIGN_AND_INNER.destiny);
}

function renderArchiveTabs() {
  const tabs = [
    { key: 'fancam', label: t('sections.archive.tabFancam') },
    { key: 'pd48', label: t('sections.archive.tabPd48') },
    { key: 'ig', label: t('sections.archive.tabIg') },
    { key: 'other', label: t('sections.archive.tabOther') }
  ];
  document.getElementById('archiveTabs').innerHTML = tabs.map(
    (tb) => `
      <button type="button" class="tab-btn ${state.archiveTab === tb.key ? 'active' : ''}" data-tab="${tb.key}" role="tab" aria-selected="${state.archiveTab === tb.key}">
        ${escapeHtml(tb.label)}
      </button>
    `
  ).join('');
}

function renderArchiveList() {
  const list = document.getElementById('archiveList');
  const q = state.archiveQuery.trim().toLowerCase();

  let items = ARCHIVE_DATA[state.archiveTab] || [];
  if (q) {
    // Search across all tabs when user types a query
    items = Object.values(ARCHIVE_DATA).flat().filter((item) => {
      const hay = [
        item.group,
        item.year,
        item.query,
        item.ytQuery,
        item.title['zh-CN'],
        item.title['zh-TW'],
        item.title['en'],
        item.title['ko']
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }

  if (!items.length) {
    list.innerHTML = `<div class="archive-empty">${escapeHtml(t('sections.archive.emptySearch'))}</div>`;
    return;
  }

  list.innerHTML = items.map((item) => `
    <div class="archive-item">
      <div>
        <div class="archive-item-meta">
          <span class="archive-badge mono">${escapeHtml(item.group)}</span>
          <span class="archive-year mono">${escapeHtml(item.year)}</span>
        </div>
        <h4 class="archive-item-title">${escapeHtml(loc(item.title))}</h4>
      </div>
      <div class="archive-actions">
        <a href="${weiboSearchUrl(item.query)}" target="_blank" rel="noopener noreferrer" class="mini-link">${escapeHtml(t('sections.archive.openWeibo'))} ↗</a>
        <a href="${youtubeSearchUrl(item.ytQuery)}" target="_blank" rel="noopener noreferrer" class="mini-link">${escapeHtml(t('sections.archive.openYoutube'))} ↗</a>
      </div>
    </div>
  `).join('');
}

function renderCommunity() {
  const grid = document.getElementById('communityDirectory');
  grid.innerHTML = COMMUNITY_DIRECTORY.map((cat) => `
    <article class="dir-card">
      <div class="dir-head">
        <span class="dir-icon" aria-hidden="true">${cat.icon}</span>
        <h3 class="dir-title">${escapeHtml(loc(cat.title))}</h3>
      </div>
      <ul class="dir-list">
        ${cat.items.map((item) => `
          <li class="dir-row">
            <div class="dir-info">
              <span class="dir-role">${escapeHtml(loc(item.role))}</span>
              <span class="dir-handle" title="${escapeHtml(item.handle)}">${escapeHtml(item.handle)}</span>
            </div>
            <div class="dir-btns">
              <button type="button" class="icon-pill" data-copy="${escapeHtml(item.handle)}">${escapeHtml(t('sections.community.copyHandle'))}</button>
              <a href="${weiboUserUrl(item.handle)}" target="_blank" rel="noopener noreferrer" class="icon-pill">${escapeHtml(t('sections.community.visitWeibo'))} ↗</a>
            </div>
          </li>
        `).join('')}
      </ul>
    </article>
  `).join('');
}

function renderAll() {
  renderLangSwitcher();
  applyStaticI18n();
  renderProfile();
  renderEraFilters();
  renderOfficialGallery();
  renderPd48AndConcepts();
  renderPreciousAndCute();
  renderQuotesAndPillars();
  renderArchiveTabs();
  renderArchiveList();
  renderCommunity();
  if (state.lightboxIndex >= 0) updateLightboxContent();
}

// ============================================================================
// Lightbox
// ============================================================================
const lightbox = document.getElementById('lightbox');

function openLightboxById(photoId) {
  const idx = OFFICIAL_PHOTOS.findIndex((p) => p.id === photoId);
  if (idx === -1) return;
  state.lightboxIndex = idx;
  updateLightboxContent();
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
}

function updateLightboxContent() {
  const photo = OFFICIAL_PHOTOS[state.lightboxIndex];
  if (!photo) return;
  document.getElementById('lightboxImg').src = photo.src;
  document.getElementById('lightboxImg').alt = loc(photo.title);
  document.getElementById('lightboxDate').textContent = `${photo.date} · ${String(state.lightboxIndex + 1).padStart(2, '0')} / ${String(OFFICIAL_PHOTOS.length).padStart(2, '0')}`;
  document.getElementById('lightboxTitle').textContent = loc(photo.title);
  document.getElementById('lightboxCaption').textContent = loc(photo.caption);
  document.getElementById('lightboxCredit').textContent = `${t('lightbox.source')}: ${photo.credit}`;
}

function closeLightbox() {
  lightbox.hidden = true;
  state.lightboxIndex = -1;
  document.body.style.overflow = '';
}

function stepLightbox(delta) {
  if (state.lightboxIndex < 0) return;
  state.lightboxIndex = (state.lightboxIndex + delta + OFFICIAL_PHOTOS.length) % OFFICIAL_PHOTOS.length;
  updateLightboxContent();
}

// ============================================================================
// Toast
// ============================================================================
let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}

// ============================================================================
// Event Listeners & Scroll Mechanics
// ============================================================================
function bindEvents() {
  // Language switcher
  document.getElementById('langSwitcher').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lang]');
    if (!btn) return;
    state.lang = btn.dataset.lang;
    localStorage.setItem('wonyoung_lang', state.lang);
    renderAll();
  });

  // Era gallery filter
  document.getElementById('eraFilterPills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-era]');
    if (!btn) return;
    state.eraFilter = btn.dataset.era;
    renderEraFilters();
    renderOfficialGallery();
  });

  // Cute things filter
  document.getElementById('cuteFilterPills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cute]');
    if (!btn) return;
    state.cuteFilter = btn.dataset.cute;
    renderPreciousAndCute();
  });

  // Archive tabs & search
  document.getElementById('archiveTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    state.archiveTab = btn.dataset.tab;
    state.archiveQuery = '';
    document.getElementById('archiveSearch').value = '';
    renderArchiveTabs();
    renderArchiveList();
  });

  document.getElementById('archiveSearch').addEventListener('input', (e) => {
    state.archiveQuery = e.target.value;
    renderArchiveList();
  });

  // Lightbox triggers (hero, profile, gallery)
  document.addEventListener('click', (e) => {
    const photoEl = e.target.closest('[data-photo-id]');
    if (photoEl) {
      openLightboxById(photoEl.dataset.photoId);
      return;
    }

    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      const text = copyBtn.dataset.copy;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
          showToast(`${t('sections.community.copied')}: ${text}`);
        });
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (state.lightboxIndex >= 0) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });

  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxBackdrop').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lightboxNext').addEventListener('click', () => stepLightbox(1));

  // Mobile menu
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  menuBtn.addEventListener('click', () => {
    const isOpen = !drawer.hidden;
    drawer.hidden = isOpen;
    menuBtn.setAttribute('aria-expanded', String(!isOpen));
  });
  drawer.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      drawer.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Scroll progress bar & sticky header state
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('progressBar');
  const navLinks = Array.from(document.querySelectorAll('.main-nav a'));
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = `${pct}%`;
    header.classList.toggle('scrolled', scrollTop > 20);

    let currentId = '';
    for (const sec of sections) {
      if (scrollTop >= sec.offsetTop - 160) currentId = sec.id;
    }
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`));
  }, { passive: true });

  // Reveal on scroll
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

// Init
renderAll();
bindEvents();
