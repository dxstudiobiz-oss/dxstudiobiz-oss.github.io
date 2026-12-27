/* DX STUDIO — /tools/ affiliate showcase: KO/EN switch (browser language + toggle),
   category filter, copy buttons, #slug anchor highlight, light/dark theme.
   Affiliate click events are handled by /assets/dx-affiliate.js (a[data-aff-slug]). */
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'dxstudio.lang';
  var LANGS = ['ko', 'en'];
  var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-en]'));
  nodes.forEach(function (n) { if (n.dataset.ko === undefined) n.dataset.ko = n.innerHTML; });
  var ariaNodes = Array.prototype.slice.call(document.querySelectorAll('[data-en-aria]'));
  ariaNodes.forEach(function (n) {
    if (n.dataset.koAria === undefined) n.dataset.koAria = n.getAttribute('aria-label') || '';
  });

  var META = { ko: { title: '', desc: '' }, en: { title: '', desc: '' } };
  try {
    var metaEl = document.getElementById('tp-i18n');
    if (metaEl) META = JSON.parse(metaEl.textContent);
  } catch (e) {}

  var lang = 'ko';

  function defaultCopyLabel(btn) {
    return lang === 'en' ? (btn.dataset.en || 'Copy') : (btn.dataset.ko || '복사');
  }
  function resetCopyButtons() {
    Array.prototype.forEach.call(document.querySelectorAll('.tp-copy'), function (b) {
      b.classList.remove('is-copied');
      b.textContent = defaultCopyLabel(b);
    });
  }

  function setLang(l, save) {
    if (LANGS.indexOf(l) < 0) l = 'ko';
    lang = l;
    root.lang = l;
    root.setAttribute('data-lang', l);
    if (META[l]) {
      if (META[l].title) document.title = META[l].title;
      var md = document.querySelector('meta[name="description"]');
      if (md && META[l].desc) md.setAttribute('content', META[l].desc);
    }
    nodes.forEach(function (n) { n.innerHTML = l === 'en' ? n.dataset.en : n.dataset.ko; });
    ariaNodes.forEach(function (n) {
      n.setAttribute('aria-label', l === 'en' ? (n.dataset.enAria || n.dataset.koAria) : n.dataset.koAria);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.dx-lang button[data-lang]'), function (b) {
      var on = b.getAttribute('data-lang') === l;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    resetCopyButtons();
    if (save) { try { localStorage.setItem(KEY, l); } catch (e) {} }
  }

  /* ---------- copy buttons ---------- */
  function copyFallback(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }
  function flash(btn, ok) {
    btn.textContent = ok
      ? (lang === 'en' ? (btn.dataset.copiedEn || 'Copied') : (btn.dataset.copiedKo || '복사됨'))
      : (lang === 'en' ? 'Press and hold to copy' : '길게 눌러 복사');
    btn.classList.toggle('is-copied', ok);
    if (btn._tpTimer) clearTimeout(btn._tpTimer);
    btn._tpTimer = setTimeout(function () {
      btn.classList.remove('is-copied');
      btn.textContent = defaultCopyLabel(btn);
    }, 1600);
  }
  document.addEventListener('click', function (event) {
    var btn = event.target && event.target.closest ? event.target.closest('button.tp-copy') : null;
    if (!btn) return;
    var src = document.getElementById(btn.dataset.copy || '');
    if (!src) return;
    var text = src.textContent.replace(/\u00a0/g, ' ');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { flash(btn, true); },
        function () { flash(btn, copyFallback(text)); }
      );
    } else {
      flash(btn, copyFallback(text));
    }
  });

  /* ---------- category filter ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tp-tab'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.tp-card'));
  function setFilter(f) {
    tabs.forEach(function (t) {
      var on = t.dataset.filter === f;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    cards.forEach(function (c) {
      c.hidden = !(f === 'all' || c.dataset.cat === f);
    });
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { setFilter(t.dataset.filter); });
  });

  /* ---------- #slug anchor: show the card, scroll to it and highlight ---------- */
  function focusHash(animate) {
    var id = '';
    try { id = decodeURIComponent(location.hash.replace(/^#/, '')); } catch (e) {}
    if (!id) return;
    var card = document.getElementById(id);
    if (!card || !card.classList.contains('tp-card')) return;
    if (card.hidden) setFilter('all');
    cards.forEach(function (c) { c.classList.toggle('is-target', c === card); });
    try {
      card.scrollIntoView({ behavior: animate ? 'smooth' : 'auto', block: 'start' });
    } catch (e) { card.scrollIntoView(); }
    try { card.focus({ preventScroll: true }); } catch (e) {}
  }
  window.addEventListener('hashchange', function () { focusHash(true); });

  /* ---------- light / dark theme (same storage key as the rest of the site) ---------- */
  var themeBtn = document.getElementById('themeSwitch');
  function paintTheme() {
    if (themeBtn) themeBtn.setAttribute('aria-pressed', root.dataset.dxTheme === 'dark' ? 'true' : 'false');
  }
  if (themeBtn) {
    paintTheme();
    themeBtn.addEventListener('click', function () {
      root.dataset.dxTheme = root.dataset.dxTheme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('dx-theme', root.dataset.dxTheme); } catch (e) {}
      paintTheme();
    });
  }

  /* ---------- init language: ?lang → saved choice → browser language ---------- */
  var saved = null, q = null;
  try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var initial;
  if (q === 'ko' || q === 'en') initial = q;
  else if (saved === 'ko' || saved === 'en') initial = saved;
  else initial = /^ko\b/i.test(navigator.language || 'ko') ? 'ko' : 'en';
  setLang(initial, false);
  Array.prototype.forEach.call(document.querySelectorAll('.dx-lang button[data-lang]'), function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); });
  });

  focusHash(false);
})();
