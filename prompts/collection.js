/* DX STUDIO — 공용 오픈 프롬프트 컬렉션 (/prompts/vfx/ · /prompts/gpt-image/ · /prompts/game-art/)
   Vanilla JS on top of /assets/dx-toolkit.js (window.tk).
   Config is passed through window.DX_COLL = { dataUrl, page }. */
(function () {
  "use strict";

  var CFG = window.DX_COLL || {};
  var DATA = null, ITEMS = {}, KINDS = {};
  var state = { q: "", topic: "all", kind: "all" };
  var LANGS = ["ko", "en", "ja", "zh"];

  var STR = {
    ko: {
      all: "전체", reset: "필터 초기화", count: "{n} / {total}개 표시 중",
      copy: "복사", copied: "복사됨", copiedPrompt: "원문 프롬프트를 복사했습니다 ✓",
      open: "원문", openAria: "원문 보기",
      loading: "데이터 불러오는 중…", err: "데이터를 불러오지 못했습니다. 새로고침해 주세요.",
      emptyTitle: "검색 결과가 없습니다.", emptyBody: "다른 검색어나 주제·필터를 골라 보세요.",
      dlgSub: "원문 프롬프트와 출처", promptLabel: "원문 프롬프트 (영어)",
      dlgCopy: "원문 복사", chars: "{n}자",
      dlgSource: "원본 출처 ↗", dlgUpstream: "GitHub 원본 파일 ↗", dlgGithub: "저장소 ↗",
      dlgTips: "이 프로필의 규칙 · 함정", dlgOrig: "원제",
      watch: "원본 영상 보기", videoAria: "미리보기 영상",
      aiBadge: "AI 생성 예시"
    },
    en: {
      all: "All", reset: "Reset filters", count: "{n} of {total} shown",
      copy: "Copy", copied: "Copied ✓", copiedPrompt: "Prompt copied ✓",
      open: "Original", openAria: "Read the original",
      loading: "Loading data…", err: "Could not load the data. Please reload the page.",
      emptyTitle: "Nothing matched.", emptyBody: "Try another keyword or filter.",
      dlgSub: "Original prompt and source", promptLabel: "Original prompt (EN)",
      dlgCopy: "Copy original", chars: "{n} chars",
      dlgSource: "Original source ↗", dlgUpstream: "GitHub source file ↗", dlgGithub: "Repository ↗",
      dlgTips: "Rules & pitfalls", dlgOrig: "Original title",
      watch: "Watch original video", videoAria: "Preview video",
      aiBadge: "AI-generated example"
    },
    ja: {
      all: "すべて", reset: "フィルターを初期化", count: "{n} / {total} 件を表示",
      copy: "コピー", copied: "コピー済み ✓", copiedPrompt: "原文プロンプトをコピーしました ✓",
      open: "原文", openAria: "原文を見る",
      loading: "データを読み込み中…", err: "データを読み込めませんでした。再読み込みしてください。",
      emptyTitle: "該当する結果がありません。", emptyBody: "別のキーワードやフィルターをお試しください。",
      dlgSub: "原文プロンプトと出典", promptLabel: "原文プロンプト（英語）",
      dlgCopy: "原文をコピー", chars: "{n} 字",
      dlgSource: "元の出典 ↗", dlgUpstream: "GitHub 原文ファイル ↗", dlgGithub: "リポジトリ ↗",
      dlgTips: "このプロフィールのルール・注意点", dlgOrig: "原題",
      watch: "元動画を見る", videoAria: "プレビュー動画",
      aiBadge: "AI生成例"
    },
    zh: {
      all: "全部", reset: "重置筛选", count: "显示 {n} / {total} 条",
      copy: "复制", copied: "已复制 ✓", copiedPrompt: "已复制原文提示词 ✓",
      open: "原文", openAria: "查看原文",
      loading: "正在加载数据…", err: "无法加载数据，请刷新页面。",
      emptyTitle: "没有匹配的结果。", emptyBody: "换个关键词或筛选条件试试。",
      dlgSub: "原文提示词与来源", promptLabel: "原文提示词（英文）",
      dlgCopy: "复制原文", chars: "{n} 字",
      dlgSource: "原始来源 ↗", dlgUpstream: "GitHub 原文件 ↗", dlgGithub: "仓库 ↗",
      dlgTips: "该配置的规则与注意点", dlgOrig: "原标题",
      watch: "查看原视频", videoAria: "预览视频",
      aiBadge: "AI 生成示例"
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

  var elGrid, elSearch, elTopics, elKinds, elKindRow, elCount, elReset, elEmpty, elLoading;

  function itemTitle(it) { return it.titleKo || it.titleEn || it.titleOrig || it.id; }
  function itemSub(it) {
    if (L() === "ko") return it.sumKo || it.preview || it.purposeEn || "";
    return it.sumEn || it.preview || it.purposeEn || it.sumKo || "";
  }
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
    if (l === "ja") return t.ja || t.en || t.ko;
    if (l === "zh") return t.zh || t.ko || t.en;
    return t.en || t.ko;
  }
  function kindName(key) {
    var k = KINDS[key];
    if (!k) return key;
    var l = L();
    return k[l] || k.en || k.ko || key;
  }
  function kindLabel() {
    var k = DATA && DATA.kindLabel;
    if (!k) return L() === "ko" ? "출처" : "Source";
    var l = L();
    return k[l] || k.en || k.ko;
  }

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
    if (elKinds && DATA.kinds && DATA.kinds.length) {
      var kh = '<button type="button" class="tk-chipbtn" data-kind="all" aria-pressed="true">' + esc(T("all")) + " <b>" + DATA.items.length + "</b></button>";
      DATA.kinds.forEach(function (k) {
        KINDS[k.key] = k;
        kh += '<button type="button" class="tk-chipbtn" data-kind="' + esc(k.key) + '" aria-pressed="false">' + esc(kindName(k.key)) + " <b>" + (k.count || 0) + "</b></button>";
      });
      elKinds.innerHTML = kh;
      if (elKindRow) elKindRow.hidden = false;
    } else if (elKindRow) {
      elKindRow.hidden = true;
    }
    syncChips();
  }
  function syncChips() {
    Array.prototype.forEach.call(elTopics.querySelectorAll(".tk-chipbtn"), function (b) {
      var on = b.getAttribute("data-topic") === state.topic;
      b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (elKinds) Array.prototype.forEach.call(elKinds.querySelectorAll(".tk-chipbtn"), function (b) {
      var on = b.getAttribute("data-kind") === state.kind;
      b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  /* ── cards ─────────────────────────────────────────────── */
  function copyBtn(it, cls, labelKey) {
    return '<button type="button" class="tk-btn ' + cls + '" data-copy="' + esc(it.id) + '"' +
      ' data-ko="' + esc(STR.ko[labelKey]) + '" data-en="' + esc(STR.en[labelKey]) + '" data-ja="' + esc(STR.ja[labelKey]) + '" data-zh="' + esc(STR.zh[labelKey]) + '"' +
      ' data-done-ko="' + esc(STR.ko.copied) + '" data-done-en="' + esc(STR.en.copied) + '" data-done-ja="' + esc(STR.ja.copied) + '" data-done-zh="' + esc(STR.zh.copied) + '">' + esc(T(labelKey)) + "</button>";
  }
  function creditHTML(it, cls) {
    var out = "";
    if (it.aiCredit) out += '<p class="' + cls + ' col-aicredit">' + esc(it.aiCredit) + "</p>";
    if (!it.credit) return out;
    var repo = it.creditRepo
      ? '<a href="' + esc(it.creditRepoUrl || it.creditUrl || "#") + '" target="_blank" rel="noopener nofollow">' + esc(it.creditRepo) + "</a> · "
      : "";
    var lic = it.creditUrl
      ? '<a href="' + esc(it.creditUrl) + '" target="_blank" rel="noopener nofollow">' + esc(it.credit) + "</a>"
      : esc(it.credit);
    return out + '<p class="' + cls + '">' + repo + lic + "</p>";
  }
  function cardHTML(it, idx) {
    var tags = "";
    var list = [it.model].filter(Boolean).concat((it.tags || []).slice(0, 2));
    list.forEach(function (tg, i) {
      tags += '<span class="col-chip' + (i === 0 ? " is-model" : "") + '">' + esc(tg) + "</span>";
    });
    tags += '<span class="col-chip">' + esc(topicName(it.topic)) + "</span>";

    var media;
    var hasVideo = !!(it.video || it.videoPage);
    if (it.thumb) {
      var isImg = it.kind === "image" || it.mediaKind === "image";
      var badgeText = it.model || kindName(it.kind);
      media = '<button type="button" class="col-media' + (hasVideo ? " has-video" : "") + '" data-open="' + esc(it.id) + '" aria-label="' + esc((hasVideo ? T("videoAria") + " · " : "") + T("openAria") + ": " + itemTitle(it)) + '">' +
        '<img src="' + esc(it.thumb) + '" alt="' + esc(itemTitle(it)) + '" width="' + (it.tw || 560) + '" height="' + (it.th || 560) + '" loading="lazy" decoding="async"' + (idx < 4 ? ' fetchpriority="high"' : '') + '>' +
        (hasVideo ? '<span class="col-play" aria-hidden="true">▶</span>' : "") +
        '<span class="col-badge' + (isImg ? " is-image" : "") + '">' + esc(badgeText) + "</span>" +
        (it.ratio ? '<span class="col-ratio">' + esc(it.ratio) + "</span>" : "") +
        (it.isAiExample ? '<span class="col-aiflag">' + esc(T("aiBadge")) + "</span>" : "") +
        (it.isNew ? '<span class="col-newflag">NEW</span>' : "") +
        "</button>";
    } else {
      var meta = [it.duration].filter(Boolean).join(" · ");
      media = '<button type="button" class="col-media is-text" data-open="' + esc(it.id) + '" data-topic="' + esc(it.topic) + '" aria-label="' + esc(T("openAria") + ": " + itemTitle(it)) + '">' +
        '<span class="col-badge">' + esc(kindName(it.kind)) + "</span>" +
        (it.ratio ? '<span class="col-ratio">' + esc(it.ratio) + "</span>" : "") +
        '<span class="col-modelname">' + esc(it.model) + "</span>" +
        '<span class="col-metamini">' + esc(meta + (meta ? " · " : "") + topicName(it.topic)) + "</span>" +
        "</button>";
    }

    return '<article class="col-card" data-id="' + esc(it.id) + '">' +
      media +
      '<div class="col-body">' +
        '<h3 class="col-title">' + esc(itemTitle(it)) + "</h3>" +
        '<p class="col-sub' + (it.sumKo ? "" : " is-preview") + '" lang="' + (it.sumKo ? "ko" : "en") + '">' + esc(itemSub(it)) + "</p>" +
        '<div class="col-tags">' + tags + "</div>" +
        creditHTML(it, "col-credit") +
      "</div>" +
      '<div class="col-actions">' +
        copyBtn(it, "tk-btn-pri", "copy") +
        '<button type="button" class="tk-btn tk-btn-ghost" data-open="' + esc(it.id) + '" data-ko="' + esc(STR.ko.open) + '" data-en="' + esc(STR.en.open) + '" data-ja="' + esc(STR.ja.open) + '" data-zh="' + esc(STR.zh.open) + '">' + esc(T("open")) + "</button>" +
      "</div></article>";
  }

  function haystack(it) {
    return [it.id, it.titleKo, it.titleEn, it.titleOrig, it.sumKo, it.sumEn, it.preview, it.purposeEn, it.model, it.ratio, it.duration,
      (it.tags || []).join(" "), it.topic, topicName(it.topic), it.sourceName || "", it.prompt].join(" ").toLowerCase();
  }

  function renderCards() {
    restoreSwaps();
    var html = "";
    DATA.items.forEach(function (it, i) { html += cardHTML(it, i); });
    elGrid.innerHTML = html;
    apply();
  }

  function apply() {
    var tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var cards = elGrid.querySelectorAll(".col-card");
    var shown = 0;
    Array.prototype.forEach.call(cards, function (c) {
      var it = ITEMS[c.getAttribute("data-id")];
      var ok = (state.topic === "all" || it.topic === state.topic) &&
               (state.kind === "all" || it.kind === state.kind);
      if (ok && tokens.length) {
        var s = c._hay || (c._hay = haystack(it));
        for (var i = 0; i < tokens.length; i++) if (s.indexOf(tokens[i]) === -1) { ok = false; break; }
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
    var hasThumb = !!it.thumb;
    var hasVideo = !!it.video;
    var sub = [it.model, it.ratio, it.duration, T("chars", { n: fmt(it.chars || (it.prompt || "").length) }), topicName(it.topic)].filter(Boolean).join(" · ");
    var meta = "";
    (it.tags || []).forEach(function (t) { meta += '<span class="col-chip">' + esc(t) + "</span>"; });
    if (it.sourceName) {
      if (it.sourceUrl) meta += '<a class="col-chip" href="' + esc(it.sourceUrl) + '" target="_blank" rel="noopener nofollow">' + esc(it.sourceName) + " ↗</a>";
      else meta += '<span class="col-chip">' + esc(it.sourceName) + "</span>";
    }
    if (it.sourceLabel && it.sourceUrl) {
      meta += '<a class="col-chip" href="' + esc(it.sourceUrl) + '" target="_blank" rel="noopener nofollow">' + esc(it.sourceLabel) + " ↗</a>";
    }
    var sum = itemSub(it);
    var orig = it.titleOrig && it.titleOrig !== itemTitle(it) ? '<p class="col-dlg-orig">' + esc(T("dlgOrig")) + ": " + esc(it.titleOrig) + "</p>" : "";
    var info = '<div class="col-dlg-info">' +
          '<p class="col-dlg-en" lang="ko">' + esc(itemTitle(it)) + "</p>" +
          orig +
          '<p class="col-dlg-sum">' + esc(sum) + "</p>" +
          '<p class="col-dlg-sub">' + esc(sub) + "</p>" +
          '<div class="col-dlg-meta">' + meta + "</div>" +
          creditHTML(it, "col-dlg-credit") +
        "</div>";
    var top;
    if (hasVideo) {
      // 실제 원본 영상 — 모달에서 controls·playsinline·muted 로 바로 재생(썸네일을 poster 로 사용)
      top = '<div class="col-dlg-media">' +
          '<video class="col-dlg-video" controls playsinline muted preload="metadata" aria-label="' + esc(T("videoAria") + ": " + itemTitle(it)) + '"' +
            (it.thumb ? ' poster="' + esc(it.thumb) + '"' : "") +
            (it.tw ? ' width="' + it.tw + '"' : "") + (it.th ? ' height="' + it.th + '"' : "") + '>' +
            '<source src="' + esc(it.video) + '" type="video/mp4">' +
          "</video>" +
        "</div>" +
        '<div class="col-dlg-top no-thumb">' + info + "</div>";
    } else {
      top = '<div class="col-dlg-top' + (hasThumb ? "" : " no-thumb") + '">' +
          (hasThumb ? '<div class="col-dlg-thumb"><img src="' + esc(it.thumb) + '" alt="' + esc(itemTitle(it)) + '" width="' + (it.tw || 560) + '" height="' + (it.th || 560) + '"></div>' : "") +
          info +
        "</div>";
    }
    var tips = "";
    if (it.tips && it.tips.length) {
      tips = '<p class="col-tips-title">' + esc(T("dlgTips")) + '</p><ul class="col-tips">' +
        it.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    }
    return top +
      '<div class="col-code-head"><span class="tk-code-label">' + esc(T("promptLabel")) + "</span>" +
        copyBtn(it, "tk-btn-pri", "dlgCopy") + "</div>" +
      '<pre class="col-prompt" lang="en">' + esc(it.prompt) + "</pre>" + tips;
  }
  function stopVideos() {
    var dlg = $("tkDialog");
    if (!dlg) return;
    Array.prototype.forEach.call(dlg.querySelectorAll("video"), function (v) { try { v.pause(); } catch (e) {} });
  }
  function openItem(id) {
    var it = ITEMS[id];
    if (!it || !window.tk) return;
    currentId = id;
    var foot = "";
    if (it.videoPage || it.video) foot += '<a class="tk-btn tk-btn-ghost" href="' + esc(it.videoPage || it.video) + '" target="_blank" rel="noopener nofollow">' + esc(T("watch")) + " ↗</a>";
    if (it.upstream) foot += '<a class="tk-btn tk-btn-ghost" href="' + esc(it.upstream) + '" target="_blank" rel="noopener nofollow">' + esc(T("dlgUpstream")) + "</a>";
    if (it.githubUrl && it.githubUrl !== it.upstream) foot += '<a class="tk-btn tk-btn-ghost" href="' + esc(it.githubUrl) + '" target="_blank" rel="noopener nofollow">' + esc(T("dlgGithub")) + "</a>";
    if (it.sourceUrl) foot += '<a class="tk-btn tk-btn-ghost" href="' + esc(it.sourceUrl) + '" target="_blank" rel="noopener nofollow">' + esc(T("dlgSource")) + "</a>";
    if (!foot && DATA.source && DATA.source.url) foot = '<a class="tk-btn tk-btn-ghost" href="' + esc(DATA.source.url) + '" target="_blank" rel="noopener nofollow">' + esc(T("dlgGithub")) + "</a>";
    window.tk.openDialog({ title: itemTitle(it), sub: T("dlgSub"), body: dialogHTML(it), foot: foot });
    // Back button / gesture closes only this dialog: one history entry while a prompt is open.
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
    // Closed by the visitor (×, backdrop, Esc) while our entry is on top → step back so the URL cleans up.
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
    fetch(CFG.dataUrl || "data/prompts.json?v=20261229a").then(function (r) {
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
    elGrid = $("colGrid"); elSearch = $("colSearch"); elTopics = $("colTopics"); elKinds = $("colKinds");
    elKindRow = $("colKindRow"); elCount = $("colCount"); elReset = $("colReset"); elEmpty = $("colEmpty"); elLoading = $("colLoading");
    if (elSearch) {
      elSearch.setAttribute("placeholder", CFG.searchPh || "무엇을 찾나요?");
      var timer = null;
      elSearch.addEventListener("input", function () {
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () { state.q = elSearch.value || ""; apply(); }, 80);
      });
    }
    if (elReset) elReset.addEventListener("click", resetAll);
    var dlg = $("tkDialog");
    if (dlg) dlg.addEventListener("close", function () { stopVideos(); closeHash(); });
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
