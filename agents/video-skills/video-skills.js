/* Video & animation agent skills catalog — /agents/video-skills/
   Sources: claude-animation-skills (MIT), shorts-studio-skills (MIT), papercraft (MIT),
   line-art-animation (MIT), rea-video (Apache-2.0), hyperframes (Apache-2.0).
   Vanilla JS on top of /assets/dx-toolkit.js (window.tk). */
(function () {
  "use strict";

  var REPO = "https://github.com/dxstudiobiz-oss/awesome-ai-video-prompts/blob/main/";
  var DATA = null;
  var state = { q: "", src: "all" };

  var STR = {
    ko: {
      open: "원문 보기", copyShort: "원문 복사", copy: "원문 복사", copied: "SKILL.md 원문을 복사했습니다 ✓",
      flowIn: "입력", flowOut: "결과", flowAria: "입력 → 결과 미리보기",
      all: "전체", reset: "필터 초기화", srcLabel: "소스", asOf: "(2026-12-27 기준)", srcRepo: "원본 저장소 →",
      repoFile: "이 저장소 원문 파일 →", upstream: "업스트림 원본 →", load: "스킬 데이터 불러오는 중…", err: "스킬 데이터를 불러오지 못했습니다. 새로고침해 주세요.",
      count: "{n} / {total}개 스킬 표시 중",
      fSource: "소스", fLicense: "라이선스", fFile: "원본 파일", fRepo: "저장소", fSkill: "스킬 이름", fChar: "글자 수", srcHead: "소스 {n}곳 · 라이선스 · 스냅샷 (2026-12-27)",
      note_claude_animation_skills: "Claude Code에서 /ps2, /vox, /kurzgesagt처럼 호출해 세로 릴스 애니메이션을 코드로 만드는 스킬 16종.",
      note_shorts_studio_skills: "세로 쇼츠용 캐릭터 스토리·마인크래프트 시나리오·자막 스킬 4종 (three.js + Remotion).",
      note_papercraft: "팝업북 종이공예 세계를 three.js로 짓는 대형 스킬(33KB) — 구조물·조명·모션·사운드 규칙.",
      note_line_art_animation: "SVG·TypeScript 라인아트(잉크 펜) 애니메이션 스킬.",
      note_rea_video: "영상 한 편을 역공학해 실사·AI·3D·코드 렌더 중 무엇인지 샷별로 판별하고 재현법을 VIDEO.md로 정리하는 스킬.",
      note_hyperframes: "HTML을 MP4로 렌더하는 HyperFrames 공식 스킬 9종 + 제작 장인 스킬 5종."
    },
    en: {
      open: "Read original", copyShort: "Copy original", copy: "Copy original", copied: "SKILL.md original copied ✓",
      flowIn: "Input", flowOut: "Result", flowAria: "Input → result preview",
      all: "All", reset: "Reset filters", srcLabel: "Source", asOf: "(as of 2026-12-27)", srcRepo: "Source repo →",
      repoFile: "Original file in this repo →", upstream: "Upstream source →", load: "Loading skill data…", err: "Could not load the skill data. Please reload the page.",
      count: "{n} of {total} skills",
      fSource: "Source", fLicense: "License", fFile: "Source file", fRepo: "Repository", fSkill: "Skill name", fChar: "Characters", srcHead: "{n} sources · licenses · snapshots (2026-12-27)",
      note_claude_animation_skills: "16 skills that turn /ps2, /vox, /kurzgesagt and more into code-made vertical reel animations from Claude Code.",
      note_shorts_studio_skills: "4 skills for vertical shorts: character story, Minecraft script and word-synced captions (three.js + Remotion).",
      note_papercraft: "A large skill (33 KB) for building pop-up-book papercraft worlds in three.js — structures, light, motion, sound.",
      note_line_art_animation: "SVG + TypeScript ink line-art animation skill.",
      note_rea_video: "Reverse-engineers how a video was made — shot by shot, live / AI / 3D / code-rendered — and writes the remake plan as VIDEO.md.",
      note_hyperframes: "9 official HyperFrames skills for rendering HTML to MP4 plus 5 craft skills."
    },
    ja: {
      open: "原文を見る", copyShort: "原文をコピー", copy: "原文をコピー", copied: "SKILL.md 原文をコピーしました ✓",
      flowIn: "入力", flowOut: "結果", flowAria: "入力 → 結果プレビュー",
      all: "すべて", reset: "フィルターを初期化", srcLabel: "ソース", asOf: "（2026-12-27 時点）", srcRepo: "元リポジトリ →",
      repoFile: "本リポジトリの原文ファイル →", upstream: "上流の原文 →", load: "スキルデータを読み込み中…", err: "スキルデータを読み込めませんでした。再読み込みしてください。",
      count: "{n} / {total} 件のスキルを表示",
      fSource: "ソース", fLicense: "ライセンス", fFile: "元ファイル", fRepo: "リポジトリ", fSkill: "スキル名", fChar: "文字数", srcHead: "ソース {n} 件・ライセンス・スナップショット（2026-12-27）",
      note_claude_animation_skills: "Claude Code から /ps2・/vox・/kurzgesagt などを呼び出し、縦型リールのアニメーションをコードで作るスキル16種。",
      note_shorts_studio_skills: "縦型ショート用のキャラクターストーリー・Minecraft シナリオ・字幕スキル4種（three.js + Remotion）。",
      note_papercraft: "ポップアップブックのペーパークラフト世界を three.js で作る大型スキル（33KB）— 構造物・光・モーション・サウンドの作法。",
      note_line_art_animation: "SVG・TypeScript のラインアート（インクペン）アニメーションスキル。",
      note_rea_video: "動画1本を逆分解し、実写・AI・3D・コードレンダーをショットごとに判定して再現方法を VIDEO.md にまとめるスキル。",
      note_hyperframes: "HTML を MP4 にレンダリングする HyperFrames 公式スキル9種＋制作クラフトスキル5種。"
    },
    zh: {
      open: "查看原文", copyShort: "复制原文", copy: "复制原文", copied: "已复制 SKILL.md 原文 ✓",
      flowIn: "输入", flowOut: "结果", flowAria: "输入 → 结果预览",
      all: "全部", reset: "重置筛选", srcLabel: "来源", asOf: "（截至 2026-12-27）", srcRepo: "源仓库 →",
      repoFile: "本仓库原文文件 →", upstream: "上游原文 →", load: "正在加载技能数据…", err: "无法加载技能数据，请刷新页面。",
      count: "显示 {n} / {total} 个技能",
      fSource: "来源", fLicense: "许可", fFile: "源文件", fRepo: "仓库", fSkill: "技能名", fChar: "字数", srcHead: "{n} 个来源 · 许可 · 快照（2026-12-27）",
      note_claude_animation_skills: "在 Claude Code 中用 /ps2、/vox、/kurzgesagt 等指令，以代码生成竖屏短视频动画的 16 个技能。",
      note_shorts_studio_skills: "竖屏短视频用的角色故事、Minecraft 剧本与字幕技能 4 个（three.js + Remotion）。",
      note_papercraft: "用 three.js 搭建立体书纸艺世界的大型技能（33KB）——结构、光线、动效、音效规则。",
      note_line_art_animation: "SVG + TypeScript 墨线线条动画技能。",
      note_rea_video: "逐镜头逆向拆解一条视频是实拍、AI、3D 还是代码渲染，并把复刻方案写成 VIDEO.md 的技能。",
      note_hyperframes: "把 HTML 渲染成 MP4 的 HyperFrames 官方技能 9 个 + 制作工艺技能 5 个。"
    }
  };

  function L() { return (window.tk && window.tk.lang) || "ko"; }
  function T(k, vars) {
    var t = STR[L()] || STR.ko;
    var s = t[k] != null ? t[k] : (STR.en[k] != null ? STR.en[k] : (STR.ko[k] != null ? STR.ko[k] : k));
    if (vars) { s = s.replace("{n}", vars.n); s = s.replace("{total}", vars.total); }
    return s;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }

  var elGrid, elSearch, elFilters, elCount, elReset, elEmpty, elLoading, elSrc;

  function srcById(id) {
    for (var i = 0; i < DATA.sources.length; i++) if (DATA.sources[i].id === id) return DATA.sources[i];
    return null;
  }

  function renderSources() {
    var html = "";
    DATA.sources.forEach(function (s) {
      html += "<li><strong>" + esc(s.name) + "</strong> — <code>" + esc(s.repo) + "</code> · " + esc(s.license) + " · GitHub ★ " + Number(s.stars).toLocaleString("en-US") + " · " + esc(T("note_" + s.id)) +
        ' · <a href="' + esc(s.url) + '" target="_blank" rel="noopener nofollow">' + esc(T("srcRepo")) + "</a></li>";
    });
    elSrc.innerHTML = html;
    var sum = elSrc.parentNode.querySelector("summary");
    if (sum) sum.textContent = T("srcHead", { n: DATA.sources.length });
  }

  function renderChips() {
    var html = '<button type="button" class="tk-chipbtn" data-filter="all" aria-pressed="true">' + esc(T("all")) + " <b>" + DATA.items.length + "</b></button>";
    DATA.sources.forEach(function (s) {
      html += '<button type="button" class="tk-chipbtn" data-filter="' + esc(s.id) + '" aria-pressed="false">' + esc(s.name) + " <b>" + s.count + "</b></button>";
    });
    elFilters.innerHTML = html;
    syncChips();
  }
  function syncChips() {
    Array.prototype.forEach.call(elFilters.querySelectorAll(".tk-chipbtn"), function (b) {
      var on = b.getAttribute("data-filter") === state.src;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  var SRC_TONE = {
    "claude-animation-skills": { emoji: "🎞️", color: "#8b5cf6" },
    "shorts-studio-skills": { emoji: "📱", color: "#ec4899" },
    "papercraft": { emoji: "✂️", color: "#f59e0b" },
    "line-art-animation": { emoji: "✒️", color: "#14b8a6" },
    "rea-video": { emoji: "🔍", color: "#3b82f6" },
    "hyperframes": { emoji: "🎬", color: "#ef4444" }
  };
  function srcTone(it) { return SRC_TONE[it.source] || { emoji: "🎬", color: "#6366f1" }; }
  function inputText(it) {
    var d = String(it.desc || "");
    var m = d.match(/Use when (?:the user |the person )?(?:runs\s+(\S+)\s+or\s+)?asks\s+(?:for|to)\s+(.+?)\.(?:\s|$)/i);
    if (m) {
      var tail = m[2].replace(/^["“]|["”]$/g, "").trim();
      return m[1] ? m[1] + " · " + tail : tail;
    }
    return it.display;
  }
  function resultText(it) {
    var d = String(it.desc || "");
    var i = d.indexOf("Use when");
    if (i > 0) d = d.slice(0, i);
    return d.trim();
  }
  function flowBox(it, dlg) {
    return '<div class="ag-flow' + (dlg ? " is-dlg" : "") + '" role="group" aria-label="' + esc(T("flowAria")) + '">' +
      '<div class="ag-flow-row ag-flow-in"><span class="ag-flow-k">' + esc(T("flowIn")) + '</span><code>' + esc(inputText(it)) + "</code></div>" +
      '<div class="ag-flow-row ag-flow-out"><span class="ag-flow-k">' + esc(T("flowOut")) + '</span><p>' + esc(resultText(it)) + "</p></div>" +
      "</div>";
  }
  function tileHTML(it, s) {
    var tone = srcTone(it);
    return '<div class="ag-tile" style="--ag-c:' + esc(tone.color) + '">' +
      '<span class="ag-tile-emoji" aria-hidden="true">' + esc(tone.emoji) + "</span>" +
      '<span class="ag-tile-meta"><span class="ag-tile-chip">' + esc(s.name) + "</span>" +
      '<span class="ag-tile-sub">' + esc(s.repo || "") + (s.license ? " · " + esc(s.license) : "") + "</span></span></div>";
  }

  function koLine(it, dlg) {
    return (L() === "ko" && it.ko) ? '<p class="vk-ko' + (dlg ? " is-dlg" : "") + '" lang="ko">' + esc(it.ko) + "</p>" : "";
  }
  function card(it) {
    var s = srcById(it.source) || { name: it.source, repo: "" };
    return '<article class="vk-card">' +
      tileHTML(it, s) +
      '<div class="vk-head"><h3 class="vk-title">' + esc(it.display) + '</h3><span class="tk-chip is-accent">' + esc(s.name) + "</span></div>" +
      koLine(it, false) +
      flowBox(it, false) +
      '<p class="vk-meta"><code>' + esc(s.repo) + "</code> · SKILL.md · " + Number(it.body.length).toLocaleString("en-US") + " chars</p>" +
      '<div class="vk-actions"><button type="button" class="tk-btn tk-btn-pri" data-open="' + esc(it.id) + '">' + esc(T("open")) +
      '</button><button type="button" class="tk-btn" data-copy="' + esc(it.id) + '">' + esc(T("copyShort")) + "</button></div></article>";
  }

  function render() {
    if (!DATA) return;
    var toks = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var out = [];
    DATA.items.forEach(function (it) {
      if (state.src !== "all" && it.source !== state.src) return;
      for (var i = 0; i < toks.length; i++) if (it._s.indexOf(toks[i]) === -1) return;
      out.push(card(it));
    });
    elGrid.innerHTML = out.join("");
    elCount.textContent = T("count", { n: out.length, total: DATA.items.length });
    elReset.hidden = !(state.src !== "all" || state.q.trim() !== "");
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
    var s = srcById(it.source) || { name: it.source, repo: it.source, url: "" };
    var html = koLine(it, true) + flowBox(it, true) + '<dl class="tk-kv">' +
      "<dt>" + esc(T("fSource")) + "</dt><dd>" + esc(s.name) + " · <code>" + esc(s.repo) + '</code> · <a href="' + esc(s.url) + '" target="_blank" rel="noopener nofollow">GitHub</a></dd>' +
      "<dt>" + esc(T("fLicense")) + "</dt><dd>" + esc(s.license) + "</dd>" +
      "<dt>" + esc(T("fSkill")) + "</dt><dd><code>" + esc(it.name) + "</code></dd>" +
      "<dt>" + esc(T("fFile")) + '</dt><dd><a href="' + REPO + esc(it.path) + '" target="_blank" rel="noopener">' + esc(it.path) + "</a></dd>" +
      "<dt>" + esc(T("fChar")) + "</dt><dd>" + Number(it.body.length).toLocaleString("en-US") + "</dd>" +
      "</dl>";
    html += '<div class="vk-code-head"><span class="tk-code-label">SKILL.md</span><button type="button" class="tk-btn" data-copy="' + esc(it.id) + '">' + esc(T("copy")) + "</button></div>";
    html += '<pre class="tk-code">' + esc(it.body) + "</pre>";
    var foot = '<a class="tk-btn tk-btn-ghost" href="' + REPO + esc(it.path) + '" target="_blank" rel="noopener">' + esc(T("repoFile")) +
      '</a><a class="tk-btn tk-btn-ghost" href="' + esc(it.upstream) + '" target="_blank" rel="noopener nofollow">' + esc(T("upstream")) + "</a>";
    window.tk.openDialog({ title: it.display, sub: s.name + " · " + s.license, body: html, foot: foot });
  }

  document.addEventListener("click", function (e) {
    if (!e.target || !e.target.closest) return;
    var o = e.target.closest("[data-open]");
    if (o) { openItem(o.getAttribute("data-open")); return; }
    var c = e.target.closest("[data-copy]");
    if (c) {
      var it = findItem(c.getAttribute("data-copy"));
      if (it && window.tk) window.tk.copy(it.body, T("copied"), c);
      return;
    }
    var fl = e.target.closest(".tk-chipbtn[data-filter]");
    if (fl) { state.src = fl.getAttribute("data-filter") || "all"; syncChips(); render(); return; }
    var rs = e.target.closest(".tk-reset, .vk-empty-reset");
    if (rs) {
      state.q = ""; state.src = "all";
      if (elSearch) elSearch.value = "";
      syncChips(); render();
    }
  });

  function init() {
    elGrid = $("vkGrid"); elSearch = $("vkSearch"); elFilters = $("vkFilters"); elCount = $("vkCount");
    elReset = $("vkReset"); elEmpty = $("vkEmpty"); elLoading = $("vkLoading"); elSrc = $("vkSources");

    var timer = null;
    elSearch.addEventListener("input", function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { state.q = elSearch.value || ""; render(); }, 60);
    });

    if (window.tk) window.tk.onLang(function () {
      if (!DATA) return;
      renderSources(); renderChips(); render();
    });

    fetch("data/skills.json?v=20261227c").then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); }).then(function (d) {
      var counts = {};
      d.items.forEach(function (it) {
        counts[it.source] = (counts[it.source] || 0) + 1;
        it._s = [it.id, it.name, it.display, it.source, it.desc, it.ko || "", it.body].join(" ").toLowerCase();
      });
      d.sources.forEach(function (s) { s.count = counts[s.id] || 0; });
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
