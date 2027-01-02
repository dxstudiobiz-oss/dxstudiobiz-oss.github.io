/* Women AI Prompts — /prompts/women/ — YouMind-OpenLab/ai-image-prompts-skill (MIT), 170 prompts (162 image + 8 video), snapshot 2027-01-02.
   Vanilla JS on top of /assets/dx-toolkit.js (window.tk). Copy → "복사" becomes "복사됨" for 1.6s. */
(function () {
  "use strict";

  var DATA = null;
  var ITEMS = {};
  var state = { q: "", topic: "all", kind: "all" };
  var LANGS = ["ko", "en", "ja", "zh"];

  var STR = {
    ko: {
      all: "전체", reset: "필터 초기화", count: "{n} / {total}개 표시 중",
      fTopic: "주제", fKind: "종류",
      kind_all: "전체", kind_video: "영상", kind_image: "이미지",
      copy: "복사", copied: "복사됨", copiedPrompt: "원문 프롬프트를 복사했습니다 ✓",
      open: "원문", openAria: "원문 보기",
      loading: "데이터 불러오는 중…", err: "데이터를 불러오지 못했습니다. 새로고침해 주세요.",
      emptyTitle: "검색 결과가 없습니다.", emptyBody: "다른 검색어나 주제·종류를 골라 보세요.",
      dlgSub: "실사·브이로그 여성 프롬프트 원문", promptLabel: "원문 프롬프트 (영어)",
      dlgCopy: "원문 복사", chars: "{n}자", tagsLabel: "태그",
      dlgSource: "원문 게시물 ↗", dlgUpstream: "원본 프롬프트 파일 (GitHub) ↗", dlgGithub: "GitHub 저장소 ↗",
      searchPh: "무엇을 찾나요? (예: 브이로그, 실사 여성, 미러셀카, 카페, 여행, GRWM)",
      note: "프롬프트는 영어 원문 그대로이며, 템플릿 변수는 기본값으로 채워 복사할 수 있습니다. Nano Banana Pro·GPT Image 2·Seedream·Muse Image 같은 이미지 모델에 붙여 넣고, 영상 프롬프트 8종은 Veo·Kling·Seedance 등 영상 모델에 쓰세요."
    },
    en: {
      all: "All", reset: "Reset filters", count: "{n} of {total} shown",
      fTopic: "Topic", fKind: "Kind",
      kind_all: "All", kind_video: "Video", kind_image: "Image",
      copy: "Copy", copied: "Copied ✓", copiedPrompt: "Prompt copied ✓",
      open: "Original", openAria: "Read the original",
      loading: "Loading data…", err: "Could not load the data. Please reload the page.",
      emptyTitle: "Nothing matched.", emptyBody: "Try another keyword, topic or kind.",
      dlgSub: "Realistic women · vlog · selfie prompt original", promptLabel: "Original prompt (EN)",
      dlgCopy: "Copy original", chars: "{n} chars", tagsLabel: "Tags",
      dlgSource: "Original post ↗", dlgUpstream: "Source prompt file (GitHub) ↗", dlgGithub: "GitHub repository ↗",
      searchPh: "Search (e.g. vlog, realistic, mirror selfie, cafe, travel, GRWM)",
      note: "Prompts are kept in English; template variables are filled with their defaults. Paste them into an image model such as Nano Banana Pro, GPT Image 2, Seedream or Muse Image — the 8 video prompts are for Veo, Kling or Seedance."
    },
    ja: {
      all: "すべて", reset: "フィルターを初期化", count: "{n} / {total} 件を表示",
      fTopic: "トピック", fKind: "種類",
      kind_all: "すべて", kind_video: "動画", kind_image: "画像",
      copy: "コピー", copied: "コピー済み ✓", copiedPrompt: "原文プロンプトをコピーしました ✓",
      open: "原文", openAria: "原文を見る",
      loading: "データを読み込み中…", err: "データを読み込めませんでした。再読み込みしてください。",
      emptyTitle: "該当する結果がありません。", emptyBody: "別のキーワードやトピック・種類をお試しください。",
      dlgSub: "実写・Vlog 女性プロンプト原文", promptLabel: "原文プロンプト（英語）",
      dlgCopy: "原文をコピー", chars: "{n} 字", tagsLabel: "タグ",
      dlgSource: "元ポスト ↗", dlgUpstream: "原文プロンプトファイル（GitHub） ↗", dlgGithub: "GitHub リポジトリ ↗",
      searchPh: "検索（例：Vlog、実写、ミラー自撮り、カフェ、旅行、GRWM）",
      note: "プロンプトは英語原文のままです。テンプレート変数は既定値で埋めてあります。Nano Banana Pro・GPT Image 2・Seedream・Muse Image などの画像モデルに貼り付け、動画プロンプト 8 件は Veo・Kling・Seedance などにお使いください。"
    },
    zh: {
      all: "全部", reset: "重置筛选", count: "显示 {n} / {total} 条",
      fTopic: "主题", fKind: "类型",
      kind_all: "全部", kind_video: "视频", kind_image: "图片",
      copy: "复制", copied: "已复制 ✓", copiedPrompt: "已复制原文提示词 ✓",
      open: "原文", openAria: "查看原文",
      loading: "正在加载数据…", err: "无法加载数据，请刷新页面。",
      emptyTitle: "没有匹配的结果。", emptyBody: "换个关键词，或换一个主题、类型试试。",
      dlgSub: "写实・Vlog 女性提示词原文", promptLabel: "原文提示词（英文）",
      dlgCopy: "复制原文", chars: "{n} 字", tagsLabel: "标签",
      dlgSource: "原始帖子 ↗", dlgUpstream: "原文提示词文件（GitHub） ↗", dlgGithub: "GitHub 仓库 ↗",
      searchPh: "搜索（如：Vlog、写实、对镜自拍、咖啡、旅行、GRWM）",
      note: "提示词保留英文原文，模板变量已填入默认值。可粘贴到 Nano Banana Pro、GPT Image 2、Seedream、Muse Image 等图片模型；8 条视频提示词适用于 Veo、Kling、Seedance。"
    }
  };

  function L() { return (window.tk && window.tk.lang) || "ko"; }
  function T(k, vars) {
    var t = STR[L()] || STR.ko;
    var s = t[k] != null ? t[k] : (STR.en[k] != null ? STR.en[k] : (STR.ko[k] != null ? STR.ko[k] : k));
    if (vars) {
      if (vars.n != null) s = s.replace("{n}", vars.n);
      if (vars.total != null) s = s.replace("{total}", vars.total);
    }
    return s;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }
  function fmt(n) { return Number(n || 0).toLocaleString("en-US"); }

  var elGrid, elSearch, elTopics, elKinds, elCount, elReset, elEmpty, elLoading;

  function itemTitle(it) {
    if (L() === "ko") return it.titleKo || it.titleEn;
    if (L() === "zh") return it.titleZh || it.titleEn;
    return it.titleEn;
  }
  function itemSum(it) { return L() === "ko" ? (it.sumKo || it.sumEn) : it.sumEn; }
  function topicBySlug(slug) {
    if (!DATA) return null;
    for (var i = 0; i < DATA.topics.length; i++) if (DATA.topics[i].slug === slug) return DATA.topics[i];
    return null;
  }
  function topicName(slug) {
    var t = topicBySlug(slug);
    if (!t) return slug || "";
    var l = L();
    if (l === "ko") return t.ko;
    if (l === "ja") return t.ja || t.en;
    if (l === "zh") return t.zh || t.en;
    return t.en;
  }
  function kindName(k) { return T("kind_" + k); }

  /* ── copy → label swap ─────────────────────────────────── */
  var swaps = [];
  function swapLabel(btn, doneText) {
    if (!btn) return;
    var orig = {}, done = {};
    LANGS.forEach(function (l) {
      orig[l] = btn.getAttribute("data-" + l);
      done[l] = btn.getAttribute("data-done-" + l) || doneText || T("copied");
    });
    swaps.forEach(function (s) { if (s.btn === btn) clearTimeout(s.timer); });
    LANGS.forEach(function (l) { btn.setAttribute("data-" + l, done[l]); });
    btn.textContent = done[L()] || done.ko;
    var rec = { btn: btn, orig: orig, timer: null };
    rec.timer = setTimeout(function () {
      LANGS.forEach(function (l) {
        if (orig[l] == null) btn.removeAttribute("data-" + l);
        else btn.setAttribute("data-" + l, orig[l]);
      });
      btn.textContent = orig[L()] != null ? orig[L()] : (orig.ko || orig.en || "");
      swaps = swaps.filter(function (s) { return s !== rec; });
    }, 1600);
    swaps = swaps.filter(function (s) { return s.btn !== btn; });
    swaps.push(rec);
  }
  function restoreSwaps() { swaps.forEach(function (s) { clearTimeout(s.timer); }); swaps = []; }
  function doCopy(btn) {
    var it = ITEMS[btn.getAttribute("data-copy")];
    if (!it) return;
    if (window.tk) window.tk.copy(it.prompt, T("copiedPrompt"), btn);
    swapLabel(btn, T("copied"));
  }

  /* ── chips ─────────────────────────────────────────────── */
  function renderChips() {
    var th = '<button type="button" class="tk-chipbtn" data-topic="all" aria-pressed="true">' + esc(T("all")) + " <b>" + DATA.items.length + "</b></button>";
    DATA.topics.forEach(function (t) {
      if (!t.count) return;
      th += '<button type="button" class="tk-chipbtn" data-topic="' + esc(t.slug) + '" aria-pressed="false">' + esc(topicName(t.slug)) + " <b>" + t.count + "</b></button>";
    });
    elTopics.innerHTML = th;
    var kh = '<button type="button" class="tk-chipbtn" data-kind="all" aria-pressed="true">' + esc(T("kind_all")) + " <b>" + DATA.items.length + "</b></button>";
    ["video", "image"].forEach(function (k) {
      kh += '<button type="button" class="tk-chipbtn" data-kind="' + k + '" aria-pressed="false">' + esc(kindName(k)) + " <b>" + (DATA.counts[k] || 0) + "</b></button>";
    });
    elKinds.innerHTML = kh;
    syncChips();
  }
  function syncChips() {
    Array.prototype.forEach.call(elTopics.querySelectorAll(".tk-chipbtn"), function (b) {
      var on = b.getAttribute("data-topic") === state.topic;
      b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    Array.prototype.forEach.call(elKinds.querySelectorAll(".tk-chipbtn"), function (b) {
      var on = b.getAttribute("data-kind") === state.kind;
      b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  /* ── cards ─────────────────────────────────────────────── */
  function cardHTML(it, idx) {
    var isVid = it.kind === "video";
    var tags = "";
    var list = [it.model].concat((it.tags || []).slice(0, 2));
    list.forEach(function (tg, i) {
      tags += '<span class="mu-chip' + (i === 0 ? " is-model" : "") + '">' + esc(tg) + "</span>";
    });
    tags += '<span class="mu-chip">' + esc(topicName(it.topic)) + "</span>";
    return '<article class="mu-card" data-id="' + esc(it.id) + '">' +
      '<button type="button" class="mu-media" data-open="' + esc(it.id) + '" aria-label="' + esc(T("openAria") + ": " + itemTitle(it)) + '">' +
        '<img src="' + esc(it.thumb) + '" alt="' + esc(itemTitle(it)) + '" width="360" height="480"' + (idx < 8 ? ' loading="eager"' : ' loading="lazy"') + ' decoding="async">' +
        '<span class="mu-badge' + (isVid ? "" : " is-image") + '">' + esc(isVid ? "VIDEO" : "IMAGE") + "</span>" +
        (it.ratio ? '<span class="mu-ratio">' + esc(it.ratio) + "</span>" : "") +
        (isVid ? '<span class="mu-play" aria-hidden="true">▶</span>' : "") +
      "</button>" +
      '<div class="mu-body">' +
        '<h3 class="mu-title">' + esc(itemTitle(it)) + "</h3>" +
        '<p class="mu-sum">' + esc(itemSum(it)) + "</p>" +
        '<div class="mu-tags">' + tags + "</div>" +
      "</div>" +
      '<div class="mu-actions">' +
        '<button type="button" class="tk-btn tk-btn-pri" data-copy="' + esc(it.id) + '" data-ko="' + esc(STR.ko.copy) + '" data-en="' + esc(STR.en.copy) + '" data-ja="' + esc(STR.ja.copy) + '" data-zh="' + esc(STR.zh.copy) + '" data-done-ko="' + esc(STR.ko.copied) + '" data-done-en="' + esc(STR.en.copied) + '" data-done-ja="' + esc(STR.ja.copied) + '" data-done-zh="' + esc(STR.zh.copied) + '">' + esc(T("copy")) + "</button>" +
        '<button type="button" class="tk-btn tk-btn-ghost" data-open="' + esc(it.id) + '" data-ko="' + esc(STR.ko.open) + '" data-en="' + esc(STR.en.open) + '" data-ja="' + esc(STR.ja.open) + '" data-zh="' + esc(STR.zh.open) + '">' + esc(T("open")) + "</button>" +
      "</div></article>";
  }

  var SYN = {
    "브이로그": ["vlog", "vlogger", "daily", "lifestyle"], "브로그": ["vlog"], "유gc": ["ugc"], "ugc": ["candid", "ugc", "campaign"],
    "실사": ["realistic", "photorealistic", "photoreal", "photo"], "사실적": ["realistic", "photorealistic"], "리얼": ["realistic", "photorealistic"],
    "셀카": ["selfie", "mirror selfie"], "미러셀카": ["mirror selfie", "mirror"], "셀피": ["selfie"],
    "grwm": ["get ready", "makeup"], "그램": ["grwm"], "메이크업": ["makeup", "lip gloss", "vanity"], "화장": ["makeup"],
    "카페": ["cafe", "café", "coffee", "latte", "bakery"], "커피": ["coffee", "cafe", "café", "latte"], "베이커리": ["bakery"],
    "여행": ["travel", "trip", "vacation", "airport", "beach", "resort"], "해변": ["beach", "shoreline", "sea"], "바다": ["beach", "sea", "coast"],
    "패션": ["fashion", "outfit", "street style", "editorial"], "스트릿": ["street"], "거리": ["street", "sidewalk", "city"],
    "인물": ["portrait", "woman", "women"], "여성": ["woman", "women", "female", "girl"], "여자": ["woman", "women", "girl"],
    "데일리": ["daily", "lifestyle", "casual"], "일상": ["daily", "lifestyle", "candid"], "라이프스타일": ["lifestyle"],
    "자연광": ["natural light", "sunlight", "daylight"], "골든아워": ["golden hour", "sunset"], "노을": ["sunset", "golden hour"],
    "필름": ["film", "kodak", "grain", "analog"], "스마트폰": ["smartphone", "phone"], "폰": ["phone", "smartphone"],
    "밤": ["night", "evening"], "야간": ["night"], "비": ["rain", "rainy"], "겨울": ["winter", "snow"], "눈": ["snow", "winter"], "여름": ["summer"],
    "봄": ["spring"], "가을": ["autumn", "fall"], "공원": ["park"], "도서관": ["library"], "책": ["book", "library"],
    "고양이": ["cat", "kitten"], "강아지": ["dog", "puppy", "pet"], "반려견": ["dog", "pet"], "기차": ["train", "station", "subway"], "지하철": ["subway", "metro", "underground"],
    "차": ["car", "taxi"], "드라이브": ["car", "drive"], "집": ["home", "apartment", "room", "indoor"], "홈": ["home", "indoor"],
    "원피스": ["dress"], "니트": ["knit", "sweater", "cardigan"], "안경": ["glasses"], "모자": ["hat", "cap", "beanie"],
    "한국": ["korean", "korea"], "일본": ["japanese", "japan", "tokyo"], "인도": ["indian", "south asian"], "파리": ["paris", "parisian"], "런던": ["london"], "유럽": ["european", "europe"],
    "사진": ["photo", "photograph"], "영상": ["video"], "프롬프트": ["prompt"], "셀카그램": ["makeup", "selfie"]
  };
  function queryGroups(q) {
    return String(q || "").trim().toLowerCase().split(/\s+/).filter(Boolean).map(function (t) {
      var alts = [t];
      var base = t.length > 1 ? t.replace(/(은|는|이|가|을|를|에서|에|의|도|와|과|으로|로)$/, "") : t;
      [t, base].forEach(function (w) {
        (SYN[w] || []).forEach(function (a) { if (alts.indexOf(a) < 0) alts.push(a); });
      });
      return alts;
    });
  }
  function haystack(it) {
    var t = topicBySlug(it.topic);
    return [it.id, it.titleEn, it.titleKo, it.sumKo, it.sumEn, it.model, it.ratio,
      (it.tags || []).join(" "), it.topic, topicName(it.topic),
      t ? [t.ko, t.en, t.zh].join(" ") : "", it.prompt].join(" ").toLowerCase();
  }

  function renderCards() {
    restoreSwaps();
    var html = "";
    DATA.items.forEach(function (it, i) { html += cardHTML(it, i); });
    elGrid.innerHTML = html;
    apply();
  }

  function apply() {
    var groups = queryGroups(state.q);
    var cards = elGrid.querySelectorAll(".mu-card");
    var shown = 0;
    Array.prototype.forEach.call(cards, function (c) {
      var it = ITEMS[c.getAttribute("data-id")];
      var ok = (state.topic === "all" || it.topic === state.topic) &&
               (state.kind === "all" || it.kind === state.kind);
      if (ok && groups.length) {
        var s = c._hay || (c._hay = haystack(it));
        for (var i = 0; i < groups.length; i++) {
          var g = groups[i], hit = false;
          for (var j = 0; j < g.length; j++) if (s.indexOf(g[j]) !== -1) { hit = true; break; }
          if (!hit) { ok = false; break; }
        }
      }
      c.hidden = !ok;
      if (ok) shown++;
    });
    elCount.textContent = T("count", { n: fmt(shown), total: fmt(DATA.items.length) });
    var dirty = state.topic !== "all" || state.kind !== "all" || state.q.trim() !== "";
    elReset.hidden = !dirty;
    elEmpty.hidden = shown > 0;
    if (!shown) elEmpty.querySelector("h3").textContent = T("emptyTitle");
  }

  function resetAll() {
    state.topic = "all"; state.kind = "all"; state.q = "";
    elSearch.value = "";
    syncChips();
    apply();
  }

  /* ── dialog ────────────────────────────────────────────── */
  var currentId = null, histOpen = false;
  function isModalState() { return !!(history.state && history.state.dxPromptModal); }
  function dialogHTML(it) {
    var ko = L() === "ko";
    var sub = it.model + " · " + it.ratio + " · " + T("chars", { n: fmt(it.chars) }) + " · " + topicName(it.topic);
    var meta = (it.tags || []).map(function (t) { return '<span class="mu-chip">' + esc(t) + "</span>"; }).join("");
    if (it.sourceUrl) {
      meta += '<a class="mu-chip" href="' + esc(it.sourceUrl) + '" target="_blank" rel="noopener nofollow">' + esc(T("dlgSource")) + "</a>";
    }
    var sum = ko ? (it.sumKo || it.sumEn) : it.sumEn;
    var other = ko ? it.sumEn : it.sumKo;
    return '<div class="mu-dlg-top">' +
        '<div class="mu-dlg-thumb"><img src="' + esc(it.thumb) + '" alt="' + esc(itemTitle(it)) + '" width="360" height="480"></div>' +
        '<div class="mu-dlg-info">' +
          '<p class="mu-dlg-en" lang="en">' + esc(it.titleEn) + "</p>" +
          '<p class="mu-dlg-sum">' + esc(sum) + "</p>" +
          '<p class="mu-dlg-sub">' + (other && other !== sum ? esc(other) + " · " : "") + esc(sub) + "</p>" +
          '<div class="mu-dlg-meta">' + meta + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="mu-code-head"><span class="tk-code-label">' + esc(T("promptLabel")) + "</span>" +
        '<button type="button" class="tk-btn tk-btn-pri" data-copy="' + esc(it.id) + '" data-ko="' + esc(STR.ko.dlgCopy) + '" data-en="' + esc(STR.en.dlgCopy) + '" data-ja="' + esc(STR.ja.dlgCopy) + '" data-zh="' + esc(STR.zh.dlgCopy) + '" data-done-ko="' + esc(STR.ko.copied) + '" data-done-en="' + esc(STR.en.copied) + '" data-done-ja="' + esc(STR.ja.copied) + '" data-done-zh="' + esc(STR.zh.copied) + '">' + esc(T("dlgCopy")) + "</button></div>" +
      '<pre class="mu-prompt" lang="en">' + esc(it.prompt) + "</pre>";
  }
  function openItem(id) {
    var it = ITEMS[id];
    if (!it || !window.tk) return;
    currentId = id;
    var foot = '<a class="tk-btn tk-btn-ghost" href="' + esc(DATA.source.url) + '" target="_blank" rel="noopener nofollow">' + esc(T("dlgGithub")) + "</a>";
    if (it.upstream) foot += '<a class="tk-btn tk-btn-ghost" href="' + esc(it.upstream) + '" target="_blank" rel="noopener nofollow">' + esc(T("dlgUpstream")) + "</a>";
    if (it.sourceUrl) {
      foot += '<a class="tk-btn tk-btn-ghost" href="' + esc(it.sourceUrl) + '" target="_blank" rel="noopener nofollow">' + esc(T("dlgSource")) + "</a>";
    }
    window.tk.openDialog({ title: itemTitle(it), sub: T("dlgSub"), body: dialogHTML(it), foot: foot });
    try {
      var st = { dxPromptModal: id };
      var hash = "#" + encodeURIComponent(id);
      if (histOpen) history.replaceState(st, "", hash);
      else { history.pushState(st, "", hash); histOpen = true; }
    } catch (e) {}
  }
  function closeHash() {
    currentId = null;
    histOpen = false;
    if (isModalState()) { try { history.back(); } catch (e) {} }
  }
  window.addEventListener("popstate", function (e) {
    var st = e.state;
    if (st && st.dxPromptModal) {
      if (!ITEMS[st.dxPromptModal]) return;
      histOpen = true;
      openItem(st.dxPromptModal);
      return;
    }
    histOpen = false;
    var dlg = $("tkDialog");
    if (dlg && dlg.open && window.tk) window.tk.closeDialog();
  });
  function pruneNew() {
    Array.prototype.forEach.call(document.querySelectorAll(".col-updated[data-updated]"), function (n) {
      var t = Date.parse(n.getAttribute("data-updated") + "T23:59:59+09:00");
      if (isFinite(t) && Date.now() - t > 14 * 86400000) {
        var b = n.querySelector(".col-new");
        if (b) b.remove();
      }
    });
  }

  /* ── events ────────────────────────────────────────────── */
  document.addEventListener("click", function (e) {
    if (!e.target || !e.target.closest) return;
    var cp = e.target.closest("[data-copy]");
    if (cp) { doCopy(cp); return; }
    var op = e.target.closest("[data-open]");
    if (op) { openItem(op.getAttribute("data-open")); return; }
    var tb = e.target.closest(".tk-chipbtn[data-topic]");
    if (tb) { state.topic = tb.getAttribute("data-topic") || "all"; syncChips(); apply(); return; }
    var kb = e.target.closest(".tk-chipbtn[data-kind]");
    if (kb) { state.kind = kb.getAttribute("data-kind") || "all"; syncChips(); apply(); return; }
  });

  function load() {
    fetch("data/prompts.json?v=20270102a").then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    }).then(function (d) {
      DATA = d;
      ITEMS = {};
      d.items.forEach(function (it) { ITEMS[it.id] = it; });
      elLoading.hidden = true;
      renderChips();
      renderCards();
      var h = "";
      try { h = decodeURIComponent(String(window.location.hash || "").replace(/^#/, "")); } catch (e) {}
      if (h && ITEMS[h]) openItem(h);
    }).catch(function () {
      elLoading.hidden = false;
      elLoading.querySelector("h3").textContent = T("err");
    });
  }

  function init() {
    pruneNew();
    elGrid = $("muGrid"); elSearch = $("muSearch"); elTopics = $("muTopics"); elKinds = $("muKinds");
    elCount = $("muCount"); elReset = $("muReset"); elEmpty = $("muEmpty"); elLoading = $("muLoading");
    if (elSearch) {
      elSearch.setAttribute("placeholder", T("searchPh"));
      var timer = null;
      elSearch.addEventListener("input", function () {
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () { state.q = elSearch.value || ""; apply(); }, 80);
      });
    }
    if (elReset) elReset.addEventListener("click", resetAll);
    var dlg = $("tkDialog");
    if (dlg) dlg.addEventListener("close", closeHash);
    document.addEventListener("keydown", function (e) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = (e.target && e.target.tagName) || "";
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
      if (dlg && dlg.open) return;
      e.preventDefault();
      if (elSearch) elSearch.focus();
    });
    if (window.tk) {
      window.tk.onLang(function () {
        if (elSearch) elSearch.setAttribute("placeholder", T("searchPh"));
        if (!DATA) return;
        renderChips();
        renderCards();
        if (currentId && ITEMS[currentId] && $("tkDialog") && $("tkDialog").open) openItem(currentId);
      });
    }
    load();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
