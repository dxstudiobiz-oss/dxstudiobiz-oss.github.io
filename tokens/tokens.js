/* Open Props token dictionary — /tokens/ (argyleink/open-props, MIT). Vanilla JS on top of /assets/dx-toolkit.js */
(function () {
  "use strict";

  var STR = {
    ko: {
      count: "{cat} · {n}개 토큰", searchCount: "검색 결과 {n}개 토큰", reset: "필터 초기화",
      load: "토큰 데이터 불러오는 중…", err: "토큰 데이터를 불러오지 못했습니다. 새로고침해 주세요.",
      emptyT: "검색 결과가 없습니다.", emptyP: "다른 이름·값이나 카테고리를 선택해 보세요.",
      copyVar: "var() 복사", copyVal: "CSS 값 복사", copiedVar: "var(--토큰)을 복사했습니다 ✓", copiedVal: "CSS 값을 복사했습니다 ✓"
    },
    en: {
      count: "{cat} · {n} tokens", searchCount: "{n} tokens found", reset: "Reset filters",
      load: "Loading token data…", err: "Could not load the token data. Please reload the page.",
      emptyT: "Nothing matched.", emptyP: "Try another name, value or category.",
      copyVar: "Copy var()", copyVal: "Copy CSS value", copiedVar: "var(--token) copied ✓", copiedVal: "CSS value copied ✓"
    },
    ja: {
      count: "{cat} · {n}件のトークン", searchCount: "検索結果 {n}件のトークン", reset: "フィルターを初期化",
      load: "トークンデータを読み込み中…", err: "トークンデータを読み込めませんでした。再読み込みしてください。",
      emptyT: "該当する結果がありません。", emptyP: "別の名前・値やカテゴリをお試しください。",
      copyVar: "var()をコピー", copyVal: "CSS値をコピー", copiedVar: "var(--トークン)をコピーしました ✓", copiedVal: "CSS値をコピーしました ✓"
    },
    zh: {
      count: "{cat} · {n} 个令牌", searchCount: "找到 {n} 个令牌", reset: "重置筛选",
      load: "正在加载令牌数据…", err: "无法加载令牌数据，请刷新页面重试。",
      emptyT: "没有找到匹配的结果。", emptyP: "换个名称、值或分类试试。",
      copyVar: "复制 var()", copyVal: "复制 CSS 值", copiedVar: "已复制 var(--令牌) ✓", copiedVal: "已复制 CSS 值 ✓"
    }
  };
  function lang() { return window.tk ? window.tk.lang : "ko"; }
  function T(key, vars) {
    var t = STR[lang()] || STR.ko, v = t[key] != null ? t[key] : STR.ko[key];
    if (vars) Object.keys(vars).forEach(function (k) { v = v.replace("{" + k + "}", vars[k]); });
    return v;
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };

  var TOKENS = [], CATS = [], BYNAME = {};
  var state = { cat: "gradients", q: "" };
  var elSearch = $("#tksSearch"), elTabs = $("#tksTabs"), elGrid = $("#tksGrid"),
    elCount = $("#tksCount"), elReset = $("#tksReset"), elEmpty = $("#tksEmpty"), elLoading = $("#tksLoading");

  function catName(c) { return c[lang()] || c.en || c.ko; }
  function catById(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return null; }

  function rawPv(t) { return '<div class="tks-pv tks-raw"><span>' + esc(t.val) + "</span></div>"; }

  function pv(t) {
    var n = t.name, c = t.cat;
    if (c === "gradients") {
      if (n === "--gradient-space") return rawPv(t);
      if (/^--noise-filter-/.test(n)) return '<div class="tks-pv tks-center"><i class="tks-filterbox" style="filter:var(' + n + ')"></i></div>';
      if (/^--noise-/.test(n)) return '<div class="tks-pv" style="background-color:#fff;background-image:var(' + n + ');background-size:cover"></div>';
      return '<div class="tks-pv tks-grad" style="background:var(' + n + ')"></div>';
    }
    if (c === "easing") return '<div class="tks-pv tks-ease"><i class="tks-dot" style="animation-timing-function:var(' + n + ')"></i></div>';
    if (c === "shadows") {
      if (/^--shadow-[1-6]$/.test(n) || /^--inner-shadow-[0-4]$/.test(n)) return '<div class="tks-pv tks-center"><i class="tks-shadowbox" style="box-shadow:var(' + n + ')"></i></div>';
      if (/^--text-shadow-[1-6]$/.test(n)) return '<div class="tks-pv tks-center"><b class="tks-tshadow" style="text-shadow:var(' + n + ')">Aa 가나다</b></div>';
      if (n === "--shadow-color") return '<div class="tks-pv tks-swatch" style="background:hsl(var(' + n + '))"></div>';
      return rawPv(t);
    }
    if (c === "animations") return '<div class="tks-pv tks-center"><i class="tks-abox" style="animation:var(' + n + ') infinite"></i></div>';
    if (c === "masks") return '<div class="tks-pv tks-center"><i class="tks-mbox" style="mask:var(' + n + ');-webkit-mask:var(' + n + ')"></i></div>';
    if (c === "fonts") {
      if (/^--font-weight-/.test(n)) return '<div class="tks-pv tks-center"><span class="tks-ftxt" style="font-weight:var(' + n + ')">Aa 가나다</span></div>';
      if (/^--font-lineheight-/.test(n)) return '<div class="tks-pv tks-lh" style="line-height:var(' + n + ')">Aa 가나다 line one<br>Aa 가나다 line two</div>';
      if (/^--font-letterspacing-/.test(n)) return '<div class="tks-pv tks-center"><span class="tks-ftxt" style="letter-spacing:var(' + n + ')">Tracking Aa</span></div>';
      if (/^--font-size-/.test(n)) return '<div class="tks-pv tks-center"><span class="tks-fsize" style="font-size:var(' + n + ')">Aa 가</span></div>';
      return '<div class="tks-pv tks-ffam" style="font-family:var(' + n + ')"><span>Aa 가나다</span><small>The quick brown fox 123</small></div>';
    }
    if (c === "colors") return '<div class="tks-pv tks-swatch" style="background:var(' + n + ')"></div>';
    if (c === "colors-hsl") return '<div class="tks-pv tks-swatch" style="background:hsl(var(' + n + '))"></div>';
    if (c === "palette") {
      if (/^--color-/.test(n)) return '<div class="tks-pv tks-swatch" style="background:var(' + n + ')"></div>';
      return rawPv(t);
    }
    if (c === "brand") return '<div class="tks-pv tks-swatch" style="background:var(' + n + ')"></div>';
    if (c === "sizes") {
      var neg = /^-/.test(String(t.val).trim());
      return '<div class="tks-pv tks-size"><i style="width:' + (neg ? "calc(var(" + n + ") * -1)" : "var(" + n + ")") + '"></i></div>';
    }
    if (c === "borders") {
      if (/^--border-size-/.test(n)) return '<div class="tks-pv tks-center"><i class="tks-bordbox" style="border:var(' + n + ') solid var(--tk-ink)"></i></div>';
      return '<div class="tks-pv tks-center"><i class="tks-bordbox" style="border-radius:var(' + n + ');background:var(--tk-accent-soft);border:1px solid var(--tk-accent)"></i></div>';
    }
    if (c === "aspects") return '<div class="tks-pv tks-center"><i class="tks-ratiobox" style="aspect-ratio:var(' + n + ')"></i></div>';
    if (c === "highlights") {
      if (n === "--highlight") return '<div class="tks-pv tks-center"><i class="tks-shadowbox" style="box-shadow:var(' + n + ')"></i></div>';
      if (n === "--highlight-color") return '<div class="tks-pv tks-swatch" style="background:var(' + n + ')"></div>';
      return rawPv(t);
    }
    if (c === "svg") return '<div class="tks-pv" style="background-image:var(' + n + ');background-size:contain;background-position:center;background-repeat:no-repeat"></div>';
    return rawPv(t);
  }

  function cardHTML(t) {
    var n = esc(t.name);
    return '<article class="tks-card" data-cat="' + esc(t.cat) + '">' +
      pv(t) +
      '<h3 class="tks-name">' + n + "</h3>" +
      '<p class="tks-value">' + esc(t.val) + "</p>" +
      '<div class="tks-actions">' +
        '<button type="button" class="tk-btn tk-btn-pri" data-copy="var" data-name="' + n + '">' + esc(T("copyVar")) + "</button>" +
        '<button type="button" class="tk-btn tk-btn-ghost" data-copy="val" data-name="' + n + '">' + esc(T("copyVal")) + "</button>" +
      "</div></article>";
  }

  function list() {
    var q = state.q.trim().toLowerCase();
    if (q) {
      var tokens = q.split(/\s+/).filter(Boolean);
      return TOKENS.filter(function (t) {
        var hay = (t.name + " " + t.val + " " + t.cat).toLowerCase();
        for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return false;
        return true;
      });
    }
    return TOKENS.filter(function (t) { return t.cat === state.cat; });
  }

  function renderTabs() {
    elTabs.innerHTML = CATS.map(function (c) {
      var on = !state.q.trim() && c.id === state.cat;
      return '<button type="button" role="tab" class="tks-tab" data-cat="' + esc(c.id) + '" aria-selected="' + (on ? "true" : "false") + '">' + esc(catName(c)) + " <b>" + c.count + "</b></button>";
    }).join("");
  }

  function render() {
    if (!TOKENS.length) return;
    var arr = list(), searching = state.q.trim() !== "";
    elGrid.innerHTML = arr.map(cardHTML).join("");
    elEmpty.hidden = arr.length > 0;
    if (searching) elCount.textContent = T("searchCount", { n: arr.length });
    else { var c = catById(state.cat) || CATS[0]; elCount.textContent = T("count", { n: arr.length, cat: catName(c) }); }
    elReset.hidden = !searching;
    $$(".tks-tab", elTabs).forEach(function (b) {
      b.setAttribute("aria-selected", (!searching && b.getAttribute("data-cat") === state.cat) ? "true" : "false");
    });
  }

  function setCat(id, push) {
    if (!catById(id)) return;
    state.cat = id;
    try {
      var u = new URL(window.location.href);
      if (id === "gradients") u.searchParams.delete("cat"); else u.searchParams.set("cat", id);
      window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) {}
    renderTabs(); render();
    var tb = elTabs.querySelector('.tks-tab[data-cat="' + id + '"]');
    if (tb && tb.scrollIntoView) { try { tb.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {} }
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (!elSearch) return;
    e.preventDefault(); elSearch.focus();
  });
  elTabs.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".tks-tab[data-cat]") : null;
    if (!b) return;
    if (state.q.trim()) { state.q = ""; elSearch.value = ""; }
    setCat(b.getAttribute("data-cat"));
  });
  elSearch.addEventListener("input", function () { state.q = elSearch.value || ""; render(); });
  elReset.addEventListener("click", function () {
    state.q = ""; elSearch.value = ""; render();
  });
  elGrid.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var b = e.target.closest("[data-copy]");
    if (!b || !window.tk) return;
    var t = BYNAME[b.getAttribute("data-name")];
    if (!t) return;
    if (b.getAttribute("data-copy") === "var") window.tk.copy("var(" + t.name + ")", T("copiedVar"), b);
    else window.tk.copy(t.val, T("copiedVal"), b);
  });

  if (window.tk) window.tk.onLang(function () {
    if (!TOKENS.length) return;
    renderTabs(); render();
  });

  var qCat = "";
  try { qCat = String(new URLSearchParams(window.location.search).get("cat") || "").trim(); } catch (e) {}
  if (elLoading) { var lp = elLoading.querySelector("p"); if (lp) lp.textContent = T("load"); }
  fetch("tokens-data.json").then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); }).then(function (data) {
    TOKENS = data.tokens || []; CATS = data.cats || [];
    BYNAME = {}; TOKENS.forEach(function (t) { BYNAME[t.name] = t; });
    if (qCat && catById(qCat)) state.cat = qCat;
    if (!catById(state.cat)) state.cat = CATS.length ? CATS[0].id : "gradients";
    if (elLoading) elLoading.hidden = true;
    renderTabs(); render();
  }).catch(function () {
    if (elLoading) { elLoading.hidden = false; var p = elLoading.querySelector("p"); if (p) p.textContent = T("err"); }
  });
})();
