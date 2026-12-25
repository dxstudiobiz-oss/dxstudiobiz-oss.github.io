/* Icon dictionary — /icons/ (Lucide, ISC). Vanilla JS on top of /assets/dx-toolkit.js */
(function () {
  "use strict";

  var STR = {
    ko: {
      count: "{n}개 아이콘", reset: "필터 초기화", more: "더 보기 (+{n})", all: "전체",
      fav: "찜", favOnly: "찜만 보기", favOnlyOn: "찜만 보는 중", recent: "최근 복사",
      load: "아이콘 데이터 불러오는 중…", err: "아이콘 데이터를 불러오지 못했습니다. 새로고침해 주세요.",
      emptyT: "검색 결과가 없습니다.", emptyP: "다른 이름·태그나 카테고리를 선택해 보세요.",
      copied: "복사했습니다 ✓", copiedName: "컴포넌트 이름을 복사했습니다 ✓", copyFail: "복사하지 못했습니다. 다시 시도해 주세요.",
      svgT: "SVG 코드 복사", htmlT: "HTML(CDN) 스니펫 복사", jsxT: "React(JSX) 스니펫 복사", nameT: "컴포넌트 이름 복사",
      favorite: "찜하기", unfavorite: "찜 해제", detail: "크게 보기", dialogSub: "Lucide · {cat}",
      uses: "사용 예", tags: "태그", auto: "테마색", noRec: ""
    },
    en: {
      count: "{n} icons", reset: "Reset filters", more: "Show more (+{n})", all: "All",
      fav: "Favorites", favOnly: "Favorites only", favOnlyOn: "Showing favorites", recent: "Recent copies",
      load: "Loading icon data…", err: "Could not load the icon data. Please reload the page.",
      emptyT: "Nothing matched.", emptyP: "Try another name, tag or category.",
      copied: "Copied ✓", copiedName: "Component name copied ✓", copyFail: "Could not copy. Please try again.",
      svgT: "Copy SVG code", htmlT: "Copy HTML (CDN) snippet", jsxT: "Copy React (JSX) snippet", nameT: "Copy component name",
      favorite: "Add to favorites", unfavorite: "Remove from favorites", detail: "Open preview", dialogSub: "Lucide · {cat}",
      uses: "Use cases", tags: "Tags", auto: "Theme color", noRec: ""
    },
    ja: {
      count: "{n}個のアイコン", reset: "フィルターを初期化", more: "もっと見る (+{n})", all: "すべて",
      fav: "お気に入り", favOnly: "お気に入りのみ", favOnlyOn: "お気に入り表示中", recent: "最近のコピー",
      load: "アイコンデータを読み込み中…", err: "アイコンデータを読み込めませんでした。ページを再読み込みしてください。",
      emptyT: "該当する結果がありません。", emptyP: "別の名前・タグやカテゴリをお試しください。",
      copied: "コピーしました ✓", copiedName: "コンポーネント名をコピーしました ✓", copyFail: "コピーできませんでした。もう一度お試しください。",
      svgT: "SVGコードをコピー", htmlT: "HTML（CDN）スニペットをコピー", jsxT: "React（JSX）スニペットをコピー", nameT: "コンポーネント名をコピー",
      favorite: "お気に入りに追加", unfavorite: "お気に入りから削除", detail: "大きく表示", dialogSub: "Lucide · {cat}",
      uses: "使用例", tags: "タグ", auto: "テーマ色", noRec: ""
    },
    zh: {
      count: "{n} 个图标", reset: "重置筛选", more: "加载更多 (+{n})", all: "全部",
      fav: "收藏", favOnly: "只看收藏", favOnlyOn: "正在看收藏", recent: "最近复制",
      load: "正在加载图标数据…", err: "无法加载图标数据，请刷新页面重试。",
      emptyT: "没有找到匹配的结果。", emptyP: "换个名称、标签或分类试试。",
      copied: "已复制 ✓", copiedName: "已复制组件名称 ✓", copyFail: "复制失败，请重试。",
      svgT: "复制 SVG 代码", htmlT: "复制 HTML（CDN）片段", jsxT: "复制 React（JSX）片段", nameT: "复制组件名称",
      favorite: "加入收藏", unfavorite: "取消收藏", detail: "放大查看", dialogSub: "Lucide · {cat}",
      uses: "使用场景", tags: "标签", auto: "主题色", noRec: ""
    }
  };
  function L() { return window.tk ? window.tk.lang : "ko"; }
  function T(key, vars) {
    var t = STR[L()] || STR.ko, v = t[key] != null ? t[key] : (STR.ko[key] != null ? STR.ko[key] : key);
    if (vars) Object.keys(vars).forEach(function (k) { v = v.replace("{" + k + "}", vars[k]); });
    return v;
  }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
  var FAV_KEY = "dx-icons-fav.v1", RECENT_KEY = "dx-icons-recent.v1";
  var STEP = 96;
  var PRESETS = ["#5b4bd6", "#e11d48", "#ea580c", "#16a34a", "#0891b2", "#7c3aed"];

  var state = { q: "", cat: "all", favOnly: false, size: 24, stroke: 2, color: "auto", shown: STEP };
  var ICONS = [], CATS = [], CATMAP = {}, CATCOUNTS = {}, favSet = {}, recent = [], dataReady = false, list = [];

  var elSearch = $("#icSearch"), elCats = $("#icCats"), elGrid = $("#icGrid"), elCount = $("#icCount"),
    elReset = $("#icReset"), elEmpty = $("#icEmpty"), elMore = $("#icMore"), elShelf = $("#icShelf"),
    elLoading = $("#icLoading"), elColor = $("#icColor"), elSize = $("#icSize"), elStroke = $("#icStroke"),
    elSizeOut = $("#icSizeOut"), elStrokeOut = $("#icStrokeOut"), elAuto = $("#icAuto"), elSwatches = $("#icSwatches");

  function load(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key) || "null"); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  favSet = load(FAV_KEY, []); if (!Array.isArray(favSet)) favSet = [];
  recent = load(RECENT_KEY, []); if (!Array.isArray(recent)) recent = [];
  var favs = {}; favSet.forEach(function (n) { favs[n] = true; });

  function strokeColor() { return state.color === "auto" ? "currentColor" : state.color; }
  function compName(name) {
    return name.split("-").map(function (p) { return p ? p.charAt(0).toUpperCase() + p.slice(1) : ""; }).join("");
  }
  function svgCode(ic, sz, sw, col) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-' + ic.n + '">' + ic.p + "</svg>";
  }
  function htmlCode(ic) {
    return '<i data-lucide="' + ic.n + '"></i>\n<script src="https://unpkg.com/lucide@latest"><\/script>\n<script>lucide.createIcons();<\/script>';
  }
  function jsxCode(ic) {
    return 'import { ' + compName(ic.n) + ' } from "lucide-react";\n\n<' + compName(ic.n) + ' size={' + state.size + "} strokeWidth={" + state.stroke + '} color="' + strokeColor() + '" />';
  }
  function copyText(ic, kind) {
    if (kind === "svg") return svgCode(ic, state.size, state.stroke, strokeColor());
    if (kind === "html") return htmlCode(ic);
    if (kind === "jsx") return jsxCode(ic);
    return compName(ic.n);
  }
  function byName(name) { for (var i = 0; i < ICONS.length; i++) if (ICONS[i].n === name) return ICONS[i]; return null; }
  function previewSVG(ic, size) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + strokeColor() + '" stroke-width="' + state.stroke + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ic.p + "</svg>";
  }

  function filtered() {
    var tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return ICONS.filter(function (ic) {
      if (state.cat !== "all" && ic.c.indexOf(state.cat) === -1) return false;
      if (state.favOnly && !favs[ic.n]) return false;
      if (tokens.length) {
        var hay = (ic.n + " " + ic.t.join(" ") + " " + (ic.a || []).join(" ") + " " + ic.c.map(function (c) { return c + " " + (CATMAP[c] ? CATMAP[c].title : ""); }).join(" ")).toLowerCase();
        for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return false;
      }
      return true;
    });
  }

  function cardHTML(ic) {
    var catTitle = ic.c.length ? (CATMAP[ic.c[0]] ? CATMAP[ic.c[0]].title : ic.c[0]) : "";
    var tags = ic.t.slice(0, 3).map(function (t) { return '<span class="tk-chip">' + esc(t) + "</span>"; }).join("");
    var fav = !!favs[ic.n];
    return '<article class="ic-card" data-name="' + esc(ic.n) + '">' +
      '<button type="button" class="ic-prev" data-open="' + esc(ic.n) + '" aria-label="' + esc(ic.n + " — " + T("detail")) + '">' + previewSVG(ic, state.size) + "</button>" +
      '<button type="button" class="ic-fav" data-fav="' + esc(ic.n) + '" aria-pressed="' + (fav ? "true" : "false") + '" aria-label="' + esc(fav ? T("unfavorite") : T("favorite")) + '">' + (fav ? "★" : "☆") + "</button>" +
      '<h3 class="ic-name">' + esc(ic.n) + "</h3>" +
      (catTitle ? '<p class="ic-cat">' + esc(catTitle) + "</p>" : "") +
      '<div class="tk-chips">' + tags + "</div>" +
      '<div class="ic-actions">' +
        '<button type="button" class="tk-btn" data-copy="svg" data-icon="' + esc(ic.n) + '" title="' + esc(T("svgT")) + '">SVG</button>' +
        '<button type="button" class="tk-btn" data-copy="html" data-icon="' + esc(ic.n) + '" title="' + esc(T("htmlT")) + '">HTML</button>' +
        '<button type="button" class="tk-btn" data-copy="jsx" data-icon="' + esc(ic.n) + '" title="' + esc(T("jsxT")) + '">JSX</button>' +
        '<button type="button" class="tk-btn" data-copy="name" data-icon="' + esc(ic.n) + '" title="' + esc(T("nameT")) + '">Name</button>' +
      "</div></article>";
  }

  function renderGrid() {
    if (!dataReady) return;
    list = filtered();
    var slice = list.slice(0, state.shown);
    elGrid.innerHTML = slice.map(cardHTML).join("");
    elEmpty.hidden = list.length > 0;
    elCount.textContent = T("count", { n: fmt(list.length) });
    var dirty = state.cat !== "all" || state.q.trim() !== "" || state.favOnly;
    elReset.hidden = !dirty;
    var rest = list.length - state.shown;
    elMore.hidden = rest <= 0;
    if (rest > 0) elMore.textContent = T("more", { n: fmt(Math.min(rest, STEP)) });
  }

  function renderChips() {
    var html = '<button type="button" class="tk-chipbtn is-on" data-cat="all" aria-pressed="true">' + esc(T("all")) + " <b>" + fmt(ICONS.length) + "</b></button>";
    CATS.forEach(function (c) {
      html += '<button type="button" class="tk-chipbtn" data-cat="' + esc(c.id) + '" aria-pressed="false">' + esc(c.title) + " <b>" + fmt(CATCOUNTS[c.id] || 0) + "</b></button>";
    });
    elCats.innerHTML = html;
  }

  function renderShelf() {
    var html = '<button type="button" class="ic-shelfbtn' + (state.favOnly ? " is-on" : "") + '" id="icFavOnly" aria-pressed="' + (state.favOnly ? "true" : "false") + '">★ ' + esc(state.favOnly ? T("favOnlyOn") : T("fav")) + " <b>" + fmt(favSet.length) + "</b></button>";
    if (recent.length) {
      html += '<span class="ic-shelflabel">' + esc(T("recent")) + "</span>";
      html += recent.slice(0, 8).map(function (n) { return '<button type="button" class="ic-shelfbtn ic-recent" data-recent="' + esc(n) + '">' + esc(n) + "</button>"; }).join("");
    }
    elShelf.innerHTML = html;
  }

  function refreshPreviews() {
    if (!dataReady) return;
    $$(".ic-prev", elGrid).forEach(function (btn) {
      var ic = byName(btn.getAttribute("data-open"));
      if (ic) btn.innerHTML = previewSVG(ic, state.size);
    });
  }

  function pushRecent(name) {
    recent = [name].concat(recent.filter(function (n) { return n !== name; })).slice(0, 12);
    save(RECENT_KEY, recent);
    renderShelf();
  }

  function doCopy(ic, kind, btn) {
    var text = copyText(ic, kind);
    if (!window.tk) return;
    window.tk.copy(text, kind === "name" ? T("copiedName") : T("copied"), btn, function () { pushRecent(ic.n); });
  }

  function openDetail(ic) {
    if (!window.tk) return;
    var cats = ic.c.map(function (c) { return CATMAP[c] ? CATMAP[c].title : c; }).join(" · ");
    var uses = (ic.u && ic.u.length) ? '<div><span class="tk-code-label">' + esc(T("uses")) + '</span><ul class="ic-uses">' + ic.u.map(function (u) { return "<li>" + esc(u) + "</li>"; }).join("") + "</ul></div>" : "";
    var tagChips = ic.t.slice(0, 14).map(function (t) { return '<span class="tk-chip">' + esc(t) + "</span>"; }).join("") + (ic.t.length > 14 ? '<span class="tk-chip is-mono">+' + (ic.t.length - 14) + "</span>" : "");
    var codes = [
      ["svg", "SVG", svgCode(ic, 24, state.stroke, strokeColor())],
      ["html", "HTML", htmlCode(ic)],
      ["jsx", "JSX (lucide-react)", jsxCode(ic)],
      ["name", "Component", compName(ic.n)]
    ];
    var body = '<div class="ic-dlg-top"><div class="ic-dlg-prev">' + previewSVG(ic, 72) + '</div><div class="ic-dlg-meta"><h3>' + esc(ic.n) + '</h3><p class="ic-dlg-comp">' + esc(T("dialogSub", { cat: cats || "Lucide" })) + '</p><div class="tk-chips">' + tagChips + "</div></div></div>" + uses +
      codes.map(function (c) {
        return '<div class="ic-code"><div class="ic-code-head"><span class="tk-code-label">' + esc(c[1]) + '</span><button type="button" class="tk-btn" data-copy="' + c[0] + '" data-icon="' + esc(ic.n) + '">Copy</button></div><pre class="tk-code">' + esc(c[2]) + '</pre></div>';
      }).join("");
    window.tk.openDialog({ title: ic.n, sub: T("dialogSub", { cat: cats || "Lucide" }), body: body, foot: "" });
  }

  function toggleFav(name) {
    if (favs[name]) delete favs[name]; else favs[name] = true;
    favSet = Object.keys(favs);
    save(FAV_KEY, favSet);
    var b = $('.ic-fav[data-fav="' + name + '"]', elGrid);
    if (b) { b.setAttribute("aria-pressed", favs[name] ? "true" : "false"); b.textContent = favs[name] ? "★" : "☆"; b.setAttribute("aria-label", favs[name] ? T("unfavorite") : T("favorite")); }
    renderShelf();
    if (state.favOnly) renderGrid();
  }

  function setCat(id) {
    state.cat = id;
    $$(".tk-chipbtn", elCats).forEach(function (b) { var on = b.getAttribute("data-cat") === id; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    state.shown = STEP;
    renderGrid();
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (!elSearch) return;
    e.preventDefault(); elSearch.focus();
  });
  /* events */
  if (elCats) elCats.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".tk-chipbtn[data-cat]") : null;
    if (b) setCat(b.getAttribute("data-cat"));
  });
  if (elSearch) elSearch.addEventListener("input", function () {
    state.q = elSearch.value || "";
    state.shown = STEP;
    renderGrid();
  });
  if (elReset) elReset.addEventListener("click", function () {
    state.q = ""; state.favOnly = false; if (elSearch) elSearch.value = "";
    setCat("all"); renderShelf();
  });
  if (elMore) elMore.addEventListener("click", function () { state.shown += STEP; renderGrid(); });
  if (elShelf) elShelf.addEventListener("click", function (e) {
    var f = e.target.closest ? e.target.closest("#icFavOnly") : null;
    if (f) { state.favOnly = !state.favOnly; state.shown = STEP; renderShelf(); renderGrid(); return; }
    var r = e.target.closest ? e.target.closest("[data-recent]") : null;
    if (r) {
      var n = r.getAttribute("data-recent");
      state.q = n; state.cat = "all"; state.favOnly = false;
      if (elSearch) elSearch.value = n;
      state.shown = STEP; renderShelf();
      $$(".tk-chipbtn", elCats).forEach(function (b) { var on = b.getAttribute("data-cat") === "all"; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
      renderGrid();
      if (elGrid.scrollIntoView) elGrid.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  if (elGrid) elGrid.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest("[data-copy]");
    if (c) { var ic = byName(c.getAttribute("data-icon")); if (ic) doCopy(ic, c.getAttribute("data-copy"), c); return; }
    var f = e.target.closest("[data-fav]");
    if (f) { toggleFav(f.getAttribute("data-fav")); return; }
    var o = e.target.closest("[data-open]");
    if (o) { var ic2 = byName(o.getAttribute("data-open")); if (ic2) openDetail(ic2); }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest("#tkDialogBody [data-copy]");
    if (!c) return;
    var ic = byName(c.getAttribute("data-icon"));
    if (ic) doCopy(ic, c.getAttribute("data-copy"), c);
  });

  /* controls */
  function syncControls() {
    if (elSizeOut) elSizeOut.textContent = state.size + "px";
    if (elStrokeOut) elStrokeOut.textContent = String(state.stroke);
    if (elAuto) { elAuto.classList.toggle("is-on", state.color === "auto"); elAuto.setAttribute("aria-pressed", state.color === "auto" ? "true" : "false"); }
    $$(".ic-sw", elSwatches).forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-c") === state.color); });
  }
  if (elSize) elSize.addEventListener("input", function () { state.size = parseInt(elSize.value, 10) || 24; syncControls(); refreshPreviews(); });
  if (elStroke) elStroke.addEventListener("input", function () { state.stroke = parseFloat(elStroke.value) || 2; syncControls(); refreshPreviews(); });
  if (elColor) elColor.addEventListener("input", function () { state.color = elColor.value; syncControls(); refreshPreviews(); });
  if (elAuto) elAuto.addEventListener("click", function () { state.color = "auto"; syncControls(); refreshPreviews(); });
  if (elSwatches) {
    elSwatches.innerHTML = PRESETS.map(function (c) { return '<button type="button" class="ic-sw" data-c="' + c + '" style="--c:' + c + '" aria-label="' + c + '"></button>'; }).join("");
    elSwatches.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".ic-sw") : null;
      if (!b) return;
      state.color = b.getAttribute("data-c"); if (elColor) elColor.value = state.color;
      syncControls(); refreshPreviews();
    });
  }

  if (window.tk) window.tk.onLang(function () {
    if (!dataReady) return;
    renderChips(); renderShelf(); renderGrid();
    syncControls();
  });

  /* load data */
  syncControls();
  if (elLoading) elLoading.querySelector("p").textContent = T("load");
  fetch("icons-data.json").then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); }).then(function (data) {
    ICONS = data.icons || []; CATS = data.categories || [];
    CATMAP = {}; CATCOUNTS = {};
    CATS.forEach(function (c) { CATMAP[c.id] = c; CATCOUNTS[c.id] = 0; });
    ICONS.forEach(function (ic) { ic.c.forEach(function (c) { CATCOUNTS[c] = (CATCOUNTS[c] || 0) + 1; }); });
    dataReady = true;
    if (elLoading) elLoading.hidden = true;
    renderChips(); renderShelf(); renderGrid();
  }).catch(function () {
    if (elLoading) { var p = elLoading.querySelector("p"); if (p) p.textContent = T("err"); }
  });
})();
