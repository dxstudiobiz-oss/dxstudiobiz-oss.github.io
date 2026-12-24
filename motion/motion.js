/* DX STUDIO — UI Motion (dxstudio.dev/motion/)
   Filter, search, KO/EN/JA/ZH, copy (CSS + AI porting prompt), live demo scheduler, theme. */
(function () {
  "use strict";

  var grid = document.getElementById("moGrid");
  if (!grid) return;
  var searchEl = document.getElementById("moSearch");
  var filtersEl = document.getElementById("moFilters");
  var countEl = document.getElementById("moCount");
  var resetEl = document.getElementById("moReset");
  var emptyEl = document.getElementById("moEmpty");
  var emptyResetEl = document.getElementById("moEmptyReset");
  var toastEl = document.getElementById("moToast");
  var dataEl = document.getElementById("motionData");
  var themeBtn = document.getElementById("moTheme");
  var root = document.documentElement;

  var byId = {};
  try {
    JSON.parse((dataEl && dataEl.textContent) || "[]").forEach(function (item) { byId[item.id] = item; });
  } catch (e) {}

  var PAGE = {
    ko: {
      title: "UI 모션 프리셋 100종 · CSS·AI 프롬프트 복사 — DX STUDIO",
      desc: "버튼·카드·텍스트·로딩·내비게이션·히어로·스크롤 리빌·데이터 차트 100종의 UI 모션을 실제로 움직여 보고, 정확한 duration·easing·keyframes 그대로 CSS 코드와 AI 이식 프롬프트로 1클릭 복사하세요. 의존성 0개의 순수 HTML/CSS/JS.",
      count: function (n) { return n + "종 표시 중"; },
      copied: "복사됨 ✓",
      toastPrompt: "AI 이식 프롬프트를 복사했습니다 ✓",
      toastCss: "CSS 코드를 복사했습니다 ✓",
      copyFail: "복사하지 못했습니다. 다시 시도해 주세요."
    },
    en: {
      title: "100 Live UI Motion Presets · Copy CSS & AI Prompts — DX STUDIO",
      desc: "Preview 100 live UI motion presets across buttons, cards, text, loading, navigation, hero backgrounds, scroll reveals and data charts — then copy the exact CSS and a structured AI porting prompt in one click. Zero dependencies, pure HTML/CSS/JS.",
      count: function (n) { return n + (n === 1 ? " preset" : " presets"); },
      copied: "Copied ✓",
      toastPrompt: "AI porting prompt copied ✓",
      toastCss: "CSS code copied ✓",
      copyFail: "Could not copy. Please try again."
    },
    ja: {
      title: "UIモーション100種・ライブプリセット｜CSS・AIプロンプトをコピー — DX STUDIO",
      desc: "ボタン・カード・テキスト・ローディング・ナビゲーション・ヒーロー・スクロールリビール・データチャートまで100種のUIモーションを実際に動かし、正確なduration・easing・keyframesのままCSSコードとAI移植プロンプトを1クリックでコピー。依存関係ゼロの純粋なHTML/CSS/JS。",
      count: function (n) { return n + "件を表示"; },
      copied: "コピー済み ✓",
      toastPrompt: "AI移植プロンプトをコピーしました ✓",
      toastCss: "CSSコードをコピーしました ✓",
      copyFail: "コピーできませんでした。もう一度お試しください。"
    },
    zh: {
      title: "100 款 UI 动效实时预设 · 复制 CSS 与 AI 提示词 — DX STUDIO",
      desc: "实际预览按钮、卡片、文字、加载、导航、首屏背景、滚动显现与数据图表共 100 款 UI 动效，一键复制精确的 duration·easing·keyframes CSS 代码与结构化 AI 移植提示词。零依赖，纯 HTML/CSS/JS。",
      count: function (n) { return "显示 " + n + " 款"; },
      copied: "已复制 ✓",
      toastPrompt: "已复制 AI 移植提示词 ✓",
      toastCss: "已复制 CSS 代码 ✓",
      copyFail: "复制失败，请重试。"
    }
  };

  var lang = "ko";
  var state = { cat: "all", q: "" };

  /* ── language ─────────────────────────────────────────────── */
  function pick(el, kind) {
    var v = el.getAttribute(kind + "-" + lang);
    if (v == null || v === "") v = el.getAttribute(kind + "-en");
    if (v == null || v === "") v = el.getAttribute(kind + "-ko");
    return v;
  }

  function clearToast() {
    if (!toastEl) return;
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
    toastEl.classList.remove("is-on");
    toastEl.hidden = true;
    toastEl.textContent = "";
  }

  function applyLang() {
    var l = lang;
    clearToast();
    root.lang = l;
    root.setAttribute("data-lang", l);
    var t = PAGE[l] || PAGE.ko;
    document.title = t.title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", t.desc);

    Array.prototype.forEach.call(document.querySelectorAll("[data-ko]"), function (el) {
      var v = pick(el, "data");
      if (v == null) return;
      if (el.getAttribute("data-i18n-html")) el.innerHTML = v;
      else el.textContent = v;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-ph-ko]"), function (el) {
      var v = pick(el, "data-ph");
      if (v != null) el.setAttribute("placeholder", v);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-aria-ko]"), function (el) {
      var v = pick(el, "data-aria");
      if (v != null) el.setAttribute("aria-label", v);
    });
    Array.prototype.forEach.call(document.querySelectorAll(".dx-lang button[data-lang]"), function (b) {
      var on = b.getAttribute("data-lang") === l;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    applyFilter();
    if (promoLinks && promoIn) setTimeout(paintPromo, 60);
  }

  function setLang(next) {
    if (next !== "ko" && next !== "en" && next !== "ja" && next !== "zh") next = "ko";
    lang = next;
    try { localStorage.setItem("dxstudio.lang", lang); localStorage.setItem("mp-lang", lang); } catch (e) {}
    try {
      var u = new URL(window.location.href);
      if (lang === "ko") u.searchParams.delete("lang");
      else u.searchParams.set("lang", lang);
      window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) {}
    applyLang();
  }

  (function initLang() {
    var q = "";
    try { q = String(new URLSearchParams(window.location.search).get("lang") || "").trim().toLowerCase(); } catch (e) {}
    var saved = "";
    try { saved = localStorage.getItem("dxstudio.lang") || localStorage.getItem("mp-lang") || ""; } catch (e) {}
    if (q === "ko" || q === "en" || q === "ja" || q === "zh") {
      lang = q;
      try { localStorage.setItem("dxstudio.lang", lang); localStorage.setItem("mp-lang", lang); } catch (e) {}
    } else if (saved === "en" || saved === "ja" || saved === "zh" || saved === "ko") {
      lang = saved;
    } else {
      var bl = (root.lang || "ko").slice(0, 2);
      lang = (bl === "en" || bl === "ja" || bl === "zh") ? bl : "ko";
    }
  })();

  Array.prototype.forEach.call(document.querySelectorAll(".dx-lang button[data-lang]"), function (b) {
    b.addEventListener("click", function () {
      var next = b.getAttribute("data-lang");
      if (next === lang) return;
      setLang(next);
    });
  });

  /* ── theme ────────────────────────────────────────────────── */
  function isDark() {
    if (root.dataset.dxTheme === "dark") return true;
    if (root.dataset.dxTheme === "light") return false;
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function paintTheme() {
    if (themeBtn) themeBtn.setAttribute("aria-pressed", isDark() ? "true" : "false");
  }
  if (themeBtn) {
    paintTheme();
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.dataset.dxTheme = next;
      try { localStorage.setItem("dx-theme", next); } catch (e) {}
      paintTheme();
    });
  }

  /* ── filter + search ──────────────────────────────────────── */
  var cardEls = Array.prototype.slice.call(grid.querySelectorAll(".mo-card"));

  function applyFilter() {
    var t = PAGE[lang] || PAGE.ko;
    var tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var shown = 0;
    cardEls.forEach(function (card) {
      var ok = state.cat === "all" || card.getAttribute("data-cat") === state.cat;
      if (ok && tokens.length) {
        var s = card.getAttribute("data-search") || "";
        for (var i = 0; i < tokens.length; i++) {
          if (s.indexOf(tokens[i]) === -1) { ok = false; break; }
        }
      }
      card.hidden = !ok;
      if (ok) shown++;
    });
    if (countEl) countEl.textContent = t.count(shown);
    var dirty = state.cat !== "all" || state.q.trim() !== "";
    if (resetEl) resetEl.hidden = !dirty;
    if (emptyEl) emptyEl.hidden = shown > 0;
  }

  function resetFilter() {
    state.cat = "all";
    state.q = "";
    if (searchEl) searchEl.value = "";
    Array.prototype.forEach.call(filtersEl.querySelectorAll(".mo-chipbtn"), function (b) {
      var on = b.getAttribute("data-cat") === "all";
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    applyFilter();
  }

  if (filtersEl) {
    filtersEl.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".mo-chipbtn") : null;
      if (!b) return;
      state.cat = b.getAttribute("data-cat") || "all";
      Array.prototype.forEach.call(filtersEl.querySelectorAll(".mo-chipbtn"), function (x) {
        var on = x === b;
        x.classList.toggle("is-on", on);
        x.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyFilter();
    });
  }
  if (searchEl) {
    var searchTimer = null;
    searchEl.addEventListener("input", function () {
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        state.q = searchEl.value || "";
        applyFilter();
      }, 90);
    });
  }
  if (resetEl) resetEl.addEventListener("click", resetFilter);
  if (emptyResetEl) emptyResetEl.addEventListener("click", resetFilter);

  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (!searchEl) return;
    e.preventDefault();
    searchEl.focus();
  });

  /* ── live demo scheduler ──────────────────────────────────── */
  var reduceQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(reduceQ && reduceQ.matches); }

  var cards = [];
  var cardMap = typeof WeakMap !== "undefined" ? new WeakMap() : null;

  cardEls.forEach(function (el, i) {
    var stage = el.querySelector(".mo-stage");
    if (!stage) return;
    var c = {
      el: el,
      stage: stage,
      id: el.getAttribute("data-id"),
      demo: el.getAttribute("data-demo") || "cycle",
      demoMs: Math.max(400, parseInt(el.getAttribute("data-demo-ms"), 10) || 900),
      index: i,
      visible: false,
      timer: null
    };
    cards.push(c);
    if (cardMap) cardMap.set(el, c);
  });

  function stop(c) {
    if (c.timer) { clearTimeout(c.timer); c.timer = null; }
    c.stage.classList.remove("is-demo");
  }

  function schedule(c, delay) {
    if (c.timer) { clearTimeout(c.timer); c.timer = null; }
    c.timer = setTimeout(function () {
      c.timer = null;
      if (!c.visible || document.hidden || reduced()) return;
      play(c);
    }, delay);
  }

  function play(c) {
    if (c.timer) { clearTimeout(c.timer); c.timer = null; }
    if (reduced()) { c.stage.classList.remove("is-demo"); return; }
    c.stage.classList.remove("is-demo");
    void c.stage.offsetWidth;
    c.stage.classList.add("is-demo");
    if (c.demo === "cycle") {
      c.timer = setTimeout(function () {
        c.timer = null;
        c.stage.classList.remove("is-demo");
        if (c.visible && !document.hidden && !reduced()) schedule(c, 1900 + (c.index % 4) * 170);
      }, c.demoMs);
    }
  }

  function enter(c) {
    c.visible = true;
    if (reduced()) return;
    if (c.demo === "loop") play(c);
    else schedule(c, 260 + (c.index % 5) * 160);
  }
  function leave(c) {
    c.visible = false;
    stop(c);
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var c = cardMap ? cardMap.get(en.target) : null;
        if (!c) return;
        if (en.isIntersecting) enter(c);
        else leave(c);
      });
    }, { rootMargin: "120px 0px", threshold: 0.08 });
    cards.forEach(function (c) { io.observe(c.el); });
  } else {
    cards.forEach(function (c) { enter(c); });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      cards.forEach(stop);
    } else {
      cards.forEach(function (c) {
        if (!c.visible || reduced()) return;
        if (c.demo === "loop") play(c);
        else schedule(c, 300 + (c.index % 4) * 140);
      });
    }
  });

  if (reduceQ) {
    var onReduceChange = function () {
      if (reduced()) cards.forEach(stop);
      else cards.forEach(function (c) { if (c.visible) enter(c); });
    };
    if (reduceQ.addEventListener) reduceQ.addEventListener("change", onReduceChange);
    else if (reduceQ.addListener) reduceQ.addListener(onReduceChange);
  }

  /* ── copy + replay ────────────────────────────────────────── */
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    window.requestAnimationFrame(function () { toastEl.classList.add("is-on"); });
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-on");
      toastTimer = setTimeout(function () { toastEl.hidden = true; }, 260);
    }, 2200);
  }

  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) done();
      else toast((PAGE[lang] || PAGE.ko).copyFail);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  function track(name, id) {
    try {
      if (typeof window.dxTrack === "function") window.dxTrack(name, { source: "motion", preset: id });
    } catch (e) {}
  }

  grid.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("button") : null;
    if (!btn) return;
    var card = btn.closest(".mo-card");
    if (!card) return;

    if (btn.hasAttribute("data-replay")) {
      var c = cardMap ? cardMap.get(card) : null;
      if (c && !reduced()) { stop(c); play(c); }
      return;
    }
    var kind = btn.getAttribute("data-copy");
    if (!kind) return;
    var id = card.getAttribute("data-id");
    var item = byId[id];
    if (!item) return;
    var text = kind === "prompt" ? item.prompt : item.css;
    copyText(text, function () {
      var t = PAGE[lang] || PAGE.ko;
      btn.classList.add("is-done");
      btn.textContent = t.copied;
      toast(kind === "prompt" ? t.toastPrompt : t.toastCss);
      track(kind === "prompt" ? "motion_copy_prompt" : "motion_copy_css", id);
      if (btn._t) clearTimeout(btn._t);
      btn._t = setTimeout(function () {
        btn.classList.remove("is-done");
        var v = btn.getAttribute("data-" + lang) || btn.getAttribute("data-en") || btn.getAttribute("data-ko");
        btn.textContent = v;
      }, 1500);
    });
  });

  applyLang();

  /* ── mobile promo bar scroll hint (right-edge fade while more links exist) ── */
  var promoLinks = document.querySelector(".mp-promo-links");
  var promoIn = promoLinks && promoLinks.closest ? promoLinks.closest(".mp-promo-in") : null;
  function paintPromo() {
    if (!promoLinks || !promoIn) return;
    var more = promoLinks.scrollLeft + promoLinks.clientWidth < promoLinks.scrollWidth - 2;
    promoIn.classList.toggle("has-more", more);
  }
  if (promoLinks && promoIn) {
    promoLinks.addEventListener("scroll", paintPromo, { passive: true });
    window.addEventListener("resize", paintPromo);
    window.addEventListener("load", paintPromo);
    setTimeout(paintPromo, 60);
  }
})();
