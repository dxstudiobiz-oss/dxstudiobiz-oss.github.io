/* DX STUDIO Styles — filter, search, DESIGN.md modal and one-click copy. */
(function () {
  "use strict";

  var DATA = Array.isArray(window.DX_STYLES) ? window.DX_STYLES : [];
  var LANG_KEY = "dxstudio.lang";
  var FILTERS = [
    { id: "all", ko: "전체", en: "All" },
    { id: "dark", ko: "다크", en: "Dark" },
    { id: "light", ko: "라이트", en: "Light" },
    { id: "editorial", ko: "에디토리얼", en: "Editorial" },
    { id: "dev-ai", ko: "개발툴·AI", en: "Dev · AI" },
    { id: "fintech", ko: "핀테크", en: "Fintech" }
  ];
  var TAGS = {
    "editorial": { ko: "에디토리얼", en: "Editorial" },
    "dev-ai": { ko: "개발툴·AI", en: "Dev · AI" },
    "fintech": { ko: "핀테크", en: "Fintech" }
  };
  var I18N = {
    ko: {
      title: "웹 디자인 스타일 · DESIGN.md — DX STUDIO",
      searchPh: "스타일, 브랜드, 색상 코드, 폰트 검색",
      searchAria: "디자인 스타일 검색",
      results: function (n) { return n + "개 스타일"; },
      reset: "필터 초기화",
      emptyTitle: "검색 결과가 없습니다.",
      emptyText: "다른 검색어나 카테고리를 선택해 보세요.",
      bg: "배경", text: "텍스트", accent: "강조", font: "폰트", radius: "라운드",
      copy: "DESIGN.md 복사", copied: "복사됨 ✓", view: "전체 보기",
      light: "라이트", dark: "다크",
      copiedToast: function (name) { return name + " DESIGN.md 복사됨"; },
      copyFailed: "복사에 실패했습니다. 전체 보기에서 직접 선택해 복사하세요.",
      modalClose: "닫기",
      modalAria: function (name) { return name + " DESIGN.md"; },
      previewAria: function (name) { return name + " DESIGN.md 보기"; },
      dialogHint: "커서·클로드 코드 등 AI 도구에 그대로 붙여 넣으세요.",
      countColors: function (n) { return "컬러 " + n + "개"; }
    },
    en: {
      title: "Web Design Styles · DESIGN.md — DX STUDIO",
      searchPh: "Search styles, brands, hex codes, fonts",
      searchAria: "Search design styles",
      results: function (n) { return n + " styles"; },
      reset: "Reset filters",
      emptyTitle: "No styles found.",
      emptyText: "Try another keyword or category.",
      bg: "Background", text: "Text", accent: "Accent", font: "Font", radius: "Radius",
      copy: "Copy DESIGN.md", copied: "Copied ✓", view: "View spec",
      light: "Light", dark: "Dark",
      copiedToast: function (name) { return name + " DESIGN.md copied"; },
      copyFailed: "Copy failed. Open the spec and copy it manually.",
      modalClose: "Close",
      modalAria: function (name) { return name + " DESIGN.md"; },
      previewAria: function (name) { return "View " + name + " DESIGN.md"; },
      dialogHint: "Paste it straight into Cursor, Claude Code, Codex or v0.",
      countColors: function (n) { return n + " colors"; }
    }
  };

  var lang = "ko";
  try { if (window.localStorage.getItem(LANG_KEY) === "en") lang = "en"; } catch (e) {}
  var state = { filter: "all", q: "" };
  var dialogStyle = null;
  var toastTimer = null;

  var grid = document.getElementById("stGrid");
  var filtersEl = document.getElementById("stFilters");
  var searchEl = document.getElementById("stSearch");
  var countEl = document.getElementById("stCount");
  var resetEl = document.getElementById("stReset");
  var emptyEl = document.getElementById("stEmpty");
  var emptyResetEl = document.getElementById("stEmptyReset");
  var statsEl = document.getElementById("stStats");
  var dialog = document.getElementById("stDialog");
  var dialogTitle = document.getElementById("stDialogTitle");
  var dialogMeta = document.getElementById("stDialogMeta");
  var dialogChips = document.getElementById("stDialogChips");
  var dialogMd = document.getElementById("stDialogMd");
  var dialogPreview = document.getElementById("stDialogPreview");
  var dialogImg = document.getElementById("stDialogImg");
  var dialogCopy = document.getElementById("stDialogCopy");
  var dialogClose = document.getElementById("stDialogClose");
  var dialogCloseBtn = document.getElementById("stDialogCloseBtn");
  var toastEl = document.getElementById("stToast");

  function t(key) { return I18N[lang][key]; }
  function isEn() { return lang === "en"; }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function token(style, key) {
    for (var i = 0; i < style.colors.length; i++) {
      var c = style.colors[i];
      if (c.slice(4).indexOf(key) !== -1) return { name: c[0], hex: c[1], en: c[2], ko: c[3] };
    }
    return null;
  }

  function previewFont(style) {
    if (style.serif) return '"Source Serif 4", Georgia, "Times New Roman", serif';
    return '"Inter", "Pretendard Variable", system-ui, -apple-system, sans-serif';
  }

  function sourceHost(style) {
    return String(style.source || "").replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
  }

  function previewSrc(style) {
    return "/styles/previews/" + style.id + ".webp";
  }

  function previewAlt(style) {
    return style.name + (isEn() ? " homepage hero preview" : " 홈페이지 히어로 미리보기");
  }

  function buildDesignMd(style) {
    var bg = token(style, "bg"), surface = token(style, "surface"), text = token(style, "text");
    var muted = token(style, "muted"), accent = token(style, "accent");
    var lines = [];
    lines.push("# " + style.name + " — DESIGN.md");
    lines.push("");
    lines.push("> " + style.tagline);
    lines.push("");
    lines.push("**Theme:** " + style.theme);
    lines.push("**Reference:** " + style.source);
    lines.push("");
    lines.push("## Overview");
    lines.push(style.summary);
    lines.push("");
    lines.push("## Colors");
    lines.push("| Token | Value | Role |");
    lines.push("|-------|-------|------|");
    style.colors.forEach(function (c) {
      lines.push("| " + c[0] + " | `" + c[1] + "` | " + c[2] + " |");
    });
    lines.push("");
    lines.push("## Typography");
    lines.push("- **Display:** " + style.displayFont + " (fallback: " + style.displayFallback + ") — " + style.scale[0][1] + " / " + style.scale[0][2] + " / " + style.scale[0][3] + ", tracking " + style.scale[0][4]);
    lines.push("- **Body:** " + style.bodyFont + " (fallback: " + style.bodyFallback + ")");
    if (style.serifFont) lines.push("- **Editorial serif:** " + style.serifFont);
    if (style.monoFont) lines.push("- **Mono:** " + style.monoFont);
    lines.push("");
    lines.push("| Role | Size | Weight | Line height | Tracking |");
    lines.push("|------|------|--------|-------------|----------|");
    style.scale.forEach(function (row) {
      lines.push("| " + row[0] + " | " + row[1] + " | " + row[2] + " | " + row[3] + " | " + row[4] + " |");
    });
    lines.push("");
    lines.push("## Spacing & Shape");
    lines.push("- Base unit: " + style.spacing.base);
    lines.push("- Density: " + style.spacing.density);
    lines.push("- Max width: " + style.spacing.maxWidth);
    lines.push("- Section gap: " + style.spacing.section);
    lines.push("- Card padding: " + style.spacing.card);
    lines.push("- Element gap: " + style.spacing.gap);
    lines.push("");
    lines.push("| Element | Border radius |");
    lines.push("|---------|---------------|");
    style.radii.forEach(function (r) {
      lines.push("| " + r[0] + " | " + r[1] + " |");
    });
    lines.push("");
    lines.push("## Do");
    style.do.forEach(function (item) { lines.push("- " + item); });
    lines.push("");
    lines.push("## Don't");
    style.dont.forEach(function (item) { lines.push("- " + item); });
    lines.push("");
    lines.push("## CSS Variables");
    lines.push("```css");
    lines.push(":root {");
    lines.push("  --color-bg: " + bg.hex + ";");
    lines.push("  --color-surface: " + surface.hex + ";");
    lines.push("  --color-text: " + text.hex + ";");
    lines.push("  --color-muted: " + muted.hex + ";");
    lines.push("  --color-accent: " + accent.hex + ";");
    lines.push("  --color-action: " + style.tokens.action + ";");
    lines.push("  --color-action-text: " + style.tokens.actionText + ";");
    lines.push('  --radius-card: ' + style.tokens.radius + ";");
    lines.push('  --font-display: "' + style.displayFont + '", ' + style.displayFallback + ";");
    lines.push('  --font-body: "' + style.bodyFont + '", ' + style.bodyFallback + ";");
    lines.push("}");
    lines.push("```");
    lines.push("");
    return lines.join("\n");
  }

  function matchesFilter(style, filter) {
    if (filter === "all") return true;
    if (filter === "dark" || filter === "light") return style.theme === filter;
    return style.tags.indexOf(filter) !== -1;
  }

  function filterCount(filter) {
    return DATA.filter(function (s) { return matchesFilter(s, filter); }).length;
  }

  function matchesQuery(style, query) {
    if (!query) return true;
    var hay = [style.name, style.tagline, style.taglineKo, style.summary, style.summaryKo,
      style.displayFont, style.bodyFont, style.monoFont || "", style.theme,
      style.tags.map(function (tag) { return TAGS[tag] ? TAGS[tag].ko + " " + TAGS[tag].en : tag; }).join(" ")]
      .concat(style.colors.map(function (c) { return c[0] + " " + c[1] + " " + c[2] + " " + c[3]; }))
      .join(" ").toLowerCase();
    return query.toLowerCase().split(/\s+/).every(function (word) { return hay.indexOf(word) !== -1; });
  }

  function visibleStyles() {
    return DATA.filter(function (s) {
      return matchesFilter(s, state.filter) && matchesQuery(s, state.q);
    });
  }

  function renderFilters() {
    if (!filtersEl) return;
    filtersEl.innerHTML = FILTERS.map(function (f) {
      var active = f.id === state.filter;
      return '<button type="button" class="st-chip' + (active ? " is-active" : "") + '" data-filter="' + f.id +
        '" aria-pressed="' + active + '">' + esc(isEn() ? f.en : f.ko) +
        ' <span class="st-chip-n">' + filterCount(f.id) + "</span></button>";
    }).join("");
  }

  function renderStats() {
    if (!statsEl) return;
    var dark = DATA.filter(function (s) { return s.theme === "dark"; }).length;
    var light = DATA.length - dark;
    statsEl.innerHTML =
      '<div><strong>' + DATA.length + '</strong><span>' + (isEn() ? "Styles" : "스타일") + "</span></div>" +
      '<div><strong>' + light + '</strong><span>' + (isEn() ? "Light" : "라이트") + "</span></div>" +
      '<div><strong>' + dark + '</strong><span>' + (isEn() ? "Dark" : "다크") + "</span></div>";
  }

  function cardHtml(style, index) {
    var bg = token(style, "bg"), surface = token(style, "surface"), text = token(style, "text");
    var accent = token(style, "accent"), radius = style.tokens.radius;
    var title = isEn() ? style.tagline : style.taglineKo;
    var themeLabel = style.theme === "dark" ? t("dark") : t("light");
    var swatches = style.colors.map(function (c) {
      return '<span class="st-sw" style="background:' + c[1] + '" title="' + esc(c[0] + " " + c[1]) + '"></span>';
    }).join("");
    var tags = style.tags.map(function (tag) {
      return '<span class="st-tag">' + esc(TAGS[tag] ? TAGS[tag][lang] : tag) + "</span>";
    }).join("");
    var pvStyle = "--st-accent:" + accent.hex + ";--pv-bg:" + bg.hex + ";--pv-surface:" + surface.hex +
      ";--pv-text:" + text.hex + ";--pv-accent:" + accent.hex + ";--pv-action:" + style.tokens.action +
      ";--pv-action-text:" + style.tokens.actionText + ";--pv-radius:" + radius +
      ";--pv-display:" + previewFont(style) + ";--pv-wf:" + style.displayWeight;
    var eager = index < 6 ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"';

    return '<article class="st-card" data-id="' + style.id + '" data-theme="' + style.theme + '" style="' + esc(pvStyle) + '">' +
      '<button type="button" class="st-pv" data-action="view" data-id="' + style.id + '" aria-label="' + esc(t("previewAria")(style.name)) + '">' +
        '<span class="st-pv-img">' +
          '<img src="' + esc(previewSrc(style)) + '" alt="' + esc(previewAlt(style)) + '" width="1200" height="750"' + eager + ' decoding="async" referrerpolicy="no-referrer">' +
          '<span class="st-pv-scrim" aria-hidden="true"></span>' +
          '<span class="st-pv-host" aria-hidden="true">' + esc(sourceHost(style)) + '</span>' +
          '<span class="st-pv-zoom" aria-hidden="true">' + esc(isEn() ? "Preview" : "미리보기") + '</span>' +
        "</span>" +
        '<span class="st-swatches" aria-hidden="true">' + swatches + "</span>" +
      "</button>" +
      '<div class="st-body">' +
        '<div class="st-card-head"><h2 class="st-name">' + esc(style.name) + '</h2><span class="st-theme st-theme-' + style.theme + '">' + esc(themeLabel) + "</span></div>" +
        '<p class="st-tagline">' + esc(title) + "</p>" +
        (tags ? '<div class="st-tags">' + tags + "</div>" : "") +
        '<dl class="st-keys">' +
          '<div><dt>' + esc(t("bg")) + '</dt><dd><i class="st-dot" style="background:' + bg.hex + '"></i>' + esc(bg.hex.toUpperCase()) + "</dd></div>" +
          '<div><dt>' + esc(t("text")) + '</dt><dd><i class="st-dot" style="background:' + text.hex + '"></i>' + esc(text.hex.toUpperCase()) + "</dd></div>" +
          '<div><dt>' + esc(t("accent")) + '</dt><dd><i class="st-dot" style="background:' + accent.hex + '"></i>' + esc(accent.hex.toUpperCase()) + "</dd></div>" +
          '<div><dt>' + esc(t("font")) + "</dt><dd>" + esc(style.displayFont) + "</dd></div>" +
          '<div><dt>' + esc(t("radius")) + "</dt><dd>" + esc(radius) + "</dd></div>" +
        "</dl>" +
        '<div class="st-actions">' +
          '<button type="button" class="st-copy" data-action="copy" data-id="' + style.id + '">' + esc(t("copy")) + "</button>" +
          '<button type="button" class="st-view" data-action="view" data-id="' + style.id + '">' + esc(t("view")) + "</button>" +
        "</div>" +
      "</div>" +
    "</article>";
  }

  function renderGrid() {
    var list = visibleStyles();
    if (grid) grid.innerHTML = list.map(function (style, i) { return cardHtml(style, i); }).join("");
    if (countEl) countEl.textContent = t("results")(list.length);
    if (resetEl) resetEl.hidden = !(state.filter !== "all" || state.q);
    if (emptyEl) emptyEl.hidden = list.length !== 0;
    if (grid) grid.hidden = list.length === 0;
  }

  function renderDynamic() {
    renderStats();
    renderFilters();
    renderGrid();
    if (searchEl) {
      searchEl.placeholder = t("searchPh");
      searchEl.setAttribute("aria-label", t("searchAria"));
    }
    if (emptyEl) {
      var et = emptyEl.querySelector("h3"), ep = emptyEl.querySelector("p"), er = emptyEl.querySelector("button");
      if (et) et.textContent = t("emptyTitle");
      if (ep) ep.textContent = t("emptyText");
      if (er) er.textContent = t("reset");
    }
    if (resetEl) resetEl.textContent = t("reset");
    if (dialogCloseBtn) dialogCloseBtn.textContent = t("modalClose");
    if (dialogCopy && dialogCopy.dataset.flashing !== "1") dialogCopy.textContent = t("copy");
    if (dialog && dialog.open && dialogStyle) fillDialog(dialogStyle);
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-on");
      toastEl.hidden = true;
    }, 2200);
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        if (document.execCommand("copy")) resolve(); else reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      } finally {
        ta.remove();
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  function flashButton(btn) {
    if (!btn || btn.dataset.flashing === "1") return;
    btn.dataset.flashing = "1";
    var original = btn.textContent;
    btn.textContent = t("copied");
    btn.classList.add("is-done");
    setTimeout(function () {
      btn.textContent = original;
      btn.classList.remove("is-done");
      delete btn.dataset.flashing;
    }, 1600);
  }

  function copyStyle(style, btn) {
    if (!style) return;
    copyText(buildDesignMd(style)).then(function () {
      flashButton(btn);
      showToast(t("copiedToast")(style.name));
    }).catch(function () {
      showToast(t("copyFailed"));
    });
  }

  function themeChip(style) {
    return '<span class="st-theme st-theme-' + style.theme + '">' + esc(style.theme === "dark" ? t("dark") : t("light")) + "</span>";
  }

  function fillDialog(style) {
    dialogStyle = style;
    dialogTitle.textContent = style.name + " — DESIGN.md";
    dialogMeta.textContent = isEn() ? style.tagline : style.taglineKo;
    dialogChips.innerHTML = themeChip(style) +
      style.tags.map(function (tag) { return '<span class="st-tag">' + esc(TAGS[tag] ? TAGS[tag][lang] : tag) + "</span>"; }).join("") +
      '<span class="st-tag st-tag-plain">' + esc(t("countColors")(style.colors.length)) + "</span>";
    dialogMd.textContent = buildDesignMd(style);
    dialogMd.scrollTop = 0;
    if (dialogImg) {
      var src = previewSrc(style);
      if (dialogImg.getAttribute("src") !== src) dialogImg.setAttribute("src", src);
      dialogImg.setAttribute("alt", previewAlt(style));
    }
    if (dialogPreview) dialogPreview.hidden = false;
    dialog.setAttribute("aria-label", t("modalAria")(style.name));
  }

  function openDialog(style, updateHash) {
    if (!dialog || !style) return;
    fillDialog(style);
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    document.body.classList.add("st-modal-open");
    if (updateHash !== false) {
      try { history.replaceState(null, "", "#" + style.id); } catch (e) { location.hash = style.id; }
    }
  }

  function closeDialog() {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close(); else dialog.removeAttribute("open");
  }

  function syncLanguage(langNext) {
    lang = langNext;
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    document.title = t("title");
    var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-en]"));
    nodes.forEach(function (n) { n.innerHTML = lang === "en" ? n.dataset.en : n.dataset.ko; });
    var phNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-ph]"));
    phNodes.forEach(function (n) { n.setAttribute("placeholder", lang === "en" ? n.dataset.enPh : n.dataset.koPh); });
    var ariaNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-aria]"));
    ariaNodes.forEach(function (n) { n.setAttribute("aria-label", lang === "en" ? n.dataset.enAria : n.dataset.koAria); });
    var btns = Array.prototype.slice.call(document.querySelectorAll(".dx-lang button"));
    btns.forEach(function (b) {
      var on = b.dataset.lang === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderDynamic();
  }

  function initStaticLanguage() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-en]"));
    nodes.forEach(function (n) { if (!n.dataset.ko) n.dataset.ko = n.innerHTML; });
    var phNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-ph]"));
    phNodes.forEach(function (n) { if (!n.dataset.koPh) n.dataset.koPh = n.getAttribute("placeholder") || ""; });
    var ariaNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-aria]"));
    ariaNodes.forEach(function (n) { if (!n.dataset.koAria) n.dataset.koAria = n.getAttribute("aria-label") || ""; });
  }

  // Events
  if (filtersEl) {
    filtersEl.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-filter]");
      if (!chip) return;
      state.filter = chip.dataset.filter;
      renderFilters();
      renderGrid();
    });
  }
  if (searchEl) {
    searchEl.addEventListener("input", function () {
      state.q = searchEl.value.trim();
      renderGrid();
    });
  }
  function resetFilters() {
    state.filter = "all";
    state.q = "";
    if (searchEl) searchEl.value = "";
    renderFilters();
    renderGrid();
  }
  if (resetEl) resetEl.addEventListener("click", resetFilters);
  if (emptyResetEl) emptyResetEl.addEventListener("click", resetFilters);

  if (grid) {
    grid.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-action]");
      if (!btn) return;
      var style = DATA.filter(function (s) { return s.id === btn.dataset.id; })[0];
      if (!style) return;
      if (btn.dataset.action === "copy") copyStyle(style, btn);
      else if (btn.dataset.action === "view") openDialog(style);
    });
    grid.addEventListener("error", function (e) {
      var img = e.target;
      if (!img || img.tagName !== "IMG") return;
      var card = img.closest ? img.closest(".st-card") : null;
      if (card) card.classList.add("st-pv-fallback");
    }, true);
  }

  if (dialog) {
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) closeDialog();
    });
    dialog.addEventListener("close", function () {
      document.body.classList.remove("st-modal-open");
      dialogStyle = null;
      if (location.hash) {
        try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
      }
      dialogCopy.textContent = isEn() ? I18N.en.copy : I18N.ko.copy;
    });
  }
  if (dialogClose) dialogClose.addEventListener("click", closeDialog);
  if (dialogCloseBtn) dialogCloseBtn.addEventListener("click", closeDialog);
  if (dialogCopy) {
    dialogCopy.addEventListener("click", function () {
      copyStyle(dialogStyle, dialogCopy);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "")) {
      e.preventDefault();
      if (searchEl) searchEl.focus();
    }
  });

  var langButtons = Array.prototype.slice.call(document.querySelectorAll(".dx-lang button"));
  langButtons.forEach(function (b) {
    b.addEventListener("click", function () {
      try { localStorage.setItem(LANG_KEY, b.dataset.lang); } catch (e) {}
      syncLanguage(b.dataset.lang);
    });
  });

  // Initial render
  initStaticLanguage();
  syncLanguage(lang);

  // Deep link: /styles/#linear opens that spec.
  function openFromHash() {
    if (!location.hash) return false;
    var id = decodeURIComponent(location.hash.slice(1));
    var target = DATA.filter(function (s) { return s.id === id; })[0];
    if (target) { openDialog(target, false); return true; }
    return false;
  }
  openFromHash();
  window.addEventListener("hashchange", function () {
    if (!openFromHash() && dialog && dialog.open) closeDialog();
  });
})();
