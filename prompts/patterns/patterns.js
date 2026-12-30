/* Fabric prompt patterns dictionary — /prompts/patterns/ (danielmiessler/Fabric, MIT). Vanilla JS on top of /assets/dx-toolkit.js */
(function () {
  "use strict";

  var BLOB = "https://github.com/danielmiessler/Fabric/blob/main/data/patterns/";
  var STR = {
    ko: {
      count: "{n}개 패턴", all: "전체", misc: "기타", reset: "필터 초기화", none: "없음", yes: "있음",
      load: "패턴 데이터 불러오는 중…", err: "패턴 데이터를 불러오지 못했습니다. 새로고침해 주세요.",
      emptyT: "검색 결과가 없습니다.", emptyP: "다른 이름·설명이나 카테고리를 선택해 보세요.",
      open: "원문 보기", copySys: "system.md 복사", copyCmd: "명령 복사",
      copiedSys: "system.md를 복사했습니다 ✓", copiedCmd: "fabric 명령을 복사했습니다 ✓", copiedUser: "user.md를 복사했습니다 ✓",
      factsCat: "카테고리", factsUser: "user.md", factsSize: "크기", factsSrc: "원본 파일",
      desc: "설명", command: "실행 명령", body: "system.md (원문)", bodyUser: "user.md (원문)",
      sub: "{cat} · {kb} KB", dlgFootCmd: "명령 복사", dlgFootSys: "system.md 복사"
    },
    en: {
      count: "{n} patterns", all: "All", misc: "misc", reset: "Reset filters", none: "none", yes: "included",
      load: "Loading pattern data…", err: "Could not load the pattern data. Please reload the page.",
      emptyT: "Nothing matched.", emptyP: "Try another name, description or category.",
      open: "Read full text", copySys: "Copy system.md", copyCmd: "Copy command",
      copiedSys: "system.md copied ✓", copiedCmd: "fabric command copied ✓", copiedUser: "user.md copied ✓",
      factsCat: "Category", factsUser: "user.md", factsSize: "Size", factsSrc: "Source file",
      desc: "Description", command: "Run command", body: "system.md (original)", bodyUser: "user.md (original)",
      sub: "{cat} · {kb} KB", dlgFootCmd: "Copy command", dlgFootSys: "Copy system.md"
    },
    ja: {
      count: "{n}件のパターン", all: "すべて", misc: "その他", reset: "フィルターを初期化", none: "なし", yes: "あり",
      load: "パターンデータを読み込み中…", err: "パターンデータを読み込めませんでした。再読み込みしてください。",
      emptyT: "該当する結果がありません。", emptyP: "別の名前・説明やカテゴリをお試しください。",
      open: "本文を見る", copySys: "system.mdをコピー", copyCmd: "コマンドをコピー",
      copiedSys: "system.mdをコピーしました ✓", copiedCmd: "fabricコマンドをコピーしました ✓", copiedUser: "user.mdをコピーしました ✓",
      factsCat: "カテゴリ", factsUser: "user.md", factsSize: "サイズ", factsSrc: "元ファイル",
      desc: "説明", command: "実行コマンド", body: "system.md（原文）", bodyUser: "user.md（原文）",
      sub: "{cat} · {kb} KB", dlgFootCmd: "コマンドをコピー", dlgFootSys: "system.mdをコピー"
    },
    zh: {
      count: "{n} 款模式", all: "全部", misc: "其他", reset: "重置筛选", none: "无", yes: "有",
      load: "正在加载模式数据…", err: "无法加载模式数据，请刷新页面重试。",
      emptyT: "没有找到匹配的结果。", emptyP: "换个名称、描述或分类试试。",
      open: "查看全文", copySys: "复制 system.md", copyCmd: "复制命令",
      copiedSys: "已复制 system.md ✓", copiedCmd: "已复制 fabric 命令 ✓", copiedUser: "已复制 user.md ✓",
      factsCat: "分类", factsUser: "user.md", factsSize: "大小", factsSrc: "源文件",
      desc: "描述", command: "运行命令", body: "system.md（原文）", bodyUser: "user.md（原文）",
      sub: "{cat} · {kb} KB", dlgFootCmd: "复制命令", dlgFootSys: "复制 system.md"
    }
  };
  function T(key, vars) {
    var lang = window.tk ? window.tk.lang : "ko";
    var t = STR[lang] || STR.ko, v = t[key] != null ? t[key] : STR.ko[key];
    if (vars) Object.keys(vars).forEach(function (k) { v = v.replace("{" + k + "}", vars[k]); });
    return v;
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };

  var PATTERNS = [], CATS = [], CATMAP = {};
  var openId = null, histOpen = false;
  function isModalState() { return !!(history.state && history.state.dxPromptModal); }
  var state = { q: "", cat: "all" };
  var elSearch = $("#ptSearch"), elCats = $("#ptCats"), elGrid = $("#ptGrid"),
    elCount = $("#ptCount"), elReset = $("#ptReset"), elEmpty = $("#ptEmpty"), elLoading = $("#ptLoading");

  function byId(id) { for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i].id === id) return PATTERNS[i]; return null; }
  function catLabel(id) {
    if (id === "misc") return T("misc");
    var c = CATMAP[id];
    return c ? c.label : id;
  }
  function kb(n) { return (n / 1024).toFixed(1); }
  function sizeOf(p) {
    var n = 0;
    if (p.sys) n += p.sys.length;
    if (p.usr) n += p.usr.length;
    return n;
  }
  function cmdOf(p) { return "fabric -p " + p.id; }

  function filtered() {
    var tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return PATTERNS.filter(function (p) {
      if (state.cat !== "all" && p.cat !== state.cat) return false;
      if (tokens.length) {
        var hay = (p.id + " " + p.desc + " " + p.cat).toLowerCase();
        for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return false;
      }
      return true;
    });
  }

  function cardHTML(p) {
    return '<article class="pt-card" data-id="' + esc(p.id) + '" tabindex="0" role="button" aria-label="' + esc(p.id) + '">' +
      '<div class="pt-head"><h3 class="pt-name">' + esc(p.id) + '</h3><span class="tk-chip is-accent pt-cat">' + esc(catLabel(p.cat)) + "</span></div>" +
      '<p class="pt-desc">' + esc(p.desc) + "</p>" +
      '<p class="pt-meta">' + (p.usr ? '<span class="tk-chip">user.md</span>' : "") + '<span class="pt-size">' + kb(sizeOf(p)) + " KB</span>" + "</p>" +
      '<div class="pt-actions">' +
        '<button type="button" class="tk-btn tk-btn-pri" data-open="' + esc(p.id) + '">' + esc(T("open")) + "</button>" +
        '<button type="button" class="tk-btn tk-btn-ghost" data-copy="sys" data-id="' + esc(p.id) + '">' + esc(T("copySys")) + "</button>" +
        '<button type="button" class="tk-btn tk-btn-ghost" data-copy="cmd" data-id="' + esc(p.id) + '">' + esc(T("copyCmd")) + "</button>" +
      "</div></article>";
  }

  function renderChips() {
    var html = '<button type="button" class="tk-chipbtn is-on" data-cat="all" aria-pressed="true">' + esc(T("all")) + " <b>" + PATTERNS.length + "</b></button>";
    CATS.forEach(function (c) {
      if (c.id === "all") return;
      html += '<button type="button" class="tk-chipbtn" data-cat="' + esc(c.id) + '" aria-pressed="false">' + esc(c.id === "misc" ? T("misc") : c.label) + " <b>" + c.count + "</b></button>";
    });
    elCats.innerHTML = html;
  }

  function render() {
    if (!PATTERNS.length) return;
    var list = filtered();
    elGrid.innerHTML = list.map(cardHTML).join("");
    elEmpty.hidden = list.length > 0;
    elCount.textContent = T("count", { n: list.length });
    elReset.hidden = !(state.cat !== "all" || state.q.trim() !== "");
  }

  function openPattern(p) {
    if (!window.tk) return;
    var cat = catLabel(p.cat);
    var body = '<dl class="pt-dlg-facts">' +
      "<dt>" + esc(T("factsCat")) + "</dt><dd>" + esc(cat) + "</dd>" +
      "<dt>" + esc(T("factsUser")) + "</dt><dd>" + esc(p.usr ? T("yes") + " · " + kb(p.usr.length) + " KB" : T("none")) + "</dd>" +
      "<dt>" + esc(T("factsSize")) + "</dt><dd>" + esc(kb(sizeOf(p)) + " KB") + "</dd>" +
      "<dt>" + esc(T("factsSrc")) + '</dt><dd><a href="' + BLOB + esc(p.id + "/system.md") + '" target="_blank" rel="noopener nofollow">data/patterns/' + esc(p.id + "/system.md") + "</a></dd>" +
      "</dl>" +
      "<h3>" + esc(T("desc")) + "</h3><p>" + esc(p.desc) + "</p>" +
      '<div class="pt-code-head"><span class="tk-code-label">' + esc(T("command")) + '</span><button type="button" class="tk-btn" data-copy="cmd" data-id="' + esc(p.id) + '">' + esc(T("copyCmd")) + "</button></div>" +
      '<pre class="tk-code">' + esc(cmdOf(p)) + "</pre>" +
      '<div class="pt-code-head"><span class="tk-code-label">' + esc(T("body")) + '</span><button type="button" class="tk-btn" data-copy="sys" data-id="' + esc(p.id) + '">' + esc(T("copySys")) + "</button></div>" +
      '<pre class="tk-code">' + esc(p.sys) + "</pre>" +
      (p.usr ? '<div class="pt-code-head"><span class="tk-code-label">' + esc(T("bodyUser")) + '</span><button type="button" class="tk-btn" data-copy="usr" data-id="' + esc(p.id) + '">' + esc(T("bodyUser")) + "</button></div>" +
        '<pre class="tk-code">' + esc(p.usr) + "</pre>" : "");
    window.tk.openDialog({ title: p.id, sub: T("sub", { cat: cat, kb: kb(sizeOf(p)) }), body: body, foot: "" });
    openId = p.id;
    try {
      var st = { dxPromptModal: p.id };
      if (histOpen) history.replaceState(st, "");
      else { history.pushState(st, ""); histOpen = true; }
    } catch (e) {}
  }
  function closeHash() {
    openId = null; histOpen = false;
    if (isModalState()) { try { history.back(); } catch (e) {} }
  }
  window.addEventListener("popstate", function (e) {
    var st = e.state;
    if (st && st.dxPromptModal) {
      var p = byId(st.dxPromptModal);
      if (p) { histOpen = true; openPattern(p); }
      return;
    }
    histOpen = false; openId = null;
    var dlg = $("#tkDialog");
    if (dlg && dlg.open && window.tk) window.tk.closeDialog();
  });
  function pruneNew() {
    $$(".col-updated[data-updated]").forEach(function (n) {
      var t = Date.parse(n.getAttribute("data-updated") + "T23:59:59+09:00");
      if (isFinite(t) && Date.now() - t > 14 * 86400000) { var b = n.querySelector(".col-new"); if (b) b.remove(); }
    });
  }

  function doCopy(p, kind, btn) {
    if (!window.tk) return;
    if (kind === "cmd") window.tk.copy(cmdOf(p), T("copiedCmd"), btn);
    else if (kind === "usr") window.tk.copy(p.usr || "", T("copiedUser"), btn);
    else window.tk.copy(p.sys || "", T("copiedSys"), btn);
  }

  function setCat(value) {
    state.cat = value;
    $$(".tk-chipbtn", elCats).forEach(function (b) {
      var on = b.getAttribute("data-cat") === value;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (!elSearch) return;
    e.preventDefault(); elSearch.focus();
  });
  elCats.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".tk-chipbtn[data-cat]") : null;
    if (!b) return;
    setCat(b.getAttribute("data-cat"));
    render();
  });
  elSearch.addEventListener("input", function () { state.q = elSearch.value || ""; render(); });
  elReset.addEventListener("click", function () {
    state.q = ""; elSearch.value = "";
    setCat("all"); render();
  });
  elGrid.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest("[data-copy]");
    if (c) { var p = byId(c.getAttribute("data-id")); if (p) doCopy(p, c.getAttribute("data-copy"), c); return; }
    var o = e.target.closest("[data-open]");
    if (o) { var p2 = byId(o.getAttribute("data-open")); if (p2) openPattern(p2); return; }
    var card = e.target.closest(".pt-card[data-id]");
    if (card) { var p3 = byId(card.getAttribute("data-id")); if (p3) openPattern(p3); }
  });
  elGrid.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (e.target.classList && e.target.classList.contains("pt-card")) {
      e.preventDefault();
      var p = byId(e.target.getAttribute("data-id"));
      if (p) openPattern(p);
    }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest("#tkDialog [data-copy]");
    if (!c) return;
    var p = byId(c.getAttribute("data-id"));
    if (p) doCopy(p, c.getAttribute("data-copy"), c);
  });

  if (window.tk) window.tk.onLang(function () {
    if (!PATTERNS.length) return;
    renderChips(); render();
  });
  pruneNew();
  var ptDlg = $("#tkDialog");
  if (ptDlg) ptDlg.addEventListener("close", closeHash);

  if (elLoading) { var lp = elLoading.querySelector("p"); if (lp) lp.textContent = T("load"); }
  fetch("patterns-data.json").then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); }).then(function (data) {
    PATTERNS = data.patterns || []; CATS = data.cats || [];
    CATMAP = {}; CATS.forEach(function (c) { CATMAP[c.id] = c; });
    if (elLoading) elLoading.hidden = true;
    renderChips(); render();
  }).catch(function () {
    if (elLoading) { elLoading.hidden = false; var p = elLoading.querySelector("p"); if (p) p.textContent = T("err"); }
  });
})();
