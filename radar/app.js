/* Prompt Trend Radar — client renderer for the static data at radar/data/latest.json */
(function () {
  "use strict";

  var DATA_URL = "data/latest.json";
  var $ = function (id) { return document.getElementById(id); };
  var DATA = null;
  var lang = "ko";
  var T = null;
  var currentId = null;
  var toastTimer = null;
  var mqDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  var I18N = {
    ko: {
      title: "Prompt Trend Radar — 오늘 뜨는 AI 영상 모델 | DX STUDIO",
      desc: "Sora 2, Veo 3.1, Kling 3.0, Seedance 2.0 등 오늘 뜨는 AI 영상 모델 10개의 7일 검색 관심도, YouTube 최신 화제 영상, X 반응, 바로 복사할 수 있는 MotionPrompt 프롬프트 3개를 한 화면에서 확인하세요.",
      loading: "불러오는 중…",
      updated: function (t) { return "업데이트 " + t + " KST"; },
      h1: "오늘 뜨는 AI 영상 모델",
      sub: "7일 검색 관심도, YouTube 최신 화제 영상, X 실시간 반응, 그리고 지금 바로 복사해 쓸 수 있는 프롬프트 3개를 모델별로 한 화면에.",
      chipsAria: "AI 영상 모델 선택",
      chipUp: function (d) { return "검색 관심도 " + d + "% 상승"; },
      chipDown: function (d) { return "검색 관심도 " + d + "% 하락"; },
      tcTitle: "7일 검색 관심도",
      ycTitle: "최신 화제 영상",
      xcTitle: "최신 반응",
      pcTitle: "지금 써볼 프롬프트",
      avgLbl: "7일 평균",
      peakLbl: "최고",
      keywordLbl: "검색어",
      vsStart: "시작 대비",
      flat: "보합",
      up: function (d) { return "▲ " + d + "%"; },
      down: function (d) { return "▼ " + Math.abs(d) + "%"; },
      rising: "급상승 연관 검색어",
      top: "인기 연관 검색어",
      openTrends: "Google Trends에서 보기 ↗",
      trendNoData: function (q) { return "최근 7일 동안 “" + q + "” 검색 데이터가 없습니다."; },
      ago7d: "7일 전",
      today: "오늘",
      ytViews: "회",
      ytEmpty: "최근 화제 영상이 없습니다.",
      xEmpty: "지금은 이 모델에 대한 반응이 거의 없습니다.",
      xSearchOn: function (q) { return "X에서 “" + q + "” 검색하기 ↗"; },
      promptTag: function (n) { return n + "개 중 매칭"; },
      promptCopy: "복사",
      promptCopied: "복사됨 ✓",
      promptStudio: "Studio에서 열기",
      promptView: "MotionPrompt에서 보기 ↗",
      promptEmpty: "매칭되는 프롬프트가 없습니다.",
      promptCopyFail: "복사하지 못했습니다. 다시 시도해 주세요.",
      copyToast: "프롬프트를 복사했습니다 ✓",
      flowPromptsD: function (n) { return "AI 영상 프롬프트 " + n + "개 검색"; },
      flowStylesD: function (n) { return "웹 디자인 스타일 " + n + "종 · DESIGN.md"; },
      flowSponsorD: "스폰서 자리 모집 · 월 $49",
      privacy: "개인정보처리방침",
      privacyChoices: "개인정보 설정",
      consentText: "방문 통계(Google Analytics) 수집을 허용할까요? 거부해도 모든 기능을 그대로 쓸 수 있습니다.",
      consentAllow: "허용",
      consentDeny: "거부",
      consentPrivacy: "개인정보처리방침",
      themeAria: "테마 전환",
      loadError: "데이터를 불러오지 못했습니다.",
      retry: "다시 시도",
      justNow: "방금",
      minAgo: function (n) { return n + "분 전"; },
      hourAgo: function (n) { return n + "시간 전"; },
      dayAgo: function (n) { return n + "일 전"; },
      sec: function (n) { return n + "초"; },
      topline: function (name, avg, delta) { return "오늘 1위: " + name + " · 7일 관심도 " + avg + "/100 · " + delta; },
      cta: "오늘의 브리핑 받기",
      ctaHint: "무료 · 로그인 없음",
      briefEyebrow: "오늘의 브리핑",
      briefBasis: "기준",
      briefTitle: function (name) { return "오늘의 브리핑 — " + name; },
      briefAvg: "7일 평균",
      briefVsStart: "시작 대비",
      briefPeak: "최고",
      briefKeywords: "급상승 검색어",
      briefNoTrend: "최근 7일 검색 데이터가 없습니다.",
      briefMedia: function (y, x) { return "YouTube 화제 영상 " + y + "개 · X 최신 반응 " + x + "개"; },
      briefMain: "대표 프롬프트",
      briefAlt: "대체 프롬프트",
      briefCopyAll: "전체 복사",
      briefShare: "X에 공유",
      briefAllToast: "프롬프트 3개를 모두 복사했습니다 ✓",
      briefClose: "브리핑 닫기",
      briefShareText: function (name, avg, delta) { return "오늘 뜨는 AI 영상 모델: " + name + " (관심도 " + avg + "/100 " + delta + "). 바로 복사할 프롬프트 3개"; }
    },
    en: {
      title: "Prompt Trend Radar — Today's Trending AI Video Models | DX STUDIO",
      desc: "See today's trending AI video models — Sora 2, Veo 3.1, Kling 3.0, Seedance 2.0 and more — with 7-day Google Trends interest, latest YouTube videos, live X reactions and 3 ready-to-copy MotionPrompt prompts.",
      loading: "Loading…",
      updated: function (t) { return "Updated " + t + " KST"; },
      h1: "Today's Trending AI Video Models",
      sub: "7-day search interest, the latest hot YouTube videos, live reactions on X, and 3 prompts you can copy right now — one screen per model.",
      chipsAria: "Choose an AI video model",
      chipUp: function (d) { return "Search interest up " + d + "%"; },
      chipDown: function (d) { return "Search interest down " + d + "%"; },
      tcTitle: "7-Day Search Interest",
      ycTitle: "Latest Hot Videos",
      xcTitle: "Latest Reactions",
      pcTitle: "Prompts to Try Now",
      avgLbl: "7-day avg",
      peakLbl: "peak",
      keywordLbl: "Keyword",
      vsStart: "vs. start of window",
      flat: "flat",
      up: function (d) { return "▲ " + d + "%"; },
      down: function (d) { return "▼ " + Math.abs(d) + "%"; },
      rising: "Rising queries",
      top: "Top queries",
      openTrends: "Open in Google Trends ↗",
      trendNoData: function (q) { return "No Google Trends data for “" + q + "” in the last 7 days."; },
      ago7d: "7 days ago",
      today: "Today",
      ytViews: "views",
      ytEmpty: "No recent videos found.",
      xEmpty: "Few posts about this model right now.",
      xSearchOn: function (q) { return "Search “" + q + "” on X ↗"; },
      promptTag: function (n) { return "matched from " + n + " prompts"; },
      promptCopy: "Copy",
      promptCopied: "Copied ✓",
      promptStudio: "Open in Studio",
      promptView: "View in MotionPrompt ↗",
      promptEmpty: "No matching prompts right now.",
      promptCopyFail: "Could not copy. Please try again.",
      copyToast: "Prompt copied ✓",
      flowPromptsD: function (n) { return "Search " + n + " AI video prompts"; },
      flowStylesD: function (n) { return n + " web design styles · DESIGN.md"; },
      flowSponsorD: "Sponsor slot open · $49/mo",
      privacy: "Privacy",
      privacyChoices: "Privacy choices",
      consentText: "Allow Google Analytics to measure visits? Every feature works the same if you decline.",
      consentAllow: "Allow",
      consentDeny: "Decline",
      consentPrivacy: "Privacy policy",
      themeAria: "Switch theme",
      loadError: "Could not load the radar data.",
      retry: "Try again",
      justNow: "just now",
      minAgo: function (n) { return n + "m ago"; },
      hourAgo: function (n) { return n + "h ago"; },
      dayAgo: function (n) { return n + "d ago"; },
      sec: function (n) { return n + "s"; },
      topline: function (name, avg, delta) { return "Today's #1: " + name + " · 7-day interest " + avg + "/100 · " + delta; },
      cta: "Get today's briefing",
      ctaHint: "Free · no login",
      briefEyebrow: "Today's briefing",
      briefBasis: "Based on",
      briefTitle: function (name) { return "Today's briefing — " + name; },
      briefAvg: "7-day avg",
      briefVsStart: "vs. start",
      briefPeak: "Peak",
      briefKeywords: "Rising queries",
      briefNoTrend: "No Google Trends data in the last 7 days.",
      briefMedia: function (y, x) { return y + " hot YouTube videos · " + x + " latest X reactions"; },
      briefMain: "Main prompt",
      briefAlt: "Alternative prompts",
      briefCopyAll: "Copy all 3",
      briefShare: "Share on X",
      briefAllToast: "All 3 prompts copied ✓",
      briefClose: "Close briefing",
      briefShareText: function (name, avg, delta) { return "Today's trending AI video model: " + name + " (interest " + avg + "/100 " + delta + "). 3 copy-ready prompts"; }
    },
    ja: {
      title: "Prompt Trend Radar — 今日注目のAI動画モデル | DX STUDIO",
      desc: "Sora 2・Veo 3.1・Kling 3.0・Seedance 2.0 など、いま注目のAI動画モデル10種の7日間検索関心度、YouTubeの最新人気動画、Xの最新反応、すぐコピーできるMotionPromptプロンプト3件を1画面で。",
      loading: "読み込み中…",
      updated: function (t) { return "更新 " + t + " KST"; },
      h1: "今日の注目AI動画モデル",
      sub: "7日間の検索関心度、YouTubeの最新人気動画、Xのリアルタイム反応、そして今すぐコピーできるプロンプト3件をモデルごとに1画面で。",
      chipsAria: "AI動画モデルを選択",
      chipUp: function (d) { return "検索関心度 " + d + "% 上昇"; },
      chipDown: function (d) { return "検索関心度 " + d + "% 下落"; },
      tcTitle: "7日間の検索関心度",
      ycTitle: "最新の人気動画",
      xcTitle: "最新の反応",
      pcTitle: "今すぐ使えるプロンプト",
      avgLbl: "7日平均",
      peakLbl: "最高",
      keywordLbl: "検索語",
      vsStart: "期間開始比",
      flat: "横ばい",
      up: function (d) { return "▲ " + d + "%"; },
      down: function (d) { return "▼ " + Math.abs(d) + "%"; },
      rising: "急上昇の関連検索語",
      top: "人気の関連検索語",
      openTrends: "Google Trendsで見る ↗",
      trendNoData: function (q) { return "直近7日間に「" + q + "」の検索データはありません。"; },
      ago7d: "7日前",
      today: "今日",
      ytViews: "回視聴",
      ytEmpty: "最近の人気動画はありません。",
      xEmpty: "いまこのモデルへの反応はほとんどありません。",
      xSearchOn: function (q) { return "Xで「" + q + "」を検索 ↗"; },
      promptTag: function (n) { return n + "件からマッチ"; },
      promptCopy: "コピー",
      promptCopied: "コピー済み ✓",
      promptStudio: "Studioで開く",
      promptView: "MotionPromptで見る ↗",
      promptEmpty: "マッチするプロンプトはありません。",
      promptCopyFail: "コピーできませんでした。もう一度お試しください。",
      copyToast: "プロンプトをコピーしました ✓",
      flowPromptsD: function (n) { return "AI動画プロンプト " + n + "件を検索"; },
      flowStylesD: function (n) { return "Webデザインスタイル" + n + "種 · DESIGN.md"; },
      flowSponsorD: "スポンサー募集中 · 月$49",
      privacy: "プライバシーポリシー",
      privacyChoices: "プライバシー設定",
      consentText: "アクセス解析（Google Analytics）を許可しますか？拒否してもすべての機能は同じように使えます。",
      consentAllow: "許可",
      consentDeny: "拒否",
      consentPrivacy: "プライバシーポリシー",
      themeAria: "テーマ切替",
      loadError: "データを読み込めませんでした。",
      retry: "再試行",
      justNow: "たった今",
      minAgo: function (n) { return n + "分前"; },
      hourAgo: function (n) { return n + "時間前"; },
      dayAgo: function (n) { return n + "日前"; },
      sec: function (n) { return n + "秒"; },
      topline: function (name, avg, delta) { return "今日の1位: " + name + " · 7日間の関心度 " + avg + "/100 · " + delta; },
      cta: "今日のブリーフィングを見る",
      ctaHint: "無料・ログイン不要",
      briefEyebrow: "今日のブリーフィング",
      briefBasis: "基準",
      briefTitle: function (name) { return "今日のブリーフィング — " + name; },
      briefAvg: "7日平均",
      briefVsStart: "期間開始比",
      briefPeak: "最高",
      briefKeywords: "急上昇の検索語",
      briefNoTrend: "直近7日間の検索データはありません。",
      briefMedia: function (y, x) { return "YouTube人気動画 " + y + "件 · Xの最新反応 " + x + "件"; },
      briefMain: "代表プロンプト",
      briefAlt: "代替プロンプト",
      briefCopyAll: "3件まとめてコピー",
      briefShare: "Xでシェア",
      briefAllToast: "プロンプト3件をすべてコピーしました ✓",
      briefClose: "ブリーフィングを閉じる",
      briefShareText: function (name, avg, delta) { return "今日のAI動画トレンド: " + name + "（関心度 " + avg + "/100 " + delta + "）。すぐコピーできるプロンプト3件"; }
    },
    zh: {
      title: "Prompt Trend Radar — 今日热门 AI 视频模型 | DX STUDIO",
      desc: "在一屏中查看今天热门的 AI 视频模型（Sora 2、Veo 3.1、Kling 3.0、Seedance 2.0 等共 10 个）的 7 天搜索热度、YouTube 最新热门视频、X 实时反馈，以及 3 条可直接复制的 MotionPrompt 提示词。",
      loading: "加载中…",
      updated: function (t) { return "更新 " + t + " KST"; },
      h1: "今日热门 AI 视频模型",
      sub: "7 天搜索热度、YouTube 最新热门视频、X 实时反馈，以及现在就能复制使用的 3 条提示词，每个模型一屏尽览。",
      chipsAria: "选择 AI 视频模型",
      chipUp: function (d) { return "搜索热度上升 " + d + "%"; },
      chipDown: function (d) { return "搜索热度下降 " + d + "%"; },
      tcTitle: "7 天搜索热度",
      ycTitle: "最新热门视频",
      xcTitle: "最新反馈",
      pcTitle: "现在可以试试的提示词",
      avgLbl: "7 天平均",
      peakLbl: "最高",
      keywordLbl: "搜索词",
      vsStart: "较起始",
      flat: "持平",
      up: function (d) { return "▲ " + d + "%"; },
      down: function (d) { return "▼ " + Math.abs(d) + "%"; },
      rising: "飙升的相关搜索词",
      top: "热门相关搜索词",
      openTrends: "在 Google Trends 查看 ↗",
      trendNoData: function (q) { return "最近 7 天没有“" + q + "”的搜索数据。"; },
      ago7d: "7 天前",
      today: "今天",
      ytViews: "次观看",
      ytEmpty: "近期没有热门视频。",
      xEmpty: "目前关于这个模型的讨论很少。",
      xSearchOn: function (q) { return "在 X 搜索“" + q + "” ↗"; },
      promptTag: function (n) { return "从 " + n + " 条中匹配"; },
      promptCopy: "复制",
      promptCopied: "已复制 ✓",
      promptStudio: "在 Studio 中打开",
      promptView: "在 MotionPrompt 查看 ↗",
      promptEmpty: "没有匹配的提示词。",
      promptCopyFail: "复制失败，请再试一次。",
      copyToast: "已复制提示词 ✓",
      flowPromptsD: function (n) { return "搜索 " + n + " 条 AI 视频提示词"; },
      flowStylesD: function (n) { return n + " 种网页设计风格 · DESIGN.md"; },
      flowSponsorD: "招募赞助位 · 每月 $49",
      privacy: "隐私政策",
      privacyChoices: "隐私设置",
      consentText: "允许收集访问统计（Google Analytics）吗？拒绝后所有功能依然可以正常使用。",
      consentAllow: "允许",
      consentDeny: "拒绝",
      consentPrivacy: "隐私政策",
      themeAria: "切换主题",
      loadError: "无法加载数据。",
      retry: "重试",
      justNow: "刚刚",
      minAgo: function (n) { return n + " 分钟前"; },
      hourAgo: function (n) { return n + " 小时前"; },
      dayAgo: function (n) { return n + " 天前"; },
      sec: function (n) { return n + " 秒"; },
      topline: function (name, avg, delta) { return "今日第一: " + name + " · 7 天热度 " + avg + "/100 · " + delta; },
      cta: "获取今日简报",
      ctaHint: "免费 · 无需登录",
      briefEyebrow: "今日简报",
      briefBasis: "数据时间",
      briefTitle: function (name) { return "今日简报 — " + name; },
      briefAvg: "7 天平均",
      briefVsStart: "较起始",
      briefPeak: "最高",
      briefKeywords: "飙升搜索词",
      briefNoTrend: "最近 7 天没有搜索数据。",
      briefMedia: function (y, x) { return "YouTube 热门视频 " + y + " 个 · X 最新反馈 " + x + " 条"; },
      briefMain: "主推提示词",
      briefAlt: "备选提示词",
      briefCopyAll: "全部复制",
      briefShare: "分享到 X",
      briefAllToast: "已复制全部 3 条提示词 ✓",
      briefClose: "关闭简报",
      briefShareText: function (name, avg, delta) { return "今日 AI 视频热门模型：" + name + "（热度 " + avg + "/100 " + delta + "）。3 条可直接复制的提示词"; }
    }
  };

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) {
    try {
      var x = new URL(String(u), location.origin);
      if (x.protocol !== "https:" && x.protocol !== "http:") return "#";
      return x.href;
    } catch (e) { return "#"; }
  }
  function track(name, params) {
    try { if (typeof window.radarTrack === "function") window.radarTrack(name, params); } catch (e) {}
  }
  function fmtInt(n) {
    try { return new Intl.NumberFormat("en-US").format(Number(n) || 0); } catch (e) { return String(Number(n) || 0); }
  }
  function fmtNum(n) {
    n = Number(n) || 0;
    if (n >= 10000) {
      try {
        var loc = lang === "ko" ? "ko-KR" : lang === "ja" ? "ja-JP" : lang === "zh" ? "zh-CN" : "en-US";
        return new Intl.NumberFormat(loc, { notation: "compact", maximumFractionDigits: 1 }).format(n);
      } catch (e) { return Math.round(n / 1000) + "K"; }
    }
    return fmtInt(n);
  }
  function timeAgo(iso) {
    var ts = Date.parse(iso || "");
    if (!Number.isFinite(ts)) return "";
    var s = Math.max(0, (Date.now() - ts) / 1000);
    if (s < 60) return T.justNow;
    if (s < 3600) return T.minAgo(Math.floor(s / 60));
    if (s < 86400) return T.hourAgo(Math.floor(s / 3600));
    if (s < 86400 * 30) return T.dayAgo(Math.floor(s / 86400));
    try { return new Date(ts).toLocaleDateString(lang === "ko" ? "ko-KR" : lang === "ja" ? "ja-JP" : lang === "zh" ? "zh-CN" : "en-US", { month: "short", day: "numeric" }); } catch (e) { return ""; }
  }
  function initials(modelName) {
    var words = String(modelName || "").split(/[\s\-]+/).filter(function (w) { return /[A-Za-z0-9]/.test(w); });
    return words.map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase() || "AI";
  }
  function showToast(msg) {
    var t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.hidden = true; }, 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  /* ---------- theme ---------- */
  function effectiveTheme() {
    var t = document.documentElement.dataset.theme;
    if (t === "dark" || t === "light") return t;
    return (mqDark && mqDark.matches) ? "dark" : "light";
  }
  function paintTheme() {
    var icon = $("themeIcon"), btn = $("themeBtn");
    if (icon) icon.textContent = effectiveTheme() === "dark" ? "☀" : "☾";
    if (btn) { btn.setAttribute("aria-label", T.themeAria); btn.title = T.themeAria; }
    var metaLight = document.querySelector('meta[name="theme-color"]:not([media])');
    if (metaLight) metaLight.setAttribute("content", effectiveTheme() === "dark" ? "#0e1016" : "#f6f5fa");
  }

  /* ---------- static strings ---------- */
  function applyStatic() {
    document.title = T.title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", T.desc);
    var set = function (id, text) { var el = $(id); if (el) el.textContent = text; };
    set("heroTitle", T.h1);
    set("heroSub", T.sub);
    set("tcTitle", T.tcTitle);
    set("ycTitle", T.ycTitle);
    set("xcTitle", T.xcTitle);
    set("pcTitle", T.pcTitle);
    set("flowPromptsD", T.flowPromptsD(fmtInt(DATA && DATA.promptPool ? DATA.promptPool : 22816)));
    set("flowStylesD", T.flowStylesD(fmtInt(DATA && DATA.styles ? DATA.styles : 752)));
    set("flowSponsorD", T.flowSponsorD);
    set("privacyLink", T.privacy);
    set("radarPrivacyBtn", T.privacyChoices);
    set("consentText", T.consentText);
    set("consentPrivacy", T.consentPrivacy);
    set("radarConsentAllow", T.consentAllow);
    set("radarConsentDeny", T.consentDeny);
    if (DATA) {
      set("updatedLabel", T.updated(DATA.updatedKst || ""));
      set("promptTag", T.promptTag(fmtInt(DATA.promptPool || 22816)));
    } else {
      set("updatedLabel", T.loading);
    }
    var topEl = $("heroTopline");
    if (topEl) {
      var top = topModel();
      if (DATA && top) {
        var tAvg = (top.trend && Number.isFinite(top.trend.avg)) ? top.trend.avg : 0;
        topEl.hidden = false;
        topEl.textContent = T.topline(top.name, tAvg, deltaText(top.trend));
      } else {
        topEl.hidden = true;
      }
    }
    var cta = $("briefBtn"); if (cta) cta.textContent = T.cta;
    var ctaHint = $("briefHint"); if (ctaHint) ctaHint.textContent = T.ctaHint;
    paintTheme();
  }

  /* ---------- skeleton ---------- */
  function skeletonBlock() {
    return '<div class="skel" style="height:26px;width:46%"></div>' +
      '<div class="skel" style="height:104px;width:100%;border-radius:12px"></div>' +
      '<div class="skel" style="height:12px;width:72%"></div>' +
      '<div class="skel" style="height:12px;width:54%"></div>';
  }
  function renderSkeleton() {
    ["trendBody", "ytBody", "xBody", "promptBody"].forEach(function (id) {
      var el = $(id); if (el) el.innerHTML = skeletonBlock();
    });
  }

  /* ---------- data load ---------- */
  function loadData() {
    renderSkeleton();
    $("radarGrid").setAttribute("aria-busy", "true");
    fetch(DATA_URL, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        if (!d || !Array.isArray(d.models) || !d.models.length) throw new Error("empty data");
        DATA = d;
        var wanted = "";
        try { wanted = new URLSearchParams(location.search).get("model") || ""; } catch (e) {}
        var found = DATA.models.filter(function (m) { return m.id === wanted; })[0];
        var top = topModel();
        currentId = found ? found.id : (top || DATA.models[0]).id;
        $("radarGrid").setAttribute("aria-busy", "false");
        applyLang(lang, true);
        var m = currentModel();
        if (m) track("radar_view", { model_id: m.id, model_name: m.name, lang: lang });
      })
      .catch(function () {
        $("radarGrid").setAttribute("aria-busy", "false");
        ["trendBody", "ytBody", "xBody", "promptBody"].forEach(function (id) {
          var el = $(id);
          if (el) el.innerHTML = '<p class="rc-empty">' + esc(T.loadError) + '<br><button type="button" class="btn ghost" data-act="retry" style="margin-top:8px">' + esc(T.retry) + "</button></p>";
        });
        $("modelChips").replaceChildren();
      });
  }

  function currentModel() {
    if (!DATA) return null;
    return DATA.models.filter(function (m) { return m.id === currentId; })[0] || topModel() || DATA.models[0];
  }
  function topModel() {
    if (!DATA || !DATA.models || !DATA.models.length) return null;
    var best = DATA.models[0];
    DATA.models.forEach(function (m) {
      var h = Number(m.heat) || 0, bh = Number(best.heat) || 0;
      var d = (m.trend && Number.isFinite(m.trend.deltaPct)) ? m.trend.deltaPct : 0;
      var bd = (best.trend && Number.isFinite(best.trend.deltaPct)) ? best.trend.deltaPct : 0;
      if (h > bh || (h === bh && d > bd)) best = m;
    });
    return best;
  }
  function deltaText(t) {
    if (!t || !Number.isFinite(t.deltaPct) || t.deltaPct === 0) return T.flat;
    return t.deltaPct > 0 ? T.up(t.deltaPct) : T.down(t.deltaPct);
  }
  function deltaClass(t) {
    if (!t || !Number.isFinite(t.deltaPct) || t.deltaPct === 0) return "flat";
    return t.deltaPct > 0 ? "up" : "down";
  }
  function briefOpen() {
    var card = $("briefCard");
    return !!(card && !card.hidden);
  }
  function hideBriefing() {
    var card = $("briefCard");
    if (card) card.hidden = true;
    var btn = $("briefBtn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
  function briefAllText(m) {
    var list = (m && m.prompts) || [];
    return list.map(function (p, i) {
      var meta = [p.model, p.ratio, p.duration ? T.sec(Math.round(p.duration)) : ""].filter(Boolean).join(" · ");
      return "#" + (i + 1) + " " + p.title + (meta ? " (" + meta + ")" : "") + "\n" + p.prompt;
    }).join("\n\n");
  }

  /* ---------- today's briefing (rendered only after the CTA is pressed) ---------- */
  function renderBriefing(m) {
    var body = $("briefBody");
    if (!body || !m || !DATA) return;
    var t = m.trend || null;
    var hasTrend = !!(t && Number.isFinite(t.avg));
    var delta = deltaText(t);
    var html = '<div class="brief-head"><div>' +
      '<p class="rc-eyebrow">' + esc(T.briefEyebrow) + " · " + esc(T.briefBasis) + " " + esc(DATA.updatedKst || "") + " KST</p>" +
      '<h2 id="briefTitle">' + esc(T.briefTitle(m.name)) + "</h2></div>" +
      '<button type="button" class="brief-close" data-act="brief-close" aria-label="' + esc(T.briefClose) + '">×</button></div>';

    if (hasTrend) {
      html += '<div class="brief-stats">' +
        '<div class="brief-stat"><span class="brief-k">' + esc(T.briefAvg) + '</span><span class="brief-v">' + esc(t.avg) + "<small>/100</small></span></div>" +
        '<div class="brief-stat"><span class="brief-k">' + esc(T.briefVsStart) + '</span><span class="brief-v ' + deltaClass(t) + '">' + esc(delta) + "</span></div>" +
        '<div class="brief-stat"><span class="brief-k">' + esc(T.briefPeak) + '</span><span class="brief-v">' + esc(t.peak) + "</span></div>" +
        "</div>";
    } else {
      html += '<p class="brief-line">' + esc(T.briefNoTrend) + "</p>";
    }
    var hasRising = !!(t && t.rising && t.rising.length);
    var kw = hasRising ? t.rising.slice(0, 4) : ((t && t.top && t.top.length) ? t.top.slice(0, 4) : []);
    if (hasTrend && kw.length) {
      html += '<p class="brief-line"><b>' + esc(hasRising ? T.briefKeywords : T.top) + "</b>: " +
        kw.map(function (q) { return esc(q.q) + " <b>" + esc(q.v) + "</b>"; }).join(" · ") + "</p>";
    }
    html += '<p class="brief-line">' + esc(T.briefMedia((m.youtube || []).length, (m.x || []).length)) + "</p>";

    var prompts = m.prompts || [];
    if (!prompts.length) {
      html += '<p class="rc-empty brief-empty">' + esc(T.promptEmpty) + "</p>";
    } else {
      var main = prompts[0];
      html += '<h3 class="brief-h3">' + esc(T.briefMain) + "</h3>" +
        '<article class="brief-main">' +
        '<p class="brief-title">' + esc(main.title) + "</p>" +
        '<div class="brief-meta"><span class="pill model">' + esc(main.model) + "</span>" +
        (main.ratio ? '<span class="pill">' + esc(main.ratio) + "</span>" : "") +
        (main.duration ? '<span class="pill">' + esc(T.sec(Math.round(main.duration))) + "</span>" : "") +
        (main.category ? '<span class="pill">' + esc(main.category) + "</span>" : "") + "</div>" +
        '<div class="brief-text">' + esc(main.prompt) + "</div>" +
        '<div class="brief-actions">' +
        '<button type="button" class="btn primary" data-act="brief-copy" data-idx="0">' + esc(T.promptCopy) + "</button>" +
        '<a class="btn link" href="' + esc(safeUrl(main.pageUrl)) + '" data-track="prompt_view">' + esc(T.promptView) + "</a>" +
        "</div></article>";

      var alts = prompts.slice(1, 3);
      if (alts.length) {
        html += '<h3 class="brief-h3">' + esc(T.briefAlt) + "</h3>";
        alts.forEach(function (p, k) {
          html += '<article class="brief-alt"><div class="brief-alt-main">' +
            '<p class="brief-alt-title">' + esc(p.title) + "</p>" +
            '<p class="brief-alt-ex">' + esc(p.excerpt || p.prompt) + "</p></div>" +
            '<button type="button" class="btn ghost" data-act="brief-copy" data-idx="' + (k + 1) + '">' + esc(T.promptCopy) + "</button></article>";
        });
      }

      var xText = T.briefShareText(m.name, hasTrend ? t.avg : 0, delta);
      var shareUrl = "https://x.com/intent/tweet?text=" + encodeURIComponent(xText) +
        "&url=" + encodeURIComponent("https://dxstudio.dev/radar/?model=" + encodeURIComponent(m.id));
      html += '<div class="brief-actions brief-final">' +
        '<button type="button" class="btn primary" data-act="brief-copyall">' + esc(T.briefCopyAll) + "</button>" +
        '<button type="button" class="btn ghost" data-act="brief-studio" data-idx="0">' + esc(T.promptStudio) + "</button>" +
        '<a class="btn ghost brief-share" href="' + esc(shareUrl) + '" target="_blank" rel="noopener noreferrer" data-track="x_share">' + esc(T.briefShare) + "</a>" +
        "</div>";
    }
    body.innerHTML = html;
  }

  /* Main action: called only from the explicit CTA click (never on load, scroll or a timer). */
  function openBriefing() {
    if (!DATA) { showToast(T.loadError); return; }
    var m = currentModel();
    if (!m) return;
    try { window.mindcase?.start?.(); } catch (e) {}
    track("radar_brief_start", { model_id: m.id, model_name: m.name, lang: lang });
    renderBriefing(m);
    var card = $("briefCard");
    if (card) {
      card.hidden = false;
      try { card.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { try { card.scrollIntoView(); } catch (e2) {} }
      try { card.focus({ preventScroll: true }); } catch (e) {}
    }
    var btn = $("briefBtn");
    if (btn) btn.setAttribute("aria-expanded", "true");
    try { window.mindcase?.finish?.(); } catch (e) {}
    track("radar_brief_complete", { model_id: m.id, model_name: m.name, lang: lang });
  }

  /* ---------- chips ---------- */
  function renderChips() {
    var wrap = $("modelChips");
    if (!wrap || !DATA) return;
    wrap.setAttribute("aria-label", T.chipsAria);
    wrap.innerHTML = "";
    DATA.models.forEach(function (m) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "mchip" + (m.id === currentId ? " on" : "");
      b.dataset.modelId = m.id;
      b.setAttribute("aria-pressed", String(m.id === currentId));
      var name = document.createElement("span");
      name.textContent = m.name;
      b.appendChild(name);
      var t = m.trend;
      if (t && Number.isFinite(t.deltaPct) && Math.abs(t.deltaPct) >= 5) {
        var d = document.createElement("span");
        d.className = "delta " + (t.deltaPct > 0 ? "up" : "down");
        d.textContent = (t.deltaPct > 0 ? "▲" : "▼") + Math.abs(t.deltaPct) + "%";
        d.title = t.deltaPct > 0 ? T.chipUp(t.deltaPct) : T.chipDown(t.deltaPct);
        b.appendChild(d);
      }
      wrap.appendChild(b);
    });
  }

  /* ---------- cards ---------- */
  function sparkSvg(values) {
    var w = 600, h = 120, padX = 8, padY = 12;
    var n = values.length;
    var maxV = Math.max(10, Math.max.apply(null, values.map(function (v) { return Number(v) || 0; })));
    var top = Math.min(100, Math.max(100, maxV)); // Google Trends index is 0-100
    var px = function (i) { return n === 1 ? w / 2 : padX + (i * (w - padX * 2)) / (n - 1); };
    var py = function (v) { return h - padY - (Math.min(top, Math.max(0, Number(v) || 0)) / top) * (h - padY * 2); };
    var pts = values.map(function (v, i) { return px(i).toFixed(1) + "," + py(v).toFixed(1); });
    var line = "M" + pts.join(" L");
    var area = line + " L" + px(n - 1).toFixed(1) + "," + (h - padY) + " L" + px(0).toFixed(1) + "," + (h - padY) + " Z";
    var gid = "spk" + Math.random().toString(36).slice(2, 8);
    var lastX = px(n - 1).toFixed(1), lastY = py(values[n - 1]).toFixed(1);
    var midY = (h / 2).toFixed(1), baseY = (h - padY).toFixed(1);
    var out = '<svg class="spark" viewBox="0 0 ' + w + " " + h + '" role="img" aria-hidden="true" focusable="false" preserveAspectRatio="none">' +
      "<defs><linearGradient id=\"" + gid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--accent)" stop-opacity=".34"/><stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>' +
      '<line x1="0" y1="' + midY + '" x2="' + w + '" y2="' + midY + '" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="5 7"/>' +
      '<line x1="0" y1="' + baseY + '" x2="' + w + '" y2="' + baseY + '" stroke="var(--line)" stroke-width="1.5"/>';
    if (n === 1) {
      out += '<line x1="' + padX + '" y1="' + lastY + '" x2="' + (w - padX) + '" y2="' + lastY + '" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round" opacity=".55"/>';
    } else {
      out += '<path d="' + area + '" fill="url(#' + gid + ')"/>' +
        '<path d="' + line + '" fill="none" stroke="var(--accent)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    out += '<circle cx="' + lastX + '" cy="' + lastY + '" r="6" fill="var(--accent)" stroke="var(--card)" stroke-width="3"/>' +
      "</svg>";
    return out;
  }

  function renderTrends(m, body) {
    var t = m.trend;
    var html = "";
    if (!t || !t.interest || !t.interest.length) {
      var turl = (t && t.trendsUrl) || ("https://trends.google.com/trends/explore?q=" + encodeURIComponent(m.query) + "&date=now%207-d&geo=US");
      html += '<div class="tr-top"><div class="tr-big">–<small>/100 · ' + esc(T.avgLbl) + "</small></div></div>" +
        '<p class="tr-kw">' + esc(T.keywordLbl) + ": <b>“" + esc((t && t.keyword) || m.query) + "”</b></p>" +
        '<p class="rc-empty">' + esc(T.trendNoData((t && t.keyword) || m.query)) +
        '<br><a href="' + esc(safeUrl(turl)) + '" target="_blank" rel="noopener noreferrer" data-track="google_trends">' + esc(T.openTrends) + "</a></p>";
    } else {
      var dir = t.deltaPct > 0 ? "up" : t.deltaPct < 0 ? "down" : "flat";
      var chg;
      if (dir === "up") chg = '<span class="tr-chg up">' + esc(T.up(t.deltaPct)) + "</span>";
      else if (dir === "down") chg = '<span class="tr-chg down">' + esc(T.down(t.deltaPct)) + "</span>";
      else chg = '<span class="tr-chg flat">' + esc(T.flat) + "</span>";
      html += '<div class="tr-top"><div class="tr-big">' + esc(t.avg) + "<small>/100 · " + esc(T.avgLbl) + "</small></div>" + chg + "</div>" +
        '<p class="tr-kw">' + esc(T.keywordLbl) + ": <b>“" + esc(t.keyword || m.query) + "”</b> · " + esc(T.peakLbl) + " " + esc(t.peak) + " · " + esc(T.vsStart) + "</p>" +
        sparkSvg(t.interest) +
        '<div class="tr-axis"><span>' + esc(T.ago7d) + "</span><span>" + esc(T.today) + "</span></div>";
    }
    var list = (t && t.rising && t.rising.length) ? t.rising : ((t && t.top && t.top.length) ? t.top : []);
    if (list.length) {
      html += '<p class="rk-label">' + esc((t.rising && t.rising.length) ? T.rising : T.top) + "</p><div class=\"rk-list\">";
      list.forEach(function (q) {
        var label = esc(q.q) + ' <b class="' + (q.breakout ? "breakout" : "") + '">' + esc(q.v) + "</b>";
        if (q.link && /^https?:\/\//.test(q.link)) {
          html += '<a class="rk-chip" href="' + esc(safeUrl(q.link)) + '" target="_blank" rel="noopener noreferrer" data-track="trend_keyword">' + label + "</a>";
        } else {
          html += '<span class="rk-chip">' + label + "</span>";
        }
      });
      html += "</div>";
    }
    var trendUrl = (t && t.trendsUrl) || ("https://trends.google.com/trends/explore?q=" + encodeURIComponent(m.query) + "&date=now%207-d&geo=US");
    html += '<a class="rc-link" href="' + esc(safeUrl(trendUrl)) + '" target="_blank" rel="noopener noreferrer" data-track="google_trends">' + esc(T.openTrends) + "</a>";
    body.innerHTML = html;
  }

  function renderYouTube(m, body) {
    var list = m.youtube || [];
    if (!list.length) {
      body.innerHTML = '<p class="rc-empty">' + esc(T.ytEmpty) + "</p>";
      return;
    }
    var html = '<div class="yt-list">';
    list.forEach(function (v) {
      html += '<a class="yt-item" href="' + esc(safeUrl(v.url)) + '" target="_blank" rel="noopener noreferrer" data-track="youtube">' +
        '<span class="yt-thumb">' +
        (v.thumbnail ? '<img src="' + esc(safeUrl(v.thumbnail)) + '" alt="" loading="lazy" decoding="async">' : "") +
        '<span class="yt-play" aria-hidden="true">▶</span></span>' +
        '<span class="yt-info"><span class="yt-title">' + esc(v.title) + "</span>" +
        '<span class="yt-meta"><b>' + esc(fmtNum(v.views)) + " " + esc(T.ytViews) + "</b>" +
        (v.channel ? "<span>" + esc(v.channel) + "</span>" : "") +
        (v.published ? "<span>" + esc(timeAgo(v.published)) + "</span>" : "") +
        "</span></span></a>";
    });
    html += "</div>";
    body.innerHTML = html;
  }

  function renderX(m, body) {
    var list = m.x || [];
    if (!list.length) {
      var searchUrl = "https://x.com/search?q=" + encodeURIComponent('"' + m.query + '"') + "&f=live";
      body.innerHTML = '<p class="rc-empty">' + esc(T.xEmpty) +
        '<br><a href="' + esc(safeUrl(searchUrl)) + '" target="_blank" rel="noopener noreferrer" data-track="x_search">' + esc(T.xSearchOn(m.name)) + "</a></p>";
      return;
    }
    var html = '<div class="x-list">';
    list.forEach(function (p) {
      var a = p.author || {};
      var av = a.photo ? '<img src="' + esc(safeUrl(a.photo)) + '" alt="" loading="lazy" decoding="async">' : esc(String(a.name || a.handle || "X").slice(0, 1).toUpperCase());
      html += '<a class="x-item" href="' + esc(safeUrl(p.url)) + '" target="_blank" rel="noopener noreferrer" data-track="x_post">' +
        '<span class="x-head"><span class="x-av">' + av + "</span>" +
        '<span class="x-name">' + esc(a.name || a.handle || "") + "</span>" +
        '<span class="x-handle">@' + esc(a.handle || "") + "</span>" +
        '<span class="x-time">' + esc(timeAgo(p.postedDate)) + " ↗</span></span>" +
        '<p class="x-text">' + esc(p.text) + "</p>" +
        '<span class="x-meta"><span>♥ ' + esc(fmtNum(p.likes)) + "</span><span>⇄ " + esc(fmtNum(p.retweets)) + "</span><span>👁 " + esc(fmtNum(p.views)) + "</span></span>" +
        "</a>";
    });
    html += "</div>";
    body.innerHTML = html;
  }

  function renderPrompts(m, body) {
    var list = m.prompts || [];
    if (!list.length) {
      body.innerHTML = '<p class="rc-empty">' + esc(T.promptEmpty) + "</p>";
      return;
    }
    var html = '<div class="pr-list">';
    list.forEach(function (p, i) {
      var thumb = p.poster ? '<img src="' + esc(safeUrl(p.poster)) + '" alt="" loading="lazy" decoding="async">' : esc(initials(p.model));
      html += '<article class="pr-item">' +
        '<div class="pr-top"><span class="pr-thumb">' + thumb + "</span>" +
        '<div class="pr-heading"><h3 class="pr-title">' + esc(p.title) + "</h3>" +
        '<div class="pr-meta"><span class="pill model">' + esc(p.model) + "</span>" +
        (p.ratio ? '<span class="pill">' + esc(p.ratio) + "</span>" : "") +
        (p.duration ? '<span class="pill">' + esc(T.sec(Math.round(p.duration))) + "</span>" : "") +
        (p.category ? '<span class="pill">' + esc(p.category) + "</span>" : "") +
        "</div></div></div>" +
        '<p class="pr-excerpt">' + esc(p.excerpt) + "</p>" +
        '<div class="pr-actions">' +
        '<button type="button" class="btn primary" data-act="copy" data-idx="' + i + '">' + esc(T.promptCopy) + "</button>" +
        '<button type="button" class="btn ghost" data-act="studio" data-idx="' + i + '">' + esc(T.promptStudio) + "</button>" +
        '<a class="btn link" href="' + esc(safeUrl(p.pageUrl)) + '" data-track="prompt_view">' + esc(T.promptView) + "</a>" +
        "</div></article>";
    });
    html += "</div>";
    body.innerHTML = html;
  }

  function renderCards(m) {
    if (!m) return;
    var tag = function (id, text) { var el = $(id); if (el) el.textContent = text; };
    tag("trendTag", m.name);
    tag("ytTag", m.name);
    tag("xTag", m.name);
    renderTrends(m, $("trendBody"));
    renderYouTube(m, $("ytBody"));
    renderX(m, $("xBody"));
    renderPrompts(m, $("promptBody"));
  }

  /* ---------- model selection ---------- */
  function selectModel(id, method) {
    if (!DATA) return;
    var m = DATA.models.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    currentId = m.id;
    renderChips();
    renderCards(m);
    hideBriefing();
    try {
      var u = new URL(location.href);
      u.searchParams.set("model", m.id);
      history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) {}
    if (method) track("radar_model_select", { model_id: m.id, model_name: m.name, method: method });
  }

  /* ---------- language ---------- */
  function applyLang(next, initial) {
    lang = (next === "en" || next === "ja" || next === "zh") ? next : "ko";
    T = I18N[lang];
    document.documentElement.lang = lang;
    try { localStorage.setItem("dxstudio.lang", lang); localStorage.setItem("mp-lang", lang); } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll("#langGroup button"), function (b) {
      var on = b.dataset.lang === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
    applyStatic();
    if (DATA) {
      renderChips();
      renderCards(currentModel());
      if (briefOpen()) renderBriefing(currentModel());
    } else if (initial) {
      renderSkeleton();
    }
    if (!initial) {
      try {
        var u = new URL(location.href);
        u.searchParams.set("lang", lang);
        history.replaceState(null, "", u.pathname + u.search + u.hash);
      } catch (e) {}
    }
  }

  function initLang() {
    var q = "", saved = "";
    try { q = String(new URLSearchParams(location.search).get("lang") || "").trim().toLowerCase(); } catch (e) {}
    if (q === "ko" || q === "en" || q === "ja" || q === "zh") {
      lang = q;
      try { localStorage.setItem("dxstudio.lang", q); localStorage.setItem("mp-lang", q); } catch (e) {}
      return;
    }
    try { saved = localStorage.getItem("dxstudio.lang") || localStorage.getItem("mp-lang") || ""; } catch (e) {}
    lang = saved === "en" || saved === "ja" || saved === "zh" ? saved : "ko";
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var chip = e.target.closest ? e.target.closest("#modelChips button[data-model-id]") : null;
    if (chip) {
      if (chip.dataset.modelId !== currentId) selectModel(chip.dataset.modelId, "chip");
      return;
    }
    var btn = e.target.closest ? e.target.closest("[data-act]") : null;
    if (btn) {
      var act = btn.dataset.act;
      if (act === "retry") { loadData(); return; }
      if (act === "brief") { openBriefing(); return; }
      if (act === "brief-close") { hideBriefing(); return; }
      if (act === "brief-copy" || act === "brief-copyall" || act === "brief-studio") {
        var bm = currentModel();
        var bList = (bm && bm.prompts) || [];
        if (!bList.length) return;
        if (act === "brief-copyall") {
          copyText(briefAllText(bm)).then(function (ok) {
            if (!ok) { showToast(T.promptCopyFail); return; }
            showToast(T.briefAllToast);
            track("radar_prompt_copy", { model_id: bm.id, video_id: "all" });
          });
          return;
        }
        var bp = bList[Number(btn.dataset.idx) || 0];
        if (!bp) return;
        if (act === "brief-copy") {
          copyText(bp.prompt).then(function (ok) {
            if (!ok) { showToast(T.promptCopyFail); return; }
            var old = btn.textContent;
            btn.textContent = T.promptCopied;
            btn.classList.add("done");
            window.setTimeout(function () { btn.textContent = old; btn.classList.remove("done"); }, 1600);
            showToast(T.copyToast);
            track("radar_prompt_copy", { model_id: bm.id, video_id: bp.id });
          });
        } else {
          try { sessionStorage.setItem("motionprompt-edit", bp.prompt); } catch (err) {}
          track("radar_outbound_click", { target: "studio", host: location.hostname, model_id: bm.id });
          window.setTimeout(function () { location.href = "/prompts/studio/"; }, 160);
        }
        return;
      }
      if (act === "copy" || act === "studio") {
        var m = currentModel();
        var p = m && m.prompts ? m.prompts[Number(btn.dataset.idx)] : null;
        if (!p) return;
        if (act === "copy") {
          copyText(p.prompt).then(function (ok) {
            if (!ok) { showToast(T.promptCopyFail); return; }
            var old = btn.textContent;
            btn.textContent = T.promptCopied;
            btn.classList.add("done");
            window.setTimeout(function () { btn.textContent = old; btn.classList.remove("done"); }, 1600);
            showToast(T.copyToast);
            track("radar_prompt_copy", { model_id: m.id, video_id: p.id });
          });
        } else {
          try { sessionStorage.setItem("motionprompt-edit", p.prompt); } catch (err) {}
          track("radar_outbound_click", { target: "studio", host: location.hostname, model_id: m.id });
          window.setTimeout(function () { location.href = "/prompts/studio/"; }, 160);
        }
      }
      return;
    }
    var a = e.target.closest ? e.target.closest("a[data-track]") : null;
    if (a) {
      var host = "";
      try { host = new URL(a.getAttribute("href"), location.href).hostname; } catch (err) {}
      track("radar_outbound_click", { target: a.dataset.track, host: host, model_id: currentId || "" });
    }
  });

  // Broken thumbnails/avatars (hotlink protection etc.) fall back to the gradient/monogram.
  document.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG") t.remove();
  }, true);

  $("langGroup").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-lang]") : null;
    if (!b) return;
    if (b.dataset.lang === lang) return;
    applyLang(b.dataset.lang, false);
  });

  $("themeBtn").addEventListener("click", function () {
    var next = effectiveTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("dx-theme", next); } catch (e) {}
    paintTheme();
  });

  // When a visitor allows analytics after opening the page, record the view too.
  window.addEventListener("radar-consent-allow", function () {
    var m = currentModel();
    if (m) track("radar_view", { model_id: m.id, model_name: m.name, lang: lang });
  });
  if (mqDark) {
    if (mqDark.addEventListener) mqDark.addEventListener("change", paintTheme);
    else if (mqDark.addListener) mqDark.addListener(paintTheme);
  }

  /* ---------- boot ---------- */
  initLang();
  T = I18N[lang];
  var bootLang = lang;
  document.documentElement.lang = bootLang;
  Array.prototype.forEach.call(document.querySelectorAll("#langGroup button"), function (b) {
    var on = b.dataset.lang === bootLang;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
  });
  applyStatic();
  loadData();
})();
