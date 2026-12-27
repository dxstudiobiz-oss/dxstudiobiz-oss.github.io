/* Department AI staff dictionary — /agents/ (msitarzewski/agency-agents, MIT).
   Vanilla JS on top of /assets/dx-toolkit.js; data: agency-data.json (lazy-loaded on first tab open). */
(function () {
  "use strict";

  var RAW = "https://raw.githubusercontent.com/msitarzewski/agency-agents/main/";
  var BLOB = "https://github.com/msitarzewski/agency-agents/blob/main/";

  var STR = {
    ko: {
      count: "{n}개 에이전트", all: "전체", reset: "필터 초기화", divLabel: "부서",
      load: "부서별 AI 직원 데이터 불러오는 중…", err: "부서별 AI 직원 데이터를 불러오지 못했습니다. 새로고침해 주세요.",
      emptyT: "검색 결과가 없습니다.", emptyP: "다른 이름·설명이나 부서를 선택해 보세요.",
      open: "본문 보기", copyRaw: "원문 복사", copyInstall: "설치 명령", copiedRaw: "원문 마크다운을 복사했습니다 ✓", copiedInstall: "설치 명령을 복사했습니다 ✓",
      factsDiv: "부서", factsVibe: "성격", factsTools: "도구", factsSrc: "원본 파일",
      toolsInherit: "지정 없음 — Claude Code가 허용한 모든 도구 상속", install: "설치 명령", body: "본문 전문 (원문 마크다운)", desc: "설명", sub: "{div} · {name}",
      divs: {
        "academic": "학술", "design": "디자인", "engineering": "엔지니어링", "finance": "재무", "game-development": "게임 개발",
        "gis": "GIS", "healthcare": "헬스케어", "marketing": "마케팅", "paid-media": "광고", "product": "프로덕트",
        "project-management": "프로젝트 관리", "research": "리서치", "sales": "영업", "security": "보안",
        "spatial-computing": "공간 컴퓨팅", "specialized": "전문직", "support": "고객지원", "testing": "테스트·QA"
      }
    },
    en: {
      count: "{n} agents", all: "All", reset: "Reset filters", divLabel: "Division",
      load: "Loading department AI staff…", err: "Could not load the department AI staff data. Please reload the page.",
      emptyT: "Nothing matched.", emptyP: "Try another name, description or division.",
      open: "Read full text", copyRaw: "Copy original", copyInstall: "Install command", copiedRaw: "Original markdown copied ✓", copiedInstall: "Install command copied ✓",
      factsDiv: "Division", factsVibe: "Vibe", factsTools: "Tools", factsSrc: "Source file",
      toolsInherit: "unspecified — inherits every tool Claude Code allows", install: "Install command", body: "Full text (original markdown)", desc: "Description", sub: "{div} · {name}",
      divs: {
        "academic": "Academic", "design": "Design", "engineering": "Engineering", "finance": "Finance", "game-development": "Game Development",
        "gis": "GIS", "healthcare": "Healthcare", "marketing": "Marketing", "paid-media": "Paid Media", "product": "Product",
        "project-management": "Project Management", "research": "Research", "sales": "Sales", "security": "Security",
        "spatial-computing": "Spatial Computing", "specialized": "Specialized", "support": "Support", "testing": "Testing"
      }
    },
    ja: {
      count: "{n}個のエージェント", all: "すべて", reset: "フィルターを初期化", divLabel: "部門",
      load: "部門別AIスタッフのデータを読み込み中…", err: "部門別AIスタッフのデータを読み込めませんでした。再読み込みしてください。",
      emptyT: "該当する結果がありません。", emptyP: "別の名前・説明や部門をお試しください。",
      open: "本文を見る", copyRaw: "原文をコピー", copyInstall: "インストールコマンド", copiedRaw: "原文マークダウンをコピーしました ✓", copiedInstall: "インストールコマンドをコピーしました ✓",
      factsDiv: "部門", factsVibe: "性格", factsTools: "ツール", factsSrc: "元ファイル",
      toolsInherit: "指定なし — Claude Codeが許可する全ツールを継承", install: "インストールコマンド", body: "本文全文（原文マークダウン）", desc: "説明", sub: "{div} · {name}",
      divs: {
        "academic": "学術", "design": "デザイン", "engineering": "エンジニアリング", "finance": "財務", "game-development": "ゲーム開発",
        "gis": "GIS", "healthcare": "ヘルスケア", "marketing": "マーケティング", "paid-media": "広告", "product": "プロダクト",
        "project-management": "プロジェクト管理", "research": "リサーチ", "sales": "営業", "security": "セキュリティ",
        "spatial-computing": "空間コンピューティング", "specialized": "専門職", "support": "サポート", "testing": "テスト・QA"
      }
    },
    zh: {
      count: "{n} 个智能体", all: "全部", reset: "重置筛选", divLabel: "部门",
      load: "正在加载部门 AI 员工数据…", err: "无法加载部门 AI 员工数据，请刷新页面重试。",
      emptyT: "没有找到匹配的结果。", emptyP: "换个名称、描述或部门试试。",
      open: "查看全文", copyRaw: "复制原文", copyInstall: "安装命令", copiedRaw: "已复制原文 Markdown ✓", copiedInstall: "已复制安装命令 ✓",
      factsDiv: "部门", factsVibe: "个性", factsTools: "工具", factsSrc: "源文件",
      toolsInherit: "未指定 — 继承 Claude Code 允许的全部工具", install: "安装命令", body: "正文全文（原文 Markdown）", desc: "描述", sub: "{div} · {name}",
      divs: {
        "academic": "学术", "design": "设计", "engineering": "工程", "finance": "财务", "game-development": "游戏开发",
        "gis": "GIS", "healthcare": "医疗健康", "marketing": "营销", "paid-media": "付费广告", "product": "产品",
        "project-management": "项目管理", "research": "研究", "sales": "销售", "security": "安全",
        "spatial-computing": "空间计算", "specialized": "专业领域", "support": "客户支持", "testing": "测试·QA"
      }
    }
  };

  function lang() { return window.tk ? window.tk.lang : "ko"; }
  function T(key, vars) {
    var t = STR[lang()] || STR.ko, v = t[key] != null ? t[key] : STR.ko[key];
    if (v == null) v = key;
    if (vars) Object.keys(vars).forEach(function (k) { v = v.replace("{" + k + "}", vars[k]); });
    return v;
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };

  var AGENTS = [], DIVS = [], DIVMAP = {};
  var state = { q: "", div: "all" };
  var loaded = false, loading = false, failed = false;
  var elPanel = document.getElementById("agPanelAgency");
  var elSearch = $("#ag2Search"), elDivs = $("#ag2Divs"), elGrid = $("#ag2Grid"), elCount = $("#ag2Count"),
    elReset = $("#ag2Reset"), elEmpty = $("#ag2Empty"), elLoading = $("#ag2Loading"), elEmptyReset = $("#ag2EmptyReset");
  if (!elPanel || !elGrid) return;

  function divLabel(id) {
    var t = (STR[lang()] && STR[lang()].divs) || {};
    return t[id] || (DIVMAP[id] ? DIVMAP[id].label : id);
  }
  function divEn(id) { return DIVMAP[id] ? DIVMAP[id].label : id; }
  function divColor(a) {
    var d = DIVMAP[a.div];
    if (a.color && /^#[0-9a-fA-F]{3,8}$/.test(a.color)) return a.color;
    return d && d.color ? d.color : "#6366F1";
  }
  function byId(id) { for (var i = 0; i < AGENTS.length; i++) if (AGENTS[i].id === id) return AGENTS[i]; return null; }
  function installCmd(a) { return "mkdir -p ~/.claude/agents && curl -fsSL " + RAW + a.path + " -o ~/.claude/agents/" + a.id + ".md"; }
  function rawText(a) { return a.md || ""; }

  function filtered() {
    var tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return AGENTS.filter(function (a) {
      if (state.div !== "all" && a.div !== state.div) return false;
      if (tokens.length) {
        var hay = (a.id + " " + a.name + " " + a.desc + " " + (a.vibe || "") + " " + (a.tools || "") + " " + a.path + " " + divEn(a.div) + " " + divLabel(a.div)).toLowerCase();
        for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return false;
      }
      return true;
    });
  }

  function tileHTML(a) {
    return '<div class="ag-tile" style="--ag-c:' + esc(divColor(a)) + '">' +
      '<span class="ag-tile-emoji" aria-hidden="true">' + esc(a.emoji) + '</span>' +
      '<span class="ag-tile-meta"><span class="ag-tile-chip">' + esc(divLabel(a.div)) + '</span>' +
      '<span class="ag-tile-sub">' + esc(divEn(a.div)) + " · " + esc(a.path) + '</span></span></div>';
  }

  function cardHTML(a) {
    return '<article class="ag-card ag-staff" data-id="' + esc(a.id) + '">' +
      tileHTML(a) +
      '<div class="ag-head"><h3 class="ag-name">' + esc(a.name) + '</h3></div>' +
      (a.vibe ? '<p class="ag-vibe">' + esc(a.vibe) + "</p>" : "") +
      '<p class="ag-desc">' + esc(a.desc) + "</p>" +
      (a.tools ? '<p class="ag-tools"><b>Tools</b><span>' + esc(a.tools) + "</span></p>" : "") +
      '<div class="ag-actions">' +
        '<button type="button" class="tk-btn tk-btn-pri" data-open2="' + esc(a.id) + '">' + esc(T("open")) + "</button>" +
        '<button type="button" class="tk-btn tk-btn-ghost" data-copy2="raw" data-id="' + esc(a.id) + '">' + esc(T("copyRaw")) + "</button>" +
        '<button type="button" class="tk-btn tk-btn-ghost" data-copy2="install" data-id="' + esc(a.id) + '">' + esc(T("copyInstall")) + "</button>" +
      "</div></article>";
  }

  function renderChips() {
    var html = '<button type="button" class="tk-chipbtn is-on" data-div="all" aria-pressed="true">' + esc(T("all")) + " <b>" + AGENTS.length + "</b></button>";
    DIVS.forEach(function (d) {
      var n = AGENTS.filter(function (a) { return a.div === d.id; }).length;
      html += '<button type="button" class="tk-chipbtn" data-div="' + esc(d.id) + '" aria-pressed="false" title="' + esc(d.label) + '">' + esc(divLabel(d.id)) + " <b>" + n + "</b></button>";
    });
    elDivs.innerHTML = html;
  }

  function render() {
    if (!AGENTS.length) return;
    var list = filtered();
    elGrid.innerHTML = list.map(cardHTML).join("");
    elEmpty.hidden = list.length > 0;
    elCount.textContent = T("count", { n: list.length });
    elReset.hidden = !(state.div !== "all" || state.q.trim() !== "");
  }

  function openAgent(a) {
    if (!window.tk) return;
    var sub = T("sub", { div: divLabel(a.div), name: a.path });
    var body = '<dl class="ag-dlg-facts">' +
      "<dt>" + esc(T("factsDiv")) + "</dt><dd>" + esc(divLabel(a.div) + " · " + divEn(a.div)) + "</dd>" +
      "<dt>" + esc(T("factsVibe")) + "</dt><dd>" + esc(a.vibe || "—") + "</dd>" +
      "<dt>" + esc(T("factsTools")) + "</dt><dd><code>" + esc(a.tools || T("toolsInherit")) + "</code></dd>" +
      "<dt>" + esc(T("factsSrc")) + "</dt><dd><a href=\"" + BLOB + esc(a.path) + "\" target=\"_blank\" rel=\"noopener nofollow\">" + esc(a.path) + "</a></dd>" +
      "</dl>" +
      "<h3>" + esc(T("desc")) + "</h3><p>" + esc(a.desc) + "</p>" +
      '<div class="ag-code-head"><span class="tk-code-label">' + esc(T("install")) + '</span><button type="button" class="tk-btn" data-copy2="install" data-id="' + esc(a.id) + '">Copy</button></div>' +
      '<pre class="tk-code">' + esc(installCmd(a)) + "</pre>" +
      '<div class="ag-code-head"><span class="tk-code-label">' + esc(T("body")) + '</span><button type="button" class="tk-btn" data-copy2="raw" data-id="' + esc(a.id) + '">Copy</button></div>' +
      '<pre class="tk-code">' + esc(rawText(a)) + "</pre>";
    window.tk.openDialog({ title: a.name, sub: sub, body: body, foot: "" });
  }

  function doCopy(a, kind, btn) {
    if (!window.tk) return;
    if (kind === "install") window.tk.copy(installCmd(a), T("copiedInstall"), btn);
    else window.tk.copy(rawText(a), T("copiedRaw"), btn);
  }

  function setChipGroup(value) {
    $$(".tk-chipbtn", elDivs).forEach(function (b) {
      var on = b.getAttribute("data-div") === value;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function setLoadingText() {
    if (!elLoading) return;
    var h = elLoading.querySelector("h3"), p = elLoading.querySelector("p");
    if (h) h.textContent = failed ? T("err") : T("load");
    if (p) p.textContent = failed ? "" : "agency-agents · 283 agents";
  }

  function load() {
    if (loaded || loading) return;
    loading = true; failed = false;
    setLoadingText();
    fetch("agency-data.json?v=20261227b").then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); }).then(function (data) {
      AGENTS = data.agents || []; DIVS = data.divisions || [];
      DIVMAP = {}; DIVS.forEach(function (d) { DIVMAP[d.id] = d; });
      loaded = true; loading = false;
      if (elLoading) elLoading.hidden = true;
      renderChips(); render();
    }).catch(function () {
      loading = false; failed = true;
      if (elLoading) { elLoading.hidden = false; setLoadingText(); }
    });
  }

  elDivs.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".tk-chipbtn[data-div]") : null;
    if (!b) return;
    state.div = b.getAttribute("data-div");
    setChipGroup(state.div);
    render();
  });
  elSearch.addEventListener("input", function () { state.q = elSearch.value || ""; render(); });
  function resetAll() {
    state.q = ""; state.div = "all"; elSearch.value = "";
    setChipGroup("all"); render();
  }
  elReset.addEventListener("click", resetAll);
  if (elEmptyReset) elEmptyReset.addEventListener("click", resetAll);
  elGrid.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest("[data-copy2]");
    if (c) { var a = byId(c.getAttribute("data-id")); if (a) doCopy(a, c.getAttribute("data-copy2"), c); return; }
    var o = e.target.closest("[data-open2]");
    if (o) { var a2 = byId(o.getAttribute("data-open2")); if (a2) openAgent(a2); }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest("#tkDialogBody [data-copy2]");
    if (!c) return;
    var a = byId(c.getAttribute("data-id"));
    if (a) doCopy(a, c.getAttribute("data-copy2"), c);
  });

  document.addEventListener("tk:tab", function (e) {
    if (e.detail && e.detail.tab === "agency") load();
  });

  if (window.tk) window.tk.onLang(function () {
    setLoadingText();
    if (!loaded) return;
    renderChips(); render();
  });

  if (!elPanel.hidden) load();
})();
