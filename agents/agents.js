/* Claude Code subagents dictionary — /agents/ (VoltAgent awesome-claude-code-subagents, MIT). Vanilla JS on top of /assets/dx-toolkit.js */
(function () {
  "use strict";

  var RAW = "https://raw.githubusercontent.com/VoltAgent/awesome-claude-code-subagents/main/categories/";
  var BLOB = "https://github.com/VoltAgent/awesome-claude-code-subagents/blob/main/categories/";
  var STR = {
    ko: {
      count: "{n}개 에이전트", all: "전체", reset: "필터 초기화", catLabel: "카테고리", modelLabel: "모델",
      none: "미지정", load: "에이전트 데이터 불러오는 중…", err: "에이전트 데이터를 불러오지 못했습니다. 새로고침해 주세요.",
      emptyT: "검색 결과가 없습니다.", emptyP: "다른 이름·설명이나 카테고리·모델을 선택해 보세요.",
      open: "본문 보기", copyRaw: "원문 복사", copyInstall: "설치 명령", copied: "복사했습니다 ✓", copiedRaw: "원문 마크다운을 복사했습니다 ✓", copiedInstall: "설치 명령을 복사했습니다 ✓",
      factsModel: "모델", factsTools: "도구", factsCat: "카테고리", factsSrc: "원본 파일", install: "설치 명령", body: "본문 전문 (원문 마크다운)", desc: "설명", sub: "{cat} · {model}"
    },
    en: {
      count: "{n} agents", all: "All", reset: "Reset filters", catLabel: "Category", modelLabel: "Model",
      none: "unspecified", load: "Loading agent data…", err: "Could not load the agent data. Please reload the page.",
      emptyT: "Nothing matched.", emptyP: "Try another name, description, category or model.",
      open: "Read full text", copyRaw: "Copy original", copyInstall: "Install command", copied: "Copied ✓", copiedRaw: "Original markdown copied ✓", copiedInstall: "Install command copied ✓",
      factsModel: "Model", factsTools: "Tools", factsCat: "Category", factsSrc: "Source file", install: "Install command", body: "Full text (original markdown)", desc: "Description", sub: "{cat} · {model}"
    },
    ja: {
      count: "{n}個のエージェント", all: "すべて", reset: "フィルターを初期化", catLabel: "カテゴリ", modelLabel: "モデル",
      none: "未指定", load: "エージェントデータを読み込み中…", err: "エージェントデータを読み込めませんでした。再読み込みしてください。",
      emptyT: "該当する結果がありません。", emptyP: "別の名前・説明やカテゴリ・モデルをお試しください。",
      open: "本文を見る", copyRaw: "原文をコピー", copyInstall: "インストールコマンド", copied: "コピーしました ✓", copiedRaw: "原文マークダウンをコピーしました ✓", copiedInstall: "インストールコマンドをコピーしました ✓",
      factsModel: "モデル", factsTools: "ツール", factsCat: "カテゴリ", factsSrc: "元ファイル", install: "インストールコマンド", body: "本文全文（原文マークダウン）", desc: "説明", sub: "{cat} · {model}"
    },
    zh: {
      count: "{n} 个智能体", all: "全部", reset: "重置筛选", catLabel: "分类", modelLabel: "模型",
      none: "未指定", load: "正在加载智能体数据…", err: "无法加载智能体数据，请刷新页面重试。",
      emptyT: "没有找到匹配的结果。", emptyP: "换个名称、描述、分类或模型试试。",
      open: "查看全文", copyRaw: "复制原文", copyInstall: "安装命令", copied: "已复制 ✓", copiedRaw: "已复制原文 Markdown ✓", copiedInstall: "已复制安装命令 ✓",
      factsModel: "模型", factsTools: "工具", factsCat: "分类", factsSrc: "源文件", install: "安装命令", body: "正文全文（原文 Markdown）", desc: "描述", sub: "{cat} · {model}"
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

  var AGENTS = [], CATS = [], CATMAP = {};
  var state = { q: "", cat: "all", model: "all" };
  var elSearch = $("#agSearch"), elCats = $("#agCats"), elModels = $("#agModels"), elGrid = $("#agGrid"),
    elCount = $("#agCount"), elReset = $("#agReset"), elEmpty = $("#agEmpty"), elLoading = $("#agLoading"),
    elPanel = document.getElementById("agPanelCoding");

  function byId(id) { for (var i = 0; i < AGENTS.length; i++) if (AGENTS[i].id === id) return AGENTS[i]; return null; }
  function catTitle(id) { return CATMAP[id] ? CATMAP[id].title : id; }
  function modelKey(a) { return a.model || "none"; }
  function rawText(a) { return a.fm + a.body; }
  function installCmd(a) { return "curl -s " + RAW + a.cat + "/" + a.file + ".md -o ~/.claude/agents/" + a.file + ".md"; }

  function filtered() {
    var tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return AGENTS.filter(function (a) {
      if (state.cat !== "all" && a.cat !== state.cat) return false;
      if (state.model !== "all" && modelKey(a) !== state.model) return false;
      if (tokens.length) {
        var hay = (a.id + " " + a.desc + " " + a.tools + " " + (a.model || "") + " " + catTitle(a.cat)).toLowerCase();
        for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return false;
      }
      return true;
    });
  }

  function tileHTML(a, c) {
    return '<div class="ag-tile" style="--ag-c:' + esc(a.color || "#6366F1") + '">' +
      '<span class="ag-tile-emoji" aria-hidden="true">' + esc(a.emoji || "🧩") + '</span>' +
      '<span class="ag-tile-meta"><span class="ag-tile-chip">' + esc(c ? c.num + " · " + c.title : a.cat) + '</span>' +
      '<span class="ag-tile-sub">' + esc(c ? c.plugin : a.cat) + '</span></span></div>';
  }

  function cardHTML(a) {
    var mk = modelKey(a), c = CATMAP[a.cat];
    return '<article class="ag-card" data-id="' + esc(a.id) + '">' +
      tileHTML(a, c) +
      '<div class="ag-head"><h3 class="ag-name">' + esc(a.id) + '</h3><span class="tk-chip ag-model m-' + mk + '">' + esc(a.model || T("none")) + "</span></div>" +
      '<p class="ag-desc">' + esc(a.desc) + "</p>" +
      '<p class="ag-tools"><b>Tools</b><span>' + esc(a.tools) + "</span></p>" +
      '<div class="ag-actions">' +
        '<button type="button" class="tk-btn tk-btn-pri" data-open="' + esc(a.id) + '">' + esc(T("open")) + "</button>" +
        '<button type="button" class="tk-btn tk-btn-ghost" data-copy="raw" data-id="' + esc(a.id) + '">' + esc(T("copyRaw")) + "</button>" +
        '<button type="button" class="tk-btn tk-btn-ghost" data-copy="install" data-id="' + esc(a.id) + '">' + esc(T("copyInstall")) + "</button>" +
      "</div></article>";
  }

  function renderChips() {
    var html = '<button type="button" class="tk-chipbtn is-on" data-cat="all" aria-pressed="true">' + esc(T("all")) + " <b>" + AGENTS.length + "</b></button>";
    CATS.forEach(function (c) {
      var n = AGENTS.filter(function (a) { return a.cat === c.id; }).length;
      html += '<button type="button" class="tk-chipbtn" data-cat="' + esc(c.id) + '" aria-pressed="false">' + esc(c.num + ". " + c.title) + " <b>" + n + "</b></button>";
    });
    elCats.innerHTML = html;
    var models = ["all", "sonnet", "haiku", "inherit", "none"];
    elModels.innerHTML = models.map(function (m) {
      var n = m === "all" ? AGENTS.length : AGENTS.filter(function (a) { return modelKey(a) === m; }).length;
      var label = m === "all" ? T("all") : m === "none" ? T("none") : m;
      return '<button type="button" class="tk-chipbtn' + (m === "all" ? " is-on" : "") + '" data-model="' + m + '" aria-pressed="' + (m === "all" ? "true" : "false") + '">' + esc(label) + " <b>" + n + "</b></button>";
    }).join("");
  }

  function render() {
    if (!AGENTS.length) return;
    var list = filtered();
    elGrid.innerHTML = list.map(cardHTML).join("");
    elEmpty.hidden = list.length > 0;
    elCount.textContent = T("count", { n: list.length });
    elReset.hidden = !(state.cat !== "all" || state.model !== "all" || state.q.trim() !== "");
  }

  function openAgent(a) {
    if (!window.tk) return;
    var sub = T("sub", { cat: catTitle(a.cat), model: a.model || T("none") });
    var body = '<dl class="ag-dlg-facts">' +
      "<dt>" + esc(T("factsCat")) + "</dt><dd>" + esc(catTitle(a.cat) + " · " + CATMAP[a.cat].plugin) + "</dd>" +
      "<dt>" + esc(T("factsModel")) + "</dt><dd><code>" + esc(a.model || T("none")) + "</code></dd>" +
      "<dt>" + esc(T("factsTools")) + "</dt><dd><code>" + esc(a.tools) + "</code></dd>" +
      "<dt>" + esc(T("factsSrc")) + "</dt><dd><a href=\"" + BLOB + esc(a.cat + "/" + a.file + ".md") + "\" target=\"_blank\" rel=\"noopener nofollow\">categories/" + esc(a.cat + "/" + a.file + ".md") + "</a></dd>" +
      "</dl>" +
      "<h3>" + esc(T("desc")) + "</h3><p>" + esc(a.desc) + "</p>" +
      '<div class="ag-code-head"><span class="tk-code-label">' + esc(T("install")) + '</span><button type="button" class="tk-btn" data-copy="install" data-id="' + esc(a.id) + '">Copy</button></div>' +
      '<pre class="tk-code">' + esc(installCmd(a)) + "</pre>" +
      '<div class="ag-code-head"><span class="tk-code-label">' + esc(T("body")) + '</span><button type="button" class="tk-btn" data-copy="raw" data-id="' + esc(a.id) + '">Copy</button></div>' +
      '<pre class="tk-code">' + esc(a.body) + "</pre>";
    window.tk.openDialog({ title: a.id, sub: sub, body: body, foot: "" });
  }

  function doCopy(a, kind, btn) {
    if (!window.tk) return;
    if (kind === "install") window.tk.copy(installCmd(a), T("copiedInstall"), btn);
    else window.tk.copy(rawText(a), T("copiedRaw"), btn);
  }

  function setChipGroup(groupEl, attr, value) {
    $$(".tk-chipbtn", groupEl).forEach(function (b) {
      var on = b.getAttribute(attr) === value;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (!elSearch) return;
    if (elPanel && elPanel.hidden) return;
    e.preventDefault(); elSearch.focus();
  });
  elCats.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".tk-chipbtn[data-cat]") : null;
    if (!b) return;
    state.cat = b.getAttribute("data-cat");
    setChipGroup(elCats, "data-cat", state.cat);
    render();
  });
  elModels.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".tk-chipbtn[data-model]") : null;
    if (!b) return;
    state.model = b.getAttribute("data-model");
    setChipGroup(elModels, "data-model", state.model);
    render();
  });
  elSearch.addEventListener("input", function () { state.q = elSearch.value || ""; render(); });
  elReset.addEventListener("click", function () {
    state.q = ""; state.cat = "all"; state.model = "all"; elSearch.value = "";
    setChipGroup(elCats, "data-cat", "all"); setChipGroup(elModels, "data-model", "all"); render();
  });
  elGrid.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest("[data-copy]");
    if (c) { var a = byId(c.getAttribute("data-id")); if (a) doCopy(a, c.getAttribute("data-copy"), c); return; }
    var o = e.target.closest("[data-open]");
    if (o) { var a2 = byId(o.getAttribute("data-open")); if (a2) openAgent(a2); }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest("#tkDialogBody [data-copy]");
    if (!c) return;
    var a = byId(c.getAttribute("data-id"));
    if (a) doCopy(a, c.getAttribute("data-copy"), c);
  });

  if (window.tk) window.tk.onLang(function () {
    if (!AGENTS.length) return;
    renderChips(); render();
  });

  if (elLoading) { var lp = elLoading.querySelector("p"); if (lp) lp.textContent = T("load"); }
  fetch("agents-data.json?v=20261227b").then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); }).then(function (data) {
    AGENTS = data.agents || []; CATS = data.categories || [];
    CATMAP = {}; CATS.forEach(function (c) { CATMAP[c.id] = c; });
    if (elLoading) elLoading.hidden = true;
    renderChips(); render();
  }).catch(function () {
    if (elLoading) { elLoading.hidden = false; var p = elLoading.querySelector("p"); if (p) p.textContent = T("err"); }
  });
})();
