/* ==========================================================================
   Lola Ardelia — Personal Digital CV · script.js
   Vanilla ES6+. No dependencies.
   ========================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => reduceMotionQuery.matches;

  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, val) { try { localStorage.setItem(key, val); } catch { /* storage unavailable */ } }
  };

  const STRINGS = {
    id: {
      copied: 'Email berhasil disalin ke clipboard',
      copyFail: 'Gagal menyalin — silakan salin secara manual',
      copyDone: 'Tersalin!',
      filterAll: 'Menampilkan semua proyek',
      filterShow: (n, label) => `Menampilkan ${n} proyek: ${label}`,
      pos: (i, n) => `${i} / ${n}`,
      menuOpen: 'Buka menu',
      menuClose: 'Tutup menu',
      themeSet: (t) => `Mode ${t} aktif`,
      themeNames: { light: 'Terang', dark: 'Gelap', midnight: 'Midnight' },
      preview: 'Lihat sertifikat',
      certK: 'Pratinjau Sertifikat'
    },
    en: {
      copied: 'Email copied to clipboard',
      copyFail: 'Copy failed — please copy it manually',
      copyDone: 'Copied!',
      filterAll: 'Showing all projects',
      filterShow: (n, label) => `Showing ${n} project${n === 1 ? '' : 's'}: ${label}`,
      pos: (i, n) => `${i} / ${n}`,
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      themeSet: (t) => `${t} mode on`,
      themeNames: { light: 'Light', dark: 'Dark', midnight: 'Midnight' },
      preview: 'View certificate',
      certK: 'Certificate Preview'
    }
  };
  const lang = () => (root.dataset.lang === 'en' ? 'en' : 'id');
  const t = (key) => STRINGS[lang()][key];

  /* ------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------ */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(message, icon = 'i-check') {
    if (!toastEl) return;
    toastEl.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#${icon}"/></svg><span></span>`;
    toastEl.querySelector('span').textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
  }

  /* ------------------------------------------------------------------
     Language (ID / EN)
     ------------------------------------------------------------------ */
  const langToggle = $('#lang-toggle');

  function applyI18nAttrs() {
    const l = lang();
    $$('[data-i18n-attrs]').forEach((el) => {
      el.dataset.i18nAttrs.split(',').map((s) => s.trim()).forEach((attr) => {
        const val = el.getAttribute(`data-${attr}-${l}`);
        if (val !== null) el.setAttribute(attr, val);
      });
    });
    $$('.theme-switch__btn').forEach((btn) => btn.setAttribute('data-tip-current', btn.dataset[l === 'en' ? 'tipEn' : 'tipId']));
    $$('.media[data-src] img').forEach((img) => {
      const fig = img.closest('.media');
      img.alt = fig.dataset[l === 'en' ? 'altEn' : 'altId'] || '';
    });
    $$('.row__preview .label').forEach((s) => { s.textContent = t('preview'); });
    updateMenuLabel();
  }

  function setLang(next, persist = true) {
    root.dataset.lang = next;
    root.setAttribute('lang', next);
    if (persist) store.set('cv-lang', next);
    applyI18nAttrs();
    requestAnimationFrame(moveIndicator);
    if (dialog && dialog.open) updateModalPos();
  }

  langToggle?.addEventListener('click', () => setLang(lang() === 'id' ? 'en' : 'id'));

  /* ------------------------------------------------------------------
     Theme (light / dark / midnight)
     ------------------------------------------------------------------ */
  const THEMES = ['light', 'dark', 'midnight'];
  const THEME_COLORS = { light: '#EAEFEF', dark: '#333446', midnight: '#161826' };
  const themeBtns = $$('.theme-switch__btn');
  const metaTheme = $('#meta-theme-color');

  function syncThemeUI(theme) {
    themeBtns.forEach((btn) => {
      const on = btn.dataset.themeValue === theme;
      btn.setAttribute('aria-checked', String(on));
      btn.tabIndex = on ? 0 : -1;
    });
    metaTheme?.setAttribute('content', THEME_COLORS[theme]);
  }

  function setTheme(theme, { persist = true, announce = false } = {}) {
    if (!THEMES.includes(theme)) theme = 'light';
    root.dataset.theme = theme;
    if (persist) store.set('cv-theme', theme);
    syncThemeUI(theme);
    network?.refreshColors();
    if (announce) toast(STRINGS[lang()].themeSet(STRINGS[lang()].themeNames[theme]), theme === 'light' ? 'i-sun' : theme === 'dark' ? 'i-moon' : 'i-midnight');
  }

  themeBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themeValue, { announce: true }));
    btn.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % themeBtns.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + themeBtns.length) % themeBtns.length;
      if (next === null) return;
      e.preventDefault();
      themeBtns[next].focus();
      setTheme(themeBtns[next].dataset.themeValue);
    });
  });

  // Follow the OS preference live — only while the visitor hasn't picked a theme.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => {
    if (!store.get('cv-theme')) setTheme(e.matches ? 'dark' : 'light', { persist: false });
  });

  /* ------------------------------------------------------------------
     Header: scrolled state, progress bar, back-to-top, experience trace
     ------------------------------------------------------------------ */
  const header = $('.header');
  const progressBar = $('.progress__bar');
  const toTop = $('#to-top');
  const trace = $('.trace');
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header?.classList.toggle('is-scrolled', y > 12);
    if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    toTop?.classList.toggle('is-visible', y > window.innerHeight * 0.9);
    if (trace) {
      const r = trace.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (window.innerHeight * 0.6 - r.top) / r.height));
      trace.style.setProperty('--trace', `${(pct * 100).toFixed(1)}%`);
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  toTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    $('.brand')?.focus({ preventScroll: true });
  });

  /* ------------------------------------------------------------------
     Navigation: scroll-spy + sliding indicator + mobile menu
     ------------------------------------------------------------------ */
  const nav = $('#site-nav');
  const navLinks = $$('.nav__link');
  const indicator = $('.nav__indicator');
  const menuBtn = $('#menu-btn');
  let activeLink = null;

  function moveIndicator() {
    if (!indicator) return;
    if (!activeLink || window.innerWidth <= 920) { indicator.style.opacity = '0'; return; }
    const navRect = nav.getBoundingClientRect();
    const r = activeLink.getBoundingClientRect();
    const w = r.width * 0.4;
    indicator.style.width = `${w}px`;
    indicator.style.transform = `translateX(${r.left - navRect.left + (r.width - w) / 2}px)`;
    indicator.style.opacity = '1';
  }

  function setActive(id) {
    navLinks.forEach((a) => {
      const on = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('is-active', on);
      if (on) { a.setAttribute('aria-current', 'location'); activeLink = a; } else a.removeAttribute('aria-current');
    });
    if (!navLinks.some((a) => a.getAttribute('href') === `#${id}`)) activeLink = null;
    moveIndicator();
  }

  const spySections = $$('main > section[id]');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spySections.forEach((s) => spy.observe(s));
  }
  window.addEventListener('resize', () => requestAnimationFrame(moveIndicator));

  function updateMenuLabel() {
    if (!menuBtn) return;
    const open = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-label', open ? t('menuClose') : t('menuOpen'));
  }

  function setMenu(open, { focusBtn = false } = {}) {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
    updateMenuLabel();
    if (open) navLinks[0]?.focus({ preventScroll: true });
    else if (focusBtn) menuBtn.focus();
  }

  menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  navLinks.forEach((a) => a.addEventListener('click', () => { if (nav.classList.contains('is-open')) setMenu(false); }));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav?.classList.contains('is-open')) setMenu(false, { focusBtn: true });
    // Keep keyboard focus inside header while the mobile menu is open
    if (e.key === 'Tab' && nav?.classList.contains('is-open')) {
      const focusables = $$('a, button', header).filter((el) => el.offsetParent !== null);
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('click', (e) => {
    if (nav?.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
  });
  window.matchMedia('(min-width: 921px)').addEventListener?.('change', (e) => { if (e.matches) setMenu(false); });

  // Move focus to the target section after in-page navigation (keyboard & screen-reader friendly)
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);
      const target = id === 'top' ? document.body : document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
      if (id === 'top' || id === 'hero') window.scrollTo({ top: 0, behavior });
      else target.scrollIntoView({ behavior, block: 'start' });
      if (id !== 'top') {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
      history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`);
    });
  });

  /* ------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------ */
  const reveals = $$('.reveal');
  // Stagger siblings inside grids/lists
  $$('.bento, .soft, .pgrid, .langs, .channels, .ledger, .highlights, .hero__copy').forEach((group) => {
    $$(':scope > .reveal', group).forEach((el, i) => el.style.setProperty('--d', `${Math.min(i, 6) * 0.07}s`));
  });

  if ('IntersectionObserver' in window && !prefersReducedMotion()) {
    root.classList.add('reveal-ready');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ------------------------------------------------------------------
     Fiber line length (education animation travel distance)
     ------------------------------------------------------------------ */
  const fiber = $('.fiber-line');
  const setFiber = () => {
    if (!fiber) return;
    const horizontal = window.innerWidth >= 1000;
    fiber.style.setProperty('--fl', `${horizontal ? fiber.offsetWidth : fiber.offsetHeight}px`);
  };
  setFiber();
  window.addEventListener('resize', setFiber);

  /* ------------------------------------------------------------------
     Skills tabs (WAI-ARIA tabs pattern)
     ------------------------------------------------------------------ */
  const tabs = $$('#skills-tabs [role="tab"]');
  function selectTab(tab, focus = true) {
    tabs.forEach((tb) => {
      const on = tb === tab;
      tb.setAttribute('aria-selected', String(on));
      tb.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(tb.getAttribute('aria-controls'));
      if (!panel) return;
      panel.hidden = !on;
      if (on) {
        panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering');
        $$('.reveal', panel).forEach((el) => el.classList.add('is-in'));
      }
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab, false));
    tab.addEventListener('keydown', (e) => {
      const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      selectTab(tabs[(map[e.key] + tabs.length) % tabs.length]);
    });
  });
  if (tabs.length) selectTab(tabs[0], false);

  /* ------------------------------------------------------------------
     Media loader: <figure class="media" data-src="..."> → lazy <img>
     Keeps the placeholder if the src is empty or the image fails.
     ------------------------------------------------------------------ */
  function loadMedia(fig) {
    const src = (fig.dataset.src || '').trim();
    if (!src || fig.dataset.loaded) return;
    fig.dataset.loaded = '1';
    const img = new Image();
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = fig.dataset[lang() === 'en' ? 'altEn' : 'altId'] || '';
    if (fig.dataset.pos) fig.style.setProperty('--pos', fig.dataset.pos);
    img.addEventListener('load', () => fig.classList.add('has-img'));
    img.addEventListener('error', () => { img.remove(); fig.classList.remove('has-img'); });
    img.src = src;
    fig.prepend(img);
  }
  $$('.media[data-src]').forEach(loadMedia);

  /* ------------------------------------------------------------------
     Certificate previews — any ledger row with data-cert-src gets a
     working "View certificate" button. Rows without images get none.
     ------------------------------------------------------------------ */
  $$('.row[data-cert-src]').forEach((row) => {
    const src = row.dataset.certSrc.trim();
    if (!src) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--ghost btn--sm row__preview';
    btn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-image"/></svg><span class="label"></span>';
    btn.querySelector('.label').textContent = t('preview');
    btn.addEventListener('click', () => openCert(row, src, btn));
    row.querySelector('.row__main')?.append(btn);
  });

  /* ------------------------------------------------------------------
     Project filters with FLIP animation
     ------------------------------------------------------------------ */
  const filterBtns = $$('#project-filters .filter');
  const cards = $$('#project-grid .pcard');
  const filterStatus = $('#filter-status');

  function applyFilter(cat, btn) {
    filterBtns.forEach((b) => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
    const match = (c) => cat === 'all' || c.dataset.category === cat;
    const animate = !prefersReducedMotion() && 'animate' in Element.prototype;

    // FIRST
    const first = new Map(cards.filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()]));
    const leaving = cards.filter((c) => !c.hidden && !match(c));
    const finish = () => {
      leaving.forEach((c) => { c.hidden = true; c.classList.remove('is-hiding'); });
      const entering = cards.filter((c) => c.hidden && match(c));
      entering.forEach((c) => { c.hidden = false; c.classList.add('is-in'); });
      if (!animate) return;
      // LAST → INVERT → PLAY
      cards.filter((c) => !c.hidden).forEach((c) => {
        const last = c.getBoundingClientRect();
        const f = first.get(c);
        if (f && !entering.includes(c)) {
          const dx = f.left - last.left, dy = f.top - last.top;
          if (dx || dy) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22,.8,.24,1)' });
        } else if (entering.includes(c)) {
          c.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.22,.8,.24,1)' });
        }
      });
    };
    if (animate && leaving.length) {
      leaving.forEach((c) => c.classList.add('is-hiding'));
      setTimeout(finish, 220);
    } else finish();

    const n = cards.filter(match).length;
    const label = btn.textContent.replace(/\d+$/, '').trim();
    if (filterStatus) filterStatus.textContent = cat === 'all' ? t('filterAll') : STRINGS[lang()].filterShow(n, label);
  }
  filterBtns.forEach((btn) => btn.addEventListener('click', () => applyFilter(btn.dataset.filter, btn)));

  /* ------------------------------------------------------------------
     Project / certificate dialog
     ------------------------------------------------------------------ */
  const dialog = $('#project-dialog');
  const mMedia = $('#modal-media'), mCat = $('#modal-cat'), mTitle = $('#modal-title'),
        mDesc = $('#modal-desc'), mTags = $('#modal-tags'), mPos = $('#modal-pos'),
        mPrev = $('#modal-prev'), mNext = $('#modal-next');
  let currentIndex = -1;
  let certPages = [];
  let certPageIndex = 0;
  let certTitle = '';
  let returnFocus = null;
  let savedScroll = 0;

  const visibleCards = () => cards.filter((c) => !c.hidden);

  function fillProject(card) {
    dialog.classList.remove('modal--cert');
    const fig = $('.pcard__thumb', card).cloneNode(true);
    fig.className = 'media';
    fig.removeAttribute('data-loaded');
    mMedia.replaceChildren(fig);
    if (fig.dataset.src) { fig.classList.remove('has-img'); $$('img', fig).forEach((i) => i.remove()); loadMedia(fig); }
    mCat.innerHTML = $('.pcard__cat', card).innerHTML;
    mTitle.textContent = $('.pcard__title', card).textContent;
    mDesc.innerHTML = $('.pcard__desc', card).innerHTML;
    mTags.innerHTML = $('.tags', card).innerHTML;
    currentIndex = visibleCards().indexOf(card);
    updateModalPos();
  }

  function updateModalPos() {
    if (dialog.classList.contains('modal--cert')) {
      const n = certPages.length;
      mPos.textContent = n > 1 ? STRINGS[lang()].pos(certPageIndex + 1, n) : '';
      mPrev.disabled = n < 2;
      mNext.disabled = n < 2;
      return;
    }
    const list = visibleCards();
    mPos.textContent = STRINGS[lang()].pos(currentIndex + 1, list.length);
    mPrev.disabled = list.length < 2;
    mNext.disabled = list.length < 2;
  }

  function lockScroll() {
    savedScroll = window.scrollY;
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = sbw ? `${sbw}px` : '';
    document.body.classList.add('is-locked');
  }
  function unlockScroll() {
    document.body.classList.remove('is-locked');
    document.body.style.paddingRight = '';
    window.scrollTo({ top: savedScroll, behavior: 'auto' });
  }

  function openDialog(trigger) {
    returnFocus = trigger;
    lockScroll();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    $('.modal__close', dialog).focus();
  }

  function closeDialog() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    const done = () => {
      dialog.classList.remove('is-closing');
      if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
      unlockScroll();
      returnFocus?.focus({ preventScroll: true });
    };
    if (prefersReducedMotion()) return done();
    dialog.classList.add('is-closing');
    setTimeout(done, 230);
  }

  function renderCertPage() {
    const src = certPages[certPageIndex];
    const fig = document.createElement('figure');
    fig.className = 'media';
    fig.dataset.src = src;
    fig.dataset.altId = fig.dataset.altEn = certPages.length > 1 ? `${certTitle} (${certPageIndex + 1}/${certPages.length})` : certTitle;
    fig.innerHTML = '<div class="ph"><svg class="ph__art" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-badge"/></svg></div>';
    mMedia.replaceChildren(fig);
    loadMedia(fig);
    updateModalPos();
  }

  function openCert(row, src, trigger) {
    dialog.classList.add('modal--cert');
    certPages = src.split('|').map((s) => s.trim()).filter(Boolean);
    certPageIndex = 0;
    certTitle = row.querySelector('strong')?.textContent || '';
    mCat.textContent = t('certK');
    mTitle.textContent = certTitle;
    mDesc.textContent = [row.querySelector('.row__issuer')?.textContent, row.querySelector('.row__date')?.textContent].filter(Boolean).join(' · ');
    mTags.innerHTML = '';
    renderCertPage();
    openDialog(trigger);
  }

  function step(dir) {
    if (dialog.classList.contains('modal--cert')) {
      if (certPages.length < 2) return;
      certPageIndex = (certPageIndex + dir + certPages.length) % certPages.length;
      renderCertPage();
      return;
    }
    const list = visibleCards();
    if (list.length < 2) return;
    currentIndex = (currentIndex + dir + list.length) % list.length;
    fillProject(list[currentIndex]);
    returnFocus = $('.pcard__open', list[currentIndex]);
  }

  if (dialog) {
    $$('.pcard__open').forEach((btn) => {
      btn.addEventListener('click', () => { fillProject(btn.closest('.pcard')); openDialog(btn); });
    });
    $$('[data-close]', dialog).forEach((b) => b.addEventListener('click', closeDialog));
    mPrev.addEventListener('click', () => step(-1));
    mNext.addEventListener('click', () => step(1));
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(); }); // Esc
    dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(); }); // backdrop
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
  }

  /* ------------------------------------------------------------------
     Copy email
     ------------------------------------------------------------------ */
  const copyBtn = $('#copy-email');
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.append(ta); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    if (!ok) throw new Error('execCommand failed');
  }
  copyBtn?.addEventListener('click', async () => {
    try {
      await copyText(copyBtn.dataset.email);
      copyBtn.classList.add('is-copied');
      toast(t('copied'));
      setTimeout(() => copyBtn.classList.remove('is-copied'), 2200);
    } catch {
      toast(t('copyFail'), 'i-mail');
    }
  });

  /* ------------------------------------------------------------------
     Button ripple feedback
     ------------------------------------------------------------------ */
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn || prefersReducedMotion()) return;
    const r = btn.getBoundingClientRect();
    const s = Math.max(r.width, r.height);
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    btn.append(span);
    setTimeout(() => span.remove(), 650);
  });

  /* ------------------------------------------------------------------
     Hero network canvas — drifting nodes, links, travelling "packets"
     ------------------------------------------------------------------ */
  const network = (() => {
    const canvas = $('#network-canvas');
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, nodes = [], packets = [], raf = null, running = false;
    let colA = '127,140,170', colB = '51,52,70';
    const pointer = { x: -9999, y: -9999 };
    const LINK = 150;

    function refreshColors() {
      const cs = getComputedStyle(root);
      colA = cs.getPropertyValue('--node').trim() || colA;
      colB = cs.getPropertyValue('--node-2').trim() || colB;
      if (!running) draw();
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(18, Math.min(64, Math.round((w * h) / 21000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.6 + 1, hub: Math.random() < 0.12
      }));
      packets = [];
      draw();
    }

    function spawnPacket() {
      const a = nodes[(Math.random() * nodes.length) | 0];
      let best = null, bd = Infinity;
      for (const b of nodes) {
        if (b === a) continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK && d < bd && Math.random() > 0.3) { best = b; bd = d; }
      }
      if (best) packets.push({ a, b: best, t: 0, speed: 0.008 + Math.random() * 0.01 });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      // fade the area behind the text on wide screens so content stays readable
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(${colA},${(1 - d / LINK) * 0.32})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (pd < 180) {
          ctx.strokeStyle = `rgba(${colB},${(1 - pd / 180) * 0.35})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = `rgba(${n.hub ? colB : colA},${n.hub ? 0.75 : 0.6})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.hub ? n.r + 1.4 : n.r, 0, Math.PI * 2); ctx.fill();
        if (n.hub) {
          ctx.strokeStyle = `rgba(${colA},0.35)`;
          ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 6, 0, Math.PI * 2); ctx.stroke();
        }
      }
      for (const p of packets) {
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = `rgba(${colB},0.9)`;
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    function tick() {
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < -20) n.x = w + 20; if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20; if (n.y > h + 20) n.y = -20;
      }
      if (packets.length < 6 && Math.random() < 0.04) spawnPacket();
      packets = packets.filter((p) => (p.t += p.speed) < 1);
      draw();
      raf = requestAnimationFrame(tick);
    }

    function start() { if (running || prefersReducedMotion()) return; running = true; raf = requestAnimationFrame(tick); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    const hero = $('#hero');
    hero.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
      if (!running) draw();
    });
    hero.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; if (!running) draw(); });

    let resizeT;
    window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(resize, 150); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(hero);
    } else start();
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    reduceMotionQuery.addEventListener?.('change', () => (prefersReducedMotion() ? (stop(), draw()) : start()));

    refreshColors();
    resize();
    return { refreshColors };
  })();

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  syncThemeUI(root.dataset.theme || 'light');
  setLang(lang(), false);
  onScroll();
  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) setActive(target.id);
  }
})();
