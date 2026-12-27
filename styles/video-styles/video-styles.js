/* Code-made video styles catalog — /styles/video-styles/
   Data: explainer-video (MIT), cinecode (MIT), cpp-3d-styles (MIT), hyperframes frame presets (Apache-2.0).
   Vanilla JS on top of /assets/dx-toolkit.js (window.tk). */
(function () {
  "use strict";

  var REPO = "https://github.com/dxstudiobiz-oss/awesome-ai-video-prompts/blob/main/";
  var UP = {
    explainer: "https://github.com/doorlessai/explainer-video/blob/main/styles/",
    cinecode: "https://github.com/sarpstar/cinecode/blob/main/styles/",
    cpp3d: "https://github.com/petergpt/cpp-3d-styles/blob/main/skills/code-to-video-cpp/library/recipes/",
    hyperframes: "https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/assets/frame-presets/"
  };
  var SRC = {
    explainer: { file: "data/explainer.json", panel: "vsPanel_explainer", grid: "vsGrid_explainer", filters: "vsFilters_explainer", search: "vsSearch_explainer", count: "vsCount_explainer", reset: "vsReset_explainer", loading: "vsLoading_explainer", empty: "vsEmpty_explainer", src: "vsSrc_explainer", bodyLabel: "STYLE.md" },
    cinecode: { file: "data/cinecode.json", panel: "vsPanel_cinecode", grid: "vsGrid_cinecode", filters: "vsFilters_cinecode", search: "vsSearch_cinecode", count: "vsCount_cinecode", reset: "vsReset_cinecode", loading: "vsLoading_cinecode", empty: "vsEmpty_cinecode", src: "vsSrc_cinecode", bodyLabel: "style prompt · md" },
    cpp3d: { file: "data/cpp3d.json", panel: "vsPanel_cpp3d", grid: "vsGrid_cpp3d", filters: "vsFilters_cpp3d", search: "vsSearch_cpp3d", count: "vsCount_cpp3d", reset: "vsReset_cpp3d", loading: "vsLoading_cpp3d", empty: "vsEmpty_cpp3d", src: "vsSrc_cpp3d", bodyLabel: "recipe.json" },
    hyperframes: { file: "data/hyperframes.json", panel: "vsPanel_hyperframes", grid: "vsGrid_hyperframes", filters: "vsFilters_hyperframes", search: "vsSearch_hyperframes", count: "vsCount_hyperframes", reset: "vsReset_hyperframes", loading: "vsLoading_hyperframes", empty: "vsEmpty_hyperframes", src: "vsSrc_hyperframes", bodyLabel: "FRAME.md" }
  };

  var STR = {
    ko: {
      open: "원문 보기", copyShort: "원문 복사", copy: "원문 복사", copied: "원문을 복사했습니다 ✓", copyFail: "복사하지 못했습니다. 다시 시도해 주세요.", demo: "원본 데모 보기",
      all: "전체", reset: "필터 초기화", asOf: "(2026-12-27 기준)", srcRepo: "원본 저장소 →", repoFile: "이 저장소 원문 파일 →", upstream: "업스트림 원본 →",
      load: "스타일 데이터 불러오는 중…", err: "스타일 데이터를 불러오지 못했습니다. 새로고침해 주세요.",
      fCat: "분류", fLicense: "라이선스", fSource: "소스", fFile: "원본 파일", fPalette: "팔레트", fUse: "잘 맞는 용도", fBench: "벤치마크 채널", fDur: "길이", fTech: "기술", fRatio: "비율", fBgm: "BGM", fDemo: "데모 제목", fTags: "태그", fSig: "시그니처", fMood: "무드·조명", fAction: "액션", fDesc: "설명", fEssence: "본질", fBase: "계열",
      sec: "초", note_explainer: "유튜브 설명영상 스타일 133종 — STYLE.md(아트 디렉션·샷 리스트·팔레트)와 style.json 메타. 8개 분류, 벤치마크 채널 표기.",
      note_cinecode: "cinecode 필름 스타일 58종 — 스타일 프롬프트 원문(본질·재질·색·타이포·모션·카메라 문법)과 index.json 메타. 레시피 © LemoLab(MIT).",
      note_cpp3d: "C++ 3D 스터디 630종 — 번호별 레시피 JSON(스타일·무드·조명·시그니처·팔레트). C++ 소스와 렌더는 원본 저장소에 있습니다.",
      note_hyperframes: "HyperFrames 프레임 프리셋 13종 — 1920×1080 프레임 레이어용 디자인 스펙(색·타이포·레이아웃). Apache-2.0."
    },
    en: {
      open: "Read original", copyShort: "Copy original", copy: "Copy original", copied: "Original copied ✓", copyFail: "Could not copy. Please try again.", demo: "Watch original demo",
      all: "All", reset: "Reset filters", asOf: "(as of 2026-12-27)", srcRepo: "Source repo →", repoFile: "Original file in this repo →", upstream: "Upstream source →",
      load: "Loading style data…", err: "Could not load the style data. Please reload the page.",
      fCat: "Category", fLicense: "License", fSource: "Source", fFile: "Source file", fPalette: "Palette", fUse: "Best for", fBench: "Benchmark channel", fDur: "Duration", fTech: "Tech", fRatio: "Aspect", fBgm: "BGM", fDemo: "Demo title", fTags: "Tags", fSig: "Signature", fMood: "Mood · light", fAction: "Action", fDesc: "Description", fEssence: "Essence", fBase: "Base",
      sec: "s", note_explainer: "133 YouTube explainer styles — STYLE.md (art direction, shot list, palette) plus style.json metadata. 8 categories with benchmark channels.",
      note_cinecode: "58 cinecode film styles — full style prompt (essence, materials, colour, type, motion, camera grammar) and index.json metadata. Recipes © LemoLab (MIT).",
      note_cpp3d: "630 C++ 3D studies — one recipe JSON per study (style, mood, light, signature, palette). The C++ sources and renders stay in the original repository.",
      note_hyperframes: "13 HyperFrames frame presets — frame-layer design specs for 1920×1080 (colours, typography, layout). Apache-2.0."
    },
    ja: {
      open: "原文を見る", copyShort: "原文をコピー", copy: "原文をコピー", copied: "原文をコピーしました ✓", copyFail: "コピーできませんでした。もう一度お試しください。", demo: "元のデモを見る",
      all: "すべて", reset: "フィルターを初期化", asOf: "（2026-12-27 時点）", srcRepo: "元リポジトリ →", repoFile: "本リポジトリの原文ファイル →", upstream: "上流の原文 →",
      load: "スタイルデータを読み込み中…", err: "スタイルデータを読み込めませんでした。再読み込みしてください。",
      fCat: "カテゴリ", fLicense: "ライセンス", fSource: "ソース", fFile: "元ファイル", fPalette: "パレット", fUse: "向く用途", fBench: "ベンチマークチャンネル", fDur: "尺", fTech: "技術", fRatio: "比率", fBgm: "BGM", fDemo: "デモ題名", fTags: "タグ", fSig: "シグネチャー", fMood: "ムード・光", fAction: "アクション", fDesc: "説明", fEssence: "本質", fBase: "系統",
      sec: "秒", note_explainer: "YouTube 解説動画スタイル133種 — STYLE.md（アートディレクション・ショットリスト・パレット）と style.json メタ。8カテゴリー、ベンチマークチャンネル表記。",
      note_cinecode: "cinecode フィルムスタイル58種 — スタイルプロンプト原文（本質・素材・色・書体・モーション・カメラ文法）と index.json メタ。レシピ © LemoLab（MIT）。",
      note_cpp3d: "C++ 3D スタディ630種 — 番号ごとのレシピJSON（スタイル・ムード・光・シグネチャー・パレット）。C++ソースとレンダーは元リポジトリにあります。",
      note_hyperframes: "HyperFrames フレームプリセット13種 — 1920×1080 フレームレイヤー用デザイン仕様（色・書体・レイアウト）。Apache-2.0。"
    },
    zh: {
      open: "查看原文", copyShort: "复制原文", copy: "复制原文", copied: "已复制原文 ✓", copyFail: "复制失败，请重试。", demo: "查看原版演示",
      all: "全部", reset: "重置筛选", asOf: "（截至 2026-12-27）", srcRepo: "源仓库 →", repoFile: "本仓库原文文件 →", upstream: "上游原文 →",
      load: "正在加载风格数据…", err: "无法加载风格数据，请刷新页面。",
      fCat: "分类", fLicense: "许可", fSource: "来源", fFile: "源文件", fPalette: "配色", fUse: "适合用途", fBench: "对标频道", fDur: "时长", fTech: "技术", fRatio: "比例", fBgm: "配乐", fDemo: "演示标题", fTags: "标签", fSig: "签名", fMood: "情绪 · 光线", fAction: "动作", fDesc: "描述", fEssence: "本质", fBase: "基底",
      sec: "秒", note_explainer: "133 种 YouTube 解说视频风格——STYLE.md（艺术方向、镜头表、配色）与 style.json 元数据。8 个分类，附对标频道。",
      note_cinecode: "58 种 cinecode 电影风格——完整风格提示词（本质、材质、色彩、字体、动效、镜头语法）与 index.json 元数据。配方 © LemoLab（MIT）。",
      note_cpp3d: "630 个 C++ 3D 研究——每条一份配方 JSON（风格、情绪、光线、签名、配色）。C++ 源码与渲染留在原仓库。",
      note_hyperframes: "13 款 HyperFrames 画面预设——面向 1920×1080 画面层的设计规格（色彩、字体、布局）。Apache-2.0。"
    }
  };

  var DATA = {};  // id -> {source, categories, items, catTitle}
  var VIEW = {};  // id -> {q, cat}

  function L() { return (window.tk && window.tk.lang) || "ko"; }
  function T(k, vars) {
    var t = STR[L()] || STR.ko;
    var s = t[k] != null ? t[k] : (STR.en[k] != null ? STR.en[k] : (STR.ko[k] != null ? STR.ko[k] : k));
    if (vars) s = s.replace("{n}", vars.n);
    return s;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }

  function dots(pal) {
    if (!pal || !pal.length) return "";
    return '<ul class="vs-dots">' + pal.slice(0, 7).map(function (h) {
      return '<li><i style="background:' + esc(h) + '"></i>' + esc(h) + "</li>";
    }).join("") + "</ul>";
  }
  function swatches(pal) {
    if (!pal || !pal.length) return "";
    return '<ul class="tk-swatches">' + pal.map(function (h) {
      return '<li><i style="background:' + esc(h) + '"></i><code>' + esc(h) + "</code></li>";
    }).join("") + "</ul>";
  }

  function catTitle(id, cat) {
    var d = DATA[id];
    if (!d) return cat;
    for (var i = 0; i < d.categories.length; i++) if (d.categories[i].id === cat) return d.categories[i].title;
    return cat;
  }

  /* ── color mood tile (16:9) ────────────────────────────────── */
  var CAT_TONE = {
    "Cartoon & Anime": "#f472b6", "Cinema & Eras": "#f59e0b", "East Asian Traditions": "#ef4444",
    "Evidence Films": "#3b82f6", "Games": "#a855f7", "Graphic & Type": "#22d3ee",
    "Hand-drawn & Painting": "#84cc16", "Information & Keynote": "#14b8a6",
    "Materials & 3D": "#8b5cf6", "Print & Printmaking": "#d97706"
  };
  var FILM_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>';

  function moodPalette(it) {
    if (it.palette && it.palette.length) return it.palette;
    if (it.moodPalette && it.moodPalette.length) return it.moodPalette;
    return null;
  }
  function moodNum(sid, it, idx) {
    if (sid === "explainer") return String(it.order || (idx + 1)).padStart(2, "0");
    if (sid === "cpp3d") return "#" + it.n;
    return String(idx + 1).padStart(2, "0");
  }
  function moodCat(sid, it) {
    if (sid === "explainer") return catTitle("explainer", it.cat);
    if (sid === "cinccode" || sid === "cinecode" || sid === "cpp3d") return it.cat || "";
    return "HyperFrames";
  }
  function moodTile(sid, it, idx) {
    var pal = moodPalette(it);
    var label = moodNum(sid, it, idx) + " · " + moodCat(sid, it);
    if (pal && pal.length) {
      var c = pal.map(function (h) { return esc(h); });
      while (c.length < 5) c.push(c[c.length - 1] || "#333333");
      var dots = pal.slice(0, 7).map(function (h) { return '<i style="background:' + esc(h) + '"></i>'; }).join("");
      var style = "--m1:" + c[0] + ";--m2:" + c[1] + ";--m3:" + c[2] + ";--m4:" + c[3] + ";--m5:" + c[4];
      return '<div class="vs-mood" aria-hidden="true" style="' + style + '">' +
        '<span class="vs-mood-art"></span>' +
        '<span class="vs-mood-chip">' + esc(label) + "</span>" +
        '<span class="vs-mood-dots">' + dots + "</span></div>";
    }
    var tone = CAT_TONE[it.cat] || "#64748b";
    return '<div class="vs-mood is-fallback" aria-hidden="true" style="--vs-cat:' + tone + '">' +
      '<span class="vs-mood-art"></span>' +
      '<span class="vs-mood-film">' + FILM_SVG + "</span>" +
      '<span class="vs-mood-chip">' + esc(label) + "</span></div>";
  }
  function demoLink(it) {
    if (!it.demoUrl) return "";
    return '<a class="vs-demo" href="' + esc(it.demoUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(T("demo")) + " ↗</a>";
  }

  /* ── card builders ───────────────────────────────────────── */
  function actions(id) {
    return '<div class="vs-actions"><button type="button" class="tk-btn tk-btn-pri" data-open="' + esc(id) + '">' + esc(T("open")) +
      '</button><button type="button" class="tk-btn" data-copy="' + esc(id) + '">' + esc(T("copyShort")) + "</button></div>";
  }
  function cardExplainer(it, idx) {
    var chips = '<span class="tk-chip is-accent">' + esc(catTitle("explainer", it.cat)) + "</span>";
    if (it.duration) chips += '<span class="tk-chip is-mono">' + it.duration + T("sec") + "</span>";
    if (it.bench) chips += '<span class="tk-chip">' + esc(it.bench) + "</span>";
    return '<article class="vs-card">' + moodTile("explainer", it, idx) +
      '<div class="vs-head"><h3 class="vs-title">' + esc(it.name) + '</h3><span class="vs-num">' + String(it.order).padStart(2, "0") + "</span></div>" +
      (it.nameZh ? '<p class="vs-zh">' + esc(it.nameZh) + "</p>" : "") +
      '<p class="vs-desc">' + esc(it.tagline) + "</p>" + dots(it.palette) +
      '<div class="vs-chips">' + chips + "</div>" + demoLink(it) + actions("explainer:" + it.id) + "</article>";
  }
  function cardCinecode(it, idx) {
    var chips = '<span class="tk-chip is-accent">' + esc(it.cat) + "</span>";
    if (it.base) chips += '<span class="tk-chip is-mono">' + esc(it.base) + "</span>";
    return '<article class="vs-card">' + moodTile("cinecode", it, idx) +
      '<div class="vs-head"><h3 class="vs-title">' + esc(it.name) + "</h3>" + '<span class="vs-num">' + moodNum("cinecode", it, idx) + "</span></div>" +
      '<p class="vs-desc">' + esc(it.essence) + "</p>" +
      '<div class="vs-chips">' + chips + "</div>" + demoLink(it) + actions("cinecode:" + it.id) + "</article>";
  }
  function cardCpp3d(it, idx) {
    var chips = '<span class="tk-chip is-accent">' + esc(it.cat) + "</span>";
    if (it.mood) chips += '<span class="tk-chip">' + esc(it.mood) + "</span>";
    if (it.light) chips += '<span class="tk-chip">' + esc(it.light) + "</span>";
    return '<article class="vs-card">' + moodTile("cpp3d", it, idx) +
      '<div class="vs-head"><h3 class="vs-title">' + esc(it.name) + " — " + esc(it.title) + '</h3><span class="vs-num">#' + it.n + "</span></div>" +
      '<p class="vs-desc">' + esc(it.signature || it.desc) + "</p>" + dots(it.palette) +
      '<div class="vs-chips">' + chips + "</div>" + demoLink(it) + actions("cpp3d:" + it.id) + "</article>";
  }
  function cardHyperframes(it, idx) {
    return '<article class="vs-card">' + moodTile("hyperframes", it, idx) +
      '<div class="vs-head"><h3 class="vs-title">' + esc(it.name) + "</h3>" + '<span class="vs-num">' + moodNum("hyperframes", it, idx) + "</span></div>" +
      '<p class="vs-desc">' + esc(it.desc) + "</p>" + dots(it.palette) +
      '<div class="vs-chips"><span class="tk-chip is-accent">FRAME.md</span><span class="tk-chip is-mono">' + esc(it.id) + "</span></div>" +
      demoLink(it) + actions("hyperframes:" + it.id) + "</article>";
  }
  var CARDS = { explainer: cardExplainer, cinecode: cardCinecode, cpp3d: cardCpp3d, hyperframes: cardHyperframes };

  /* ── item lookup (key = "<source>:<id>") ─────────────────── */
  function findItem(key) {
    var p = key.indexOf(":");
    var sid = key.slice(0, p), id = key.slice(p + 1), d = DATA[sid];
    if (!d) return null;
    for (var i = 0; i < d.items.length; i++) if (d.items[i].id === id) return { sid: sid, it: d.items[i] };
    return null;
  }
  function upstreamUrl(sid, it) {
    if (sid === "explainer") return UP.explainer + it.id + "/STYLE.md";
    if (sid === "cinecode") return UP.cinecode + it.id + ".md";
    if (sid === "cpp3d") return UP.cpp3d + it.id + ".json";
    return UP.hyperframes + it.id + "/FRAME.md";
  }
  function dialogTitle(sid, it) {
    if (sid === "cpp3d") return "#" + it.n + " · " + it.name + " — " + it.title;
    return it.name;
  }
  function dialogSub(sid, it) {
    if (sid === "explainer") return catTitle("explainer", it.cat) + (it.nameZh ? " · " + it.nameZh : "");
    if (sid === "cinecode") return it.cat + (it.base ? " · " + it.base : "");
    if (sid === "cpp3d") return it.cat + (it.family ? " · " + it.family : "");
    return "HyperFrames frame preset";
  }

  function factsRow(dt, dd) { return "<dt>" + esc(dt) + "</dt><dd>" + dd + "</dd>"; }

  function openItem(key) {
    var f = findItem(key);
    if (!f || !window.tk) return;
    var sid = f.sid, it = f.it, d = DATA[sid], s = d.source;
    var idx = d.items.indexOf(it);
    var html = '<div class="vs-dlg-mood">' + moodTile(sid, it, idx < 0 ? 0 : idx) + "</div>" + '<dl class="tk-kv vs-dlg-facts">' +
      factsRow(T("fSource"), "<code>" + esc(s.repo) + "</code>") +
      factsRow(T("fLicense"), esc(s.license)) +
      factsRow(T("fCat"), esc(dialogSub(sid, it))) +
      factsRow(T("fFile"), '<a href="' + REPO + esc(it.path) + '" target="_blank" rel="noopener">' + esc(it.path) + "</a>");
    if (sid === "explainer") {
      if (it.bench) html += factsRow(T("fBench"), esc(it.bench));
      if (it.duration) html += factsRow(T("fDur"), it.duration + T("sec") + (it.supports && it.supports.length ? " · " + esc(it.supports.join(" / ")) : ""));
      if (it.tech && it.tech.length) html += factsRow(T("fTech"), esc(it.tech.join(", ")));
      if (it.bgm) html += factsRow(T("fBgm"), "<code>" + esc(it.bgm) + "</code>");
      if (it.demo) html += factsRow(T("fDemo"), esc(it.demo));
    } else if (sid === "cinecode") {
      if (it.uses && it.uses.length) html += factsRow(T("fUse"), esc(it.uses.join(" · ")));
    } else if (sid === "cpp3d") {
      if (it.family || it.mood) html += factsRow(T("fMood"), esc([it.family, it.mood, it.light].filter(Boolean).join(" · ")));
      if (it.action) html += factsRow(T("fAction"), esc(it.action));
      if (it.desc) html += factsRow(T("fDesc"), esc(it.desc));
      if (it.tags && it.tags.length) html += factsRow(T("fTags"), esc(it.tags.join(", ")));
      if (it.signature) html += factsRow(T("fSig"), esc(it.signature));
    }
    html += "</dl>";
    if (it.palette && it.palette.length) html += "<h3>" + esc(T("fPalette")) + "</h3>" + swatches(it.palette);
    if (sid === "explainer" && it.bestFor && it.bestFor.length) {
      html += "<h3>" + esc(T("fUse")) + '</h3><ul class="vs-bestfor">' + it.bestFor.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    }
    html += '<div class="vs-code-head"><span class="tk-code-label">' + esc(SRC[sid].bodyLabel) + '</span><button type="button" class="tk-btn" data-copy="' + esc(key) + '">' + esc(T("copy")) + "</button></div>";
    html += '<pre class="tk-code">' + esc(it.body) + "</pre>";
    var foot = '<a class="tk-btn tk-btn-ghost" href="' + REPO + esc(it.path) + '" target="_blank" rel="noopener">' + esc(T("repoFile")) +
      '</a><a class="tk-btn tk-btn-ghost" href="' + (it.upstream || upstreamUrl(sid, it)) + '" target="_blank" rel="noopener nofollow">' + esc(T("upstream")) + "</a>" +
      (it.demoUrl ? '<a class="tk-btn tk-btn-ghost" href="' + esc(it.demoUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(T("demo")) + " ↗</a>" : "");
    window.tk.openDialog({ title: dialogTitle(sid, it), sub: dialogSub(sid, it), body: html, foot: foot });
  }

  /* ── render ──────────────────────────────────────────────── */
  function renderChips(sid) {
    var d = DATA[sid], el = $(SRC[sid].filters);
    if (!el) return;
    if (!d.categories.length) { el.innerHTML = ""; var row = el.closest ? el.closest(".vs-frow") : el.parentNode; if (row) row.hidden = true; return; }
    var html = '<button type="button" class="tk-chipbtn" data-filter="all" aria-pressed="true">' + esc(T("all")) + " <b>" + d.items.length + "</b></button>";
    html += d.categories.map(function (c) {
      return '<button type="button" class="tk-chipbtn" data-filter="' + esc(c.id) + '" aria-pressed="false">' + esc(c.title) + " <b>" + c.count + "</b></button>";
    }).join("");
    el.innerHTML = html;
    syncChips(sid);
  }
  function syncChips(sid) {
    var el = $(SRC[sid].filters), cur = VIEW[sid].cat;
    if (!el) return;
    Array.prototype.forEach.call(el.querySelectorAll(".tk-chipbtn"), function (b) {
      var on = b.getAttribute("data-filter") === cur;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function renderSource(sid) {
    var el = $(SRC[sid].src), s = DATA[sid].source;
    if (!el) return;
    el.innerHTML = "<p><strong>" + esc(s.repo) + '</strong><span class="vs-sep">·</span><span>' + esc(s.license) +
      '</span><span class="vs-sep">·</span><span>GitHub ★ <b>' + Number(s.stars).toLocaleString("en-US") + "</b></span> " + esc(T("asOf")) +
      '<span class="vs-sep">·</span><a href="' + esc(s.url) + '" target="_blank" rel="noopener nofollow">' + esc(T("srcRepo")) + "</a></p><p>" + esc(T("note_" + sid)) + "</p>";
  }
  function render(sid) {
    var d = DATA[sid], v = VIEW[sid];
    var grid = $(SRC[sid].grid), count = $(SRC[sid].count), reset = $(SRC[sid].reset), empty = $(SRC[sid].empty);
    var toks = v.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var out = [];
    for (var i = 0; i < d.items.length; i++) {
      var it = d.items[i];
      if (v.cat !== "all" && it.cat !== v.cat) continue;
      var ok = true;
      for (var t = 0; t < toks.length; t++) if (it._s.indexOf(toks[t]) === -1) { ok = false; break; }
      if (ok) out.push(CARDS[sid](it, i));
    }
    grid.innerHTML = out.join("");
    var panel = $(SRC[sid].panel);
    var tpl = panel ? (panel.getAttribute("data-count-" + L()) || panel.getAttribute("data-count-ko") || "{n}") : "{n}";
    count.textContent = tpl.replace("{n}", out.length);
    reset.hidden = !(v.cat !== "all" || v.q.trim() !== "");
    empty.hidden = out.length > 0;
  }

  function load(sid) {
    if (DATA[sid]) return Promise.resolve();
    if (VIEW[sid] && VIEW[sid].loading) return VIEW[sid].loading;
    var p = fetch(SRC[sid].file).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); }).then(function (d) {
      var ct = {};
      (d.categories || []).forEach(function (c) { ct[c.id] = c.title; });
      d.items.forEach(function (it) {
        var parts = [it.id, it.name, it.nameZh, it.title, it.cat, ct[it.cat] || "", it.family, it.mood, it.light, it.base,
          it.tagline, it.essence, it.signature, it.desc, it.action, it.demo];
        if (it.bestFor) parts = parts.concat(it.bestFor);
        if (it.tags) parts = parts.concat(it.tags);
        if (it.tech) parts = parts.concat(it.tech);
        if (it.uses) parts = parts.concat(it.uses);
        parts.push(it.body);
        it._s = parts.join(" ").toLowerCase();
      });
      DATA[sid] = d;
      VIEW[sid].cat = "all";
      var ld = $(SRC[sid].loading); if (ld) ld.hidden = true;
      renderSource(sid); renderChips(sid); render(sid);
    }).catch(function () {
      var ld = $(SRC[sid].loading);
      if (ld) { ld.hidden = false; var h = ld.querySelector("h3"); if (h) h.textContent = T("err"); }
    });
    VIEW[sid].loading = p;
    return p;
  }

  function activeTab() {
    var p = document.querySelector(".vs-panel:not([hidden])");
    return p ? p.getAttribute("data-panel") : null;
  }

  /* ── events ──────────────────────────────────────────────── */
  document.addEventListener("tk:tab", function (e) {
    var t = e && e.detail && e.detail.tab;
    if (SRC[t]) load(t);
  });

  document.addEventListener("click", function (e) {
    if (!e.target || !e.target.closest) return;
    var o = e.target.closest("[data-open]");
    if (o) { openItem(o.getAttribute("data-open")); return; }
    var c = e.target.closest("[data-copy]");
    if (c) {
      var f = findItem(c.getAttribute("data-copy"));
      if (f && window.tk) window.tk.copy(f.it.body, T("copied"), c);
      return;
    }
    var fl = e.target.closest(".tk-chipbtn[data-filter]");
    if (fl) {
      var panel = fl.closest(".tk-panel"), sid = panel ? panel.getAttribute("data-panel") : null;
      if (sid && DATA[sid]) { VIEW[sid].cat = fl.getAttribute("data-filter") || "all"; syncChips(sid); render(sid); }
      return;
    }
    var rs = e.target.closest(".tk-reset, .vs-empty-reset");
    if (rs) {
      var p2 = rs.closest(".tk-panel"), s2 = p2 ? p2.getAttribute("data-panel") : null;
      if (s2 && DATA[s2]) {
        VIEW[s2].q = ""; VIEW[s2].cat = "all";
        var inp = $(SRC[s2].search); if (inp) inp.value = "";
        syncChips(s2); render(s2);
      }
    }
  });

  Object.keys(SRC).forEach(function (sid) {
    var inp = $(SRC[sid].search);
    if (!inp) return;
    var timer = null;
    inp.addEventListener("input", function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        if (!DATA[sid]) return;
        VIEW[sid].q = inp.value || ""; render(sid);
      }, 60);
    });
  });

  if (window.tk) window.tk.onLang(function () {
    Object.keys(SRC).forEach(function (sid) {
      if (!DATA[sid]) return;
      renderSource(sid); renderChips(sid); render(sid);
    });
  });

  Object.keys(SRC).forEach(function (sid) { VIEW[sid] = { q: "", cat: "all", loading: null }; });

  /* first paint: the tab visible on load (explainer unless ?tab= picked another) */
  var init = activeTab();
  if (init && SRC[init]) load(init);
})();
