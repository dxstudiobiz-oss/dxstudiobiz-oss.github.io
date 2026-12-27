/* Game-development agents, skills & guides catalog — /agents/game-dev-skills/
   Sources: Donchitos/Claude-Code-Game-Studios (MIT), htdt/godogen (MIT), leigest519/OpenGame (Apache-2.0).
   Vanilla JS on top of /assets/dx-toolkit.js (window.tk). */
(function () {
  "use strict";

  var REPO = "https://github.com/dxstudiobiz-oss/awesome-ai-video-prompts/blob/main/";
  var DATA = null;
  var state = { q: "", kind: "all", src: "all" };

  var GROUP_ORDER = ["a_leadership", "a_lead", "a_specialist", "a_engine",
    "s_onboard", "s_design", "s_art", "s_ux", "s_arch", "s_sprint", "s_review", "s_qa", "s_prod", "s_release", "s_content", "s_team",
    "g_skill", "og_guide"];

  var GROUPS = {
    a_leadership: { ko: "리더십", en: "Leadership", ja: "リーダーシップ", zh: "领导层" },
    a_lead: { ko: "부서장", en: "Department lead", ja: "部門リード", zh: "部门主管" },
    a_specialist: { ko: "전문가", en: "Specialist", ja: "スペシャリスト", zh: "专家" },
    a_engine: { ko: "엔진별", en: "Engine specialist", ja: "エンジン別", zh: "引擎专家" },
    s_onboard: { ko: "시작·길잡이", en: "Start & navigate", ja: "はじめに", zh: "入门导航" },
    s_design: { ko: "기획", en: "Game design", ja: "企画", zh: "游戏设计" },
    s_art: { ko: "아트·에셋", en: "Art & assets", ja: "アート・素材", zh: "美术资产" },
    s_ux: { ko: "UX·UI", en: "UX & UI", ja: "UX・UI", zh: "UX 界面" },
    s_arch: { ko: "아키텍처", en: "Architecture", ja: "アーキテクチャ", zh: "架构" },
    s_sprint: { ko: "스토리·스프린트", en: "Stories & sprints", ja: "ストーリー・スプリント", zh: "故事与冲刺" },
    s_review: { ko: "리뷰·분석", en: "Review & analysis", ja: "レビュー・分析", zh: "评审分析" },
    s_qa: { ko: "QA·테스트", en: "QA & testing", ja: "QA・テスト", zh: "QA 测试" },
    s_prod: { ko: "제작·운영", en: "Production", ja: "制作・運用", zh: "制作运营" },
    s_release: { ko: "출시", en: "Release", ja: "リリース", zh: "发行" },
    s_content: { ko: "콘텐츠·제작", en: "Content & build", ja: "コンテンツ・制作", zh: "内容制作" },
    s_team: { ko: "팀 오케스트레이션", en: "Team orchestration", ja: "チーム編成", zh: "团队编排" },
    g_skill: { ko: "Godogen 스킬", en: "Godogen skill", ja: "Godogen スキル", zh: "Godogen 技能" },
    og_guide: { ko: "OpenGame 지침서", en: "OpenGame guide", ja: "OpenGame ガイド", zh: "OpenGame 指南" }
  };

  var STR = {
    ko: {
      all: "전체", reset: "필터 초기화", count: "{n} / {total}개 표시 중", flowIn: "입력", flowOut: "결과", flowAria: "입력 → 결과 미리보기",
      load: "데이터 불러오는 중…", err: "데이터를 불러오지 못했습니다. 새로고침해 주세요.",
      emptyTitle: "검색 결과가 없습니다.", emptyBody: "다른 검색어나 종류·출처를 골라 보세요.",
      kind_all: "전체", kind_agent: "AI 스태프", kind_skill: "명령어", kind_guide: "지침서",
      copyEx: "복사", exCopied: "예시 명령을 복사했습니다 ✓",
      open: "원문 보기", copyShort: "원문 복사", copied: "원문을 복사했습니다 ✓", copiedClone: "명령을 복사했습니다 ✓",
      useLine: "쉬운 용도", exLine: "이렇게 부르세요",
      fKind: "종류", fGroup: "분야", fSource: "출처", fLicense: "라이선스", fFile: "이 저장소 원문 파일", fDesc: "원문 설명 (영어)", fChar: "글자 수", fRefs: "참고 문서",
      refsFmt: "{n}개 (GitHub 저장소)", refsShort: "참고 {n}개", refsZero: "없음",
      repoFile: "이 저장소 원문 파일 →", upstream: "업스트림 원본 →", srcRepo: "원본 저장소 →",
      srcHead: "소스 {n}곳 · 라이선스 · 스냅샷 (2026-12-27)",
      guideNote: "지침서는 '원문 복사'로 통째로 복사해 AI(ChatGPT·Claude·Codex)에게 붙여 주면 설계 기준으로 삼습니다.",
      note_cgs: "게임 스튜디오 조직을 그대로 옮긴 에이전트 49종(리더십 3·부서장 8·전문가 23·엔진별 15)과 슬래시 명령 스킬 78종.",
      note_godogen: "Godot·Bevy·Babylon.js·three.js·HTML 중 엔진을 고르고 설치·빌드·스크린샷까지 안내하는 engine-guide, 이미지·3D·사운드·음성 생성을 다루는 asset-gen.",
      note_opengame: "GDD 핵심 규칙·에셋 프로토콜·디버그 프로토콜 + 장르별(플랫포머·탑다운·타워 디펜스·격자 퍼즐·UI 중심) 설계 가이드 5편."
    },
    en: {
      all: "All", reset: "Reset filters", count: "{n} of {total} shown", flowIn: "Input", flowOut: "Result", flowAria: "Input → result preview",
      load: "Loading data…", err: "Could not load the data. Please reload the page.",
      emptyTitle: "Nothing matched.", emptyBody: "Try another keyword or another kind or source.",
      kind_all: "All", kind_agent: "AI staff", kind_skill: "Commands", kind_guide: "Guides",
      copyEx: "Copy", exCopied: "Example command copied ✓",
      open: "Read original", copyShort: "Copy original", copied: "Original copied ✓", copiedClone: "Command copied ✓",
      useLine: "What it does", exLine: "Say this",
      fKind: "Kind", fGroup: "Field", fSource: "Source", fLicense: "License", fFile: "Original file in this repo", fDesc: "Original description (EN)", fChar: "Characters", fRefs: "Reference docs",
      refsFmt: "{n} (GitHub repo)", refsShort: "{n} refs", refsZero: "None",
      repoFile: "Original file in this repo →", upstream: "Upstream original →", srcRepo: "Source repo →",
      srcHead: "{n} sources · licenses · snapshots (2026-12-27)",
      guideNote: "'Copy original' copies the whole guide — paste it to ChatGPT, Claude or Codex as the design reference.",
      note_cgs: "49 studio-role agents (leadership 3, department leads 8, specialists 23, engine specialists 15) and 78 slash-command skills.",
      note_godogen: "engine-guide picks an engine (Godot, Bevy, Babylon.js, three.js, HTML) and covers setup, build and headless capture; asset-gen generates images, 3D, sound and voice.",
      note_opengame: "GDD core rules, asset protocol and debug protocol plus 5 genre design guides (platformer, top-down, tower defense, grid logic, UI-heavy)."
    },
    ja: {
      all: "すべて", reset: "フィルターを初期化", count: "{n} / {total} 件を表示", flowIn: "入力", flowOut: "結果", flowAria: "入力 → 結果プレビュー",
      load: "データを読み込み中…", err: "データを読み込めませんでした。再読み込みしてください。",
      emptyTitle: "該当する結果がありません。", emptyBody: "別のキーワードや種類・ソースをお試しください。",
      kind_all: "すべて", kind_agent: "AI スタッフ", kind_skill: "コマンド", kind_guide: "ガイド",
      copyEx: "コピー", exCopied: "例コマンドをコピーしました ✓",
      open: "原文を見る", copyShort: "原文をコピー", copied: "原文をコピーしました ✓", copiedClone: "コマンドをコピーしました ✓",
      useLine: "やさしい用途", exLine: "こう呼ぶ",
      fKind: "種類", fGroup: "分野", fSource: "ソース", fLicense: "ライセンス", fFile: "本リポジトリの原文ファイル", fDesc: "原文の説明（英語）", fChar: "文字数", fRefs: "参考文書",
      refsFmt: "{n} 件（GitHub リポジトリ）", refsShort: "参考 {n} 件", refsZero: "なし",
      repoFile: "本リポジトリの原文ファイル →", upstream: "上流の原文 →", srcRepo: "元リポジトリ →",
      srcHead: "ソース {n} 件・ライセンス・スナップショット（2026-12-27）",
      guideNote: "ガイドは「原文をコピー」で丸ごとコピーし、ChatGPT・Claude・Codex に貼って設計基準として使います。",
      note_cgs: "ゲームスタジオの組織をそのまま写したエージェント 49 種（リーダー 3・部門リード 8・スペシャリスト 23・エンジン別 15）とスラッシュコマンドスキル 78 種。",
      note_godogen: "Godot・Bevy・Babylon.js・three.js・HTML のエンジン選択からセットアップ・ビルド・スクリーンショットまで案内する engine-guide、画像・3D・音・声を作る asset-gen。",
      note_opengame: "GDD コアルール・アセットプロトコル・デバッグプロトコルと、ジャンル別（プラットフォーマー・トップダウン・タワーディフェンス・グリッドパズル・UI 中心）設計ガイド 5 篇。"
    },
    zh: {
      all: "全部", reset: "重置筛选", count: "显示 {n} / {total} 条", flowIn: "输入", flowOut: "结果", flowAria: "输入 → 结果预览",
      load: "正在加载数据…", err: "无法加载数据，请刷新页面。",
      emptyTitle: "没有匹配的结果。", emptyBody: "换个关键词，或换一种类型、来源试试。",
      kind_all: "全部", kind_agent: "AI 员工", kind_skill: "指令", kind_guide: "指南",
      copyEx: "复制", exCopied: "已复制示例指令 ✓",
      open: "查看原文", copyShort: "复制原文", copied: "已复制原文 ✓", copiedClone: "已复制指令 ✓",
      useLine: "通俗用途", exLine: "这样叫它",
      fKind: "类型", fGroup: "领域", fSource: "来源", fLicense: "许可", fFile: "本仓库原文文件", fDesc: "原文说明（英文）", fChar: "字数", fRefs: "参考文档",
      refsFmt: "{n} 个（GitHub 仓库）", refsShort: "参考 {n} 个", refsZero: "无",
      repoFile: "本仓库原文文件 →", upstream: "上游原文 →", srcRepo: "源仓库 →",
      srcHead: "{n} 个来源 · 许可 · 快照（2026-12-27）",
      guideNote: "点“复制原文”把整篇指南复制下来，贴给 ChatGPT、Claude 或 Codex 当作设计依据。",
      note_cgs: "照搬游戏工作室组织的 49 个代理（领导层 3、部门主管 8、专家 23、引擎专家 15）与 78 个斜杠指令技能。",
      note_godogen: "engine-guide 帮你选引擎（Godot、Bevy、Babylon.js、three.js、HTML）并说明安装、构建、无头截图；asset-gen 生成图片、3D、音效与语音。",
      note_opengame: "GDD 核心规则、资产协议、调试协议，以及 5 篇类型设计指南（平台跳跃、俯视角、塔防、网格解谜、UI 向）。"
    }
  };

  function L() { return (window.tk && window.tk.lang) || "ko"; }
  function T(k, vars) {
    var t = STR[L()] || STR.ko;
    var s = t[k] != null ? t[k] : (STR.en[k] != null ? STR.en[k] : (STR.ko[k] != null ? STR.ko[k] : k));
    if (vars) { s = s.replace("{n}", vars.n); s = s.replace("{total}", vars.total); }
    return s;
  }
  function G(key) {
    var g = GROUPS[key];
    if (!g) return key || "";
    return g[L()] || g.en || g.ko || key;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }

  var elGrid, elSearch, elKinds, elSources, elCount, elReset, elEmpty, elLoading, elSrc;

  function srcById(id) {
    for (var i = 0; i < DATA.sources.length; i++) if (DATA.sources[i].id === id) return DATA.sources[i];
    return null;
  }
  function itemTitle(it) {
    if (L() === "ko" && it.displayKo) return it.displayKo;
    return it.display || it.name;
  }
  function itemUse(it) { return L() === "ko" ? it.ko : (it.desc || it.ko); }
  function itemEx(it) { return L() === "ko" ? it.ex : (it.exEn || it.ex); }

  var GROUP_TONE = {
    a_leadership: { emoji: "👑", color: "#eab308" }, a_lead: { emoji: "🧭", color: "#f97316" },
    a_specialist: { emoji: "🧑‍🔧", color: "#ec4899" }, a_engine: { emoji: "🎮", color: "#8b5cf6" },
    s_onboard: { emoji: "🚀", color: "#0ea5e9" }, s_design: { emoji: "🎯", color: "#f43f5e" },
    s_art: { emoji: "🎨", color: "#d946ef" }, s_ux: { emoji: "🖱️", color: "#06b6d4" },
    s_arch: { emoji: "🏗️", color: "#6366f1" }, s_sprint: { emoji: "📋", color: "#14b8a6" },
    s_review: { emoji: "🔍", color: "#3b82f6" }, s_qa: { emoji: "🧪", color: "#84cc16" },
    s_prod: { emoji: "⚙️", color: "#64748b" }, s_release: { emoji: "📦", color: "#f59e0b" },
    s_content: { emoji: "✍️", color: "#10b981" }, s_team: { emoji: "🤝", color: "#a855f7" },
    g_skill: { emoji: "🧩", color: "#22c55e" }, og_guide: { emoji: "📖", color: "#ef4444" }
  };
  function groupTone(it) { return GROUP_TONE[it.group] || { emoji: "🎮", color: "#6366f1" }; }
  function tileHTML(it, s) {
    var tone = groupTone(it);
    return '<div class="ag-tile" style="--ag-c:' + esc(tone.color) + '">' +
      '<span class="ag-tile-emoji" aria-hidden="true">' + esc(tone.emoji) + "</span>" +
      '<span class="ag-tile-meta"><span class="ag-tile-chip">' + esc(G(it.group)) + "</span>" +
      '<span class="ag-tile-sub">' + esc(s.name) + " · " + esc(T("kind_" + it.kind)) + (it.refs > 0 ? " · " + esc(T("refsShort", { n: it.refs })) : "") + "</span></span></div>";
  }
  function flowBox(it, dlg) {
    return '<div class="ag-flow' + (dlg ? " is-dlg" : "") + '" role="group" aria-label="' + esc(T("flowAria")) + '">' +
      '<div class="ag-flow-row ag-flow-in"><span class="ag-flow-k">' + esc(T("flowIn")) + '</span><code>' + esc(itemEx(it)) + "</code>" +
      '<button type="button" class="tk-btn" data-copyex="' + esc(it.id) + '">' + esc(T("copyEx")) + "</button></div>" +
      '<div class="ag-flow-row ag-flow-out"><span class="ag-flow-k">' + esc(T("flowOut")) + '</span><p>' + esc(itemUse(it)) + "</p></div></div>";
  }

  function renderSources() {
    var html = "";
    DATA.sources.forEach(function (s) {
      html += "<li><strong>" + esc(s.name) + "</strong> — <code>" + esc(s.repo) + "</code> · " + esc(s.license) +
        " · GitHub ★ " + Number(s.stars).toLocaleString("en-US") + " · " + esc(T("note_" + s.id)) +
        ' · <a href="' + esc(s.url) + '" target="_blank" rel="noopener nofollow">' + esc(T("srcRepo")) + "</a></li>";
    });
    elSrc.innerHTML = html;
    var sum = elSrc.parentNode.querySelector("summary");
    if (sum) sum.textContent = T("srcHead", { n: DATA.sources.length });
  }

  function renderChips() {
    var kh = '<button type="button" class="tk-chipbtn" data-kind="all" aria-pressed="true">' + esc(T("kind_all")) + " <b>" + DATA.items.length + "</b></button>";
    ["agent", "skill", "guide"].forEach(function (k) {
      kh += '<button type="button" class="tk-chipbtn" data-kind="' + k + '" aria-pressed="false">' + esc(T("kind_" + k)) + " <b>" + (DATA.counts[k] || 0) + "</b></button>";
    });
    elKinds.innerHTML = kh;
    var sh = '<button type="button" class="tk-chipbtn" data-src="all" aria-pressed="true">' + esc(T("all")) + " <b>" + DATA.items.length + "</b></button>";
    DATA.sources.forEach(function (s) {
      sh += '<button type="button" class="tk-chipbtn" data-src="' + esc(s.id) + '" aria-pressed="false">' + esc(s.name) + " <b>" + (DATA.counts[s.id] || 0) + "</b></button>";
    });
    elSources.innerHTML = sh;
    syncChips();
  }
  function syncChips() {
    Array.prototype.forEach.call(elKinds.querySelectorAll(".tk-chipbtn"), function (b) {
      var on = b.getAttribute("data-kind") === state.kind;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    Array.prototype.forEach.call(elSources.querySelectorAll(".tk-chipbtn"), function (b) {
      var on = b.getAttribute("data-src") === state.src;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function card(it) {
    var s = srcById(it.source) || { name: it.source, license: "" };
    var meta = s.name + " · " + s.license;
    if (it.refs > 0) meta += " · " + T("refsShort", { n: it.refs });
    return '<article class="gds-card">' +
      tileHTML(it, s) +
      '<div class="gds-head"><h3 class="gds-title">' + esc(itemTitle(it)) + '</h3><span class="tk-chip is-accent gds-kind">' + esc(T("kind_" + it.kind)) + "</span></div>" +
      flowBox(it, false) +
      '<p class="gds-meta">' + esc(meta) + "</p>" +
      '<div class="gds-actions"><button type="button" class="tk-btn" data-open="' + esc(it.id) + '">' + esc(T("open")) +
      '</button><button type="button" class="tk-btn" data-copy="' + esc(it.id) + '">' + esc(T("copyShort")) + "</button></div></article>";
  }

  function render() {
    if (!DATA) return;
    var toks = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var out = [];
    DATA.items.forEach(function (it) {
      if (state.kind !== "all" && it.kind !== state.kind) return;
      if (state.src !== "all" && it.source !== state.src) return;
      for (var i = 0; i < toks.length; i++) if (it._s.indexOf(toks[i]) === -1) return;
      out.push(card(it));
    });
    elGrid.innerHTML = out.join("");
    elCount.textContent = T("count", { n: out.length, total: DATA.items.length });
    elReset.hidden = !(state.kind !== "all" || state.src !== "all" || state.q.trim() !== "");
    elEmpty.hidden = out.length > 0;
  }

  function findItem(id) {
    if (!DATA) return null;
    for (var i = 0; i < DATA.items.length; i++) if (DATA.items[i].id === id) return DATA.items[i];
    return null;
  }

  function openItem(id) {
    var it = findItem(id);
    if (!it || !window.tk) return;
    var s = srcById(it.source) || { name: it.source, repo: it.source, url: "", license: "" };
    var useHtml = flowBox(it, true);
    if (it.kind === "guide") useHtml += '<p class="gds-dlg-note">' + esc(T("guideNote")) + "</p>";
    var html = useHtml + '<dl class="tk-kv">' +
      "<dt>" + esc(T("fSource")) + "</dt><dd>" + esc(s.name) + " · <code>" + esc(s.repo) + '</code> · <a href="' + esc(s.url) + '" target="_blank" rel="noopener nofollow">GitHub</a></dd>' +
      "<dt>" + esc(T("fKind")) + "</dt><dd>" + esc(T("kind_" + it.kind)) + " · " + esc(G(it.group)) + "</dd>" +
      "<dt>" + esc(T("fLicense")) + "</dt><dd>" + esc(s.license) + "</dd>" +
      "<dt>" + esc(T("fDesc")) + "</dt><dd>" + esc(it.desc) + "</dd>" +
      "<dt>" + esc(T("fFile")) + '</dt><dd><a href="' + REPO + esc(it.path) + '" target="_blank" rel="noopener">' + esc(it.path) + "</a></dd>" +
      "<dt>" + esc(T("fRefs")) + "</dt><dd>" + (it.refs > 0 ? esc(T("refsFmt", { n: it.refs })) : esc(T("refsZero"))) + "</dd>" +
      "<dt>" + esc(T("fChar")) + "</dt><dd>" + Number(it.body.length).toLocaleString("en-US") + "</dd>" +
      "</dl>";
    var fname = it.path.split("/").pop();
    html += '<div class="gds-code-head"><span class="tk-code-label">' + esc(fname) + '</span><button type="button" class="tk-btn" data-copy="' + esc(it.id) + '">' + esc(T("copyShort")) + "</button></div>";
    html += '<pre class="tk-code">' + esc(it.body) + "</pre>";
    var foot = '<a class="tk-btn tk-btn-ghost" href="' + REPO + esc(it.path) + '" target="_blank" rel="noopener">' + esc(T("repoFile")) +
      '</a><a class="tk-btn tk-btn-ghost" href="' + esc(it.upstream) + '" target="_blank" rel="noopener nofollow">' + esc(T("upstream")) + "</a>";
    window.tk.openDialog({ title: itemTitle(it), sub: s.name + " · " + s.license + " · " + G(it.group), body: html, foot: foot });
  }

  document.addEventListener("click", function (e) {
    if (!e.target || !e.target.closest) return;
    var o = e.target.closest("[data-open]");
    if (o) { openItem(o.getAttribute("data-open")); return; }
    var ce = e.target.closest("[data-copyex]");
    if (ce) {
      var ie = findItem(ce.getAttribute("data-copyex"));
      if (ie && window.tk) window.tk.copy(itemEx(ie), T("exCopied"), ce);
      return;
    }
    var c = e.target.closest("[data-copy]");
    if (c) {
      var it = findItem(c.getAttribute("data-copy"));
      if (it && window.tk) window.tk.copy(it.body, T("copied"), c);
      return;
    }
    var cc = e.target.closest("[data-copytext]");
    if (cc) {
      if (window.tk) window.tk.copy(cc.getAttribute("data-copytext"), T("copiedClone"), cc);
      return;
    }
    var k = e.target.closest(".tk-chipbtn[data-kind]");
    if (k) { state.kind = k.getAttribute("data-kind") || "all"; syncChips(); render(); return; }
    var sbtn = e.target.closest(".tk-chipbtn[data-src]");
    if (sbtn) { state.src = sbtn.getAttribute("data-src") || "all"; syncChips(); render(); return; }
    var rs = e.target.closest(".tk-reset, .gds-empty-reset");
    if (rs) {
      state.q = ""; state.kind = "all"; state.src = "all";
      if (elSearch) elSearch.value = "";
      syncChips(); render();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (!elSearch) return;
    e.preventDefault();
    elSearch.focus();
  });

  function init() {
    elGrid = $("gdsGrid"); elSearch = $("gdsSearch"); elKinds = $("gdsKinds"); elSources = $("gdsSources");
    elCount = $("gdsCount"); elReset = $("gdsReset"); elEmpty = $("gdsEmpty"); elLoading = $("gdsLoading"); elSrc = $("gdsSourcesList");

    var timer = null;
    elSearch.addEventListener("input", function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { state.q = elSearch.value || ""; render(); }, 60);
    });

    if (window.tk) window.tk.onLang(function () {
      if (!DATA) return;
      renderSources(); renderChips(); render();
    });

    fetch("data/skills.json").then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); }).then(function (d) {
      var counts = {};
      var order = {};
      GROUP_ORDER.forEach(function (g, i) { order[g] = i; });
      d.items.forEach(function (it) {
        counts[it.source] = (counts[it.source] || 0) + 1;
        counts[it.kind] = (counts[it.kind] || 0) + 1;
        it._s = [it.id, it.name, it.display, it.displayKo || "", it.source, it.group, G(it.group), it.desc, it.ko, it.ex, it.exEn, it.body].join(" ").toLowerCase();
      });
      d.items.sort(function (a, b) {
        var ga = order[a.group] == null ? 99 : order[a.group], gb = order[b.group] == null ? 99 : order[b.group];
        if (ga !== gb) return ga - gb;
        return (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
      });
      d.counts = counts;
      DATA = d;
      if (elLoading) elLoading.hidden = true;
      renderSources(); renderChips(); render();
    }).catch(function () {
      if (elLoading) { elLoading.hidden = false; var h = elLoading.querySelector("h3"); if (h) h.textContent = T("err"); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
