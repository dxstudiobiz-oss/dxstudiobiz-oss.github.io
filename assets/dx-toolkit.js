/* DX STUDIO Toolkit — shared behavior for /styles/ui-styles/, /motion/principles/ and /taste/.
   Language (KO/EN/JA/ZH), theme, tabs, search + filters, copy, dialog, toast. No external dependencies. */
(function () {
  "use strict";

  var root = document.documentElement;
  var lang = "ko";
  var langFns = [];

  var STR = {
    ko: {
      copied: "복사했습니다 ✓", copyFail: "복사하지 못했습니다. 다시 시도해 주세요.",
      copyPrompt: "AI 프롬프트 복사", copiedPrompt: "AI 프롬프트를 복사했습니다 ✓",
      copyCss: "CSS 변수 복사", copiedCss: "CSS 변수를 복사했습니다 ✓",
      copyCode: "코드 복사", copiedCode: "코드를 복사했습니다 ✓",
      detail: "상세 보기", close: "닫기", reset: "필터 초기화", toggleTheme: "테마 전환", viewSource: "원문 보기"
    },
    en: {
      copied: "Copied ✓", copyFail: "Could not copy. Please try again.",
      copyPrompt: "Copy AI prompt", copiedPrompt: "AI prompt copied ✓",
      copyCss: "Copy CSS variables", copiedCss: "CSS variables copied ✓",
      copyCode: "Copy code", copiedCode: "Code copied ✓",
      detail: "Details", close: "Close", reset: "Reset filters", toggleTheme: "Toggle theme", viewSource: "Read source"
    },
    ja: {
      copied: "コピーしました ✓", copyFail: "コピーできませんでした。もう一度お試しください。",
      copyPrompt: "AIプロンプトをコピー", copiedPrompt: "AIプロンプトをコピーしました ✓",
      copyCss: "CSS変数をコピー", copiedCss: "CSS変数をコピーしました ✓",
      copyCode: "コードをコピー", copiedCode: "コードをコピーしました ✓",
      detail: "詳細を見る", close: "閉じる", reset: "フィルターを初期化", toggleTheme: "テーマ切替", viewSource: "原文を見る"
    },
    zh: {
      copied: "已复制 ✓", copyFail: "复制失败，请重试。",
      copyPrompt: "复制 AI 提示词", copiedPrompt: "已复制 AI 提示词 ✓",
      copyCss: "复制 CSS 变量", copiedCss: "已复制 CSS 变量 ✓",
      copyCode: "复制代码", copiedCode: "已复制代码 ✓",
      detail: "查看详情", close: "关闭", reset: "重置筛选", toggleTheme: "切换主题", viewSource: "查看原文"
    }
  };

  function txt(key) {
    var t = STR[lang] || STR.ko;
    return t[key] != null ? t[key] : (STR.ko[key] != null ? STR.ko[key] : key);
  }

  /* ── toast ─────────────────────────────────────────────── */
  var toastEl = document.getElementById("tkToast");
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
    toastEl.textContent = msg;
    toastEl.hidden = false;
    window.requestAnimationFrame(function () { toastEl.classList.add("is-on"); });
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-on");
      toastTimer = setTimeout(function () { toastEl.hidden = true; }, 260);
    }, 2200);
  }

  /* ── copy ──────────────────────────────────────────────── */
  function copyText(text, done, fail) {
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
      if (ok) done(); else if (fail) fail(); else toast(txt("copyFail"));
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }
  function copy(text, okMsg, btn, doneCb) {
    copyText(text, function () {
      toast(okMsg || txt("copied"));
      if (btn) {
        btn.classList.add("is-done");
        setTimeout(function () { btn.classList.remove("is-done"); }, 1500);
      }
      if (doneCb) doneCb();
    });
  }

  /* ── language ──────────────────────────────────────────── */
  function pick(el, kind) {
    var v = el.getAttribute(kind + "-" + lang);
    if (v == null || v === "") v = el.getAttribute(kind + "-en");
    if (v == null || v === "") v = el.getAttribute(kind + "-ko");
    return v;
  }
  function applyLang() {
    root.lang = lang;
    root.setAttribute("data-lang", lang);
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
    Array.prototype.forEach.call(document.querySelectorAll("[data-tk-key]"), function (el) {
      el.textContent = txt(el.getAttribute("data-tk-key"));
    });
    Array.prototype.forEach.call(document.querySelectorAll(".dx-lang button[data-lang]"), function (b) {
      var on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    langFns.forEach(function (fn) { try { fn(lang); } catch (e) {} });
  }
  function setLang(next) {
    if (next !== "ko" && next !== "en" && next !== "ja" && next !== "zh") next = "ko";
    if (next === lang) return;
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
    if (q === "ko" || q === "en" || q === "ja" || q === "zh") lang = q;
    else if (saved === "en" || saved === "ja" || saved === "zh" || saved === "ko") lang = saved;
    else {
      var bl = (root.lang || "ko").slice(0, 2);
      lang = (bl === "en" || bl === "ja" || bl === "zh") ? bl : "ko";
    }
  })();
  Array.prototype.forEach.call(document.querySelectorAll(".dx-lang button[data-lang]"), function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });

  /* ── theme ─────────────────────────────────────────────── */
  var themeBtn = document.getElementById("tkTheme");
  function isDark() {
    if (root.dataset.dxTheme === "dark") return true;
    if (root.dataset.dxTheme === "light") return false;
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
  if (themeBtn) {
    themeBtn.setAttribute("aria-pressed", isDark() ? "true" : "false");
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.dataset.dxTheme = next;
      try { localStorage.setItem("dx-theme", next); } catch (e) {}
      themeBtn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    });
  }

  /* ── tabs ──────────────────────────────────────────────── */
  var tabButtons = Array.prototype.slice.call(document.querySelectorAll(".tk-tab[data-tab]"));
  function selectTab(name, focus) {
    var found = false;
    tabButtons.forEach(function (b) {
      var on = b.getAttribute("data-tab") === name;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.setAttribute("tabindex", on ? "0" : "-1");
      if (on) { found = true; if (focus) b.focus(); }
    });
    if (!found) return;
    Array.prototype.forEach.call(document.querySelectorAll(".tk-panel[data-panel]"), function (p) {
      p.hidden = p.getAttribute("data-panel") !== name;
    });
    try {
      var u = new URL(window.location.href);
      if (name === tabButtons[0].getAttribute("data-tab")) u.searchParams.delete("tab");
      else u.searchParams.set("tab", name);
      window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) {}
    document.dispatchEvent(new CustomEvent("tk:tab", { detail: { tab: name } }));
  }
  if (tabButtons.length) {
    tabButtons.forEach(function (b, i) {
      b.addEventListener("click", function () { selectTab(b.getAttribute("data-tab")); });
      b.addEventListener("keydown", function (e) {
        var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "Home" ? -99 : e.key === "End" ? 99 : 0;
        if (!dir) return;
        e.preventDefault();
        var n = dir === -99 ? 0 : dir === 99 ? tabButtons.length - 1 : (i + dir + tabButtons.length) % tabButtons.length;
        selectTab(tabButtons[n].getAttribute("data-tab"), true);
      });
    });
    var qTab = "";
    try { qTab = String(new URLSearchParams(window.location.search).get("tab") || ""); } catch (e) {}
    var initTab = null;
    tabButtons.forEach(function (b) { if (qTab && b.getAttribute("data-tab") === qTab) initTab = qTab; });
    if (initTab) selectTab(initTab);
  }

  /* ── filter + search for one panel ─────────────────────── */
  function bindFilter(panel) {
    if (!panel) return null;
    var gridEl = panel.querySelector("[data-grid]");
    if (!gridEl) return null;
    var searchEl = panel.querySelector("[data-search]");
    var filtersEl = panel.querySelector("[data-filters]");
    var countEl = panel.querySelector("[data-count]");
    var resetEl = panel.querySelector("[data-reset]");
    var emptyEl = panel.querySelector("[data-empty]");
    var emptyResetEl = panel.querySelector("[data-empty-reset]");
    var cards = Array.prototype.slice.call(gridEl.querySelectorAll(".tk-card"));
    var state = { cat: "all", q: "" };

    function countText(n) {
      var tpl = panel.getAttribute("data-count-" + lang) || panel.getAttribute("data-count-ko") || "{n}";
      return tpl.replace("{n}", n);
    }
    function apply() {
      var tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;
      cards.forEach(function (card) {
        var ok = state.cat === "all" || card.getAttribute("data-cat") === state.cat;
        if (ok && tokens.length) {
          var s = (card.getAttribute("data-search") || "").toLowerCase();
          for (var i = 0; i < tokens.length; i++) {
            if (s.indexOf(tokens[i]) === -1) { ok = false; break; }
          }
        }
        card.hidden = !ok;
        if (ok) shown++;
      });
      if (countEl) countEl.textContent = countText(shown);
      var dirty = state.cat !== "all" || state.q.trim() !== "";
      if (resetEl) resetEl.hidden = !dirty;
      if (emptyEl) emptyEl.hidden = shown > 0;
    }
    function reset() {
      state.cat = "all";
      state.q = "";
      if (searchEl) searchEl.value = "";
      if (filtersEl) {
        Array.prototype.forEach.call(filtersEl.querySelectorAll(".tk-chipbtn[data-filter]"), function (b) {
          var on = b.getAttribute("data-filter") === "all";
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
      }
      apply();
    }
    if (filtersEl) {
      filtersEl.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest(".tk-chipbtn[data-filter]") : null;
        if (!b) return;
        state.cat = b.getAttribute("data-filter") || "all";
        Array.prototype.forEach.call(filtersEl.querySelectorAll(".tk-chipbtn[data-filter]"), function (x) {
          var on = x === b;
          x.classList.toggle("is-on", on);
          x.setAttribute("aria-pressed", on ? "true" : "false");
        });
        apply();
      });
    }
    if (searchEl) {
      var timer = null;
      searchEl.addEventListener("input", function () {
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () { state.q = searchEl.value || ""; apply(); }, 80);
      });
    }
    if (resetEl) resetEl.addEventListener("click", reset);
    if (emptyResetEl) emptyResetEl.addEventListener("click", reset);
    apply();
    return { apply: apply, reset: reset };
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
    var active = document.querySelector(".tk-panel:not([hidden]) [data-search]");
    if (!active) return;
    e.preventDefault();
    active.focus();
  });

  /* ── dialog ────────────────────────────────────────────── */
  var dlg = document.getElementById("tkDialog");
  function openDialog(opts) {
    if (!dlg) return;
    var t = document.getElementById("tkDialogTitle");
    var s = document.getElementById("tkDialogSub");
    var b = document.getElementById("tkDialogBody");
    var f = document.getElementById("tkDialogFoot");
    if (t) t.textContent = opts.title || "";
    if (s) { s.textContent = opts.sub || ""; s.hidden = !opts.sub; }
    if (b) b.innerHTML = opts.body || "";
    if (f) f.innerHTML = opts.foot || "";
    if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); }
    else dlg.setAttribute("open", "");
    var body = dlg.querySelector(".tk-dialog-body");
    if (body) body.scrollTop = 0;
  }
  function closeDialog() {
    if (!dlg) return;
    if (typeof dlg.close === "function") { if (dlg.open) dlg.close(); }
    else dlg.removeAttribute("open");
  }
  if (dlg) {
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) closeDialog();
      var c = e.target.closest ? e.target.closest("[data-close]") : null;
      if (c) closeDialog();
    });
  }

  window.tk = {
    copy: copy,
    toast: toast,
    openDialog: openDialog,
    closeDialog: closeDialog,
    bindFilter: bindFilter,
    get lang() { return lang; },
    txt: txt,
    onLang: function (fn) { langFns.push(fn); try { fn(lang); } catch (e) {} },
    refreshLang: applyLang
  };

  applyLang();
})();
