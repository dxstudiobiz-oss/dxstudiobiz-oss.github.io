/* DX STUDIO Styles — 750+ reference design systems: filter, search, paged lazy grid,
   palette-driven preview cards, on-demand DESIGN.md fetch, modal and one-click copy. */
(function () {
  "use strict";

  var DATA = Array.isArray(window.DX_STYLES) ? window.DX_STYLES : [];
  var PAGE = 48;
  var LANG_KEY = "dxstudio.lang";
  var TAGS = {
    "editorial": { ko: "에디토리얼", en: "Editorial" },
    "dev-ai": { ko: "개발툴·AI", en: "Dev · AI" },
    "fintech": { ko: "핀테크", en: "Fintech" },
    "commerce": { ko: "커머스", en: "Commerce" },
    "saas": { ko: "SaaS·생산성", en: "SaaS · Productivity" },
    "design": { ko: "디자인·크리에이티브", en: "Design · Creative" },
    "media": { ko: "미디어·게임", en: "Media · Games" },
    "auto": { ko: "하드웨어·모빌리티", en: "Hardware · Mobility" },
    "health": { ko: "헬스·교육", en: "Health · Education" }
  };
  var FILTERS = [
    { id: "all", ko: "전체", en: "All" },
    { id: "dark", ko: "다크", en: "Dark" },
    { id: "light", ko: "라이트", en: "Light" }
  ];
  Object.keys(TAGS).forEach(function (id) {
    FILTERS.push({ id: id, ko: TAGS[id].ko, en: TAGS[id].en });
  });
  var I18N = {
    ko: {
      title: "웹 디자인 스타일 · DESIGN.md — DX STUDIO",
      searchPh: "스타일, 브랜드, 색상 코드, 폰트 검색",
      searchAria: "디자인 스타일 검색",
      results: function (n) { return n + "개 스타일"; },
      shownOf: function (a, b) { return a + " / " + b + " 표시"; },
      more: "더 보기",
      moreAria: "스타일 더 보기",
      reset: "필터 초기화",
      emptyTitle: "검색 결과가 없습니다.",
      emptyText: "다른 검색어나 카테고리를 선택해 보세요.",
      bg: "배경", text: "텍스트", accent: "강조", font: "폰트", radius: "라운드",
      copy: "DESIGN.md 복사", copied: "복사됨 ✓", view: "전체 보기", quoteCta: "이 스타일 그대로 5만 원 원페이지 홈페이지 제작 →",
      loading: "불러오는 중…",
      light: "라이트", dark: "다크",
      copiedToast: function (name) { return name + " DESIGN.md 복사됨"; },
      copyFailed: "복사에 실패했습니다. 전체 보기에서 직접 선택해 복사하세요.",
      mdLoading: "DESIGN.md 불러오는 중…",
      mdError: "DESIGN.md를 불러오지 못했습니다. 잠시 후 다시 시도하세요.",
      modalClose: "닫기",
      modalAria: function (name) { return name + " DESIGN.md"; },
      previewAria: function (name) { return name + " DESIGN.md 보기"; },
      dialogHint: "커서·클로드 코드 등 AI 도구에 그대로 붙여 넣으세요.",
      countColors: function (n) { return "컬러 " + n + "개"; },
      shot: "실제 홈페이지 캡처", mock: "컬러 기반 스타일 프리뷰",
      source: "출처",
      stats: "스타일"
    },
    en: {
      title: "Web Design Styles · DESIGN.md — DX STUDIO",
      searchPh: "Search styles, brands, hex codes, fonts",
      searchAria: "Search design styles",
      results: function (n) { return n + " styles"; },
      shownOf: function (a, b) { return a + " / " + b + " shown"; },
      more: "Load more",
      moreAria: "Load more styles",
      reset: "Reset filters",
      emptyTitle: "No styles found.",
      emptyText: "Try another keyword or category.",
      bg: "Background", text: "Text", accent: "Accent", font: "Font", radius: "Radius",
      copy: "Copy DESIGN.md", copied: "Copied ✓", view: "View spec", quoteCta: "Build this style as a one-page site — from $100 →",
      loading: "Loading…",
      light: "Light", dark: "Dark",
      copiedToast: function (name) { return name + " DESIGN.md copied"; },
      copyFailed: "Copy failed. Open the spec and copy it manually.",
      mdLoading: "Loading DESIGN.md…",
      mdError: "Could not load DESIGN.md. Please try again in a moment.",
      modalClose: "Close",
      modalAria: function (name) { return name + " DESIGN.md"; },
      previewAria: function (name) { return "View " + name + " DESIGN.md"; },
      dialogHint: "Paste it straight into Cursor, Claude Code, Codex or v0.",
      countColors: function (n) { return n + " colors"; },
      shot: "Real homepage capture", mock: "Palette-driven style preview",
      source: "Source",
      stats: "Styles"
    }
  };

  var lang = "ko";
  try { if (window.localStorage.getItem(LANG_KEY) === "en") lang = "en"; } catch (e) {}
  var state = { filter: "all", q: "", shown: PAGE, list: [], busy: false };
  var dialogStyle = null;
  var toastTimer = null;
  var mdCache = {};
  var mdInflight = {};
  var moreObserver = null;
  var BY_ID = {};
  DATA.forEach(function (s) { BY_ID[s.id] = s; });

  var grid = document.getElementById("stGrid");
  var filtersEl = document.getElementById("stFilters");
  var searchEl = document.getElementById("stSearch");
  var countEl = document.getElementById("stCount");
  var resetEl = document.getElementById("stReset");
  var emptyEl = document.getElementById("stEmpty");
  var emptyResetEl = document.getElementById("stEmptyReset");
  var statsEl = document.getElementById("stStats");
  var moreBtn = document.getElementById("stMore");
  var dialog = document.getElementById("stDialog");
  var dialogTitle = document.getElementById("stDialogTitle");
  var dialogMeta = document.getElementById("stDialogMeta");
  var dialogChips = document.getElementById("stDialogChips");
  var dialogMd = document.getElementById("stDialogMd");
  var dialogPreview = document.getElementById("stDialogPreview");
  var dialogImg = document.getElementById("stDialogImg");
  var dialogMock = document.getElementById("stDialogMock");
  var dialogCopy = document.getElementById("stDialogCopy");
  var dialogQuote = document.getElementById("stDialogQuote");
  var dialogClose = document.getElementById("stDialogClose");
  var dialogCloseBtn = document.getElementById("stDialogCloseBtn");
  var toastEl = document.getElementById("stToast");

  function t(key) { return I18N[lang][key]; }
  function isEn() { return lang === "en"; }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function hashNum(str) {
    var h = 2166136261;
    str = String(str || "");
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h;
  }

  function token(style, key) {
    var cols = style.colors || [];
    for (var i = 0; i < cols.length; i++) {
      var roles = String(cols[i][1] || "").split("|");
      if (roles.indexOf(key) !== -1) return { hex: cols[i][0], name: cols[i][2] || key };
    }
    return null;
  }

  function tokHex(style, key, fallback) {
    var tk = token(style, key);
    return tk ? tk.hex : fallback;
  }

  function previewFont(style) {
    if (style.serif) return '"Source Serif 4", Georgia, "Times New Roman", serif';
    if (/mono|code|menlo|consolas|courier/i.test(style.font || "")) return 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    return '"Inter", "Pretendard Variable", system-ui, -apple-system, sans-serif';
  }

  function sourceHost(style) {
    return String(style.source || "").replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
  }

  function previewSrc(style) { return "previews/" + style.id + ".webp"; }
  function previewAlt(style) {
    return style.name + (isEn() ? " homepage hero preview" : " 홈페이지 히어로 미리보기");
  }

  function styleVars(style) {
    var bg = tokHex(style, "bg", "#111111");
    var surface = tokHex(style, "surface", bg);
    var text = tokHex(style, "text", "#ffffff");
    var muted = tokHex(style, "muted", text);
    var accent = tokHex(style, "accent", style.action || "#2563eb");
    var action = style.action || accent;
    var actionText = style.actionText || "#ffffff";
    var accent2 = "", extra = "";
    var cols = style.colors || [];
    for (var i = 0; i < cols.length; i++) {
      var role = String(cols[i][1] || "");
      if (role) continue;
      if (!extra) extra = cols[i][0];
      if (cols[i][0] !== accent && cols[i][0] !== bg && cols[i][0] !== text && cols[i][0] !== surface) { accent2 = cols[i][0]; break; }
    }
    if (!accent2) accent2 = extra || accent;
    return "--st-accent:" + accent + ";--pv-bg:" + bg + ";--pv-surface:" + surface + ";--pv-text:" + text +
      ";--pv-muted:" + muted + ";--pv-accent:" + accent + ";--pv-accent2:" + accent2 + ";--pv-action:" + action +
      ";--pv-action-text:" + actionText + ";--pv-radius:" + (style.radius || "8px") + ";--pv-display:" + previewFont(style) +
      ";--pv-wf:" + (style.weight || 500);
  }

  /* ------------------------------------------------------------ palette-driven mock previews (6 templates) */
  function shortTag(style) {
    var s = isEn() ? (style.tagline || "") : (style.taglineKo || style.tagline || "");
    s = String(s).replace(/[`*_]/g, "");
    return s.length > 42 ? s.slice(0, 40).replace(/\s+\S*$/, "") + "…" : s;
  }

  function mockHtml(style) {
    var name = esc(style.name);
    var cat = style.cat || "hero";
    var tag = esc(shortTag(style));
    var h = hashNum(style.id);
    var host = esc(sourceHost(style));
    var tagLabel = esc((style.tags && style.tags[0] && TAGS[style.tags[0]]) ? TAGS[style.tags[0]][lang] : (isEn() ? "Style" : "스타일"));

    if (cat === "dashboard") {
      var bars = [52, 78, 44, 88, 64, 96, 58, 84, 72, 100].map(function (v, i) {
        return '<i style="height:' + Math.max(22, Math.min(100, v + ((h >>> (i * 3)) % 15) - 7)) + '%"></i>';
      }).join("");
      return '<span class="mk mk-dash" aria-hidden="true">' +
        '<span class="mk-side"><span class="mk-logo"><i></i>' + name + '</span>' +
          '<span class="mk-navline on"></span><span class="mk-navline"></span><span class="mk-navline"></span><span class="mk-navline mk-navline-s"></span><span class="mk-navline"></span></span>' +
        '<span class="mk-dash-main">' +
          '<span class="mk-top"><span class="mk-title">Overview</span><span class="mk-pill">⌘ K</span></span>' +
          '<span class="mk-tiles"><span class="mk-tile"><em>Deploys</em><strong>24.8k</strong></span>' +
            '<span class="mk-tile"><em>Active</em><strong>1,204</strong></span>' +
            '<span class="mk-tile mk-tile-accent"><em>Uptime</em><strong>99.9%</strong></span></span>' +
          '<span class="mk-chart">' + bars + '</span>' +
        '</span></span>';
    }

    if (cat === "editorial") {
      return '<span class="mk mk-ed" aria-hidden="true">' +
        '<span class="mk-ed-top"><span class="mk-logo">' + name + '</span><span class="mk-ed-date">' + tagLabel + ' · No. ' + (1 + (h % 99)) + '</span></span>' +
        '<span class="mk-ed-rule"></span>' +
        '<span class="mk-ed-grid">' +
          '<span class="mk-ed-copy"><span class="mk-kicker">' + host + '</span>' +
            '<span class="mk-h1">' + name + '</span>' +
            '<span class="mk-ed-lead">' + tag + '</span>' +
            '<span class="mk-byline"><i></i><b></b></span></span>' +
          '<span class="mk-ed-art"><i></i><b></b><u></u></span>' +
        '</span></span>';
    }

    if (cat === "fintech") {
      var pts = "0," + (60 - (h % 12)) + " 24," + (42 + (h % 9)) + " 48," + (50 - (h % 10)) + " 72," + (22 + (h % 8)) + " 100," + (30 + (h % 11)) + " 128," + (12 + (h % 6));
      var h2 = hashNum(style.id + "x");
      var pts2 = "0," + (52 - (h2 % 12)) + " 24," + (30 + (h2 % 10)) + " 48," + (46 - (h2 % 8)) + " 72," + (26 + (h2 % 9)) + " 100," + (36 + (h2 % 7)) + " 128," + (20 + (h2 % 8));
      return '<span class="mk mk-fin" aria-hidden="true">' +
        '<span class="mk-nav"><span class="mk-logo"><i></i>' + name + '</span><span class="mk-links"><b></b><b></b><b></b></span><span class="mk-pill">' + tagLabel + '</span></span>' +
        '<span class="mk-fin-body">' +
          '<span class="mk-fin-head"><span class="mk-k">Total balance</span><span class="mk-amount">$248,930<span>.00</span></span>' +
            '<span class="mk-chip">▲ 12.4%</span></span>' +
          '<span class="mk-spark"><svg viewBox="0 0 128 70" preserveAspectRatio="none"><polyline class="mk-sp1" points="' + pts + '"/><polyline class="mk-sp2" points="' + pts2 + '"/></svg></span>' +
          '<span class="mk-cards"><span class="mk-bank mk-bank-a"><b>' + name.toUpperCase().slice(0, 14) + '</b><em>•••• 4021</em></span>' +
            '<span class="mk-bank mk-bank-b"><b>VISA</b><em>•••• 8890</em></span></span>' +
        '</span></span>';
    }

    if (cat === "commerce") {
      return '<span class="mk mk-shop" aria-hidden="true">' +
        '<span class="mk-nav"><span class="mk-logo">' + name + '</span><span class="mk-searchbar"></span><span class="mk-cart"><i></i></span></span>' +
        '<span class="mk-chips"><i class="on"></i><i></i><i></i><i></i></span>' +
        '<span class="mk-products">' +
          '<span class="mk-prod"><span class="mk-photo mk-ph-a"></span><span class="mk-line"></span><span class="mk-price">$' + (19 + (h % 70)) + '</span></span>' +
          '<span class="mk-prod"><span class="mk-photo mk-ph-b"></span><span class="mk-line"></span><span class="mk-price">$' + (29 + ((h >>> 4) % 90)) + '</span></span>' +
          '<span class="mk-prod"><span class="mk-photo mk-ph-c"></span><span class="mk-line"></span><span class="mk-price">$' + (15 + ((h >>> 8) % 60)) + '</span></span>' +
        '</span></span>';
    }

    if (cat === "bold") {
      return '<span class="mk mk-bold" aria-hidden="true">' +
        '<span class="mk-blob mk-blob-a"></span><span class="mk-blob mk-blob-b"></span>' +
        '<span class="mk-nav"><span class="mk-logo">' + name + '</span><span class="mk-menu"><i></i><i></i></span></span>' +
        '<span class="mk-bold-title">' + name + '</span>' +
        '<span class="mk-bold-sub">' + tag + '</span>' +
        '<span class="mk-marquee"><b>DESIGN SYSTEM</b><b>·</b><b>COPY READY</b><b>·</b><b>' + name.toUpperCase() + '</b></span>' +
        '<span class="mk-cta mk-cta-accent">Explore ↗</span>' +
        '</span>';
    }

    /* hero — product / SaaS landing */
    return '<span class="mk mk-hero" aria-hidden="true">' +
      '<span class="mk-glow mk-glow-a"></span><span class="mk-glow mk-glow-b"></span>' +
      '<span class="mk-nav"><span class="mk-logo"><i></i>' + name + '</span><span class="mk-links"><b></b><b></b><b></b></span><span class="mk-cta mk-cta-accent mk-cta-xs">' + (isEn() ? "Sign up" : "시작하기") + '</span></span>' +
      '<span class="mk-hero-body">' +
        '<span class="mk-badge">' + tagLabel + '</span>' +
        '<span class="mk-h1">' + name + '<br><span>' + (isEn() ? "design system" : "디자인 스타일") + '</span></span>' +
        '<span class="mk-sub">' + tag + '</span>' +
        '<span class="mk-ctas"><span class="mk-cta mk-cta-accent">' + (isEn() ? "Get started" : "지금 시작") + '</span><span class="mk-cta mk-cta-ghost">' + (isEn() ? "Learn more" : "더 알아보기") + '</span></span>' +
      '</span>' +
      '<span class="mk-hero-card"><span class="mk-hc-bar"></span><span class="mk-hc-row"><i></i><i></i><i></i></span><span class="mk-hc-rows"><b></b><b></b><b></b></span></span>' +
      '</span>';
  }

  function previewBlock(style) {
    if (style.hasPreview) {
      return '<img src="' + esc(previewSrc(style)) + '" alt="' + esc(previewAlt(style)) + '" width="1200" height="750" loading="lazy" decoding="async" referrerpolicy="no-referrer">';
    }
    return mockHtml(style);
  }

  function cardHtml(style, index) {
    var bgT = token(style, "bg"), textT = token(style, "text"), accT = token(style, "accent");
    var bgHex = bgT ? bgT.hex : "#111111", textHex = textT ? textT.hex : "#ffffff", accHex = accT ? accT.hex : "#2563eb";
    var radius = style.radius || "8px";
    var title = isEn() ? style.tagline : style.taglineKo;
    var themeLabel = style.theme === "dark" ? t("dark") : t("light");
    var swatches = (style.colors || []).map(function (c) {
      var label = (c[2] ? c[2] + " " : "") + c[0];
      return '<span class="st-sw" style="background:' + esc(c[0]) + '" title="' + esc(label) + '"></span>';
    }).join("");
    var tags = (style.tags || []).map(function (tag) {
      return '<span class="st-tag">' + esc(TAGS[tag] ? TAGS[tag][lang] : tag) + "</span>";
    }).join("");
    var pvStyle = styleVars(style);
    var eager = (style.hasPreview && index < 4) ? ' loading="eager" fetchpriority="high"' : '';
    var img = previewBlock(style);
    if (style.hasPreview && eager) img = img.replace(' loading="lazy"', eager);

    return '<article class="st-card' + (style.hasPreview ? " has-shot" : " st-mockcard") + '" data-id="' + esc(style.id) + '" data-theme="' + esc(style.theme) + '" data-cat="' + esc(style.cat || "hero") + '" style="' + esc(pvStyle) + '">' +
      '<button type="button" class="st-pv" data-action="view" data-id="' + esc(style.id) + '" aria-label="' + esc(t("previewAria")(style.name)) + '">' +
        '<span class="st-pv-img' + (style.hasPreview ? "" : " is-mock") + '">' + img +
          '<span class="st-pv-scrim" aria-hidden="true"></span>' +
          '<span class="st-pv-host" aria-hidden="true">' + esc(sourceHost(style)) + '</span>' +
          '<span class="st-pv-zoom" aria-hidden="true">' + esc(isEn() ? "Preview" : "미리보기") + '</span>' +
        "</span>" +
        '<span class="st-swatches" aria-hidden="true">' + swatches + "</span>" +
      "</button>" +
      '<div class="st-body">' +
        '<div class="st-card-head"><h2 class="st-name">' + esc(style.name) + '</h2><span class="st-theme st-theme-' + esc(style.theme) + '">' + esc(themeLabel) + "</span></div>" +
        '<p class="st-tagline">' + esc(title) + "</p>" +
        (tags ? '<div class="st-tags">' + tags + "</div>" : "") +
        '<dl class="st-keys">' +
          '<div><dt>' + esc(t("bg")) + '</dt><dd><i class="st-dot" style="background:' + esc(bgHex) + '"></i>' + esc(bgHex.toUpperCase()) + "</dd></div>" +
          '<div><dt>' + esc(t("text")) + '</dt><dd><i class="st-dot" style="background:' + esc(textHex) + '"></i>' + esc(textHex.toUpperCase()) + "</dd></div>" +
          '<div><dt>' + esc(t("accent")) + '</dt><dd><i class="st-dot" style="background:' + esc(accHex) + '"></i>' + esc(accHex.toUpperCase()) + "</dd></div>" +
          '<div><dt>' + esc(t("font")) + "</dt><dd>" + esc(style.font || "sans-serif") + "</dd></div>" +
          '<div><dt>' + esc(t("radius")) + "</dt><dd>" + esc(radius) + "</dd></div>" +
        "</dl>" +
        '<div class="st-actions">' +
          '<button type="button" class="st-copy" data-action="copy" data-id="' + esc(style.id) + '">' + esc(t("copy")) + "</button>" +
          '<button type="button" class="st-view" data-action="view" data-id="' + esc(style.id) + '">' + esc(t("view")) + "</button>" +
        "</div>" +
      "</div>" +
    "</article>";
  }

  /* ------------------------------------------------------------ filter, search, paged rendering */
  function matchesFilter(style, filter) {
    if (filter === "all") return true;
    if (filter === "dark" || filter === "light") return style.theme === filter;
    return (style.tags || []).indexOf(filter) !== -1;
  }

  function filterCount(filter) {
    return DATA.filter(function (s) { return matchesFilter(s, filter); }).length;
  }

  function matchesQuery(style, query) {
    if (!query) return true;
    var tags = (style.tags || []).map(function (tag) { return TAGS[tag] ? TAGS[tag].ko + " " + TAGS[tag].en : tag; }).join(" ");
    var cols = (style.colors || []).map(function (c) { return c[0] + " " + (c[1] || "") + " " + (c[2] || ""); }).join(" ");
    var hay = [style.name, style.tagline, style.taglineKo, style.summary, style.summaryKo, style.font,
      style.cat || "", style.theme, sourceHost(style), tags, cols].join(" ").toLowerCase();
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

  function updateMeta() {
    var list = state.list;
    if (countEl) {
      countEl.textContent = t("results")(list.length) + (list.length > state.shown ? " · " + t("shownOf")(state.shown, list.length) : "");
    }
    if (resetEl) resetEl.hidden = !(state.filter !== "all" || state.q);
    if (emptyEl) emptyEl.hidden = list.length !== 0;
    if (grid) grid.hidden = list.length === 0;
    if (moreBtn) {
      var hasMore = state.shown < list.length;
      moreBtn.hidden = !hasMore;
      if (hasMore) moreBtn.innerHTML = esc(t("more")) + " <span>" + state.shown + " / " + list.length + "</span>";
    }
  }

  function setupObserver() {
    if (moreObserver) { moreObserver.disconnect(); moreObserver = null; }
    if (!moreBtn || !("IntersectionObserver" in window)) return;
    if (state.shown >= state.list.length) return;
    moreObserver = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) { appendPage(); break; }
      }
    }, { rootMargin: "800px 0px" });
    moreObserver.observe(moreBtn);
  }

  function renderGrid() {
    state.list = visibleStyles();
    state.shown = Math.min(PAGE, state.list.length);
    if (grid) grid.innerHTML = state.list.slice(0, state.shown).map(cardHtml).join("");
    updateMeta();
    setupObserver();
  }

  function appendPage() {
    if (state.busy) return;
    if (state.shown >= state.list.length) { updateMeta(); return; }
    state.busy = true;
    var start = state.shown;
    var next = state.list.slice(start, start + PAGE);
    state.shown = start + next.length;
    if (grid) grid.insertAdjacentHTML("beforeend", next.map(function (s, i) { return cardHtml(s, start + i); }).join(""));
    state.busy = false;
    updateMeta();
    setupObserver();
  }

  function renderDynamic() {
    renderStats();
    renderFilters();
    renderGrid();
    var totals = Array.prototype.slice.call(document.querySelectorAll("[data-st-total]"));
    totals.forEach(function (n) { n.textContent = DATA.length; });
    var shots = Array.prototype.slice.call(document.querySelectorAll("[data-st-shots]"));
    shots.forEach(function (n) { n.textContent = DATA.filter(function (s) { return s.hasPreview; }).length; });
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
    if (dialogCopy && dialogCopy.dataset.flashing !== "1" && dialogCopy.dataset.busy !== "1") dialogCopy.textContent = t("copy");
    if (moreBtn) moreBtn.setAttribute("aria-label", t("moreAria"));
    if (dialog && dialog.open && dialogStyle) fillDialog(dialogStyle);
  }

  /* ------------------------------------------------------------ toast, copy, md fetch */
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

  function mdUrl(style) { return "md/" + encodeURIComponent(style.id) + ".md"; }

  function getMd(style) {
    if (mdCache[style.id] != null) return Promise.resolve(mdCache[style.id]);
    if (mdInflight[style.id]) return mdInflight[style.id];
    var p = fetch(mdUrl(style), { cache: "force-cache" }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.text();
    }).then(function (text) {
      mdCache[style.id] = text;
      delete mdInflight[style.id];
      return text;
    }).catch(function (err) {
      delete mdInflight[style.id];
      throw err;
    });
    mdInflight[style.id] = p;
    return p;
  }

  function setBusy(btn, busy) {
    if (!btn) return;
    if (busy) {
      if (btn.dataset.busy === "1") return;
      btn.dataset.busy = "1";
      btn.dataset.label = btn.textContent;
      btn.textContent = t("loading");
      btn.classList.add("is-busy");
    } else {
      delete btn.dataset.busy;
      btn.classList.remove("is-busy");
      if (btn.dataset.flashing !== "1") btn.textContent = t("copy");
    }
  }

  function flashButton(btn) {
    if (!btn || btn.dataset.flashing === "1") return;
    btn.dataset.flashing = "1";
    btn.textContent = t("copied");
    btn.classList.add("is-done");
    setTimeout(function () {
      btn.classList.remove("is-done");
      delete btn.dataset.flashing;
      btn.textContent = t("copy");
    }, 1600);
  }

  function copyStyle(style, btn) {
    if (!style) return;
    setBusy(btn, true);
    getMd(style).then(function (text) {
      return copyText(text).then(function () {
        setBusy(btn, false);
        flashButton(btn);
        showToast(t("copiedToast")(style.name));
      });
    }).catch(function () {
      setBusy(btn, false);
      showToast(t("copyFailed"));
    });
  }

  /* ------------------------------------------------------------ dialog */
  function themeChip(style) {
    return '<span class="st-theme st-theme-' + esc(style.theme) + '">' + esc(style.theme === "dark" ? t("dark") : t("light")) + "</span>";
  }

  function fillDialog(style) {
    dialogStyle = style;
    dialogTitle.textContent = style.name + " — DESIGN.md";
    dialogMeta.textContent = isEn() ? style.tagline : style.taglineKo;
    if (dialogQuote) {
      dialogQuote.href = "/quote/?style=" + encodeURIComponent(style.name) +
        (style.id ? "&sid=" + encodeURIComponent(style.id) : "") + "&topic=landing&from=styles";
      dialogQuote.textContent = t("quoteCta");
    }
    var previewChip = '<span class="st-tag st-tag-plain">' + esc(style.hasPreview ? t("shot") : t("mock")) + "</span>";
    dialogChips.innerHTML = themeChip(style) +
      (style.tags || []).map(function (tag) { return '<span class="st-tag">' + esc(TAGS[tag] ? TAGS[tag][lang] : tag) + "</span>"; }).join("") +
      '<span class="st-tag st-tag-plain">' + esc(t("countColors")((style.colors || []).length)) + "</span>" + previewChip;

    if (style.hasPreview) {
      if (dialogPreview) { dialogPreview.classList.remove("is-mock"); dialogPreview.setAttribute("style", styleVars(style)); }
      if (dialogMock) { dialogMock.innerHTML = ""; dialogMock.hidden = true; }
      if (dialogImg) {
        dialogImg.hidden = false;
        var src = previewSrc(style);
        if (dialogImg.getAttribute("src") !== src) dialogImg.setAttribute("src", src);
        dialogImg.setAttribute("alt", previewAlt(style));
      }
    } else {
      if (dialogPreview) { dialogPreview.classList.add("is-mock"); dialogPreview.setAttribute("style", styleVars(style)); }
      if (dialogImg) { dialogImg.hidden = true; dialogImg.removeAttribute("src"); }
      if (dialogMock) {
        dialogMock.hidden = false;
        dialogMock.className = "mk-stage mk-cat-" + (style.cat || "hero");
        dialogMock.innerHTML = mockHtml(style);
      }
    }

    if (dialogMd) {
      dialogMd.textContent = t("mdLoading");
      dialogMd.scrollTop = 0;
      var wantId = style.id;
      getMd(style).then(function (text) {
        if (dialogStyle && dialogStyle.id === wantId && dialog && dialog.open) {
          dialogMd.textContent = text;
          dialogMd.scrollTop = 0;
        }
      }).catch(function () {
        if (dialogStyle && dialogStyle.id === wantId && dialog && dialog.open) {
          dialogMd.textContent = t("mdError");
        }
      });
    }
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

  /* ------------------------------------------------------------ language */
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

  /* ------------------------------------------------------------ events */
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
  if (moreBtn) moreBtn.addEventListener("click", appendPage);

  if (grid) {
    grid.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-action]");
      if (!btn) return;
      var style = BY_ID[btn.dataset.id];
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
      if (dialogCopy) { delete dialogCopy.dataset.flashing; delete dialogCopy.dataset.busy; dialogCopy.classList.remove("is-done", "is-busy"); dialogCopy.textContent = t("copy"); }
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

  /* ------------------------------------------------------------ initial render + deep link */
  initStaticLanguage();
  syncLanguage(lang);

  function openFromHash() {
    if (!location.hash) return false;
    var id = decodeURIComponent(location.hash.slice(1));
    var target = BY_ID[id];
    if (target) { openDialog(target, false); return true; }
    return false;
  }
  openFromHash();
  window.addEventListener("hashchange", function () {
    if (!openFromHash() && dialog && dialog.open) closeDialog();
  });
})();
