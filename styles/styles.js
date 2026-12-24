/* DX STUDIO Styles — 750+ reference design systems: filter, search, paged lazy grid,
   palette-driven preview cards, on-demand DESIGN.md fetch, modal and one-click copy. */
(function () {
  "use strict";

  var DATA = Array.isArray(window.DX_STYLES) ? window.DX_STYLES : [];
  var PAGE = 48;
  var LANG_KEY = "dxstudio.lang";
  var TAGS = {
    "editorial": { ko: "에디토리얼", en: "Editorial", ja: "エディトリアル", zh: "编辑风" },
    "dev-ai": { ko: "개발툴·AI", en: "Dev · AI", ja: "開発ツール・AI", zh: "开发工具 · AI" },
    "fintech": { ko: "핀테크", en: "Fintech", ja: "フィンテック", zh: "金融科技" },
    "commerce": { ko: "커머스", en: "Commerce", ja: "コマース", zh: "电商" },
    "saas": { ko: "SaaS·생산성", en: "SaaS · Productivity", ja: "SaaS・生産性", zh: "SaaS · 效率" },
    "design": { ko: "디자인·크리에이티브", en: "Design · Creative", ja: "デザイン・クリエイティブ", zh: "设计 · 创意" },
    "media": { ko: "미디어·게임", en: "Media · Games", ja: "メディア・ゲーム", zh: "媒体 · 游戏" },
    "auto": { ko: "하드웨어·모빌리티", en: "Hardware · Mobility", ja: "ハードウェア・モビリティ", zh: "硬件 · 出行" },
    "health": { ko: "헬스·교육", en: "Health · Education", ja: "ヘルス・教育", zh: "健康 · 教育" }
  };
  var FILTERS = [
    { id: "all", ko: "전체", en: "All", ja: "すべて", zh: "全部" },
    { id: "dark", ko: "다크", en: "Dark", ja: "ダーク", zh: "深色" },
    { id: "light", ko: "라이트", en: "Light", ja: "ライト", zh: "浅色" }
  ];
  Object.keys(TAGS).forEach(function (id) {
    FILTERS.push({ id: id, ko: TAGS[id].ko, en: TAGS[id].en, ja: TAGS[id].ja, zh: TAGS[id].zh });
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
      loading: "불러오는 중…", light: "라이트", dark: "다크",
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
      stats: "스타일",
      fav: "찜", favSaved: "찜됨", favAddAria: "찜하기", favRemoveAria: "찜 해제",
      favsTab: "찜한 목록", recentTab: "최근 복사",
      emptyFavTitle: "아직 찜한 스타일이 없어요", emptyFavText: "카드의 ♡를 눌러 여기에 모아 보세요.",
      emptyRecentTitle: "최근 복사한 스타일이 없어요", emptyRecentText: "DESIGN.md를 복사하면 여기에 최근 20개까지 자동 저장됩니다.",
      favOnToast: function (name) { return name + " 찜함"; }, favOffToast: "찜을 해제했습니다."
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
      copy: "Copy DESIGN.md", copied: "Copied ✓", view: "View spec", quoteCta: "Build this style as a one-page site — $49 →",
      loading: "Loading…", light: "Light", dark: "Dark",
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
      stats: "Styles",
      fav: "Save", favSaved: "Saved", favAddAria: "Save to favorites", favRemoveAria: "Remove from favorites",
      favsTab: "Favorites", recentTab: "Recent copies",
      emptyFavTitle: "No favorite styles yet", emptyFavText: "Tap ♡ on any card to keep it here.",
      emptyRecentTitle: "No recently copied styles", emptyRecentText: "Copied DESIGN.md files appear here — last 20 kept.",
      favOnToast: function (name) { return name + " saved to favorites"; }, favOffToast: "Removed from favorites."
    },
    ja: {
      title: "Webデザインスタイル · DESIGN.md — DX STUDIO",
      searchPh: "スタイル・ブランド・カラーコード・フォントを検索",
      searchAria: "デザインスタイルを検索",
      results: function (n) { return n + "件のスタイル"; },
      shownOf: function (a, b) { return a + " / " + b + " 表示"; },
      more: "もっと見る",
      moreAria: "スタイルをもっと見る",
      reset: "フィルターリセット",
      emptyTitle: "検索結果がありません。",
      emptyText: "別のキーワードやカテゴリを選んでください。",
      bg: "背景", text: "テキスト", accent: "アクセント", font: "フォント", radius: "角丸",
      copy: "DESIGN.mdをコピー", copied: "コピーしました ✓", view: "全体を見る", quoteCta: "このスタイルのまま5万ウォンで1ページ制作 →",
      loading: "読み込み中…", light: "ライト", dark: "ダーク",
      copiedToast: function (name) { return name + " のDESIGN.mdをコピーしました"; },
      copyFailed: "コピーに失敗しました。全体表示から直接選択してコピーしてください。",
      mdLoading: "DESIGN.mdを読み込み中…",
      mdError: "DESIGN.mdを読み込めませんでした。しばらくしてから再試行してください。",
      modalClose: "閉じる",
      modalAria: function (name) { return name + " のDESIGN.md"; },
      previewAria: function (name) { return name + " のDESIGN.mdを見る"; },
      dialogHint: "Cursor・Claude CodeなどのAIツールにそのまま貼り付けてください。",
      countColors: function (n) { return "カラー " + n + "色"; },
      shot: "実際のホームページキャプチャ", mock: "カラーベースのスタイルプレビュー",
      source: "出典",
      stats: "スタイル",
      fav: "お気に入り", favSaved: "お気に入り済み", favAddAria: "お気に入りに追加", favRemoveAria: "お気に入りから外す",
      favsTab: "お気に入り", recentTab: "最近コピー",
      emptyFavTitle: "お気に入りはまだありません", emptyFavText: "カードの ♡ を押すとここに集められます。",
      emptyRecentTitle: "最近コピーしたスタイルはありません", emptyRecentText: "DESIGN.mdをコピーすると直近20件までここに自動保存されます。",
      favOnToast: function (name) { return name + " をお気に入りに保存"; }, favOffToast: "お気に入りから外しました。"
    },
    zh: {
      title: "网页设计风格 · DESIGN.md — DX STUDIO",
      searchPh: "搜索风格、品牌、色号、字体",
      searchAria: "搜索设计风格",
      results: function (n) { return n + " 个风格"; },
      shownOf: function (a, b) { return "显示 " + a + " / " + b; },
      more: "加载更多",
      moreAria: "加载更多风格",
      reset: "重置筛选",
      emptyTitle: "没有找到结果。",
      emptyText: "试试其他关键词或分类。",
      bg: "背景", text: "文字", accent: "强调色", font: "字体", radius: "圆角",
      copy: "复制 DESIGN.md", copied: "已复制 ✓", view: "查看完整规范", quoteCta: "用这个风格做一个单页网站 — $49 →",
      loading: "加载中…", light: "浅色", dark: "深色",
      copiedToast: function (name) { return name + " 的 DESIGN.md 已复制"; },
      copyFailed: "复制失败。请在完整查看中手动选择并复制。",
      mdLoading: "正在加载 DESIGN.md…",
      mdError: "无法加载 DESIGN.md，请稍后再试。",
      modalClose: "关闭",
      modalAria: function (name) { return name + " DESIGN.md"; },
      previewAria: function (name) { return "查看 " + name + " 的 DESIGN.md"; },
      dialogHint: "直接粘贴到 Cursor、Claude Code、Codex 或 v0 等 AI 工具中。",
      countColors: function (n) { return "配色 " + n + " 种"; },
      shot: "真实首页截图", mock: "基于配色的风格预览",
      source: "来源",
      stats: "风格",
      fav: "收藏", favSaved: "已收藏", favAddAria: "加入收藏", favRemoveAria: "取消收藏",
      favsTab: "我的收藏", recentTab: "最近复制",
      emptyFavTitle: "还没有收藏的风格", emptyFavText: "点击卡片上的 ♡ 就能收藏到这里。",
      emptyRecentTitle: "还没有最近复制的风格", emptyRecentText: "复制 DESIGN.md 后会自动保存在这里（最近 20 个）。",
      favOnToast: function (name) { return name + " 已收藏"; }, favOffToast: "已取消收藏。"
    }
  };

  var lang = "ko";
  try {
    var urlLang = "";
    try { urlLang = String(new URLSearchParams(window.location.search).get("lang") || "").trim().toLowerCase(); } catch (e) {}
    if (urlLang === "ko" || urlLang === "en" || urlLang === "ja" || urlLang === "zh") {
      lang = urlLang;
      try { window.localStorage.setItem(LANG_KEY, urlLang); } catch (e) {}
    } else {
      var savedLang = window.localStorage.getItem(LANG_KEY);
      if (savedLang === "en" || savedLang === "ja" || savedLang === "zh") lang = savedLang;
    }
  } catch (e) {}
  var state = { filter: "all", q: "", shown: PAGE, list: [], busy: false, shelf: "" };
  var dialogStyle = null;
  var toastTimer = null;
  var mdCache = {};
  var mdInflight = {};
  var moreObserver = null;
  var BY_ID = {};
  DATA.forEach(function (s) { BY_ID[s.id] = s; });

  /* Favorites (♡) + recent copies — localStorage, login-free (dx_styles_favs_v1 / dx_styles_recent_v1) */
  var FAV_KEY = "dx_styles_favs_v1", RECENT_KEY = "dx_styles_recent_v1", MAX_RECENT = 20;
  function readLS(k, fb) { try { var v = JSON.parse(window.localStorage.getItem(k) || "null"); return v == null ? fb : v; } catch (e) { return fb; } }
  function writeLS(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var favs = readLS(FAV_KEY, []); if (!Array.isArray(favs)) favs = [];
  favs = favs.filter(function (id, i) { return typeof id === "string" && BY_ID[id] && favs.indexOf(id) === i; });
  var recent = readLS(RECENT_KEY, []); if (!Array.isArray(recent)) recent = [];
  recent = recent.filter(function (r) { return r && typeof r.id === "string" && BY_ID[r.id] && typeof r.ts === "number"; }).sort(function (a, b) { return b.ts - a.ts; });
  var recentSeen = {}; recent = recent.filter(function (r) { if (recentSeen[r.id]) return false; recentSeen[r.id] = 1; return true; }).slice(0, MAX_RECENT);
  function isFav(id) { return favs.indexOf(id) !== -1; }
  function inRecent(id) { for (var i = 0; i < recent.length; i++) if (recent[i].id === id) return true; return false; }
  function syncFavUI() {
    if (!grid) return;
    var btns = grid.querySelectorAll(".st-fav");
    Array.prototype.forEach.call(btns, function (b) {
      var id = b.getAttribute("data-id"), on = isFav(id), st = BY_ID[id] || { name: "" };
      b.classList.toggle("on", on); b.textContent = on ? "♥" : "♡";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      var lb = (on ? t("favRemoveAria") : t("favAddAria")) + ": " + st.name;
      b.setAttribute("aria-label", lb); b.title = lb;
    });
  }
  function updateDialogFav() {
    if (!dialogFav || !dialogStyle) return;
    var on = isFav(dialogStyle.id);
    dialogFav.textContent = on ? "♥ " + t("favSaved") : "♡ " + t("fav");
    dialogFav.setAttribute("aria-pressed", on ? "true" : "false");
    dialogFav.classList.toggle("on", on);
  }
  function toggleFav(id) {
    if (!BY_ID[id]) return;
    var i = favs.indexOf(id);
    if (i > -1) { favs.splice(i, 1); showToast(t("favOffToast")); }
    else { favs.unshift(id); showToast(t("favOnToast")(BY_ID[id].name)); }
    writeLS(FAV_KEY, favs);
    syncFavUI(); updateDialogFav(); renderShelf();
    if (state.shelf === "favs") renderGrid();
  }
  function addRecent(id) {
    if (!id || !BY_ID[id]) return;
    recent = recent.filter(function (r) { return r.id !== id; });
    recent.unshift({ id: id, ts: Date.now() });
    if (recent.length > MAX_RECENT) recent = recent.slice(0, MAX_RECENT);
    writeLS(RECENT_KEY, recent);
    renderShelf();
    if (state.shelf === "recent") renderGrid();
  }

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
  var dialogFav = document.getElementById("stDialogFav");
  var dialogCloseBtn = document.getElementById("stDialogCloseBtn");
  var toastEl = document.getElementById("stToast");

  function t(key) { return I18N[lang][key]; }
  function isEn() { return lang === "en"; }
  function isJa() { return lang === "ja"; }
  function isZh() { return lang === "zh"; }
  function ui(ko, en, ja, zh) { return lang === "ko" ? ko : lang === "en" ? en : lang === "zh" ? (zh || ja || en) : ja; }
  function trKey(item) { return lang === "ko" ? item.ko : lang === "en" ? item.en : lang === "zh" ? (item.zh || item.en) : (item.ja || item.en); }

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
    return style.name + (isEn() ? " homepage hero preview" : isJa() ? " ホームページヒーロープレビュー" : isZh() ? " 首页主视觉预览" : " 홈페이지 히어로 미리보기");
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
    var s = (isEn() || isJa() || isZh()) ? (style.tagline || style.taglineKo || "") : (style.taglineKo || style.tagline || "");
    s = String(s).replace(/[`*_]/g, "");
    return s.length > 42 ? s.slice(0, 40).replace(/\s+\S*$/, "") + "…" : s;
  }

  function mockHtml(style) {
    var name = esc(style.name);
    var cat = style.cat || "hero";
    var tag = esc(shortTag(style));
    var h = hashNum(style.id);
    var host = esc(sourceHost(style));
    var tagLabel = esc((style.tags && style.tags[0] && TAGS[style.tags[0]]) ? TAGS[style.tags[0]][lang] : ui("스타일", "Style", "スタイル", "风格"));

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
      '<span class="mk-nav"><span class="mk-logo"><i></i>' + name + '</span><span class="mk-links"><b></b><b></b><b></b></span><span class="mk-cta mk-cta-accent mk-cta-xs">' + ui("시작하기", "Sign up", "始める", "开始使用") + '</span></span>' +
      '<span class="mk-hero-body">' +
        '<span class="mk-badge">' + tagLabel + '</span>' +
        '<span class="mk-h1">' + name + '<br><span>' + ui("디자인 스타일", "design system", "デザインスタイル", "设计系统") + '</span></span>' +
        '<span class="mk-sub">' + tag + '</span>' +
        '<span class="mk-ctas"><span class="mk-cta mk-cta-accent">' + ui("지금 시작", "Get started", "今すぐ始める", "立即开始") + '</span><span class="mk-cta mk-cta-ghost">' + ui("더 알아보기", "Learn more", "詳しく見る", "了解更多") + '</span></span>' +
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
    var title = (isEn() || isJa() || isZh()) ? (style.tagline || style.taglineKo || "") : (style.taglineKo || style.tagline || "");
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
          '<span class="st-pv-zoom" aria-hidden="true">' + esc(ui("미리보기", "Preview", "プレビュー", "预览")) + '</span>' +
        "</span>" +
        '<span class="st-swatches" aria-hidden="true">' + swatches + "</span>" +
      "</button>" +
      '<div class="st-body">' +
        '<div class="st-card-head"><h2 class="st-name">' + esc(style.name) + '</h2><span class="st-card-tools"><span class="st-theme st-theme-' + esc(style.theme) + '">' + esc(themeLabel) + '</span><button type="button" class="st-fav' + (isFav(style.id) ? " on" : "") + '" data-action="fav" data-id="' + esc(style.id) + '" aria-pressed="' + (isFav(style.id) ? "true" : "false") + '" aria-label="' + esc((isFav(style.id) ? t("favRemoveAria") : t("favAddAria")) + ": " + style.name) + '" title="' + esc((isFav(style.id) ? t("favRemoveAria") : t("favAddAria")) + ": " + style.name) + '">' + (isFav(style.id) ? "♥" : "♡") + '</button></span></div>' +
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
    var list = DATA.filter(function (s) {
      if (state.shelf === "favs" && !isFav(s.id)) return false;
      if (state.shelf === "recent" && !inRecent(s.id)) return false;
      return matchesFilter(s, state.filter) && matchesQuery(s, state.q);
    });
    if (state.shelf === "recent") {
      var rank = {}; for (var i = 0; i < recent.length; i++) rank[recent[i].id] = i;
      list.sort(function (a, b) { return (rank[a.id] == null ? 1e9 : rank[a.id]) - (rank[b.id] == null ? 1e9 : rank[b.id]); });
    }
    return list;
  }

  function renderFilters() {
    if (!filtersEl) return;
    filtersEl.innerHTML = FILTERS.map(function (f) {
      var active = f.id === state.filter;
      return '<button type="button" class="st-chip' + (active ? " is-active" : "") + '" data-filter="' + f.id +
        '" aria-pressed="' + active + '">' + esc(trKey(f)) +
        ' <span class="st-chip-n">' + filterCount(f.id) + "</span></button>";
    }).join("");
  }

  function renderShelf() {
    var shelfEl = document.getElementById("stShelf");
    if (!shelfEl) return;
    shelfEl.innerHTML =
      '<button type="button" class="st-chip st-shelf-chip' + (state.shelf === "favs" ? " is-active" : "") + '" data-shelf="favs" aria-pressed="' + (state.shelf === "favs" ? "true" : "false") + '"><span aria-hidden="true">♡</span> ' + esc(t("favsTab")) + ' <span class="st-chip-n">' + favs.length + '</span></button>' +
      '<button type="button" class="st-chip st-shelf-chip' + (state.shelf === "recent" ? " is-active" : "") + '" data-shelf="recent" aria-pressed="' + (state.shelf === "recent" ? "true" : "false") + '"><span aria-hidden="true">↺</span> ' + esc(t("recentTab")) + ' <span class="st-chip-n">' + recent.length + '</span></button>';
  }

  function renderStats() {
    if (!statsEl) return;
    var dark = DATA.filter(function (s) { return s.theme === "dark"; }).length;
    var light = DATA.length - dark;
    statsEl.innerHTML =
      '<div><strong>' + DATA.length + '</strong><span>' + esc(t("stats")) + "</span></div>" +
      '<div><strong>' + light + '</strong><span>' + esc(t("light")) + "</span></div>" +
      '<div><strong>' + dark + '</strong><span>' + esc(t("dark")) + "</span></div>";
  }

  function updateEmptyCopy() {
    if (!emptyEl) return;
    var et = emptyEl.querySelector("h3"), ep = emptyEl.querySelector("p"), er = emptyEl.querySelector("button");
    var shelfEmpty = state.shelf && (state.shelf === "favs" ? !favs.length : !recent.length);
    if (et) et.textContent = shelfEmpty ? t(state.shelf === "favs" ? "emptyFavTitle" : "emptyRecentTitle") : t("emptyTitle");
    if (ep) ep.textContent = shelfEmpty ? t(state.shelf === "favs" ? "emptyFavText" : "emptyRecentText") : t("emptyText");
    if (er) er.textContent = t("reset");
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
    renderShelf();
    renderGrid();
    var totals = Array.prototype.slice.call(document.querySelectorAll("[data-st-total]"));
    totals.forEach(function (n) { n.textContent = DATA.length; });
    var shots = Array.prototype.slice.call(document.querySelectorAll("[data-st-shots]"));
    shots.forEach(function (n) { n.textContent = DATA.filter(function (s) { return s.hasPreview; }).length; });
    if (searchEl) {
      searchEl.placeholder = t("searchPh");
      searchEl.setAttribute("aria-label", t("searchAria"));
    }
    updateEmptyCopy();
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
        addRecent(style.id);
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
    dialogMeta.textContent = (isEn() || isJa() || isZh()) ? (style.tagline || style.taglineKo || "") : (style.taglineKo || style.tagline || "");
    updateDialogFav();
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
    nodes.forEach(function (n) { n.innerHTML = lang === "en" ? n.dataset.en : lang === "ja" ? (JA_BY_EN[n.dataset.en] || n.dataset.en) : lang === "zh" ? (ZH_BY_EN[n.dataset.en] || n.dataset.en) : n.dataset.ko; });
    var phNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-ph]"));
    phNodes.forEach(function (n) { n.setAttribute("placeholder", lang === "en" ? n.dataset.enPh : lang === "ja" ? (JA_PH[n.dataset.enPh] || n.dataset.enPh) : lang === "zh" ? (ZH_PH[n.dataset.enPh] || n.dataset.enPh) : n.dataset.koPh); });
    var ariaNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-aria]"));
    ariaNodes.forEach(function (n) { n.setAttribute("aria-label", lang === "en" ? n.dataset.enAria : lang === "ja" ? (JA_ARIA[n.dataset.enAria] || n.dataset.enAria) : lang === "zh" ? (ZH_ARIA[n.dataset.enAria] || n.dataset.enAria) : n.dataset.koAria); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-ko-aria]"), function (n) {
      var orig = n.dataset.koAria;
      n.setAttribute("aria-label", lang === "ko" ? orig : lang === "ja" ? (JA_ARIA_KO[orig] || orig) : lang === "zh" ? (ZH_ARIA_KO[orig] || orig) : orig);
    });
    var btns = Array.prototype.slice.call(document.querySelectorAll(".dx-lang button"));
    btns.forEach(function (b) {
      var on = b.dataset.lang === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderDynamic();
    if (lang === "ja") setTimeout(applyJaStatic, 0);
    if (lang === "zh") setTimeout(applyZhStatic, 0);
  }

  function initStaticLanguage() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-en]"));
    nodes.forEach(function (n) { if (!n.dataset.ko) n.dataset.ko = n.innerHTML; });
    var phNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-ph]"));
    phNodes.forEach(function (n) { if (!n.dataset.koPh) n.dataset.koPh = n.getAttribute("placeholder") || ""; });
    var ariaNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-aria]"));
    ariaNodes.forEach(function (n) { if (!n.dataset.koAria) n.dataset.koAria = n.getAttribute("aria-label") || ""; });
    Array.prototype.forEach.call(document.querySelectorAll("[aria-label]"), function (n) {
      var v = n.getAttribute("aria-label") || "";
      if ((JA_ARIA_KO[v] || ZH_ARIA_KO[v]) && !n.hasAttribute("data-ko-aria")) n.setAttribute("data-ko-aria", v);
    });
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
  var shelfEl = document.getElementById("stShelf");
  if (shelfEl) shelfEl.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-shelf]") : null;
    if (!b) return;
    state.shelf = state.shelf === b.dataset.shelf ? "" : b.dataset.shelf;
    renderShelf();
    renderGrid();
    updateEmptyCopy();
  });
  function resetFilters() {
    state.filter = "all";
    state.q = "";
    state.shelf = "";
    if (searchEl) searchEl.value = "";
    renderFilters();
    renderShelf();
    renderGrid();
    updateEmptyCopy();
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
      else if (btn.dataset.action === "fav") toggleFav(btn.dataset.id);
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
  if (dialogFav) dialogFav.addEventListener("click", function () { if (dialogStyle) toggleFav(dialogStyle.id); });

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
      try {
        var u = new URL(window.location.href);
        u.searchParams.set("lang", lang);
        history.replaceState(null, "", u.pathname + u.search + u.hash);
      } catch (e) {}
    });
  });


  /* ------------------------------------------------------------ Japanese (JA) static copy + side effects */
  var JA_BY_EN = {
  "AI Prompts": "AIプロンプト",
  "Launch Service": "サービス宣伝",
  "Design Styles · DESIGN.md": "デザインスタイル · DESIGN.md",
  "Developer Community": "開発者コミュニティ",
  "Games · Apps": "ゲーム・アプリ",
  "3D World Map": "3D世界地図",
  "Channels": "運営チャンネル",
  "Account": "アカウント",
  "Web Design Styles": "Webデザインスタイル",
  "Colors, type and spacing from 752 real products as a ready-made <strong>DESIGN.md</strong> — plus real homepage captures for 24 popular sites and palette-driven preview cards for every brand. Copy a card and paste it straight into Cursor, Claude Code, Codex or v0.": "実際のプロダクト<strong>752種</strong>のカラー・タイポ・余白をまとめた<strong>DESIGN.md</strong>ディレクトリ。人気24サイトは実際のホームページヒーロー画面も収録し、ほかのブランドもカラーパレットで再現したプレビューカードで紹介します。カードからコピーしてCursor・Claude Code・CodexなどのAIツールにそのまま貼り付けてください。",
  "Build this style as a one-page site — $49 →": "このスタイルのまま5万ウォンで1ページ制作 →",
  "Sponsor slot open · Feature your AI tool or product ($49/mo · exclusive single slot)": "スポンサー枠 空きあり · AIツール / アプリ / サービスを掲載しませんか（月$49 · 独占1枠）",
  "Book slot →": "広告の問い合わせ →",
  "Reference style guides — not official brand documentation.": "参考用のスタイルガイドです。各ブランドの公式ドキュメントではありません。",
  "Open-source DESIGN.md collections: <a href=\"https://github.com/VoltAgent/awesome-design-md\" rel=\"noopener nofollow\" target=\"_blank\">VoltAgent/awesome-design-md</a> (MIT), <a href=\"https://github.com/Duply-AI/design-md\" rel=\"noopener nofollow\" target=\"_blank\">Duply-AI/design-md</a> (CC BY 4.0), <a href=\"https://github.com/WebDesignHot/design-md\" rel=\"noopener nofollow\" target=\"_blank\">WebDesignHot/design-md</a> (MIT).": "オープンソースのDESIGN.mdコレクション出典: <a href=\"https://github.com/VoltAgent/awesome-design-md\" rel=\"noopener nofollow\" target=\"_blank\">VoltAgent/awesome-design-md</a> (MIT) · <a href=\"https://github.com/Duply-AI/design-md\" rel=\"noopener nofollow\" target=\"_blank\">Duply-AI/design-md</a> (CC BY 4.0) · <a href=\"https://github.com/WebDesignHot/design-md\" rel=\"noopener nofollow\" target=\"_blank\">WebDesignHot/design-md</a> (MIT)",
  "Turn this style into a real site": "このスタイルのまま、5万ウォンで1ページホームページ",
  "Design direction settled. DX STUDIO builds it — a one-page site for $49, a full web/app build by quote — and LaunchDesk puts it on 1,000+ global channels.": "デザインの方向性は決まりました。1ページホームページは5万ウォン、Web・アプリ全体の制作は見積もりの相談、海外ローンチはLaunchDeskが担当します。",
  "One-page site — $49 →": "このスタイルのまま5万ウォンで1ページ制作 →",
  "Full build — request a quote →": "Web・アプリ全体の制作 見積もりの相談 →",
  "LaunchDesk — 1,000+ global channels →": "LaunchDesk — グローバル1,000+チャンネルへ登録 →",
  "New prompts · new web games · free resources only, sent rarely": "新しいプロンプト・新作Webゲーム・無料素材だけをたまにお届けします",
  "Notify me": "通知を受け取る",
  "About": "会社紹介",
  "Dev blog": "開発ブログ",
  "Get a quote": "見積もりの相談",
  "LaunchDesk": "LaunchDesk",
  "Terms": "利用規約",
  "Privacy": "プライバシーポリシー",
  "Privacy choices": "プライバシー設定",
  "DX Studio (디엑스스튜디오) · Representative Lee Kwan-Seung · Business registration no. 404-45-01177 · Room 502-314, 581 Cheongneung-daero, Namdong-gu, Incheon, Republic of Korea · <a href='mailto:kslee@dxstudio.dev'>kslee@dxstudio.dev</a>": "ディエックススタジオ (DX STUDIO) · 代表 イ・グァンスン · 事業者登録番号 404-45-01177 · 大韓民国 仁川広域市 南洞区 チョンヌン大路 581, 502-314号 (ノンヒョン洞, クァンソンプラザ) · <a href='mailto:kslee@dxstudio.dev'>kslee@dxstudio.dev</a>",
  "Website analytics": "Webサイトのアクセス解析",
  "Allow Google Analytics to help us improve this website? You can use every feature without it.": "サイト改善のためGoogle Analyticsを許可しますか？拒否してもすべての機能を利用できます。",
  "Website privacy policy": "ホームページのプライバシー案内",
  "Decline": "拒否",
  "Allow": "許可",
  "Paste it straight into Cursor, Claude Code, Codex or v0.": "Cursor・Claude Code・Codex・v0などにそのまま貼り付けてください。",
  "Close": "閉じる",
  "Copy DESIGN.md": "DESIGN.mdをコピー"
};
  var JA_PH = {
  "Search styles, brands, hex codes, fonts": "スタイル・ブランド・カラーコード・フォントを検索",
  "Email address": "メールアドレス"
};
  var JA_ARIA = {
  "Close": "閉じる",
  "Email address": "メールアドレス",
  "Search design styles": "デザインスタイルを検索"
};
  var JA_ARIA_KO = {"검색 및 필터": "検索とフィルター", "스폰서 슬롯": "スポンサー枠", "카테고리": "カテゴリー", "디자인 스타일 목록": "デザインスタイル一覧", "사이트 안내": "サイト案内", "제작 및 런칭": "制作とローンチ"};
  var JA_DX = {"프로젝트": "プロジェクト", "AI 영상 프롬프트 22,816개": "AI動画プロンプト 22,816件", "글로벌 1,000+ 채널 마케팅": "グローバル1,000+チャンネルへマーケティング", "출시 게임·앱 구경하기": "リリース済みゲーム・アプリを見る"};
  var NEWS_JA = {"알림 신청 완료! 새 소식이 생기면 가끔만 보내드려요. (해지는 메일 회신으로)": "登録完了！新しいお知らせができたときだけ、たまにお送りします。（配信停止はメールへ返信）", "이미 구독 중이에요. 새 소식이 생기면 보내드릴게요.": "すでに登録済みです。新しいお知らせができたらお送りします。", "이메일 주소를 확인해 주세요.": "メールアドレスを確認してください。", "잠시 후 다시 시도해 주세요.": "しばらくしてからもう一度お試しください。"};
  function applyJaStatic() {
    if (lang !== "ja") return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-dx-ko][data-dx-en]"), function (n) {
      var j = JA_DX[n.dataset.dxKo]; if (j) n.textContent = j;
    });
    var sp = document.getElementById("stSponsorStats");
    if (sp && !sp.hidden && sp.dataset.ja) sp.innerHTML = sp.dataset.ja;
    var ni = document.querySelector(".dx-news-input");
    if (ni) { ni.setAttribute("placeholder", "メールアドレス"); ni.setAttribute("aria-label", "メールアドレス"); }
    Array.prototype.forEach.call(document.querySelectorAll("[data-news-msg]"), function (msg) { if (msg.textContent && NEWS_JA[msg.textContent]) msg.textContent = NEWS_JA[msg.textContent]; });
  }
  if (window.MutationObserver) new MutationObserver(function () { if (lang === "ja") setTimeout(applyJaStatic, 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (window.MutationObserver) Array.prototype.forEach.call(document.querySelectorAll("[data-news-msg]"), function (msg) {
    new MutationObserver(function () { if (lang === "ja" && msg.textContent && NEWS_JA[msg.textContent]) msg.textContent = NEWS_JA[msg.textContent]; }).observe(msg, { childList: true, characterData: true, subtree: true });
  });
  /* ------------------------------------------------------------ Chinese (ZH) static copy + side effects */
  var ZH_BY_EN = {
  "AI Prompts": "AI 提示词",
  "Launch Service": "服务推广",
  "Design Styles · DESIGN.md": "设计风格 · DESIGN.md",
  "Developer Community": "开发者社区",
  "Games · Apps": "游戏 · 应用",
  "3D World Map": "3D 世界地图",
  "Channels": "运营频道",
  "Account": "账户",
  "Web Design Styles": "网页设计风格",
  "Colors, type and spacing from 752 real products as a ready-made <strong>DESIGN.md</strong> — plus real homepage captures for 24 popular sites and palette-driven preview cards for every brand. Copy a card and paste it straight into Cursor, Claude Code, Codex or v0.": "收录 752 个真实产品的配色、字体与间距，整理成可直接使用的 <strong>DESIGN.md</strong>——24 个热门网站附真实首页主视觉截图，其余品牌也提供基于配色还原的预览卡片。从卡片复制后，直接粘贴到 Cursor、Claude Code、Codex 或 v0 等 AI 工具中。",
  "Build this style as a one-page site — $49 →": "用这个风格做一个单页网站 — $49 →",
  "Sponsor slot open · Feature your AI tool or product ($49/mo · exclusive single slot)": "赞助位空缺 · 展示你的 AI 工具 / 应用 / 服务（每月 $49 · 独家 1 席）",
  "Book slot →": "广告咨询 →",
  "Reference style guides — not official brand documentation.": "仅供参考的风格指南，并非各品牌的官方文档。",
  "Open-source DESIGN.md collections: <a href=\"https://github.com/VoltAgent/awesome-design-md\" rel=\"noopener nofollow\" target=\"_blank\">VoltAgent/awesome-design-md</a> (MIT), <a href=\"https://github.com/Duply-AI/design-md\" rel=\"noopener nofollow\" target=\"_blank\">Duply-AI/design-md</a> (CC BY 4.0), <a href=\"https://github.com/WebDesignHot/design-md\" rel=\"noopener nofollow\" target=\"_blank\">WebDesignHot/design-md</a> (MIT).": "开源 DESIGN.md 合集来源：<a href=\"https://github.com/VoltAgent/awesome-design-md\" rel=\"noopener nofollow\" target=\"_blank\">VoltAgent/awesome-design-md</a> (MIT) · <a href=\"https://github.com/Duply-AI/design-md\" rel=\"noopener nofollow\" target=\"_blank\">Duply-AI/design-md</a> (CC BY 4.0) · <a href=\"https://github.com/WebDesignHot/design-md\" rel=\"noopener nofollow\" target=\"_blank\">WebDesignHot/design-md</a> (MIT)",
  "Turn this style into a real site": "用这个风格做一个真正的网站",
  "Design direction settled. DX STUDIO builds it — a one-page site for $49, a full web/app build by quote — and LaunchDesk puts it on 1,000+ global channels.": "设计方向已经确定。单页网站 5 万韩元，完整网页 / 应用开发请咨询报价，海外上线交给 LaunchDesk——覆盖全球 1,000+ 渠道。",
  "One-page site — $49 →": "单页网站 — $49 →",
  "Full build — request a quote →": "完整开发 — 咨询报价 →",
  "LaunchDesk — 1,000+ global channels →": "LaunchDesk — 全球 1,000+ 渠道发布 →",
  "New prompts · new web games · free resources only, sent rarely": "新提示词 · 新网页游戏 · 只发免费资源，偶尔发送",
  "Notify me": "通知我",
  "About": "关于我们",
  "Dev blog": "开发博客",
  "Get a quote": "咨询报价",
  "LaunchDesk": "LaunchDesk",
  "Terms": "使用条款",
  "Privacy": "隐私政策",
  "Privacy choices": "隐私设置",
  "DX Studio (디엑스스튜디오) · Representative Lee Kwan-Seung · Business registration no. 404-45-01177 · Room 502-314, 581 Cheongneung-daero, Namdong-gu, Incheon, Republic of Korea · <a href='mailto:kslee@dxstudio.dev'>kslee@dxstudio.dev</a>": "DX Studio（디엑스스튜디오） · 代表 Lee Kwan-Seung · 营业执照号 404-45-01177 · 韩国仁川广域市南洞区青陵大路 581, 502-314号 · <a href='mailto:kslee@dxstudio.dev'>kslee@dxstudio.dev</a>",
  "Website analytics": "网站访问统计",
  "Allow Google Analytics to help us improve this website? You can use every feature without it.": "允许使用 Google Analytics 帮助我们改进网站吗？拒绝后也能使用全部功能。",
  "Website privacy policy": "网站隐私政策",
  "Decline": "拒绝",
  "Allow": "允许",
  "Paste it straight into Cursor, Claude Code, Codex or v0.": "直接粘贴到 Cursor、Claude Code、Codex 或 v0 中。",
  "Close": "关闭",
  "Copy DESIGN.md": "复制 DESIGN.md"
};
  var ZH_PH = {"Search styles, brands, hex codes, fonts": "搜索风格、品牌、色号、字体", "Email address": "邮箱地址"};
  var ZH_ARIA = {"Close": "关闭", "Email address": "邮箱地址", "Search design styles": "搜索设计风格"};
  var ZH_ARIA_KO = {"검색 및 필터": "搜索与筛选", "스폰서 슬롯": "赞助位", "카테고리": "分类", "디자인 스타일 목록": "设计风格列表", "사이트 안내": "网站导航", "제작 및 런칭": "制作与上线"};
  var ZH_DX = {"프로젝트": "项目", "AI 영상 프롬프트 22,816개": "22,816 条 AI 视频提示词", "글로벌 1,000+ 채널 마케팅": "全球 1,000+ 渠道营销", "출시 게임·앱 구경하기": "看看已上架的游戏 · 应用"};
  var NEWS_ZH = {"알림 신청 완료! 새 소식이 생기면 가끔만 보내드려요. (해지는 메일 회신으로)": "订阅成功！有新消息时我们会偶尔通知您。（回复邮件即可取消订阅）", "이미 구독 중이에요. 새 소식이 생기면 보내드릴게요.": "您已经订阅了。有新消息时我们会通知您。", "이메일 주소를 확인해 주세요.": "请检查邮箱地址。", "잠시 후 다시 시도해 주세요.": "请稍后再试。"};
  function applyZhStatic() {
    if (lang !== "zh") return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-dx-ko][data-dx-en]"), function (n) {
      var j = ZH_DX[n.dataset.dxKo]; if (j) n.textContent = j;
    });
    var sp = document.getElementById("stSponsorStats");
    if (sp && !sp.hidden && sp.dataset.zh) sp.innerHTML = sp.dataset.zh;
    var ni = document.querySelector(".dx-news-input");
    if (ni) { ni.setAttribute("placeholder", "邮箱地址"); ni.setAttribute("aria-label", "邮箱地址"); }
    Array.prototype.forEach.call(document.querySelectorAll("[data-news-msg]"), function (msg) { if (msg.textContent && NEWS_ZH[msg.textContent]) msg.textContent = NEWS_ZH[msg.textContent]; });
  }
  if (window.MutationObserver) new MutationObserver(function () { if (lang === "zh") setTimeout(applyZhStatic, 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (window.MutationObserver) Array.prototype.forEach.call(document.querySelectorAll("[data-news-msg]"), function (msg) {
    new MutationObserver(function () { if (lang === "zh" && msg.textContent && NEWS_ZH[msg.textContent]) msg.textContent = NEWS_ZH[msg.textContent]; }).observe(msg, { childList: true, characterData: true, subtree: true });
  });
  window.addEventListener("storage", function (e) {
    if (e.key === FAV_KEY) {
      var f = readLS(FAV_KEY, []); favs = Array.isArray(f) ? f.filter(function (id, i) { return typeof id === "string" && BY_ID[id] && f.indexOf(id) === i; }) : [];
      syncFavUI(); updateDialogFav(); renderShelf(); if (state.shelf === "favs") renderGrid();
    } else if (e.key === RECENT_KEY) {
      var r = readLS(RECENT_KEY, []); recent = Array.isArray(r) ? r.filter(function (x) { return x && typeof x.id === "string" && BY_ID[x.id] && typeof x.ts === "number"; }).sort(function (a, b) { return b.ts - a.ts; }).slice(0, MAX_RECENT) : [];
      renderShelf(); if (state.shelf === "recent") renderGrid();
    }
  });

  /* ------------------------------------------------------------ initial render + deep link */
  try { var q0 = String(new URLSearchParams(window.location.search).get("q") || "").trim(); if (q0) { state.q = q0.slice(0, 120); if (searchEl) searchEl.value = state.q; } } catch (e) {}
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
