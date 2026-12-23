/* MotionPrompt — soft signup / email nudge after the 5th prompt copy.
   Copying stays free and unlimited: this only offers account saving and weekly updates.
   State: mp.copyCount (number of copies), mp.nudgeDismissed (timestamp, or "subscribed"). */
(function () {
  "use strict";
  var COUNT_KEY = "mp.copyCount";
  var DISMISS_KEY = "mp.nudgeDismissed";
  var SESSION_KEY = "mp.nudgeShown";
  var THRESHOLD = 5;
  var RESHOW_AFTER = 7 * 24 * 60 * 60 * 1000;
  var AUTH_KEY = "sb-czloroteotthrhzhgzuj-auth-token";
  /* Same public RPC the /prompts/ footer newsletter form uses (no login, table closed to anon). */
  var ENDPOINT = "https://czloroteotthrhzhgzuj.supabase.co/rest/v1/rpc/subscribe_newsletter";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6bG9yb3Rlb3R0aHJoemhnenVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MzcwNTAsImV4cCI6MjExMjIxMzA1MH0.nlctQfxay0oI9eipzNQr23FgON-WngoHC428mChxdOs";

  var T = {
    ko: {
      close: "닫기",
      title: "이미 {n}개의 프롬프트를 복사했어요",
      desc: "무료 계정을 만들면 찜한 프롬프트와 최근 복사 기록이 계정에 저장되고, 매주 인기 신규 프롬프트 소식을 받아볼 수 있어요.",
      b1: "찜 · 최근 복사 기록을 계정에 보관",
      b2: "매주 인기 신규 프롬프트 소식",
      email: "이메일 주소",
      subscribe: "이메일 구독",
      signup: "무료 가입",
      dismiss: "계속 복사하기",
      note: "복사는 계속 무제한 무료예요.",
      msg: {
        subscribed: "구독 완료! 새 소식이 생기면 가끔만 보내드려요.",
        already: "이미 구독 중이에요. 새 소식이 있으면 보내드릴게요.",
        invalid: "이메일 주소를 확인해 주세요.",
        error: "잠시 후 다시 시도해 주세요."
      }
    },
    en: {
      close: "Close",
      title: "You've copied {n} prompts so far",
      desc: "A free account keeps your favorites and recent copies saved, and sends a weekly take on trending new prompts.",
      b1: "Favorites & recent copies saved to your account",
      b2: "Weekly trending new prompts",
      email: "Email address",
      subscribe: "Subscribe by email",
      signup: "Sign up free",
      dismiss: "Keep copying",
      note: "Copying stays free and unlimited.",
      msg: {
        subscribed: "You're subscribed! We'll only send occasional updates.",
        already: "You're already subscribed — we'll be in touch.",
        invalid: "Please check your email address.",
        error: "Something went wrong. Please try again."
      }
    },
    ja: {
      close: "閉じる",
      title: "すでに{n}個のプロンプトをコピーしました",
      desc: "無料アカウントを作ると、お気に入りと最近コピーした履歴がアカウントに保存され、毎週人気の新着プロンプトのお知らせも届きます。",
      b1: "お気に入り・最近コピーの履歴をアカウントに保存",
      b2: "毎週、人気の新着プロンプト情報",
      email: "メールアドレス",
      subscribe: "メールで購読",
      signup: "無料で登録",
      dismiss: "コピーを続ける",
      note: "コピーはこれからも無料・無制限です。",
      msg: {
        subscribed: "購読が完了しました。新しいお知らせがあるときだけ時々お送りします。",
        already: "すでに登録済みです。新しいお知らせがあればお送りします。",
        invalid: "メールアドレスを確認してください。",
        error: "しばらくしてから再度お試しください。"
      }
    },
    zh: {
      close: "关闭",
      title: "你已经复制了 {n} 个提示词",
      desc: "创建免费账户即可把收藏和最近复制的记录保存在账户中，还能每周收到热门新提示词资讯。",
      b1: "收藏与最近复制记录保存到账户",
      b2: "每周热门新提示词资讯",
      email: "邮箱地址",
      subscribe: "邮箱订阅",
      signup: "免费注册",
      dismiss: "继续复制",
      note: "复制继续免费且不限次数。",
      msg: {
        subscribed: "订阅成功！有新消息时我们会偶尔发送。",
        already: "您已经订阅了。有新消息时我们会通知您。",
        invalid: "请检查邮箱地址。",
        error: "请稍后再试。"
      }
    }
  };

  var dialog = document.getElementById("mpNudge");
  if (!dialog) return;
  var titleEl = document.getElementById("mpNudgeTitle");
  var descEl = document.getElementById("mpNudgeDesc");
  var b1El = document.getElementById("mpNudgeB1");
  var b2El = document.getElementById("mpNudgeB2");
  var form = document.getElementById("mpNudgeForm");
  var input = document.getElementById("mpNudgeEmail");
  var subBtn = document.getElementById("mpNudgeSubscribe");
  var msgEl = document.getElementById("mpNudgeMsg");
  var signupEl = document.getElementById("mpNudgeSignup");
  var dismissEl = document.getElementById("mpNudgeDismiss");
  var closeEl = document.getElementById("mpNudgeClose");
  var noteEl = document.getElementById("mpNudgeNote");

  var shownCount = THRESHOLD;
  var msgState = "";
  var busy = false;

  function lang() {
    var l = (document.documentElement.lang || "ko").toLowerCase();
    if (l.indexOf("en") === 0) return "en";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("zh") === 0) return "zh";
    return "ko";
  }

  function copy() {
    var l = lang();
    return T[l] || T.ko;
  }

  function ga(name, params) {
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", name, Object.assign({ page_location: location.origin + "/prompts/" }, params || {}));
      }
    } catch (e) {}
  }

  function readCount() {
    try {
      var n = parseInt(localStorage.getItem(COUNT_KEY) || "0", 10);
      return isFinite(n) && n > 0 ? n : 0;
    } catch (e) {
      return 0;
    }
  }

  function setDismissed(value) {
    try { localStorage.setItem(DISMISS_KEY, String(value)); } catch (e) {}
  }

  function isLoggedIn() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (raw) {
        var session = JSON.parse(raw);
        if (session && (session.user || session.access_token)) return true;
      }
    } catch (e) {}
    return window.dxMember === true;
  }

  function render() {
    var c = copy();
    titleEl.textContent = c.title.replace("{n}", String(shownCount));
    descEl.textContent = c.desc;
    b1El.textContent = c.b1;
    b2El.textContent = c.b2;
    input.setAttribute("placeholder", c.email);
    input.setAttribute("aria-label", c.email);
    subBtn.textContent = c.subscribe;
    signupEl.textContent = c.signup;
    dismissEl.textContent = c.dismiss;
    noteEl.textContent = c.note;
    closeEl.setAttribute("aria-label", c.close);
    if (msgState) {
      msgEl.textContent = c.msg[msgState] || "";
      msgEl.hidden = !msgEl.textContent;
    }
  }

  function setMsg(state) {
    msgState = state;
    var c = copy();
    msgEl.textContent = state ? (c.msg[state] || "") : "";
    msgEl.className = "mp-nudge-msg" + (state === "subscribed" || state === "already" ? " is-ok" : state ? " is-err" : "");
    msgEl.hidden = !msgEl.textContent;
  }

  function show(n) {
    if (dialog.open) return;
    shownCount = Math.max(n || THRESHOLD, THRESHOLD);
    msgState = "";
    msgEl.hidden = true;
    render();
    try {
      dialog.showModal();
    } catch (e) {
      return;
    }
    ga("copy_nudge_shown", { copy_count: shownCount });
  }

  function dismiss(kind, eventName) {
    if (dialog.open) dialog.close();
    if (kind === "dismiss") setDismissed(Date.now());
    ga(eventName, { copy_count: shownCount });
  }

  function maybeShow(n) {
    if (isLoggedIn()) return;
    var dismissed = null;
    try { dismissed = localStorage.getItem(DISMISS_KEY); } catch (e) {}
    if (dismissed === "subscribed") return;
    if (dismissed) {
      var ts = Number(dismissed);
      if (ts && Date.now() - ts < RESHOW_AFTER) return;
    }
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch (e) {}
    show(n);
  }

  function bump() {
    var n = readCount() + 1;
    try { localStorage.setItem(COUNT_KEY, String(n)); } catch (e) {}
    if (n >= THRESHOLD) maybeShow(n);
  }

  function valid(email) {
    return /^[a-z0-9._%+\-]+@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}$/i.test(email);
  }

  function subscribe(e) {
    if (e) e.preventDefault();
    if (busy) return;
    var email = (input.value || "").trim();
    if (!valid(email)) {
      setMsg("invalid");
      input.focus();
      return;
    }
    busy = true;
    subBtn.disabled = true;
    form.setAttribute("aria-busy", "true");
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON },
      body: JSON.stringify({ p_email: email, p_locale: lang(), p_source: "prompts_copy_nudge" })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, data: data }; });
      })
      .then(function (res) {
        if (res.ok && res.data && res.data.ok) {
          var already = res.data.status === "already";
          setMsg(already ? "already" : "subscribed");
          setDismissed("subscribed");
          try { localStorage.setItem("dx-newsletter-sub", "1"); } catch (ex) {}
          input.value = "";
          ga("copy_nudge_subscribe", { copy_count: shownCount, status: already ? "already" : "subscribed" });
        } else if (res.data && res.data.message === "invalid_email") {
          setMsg("invalid");
        } else {
          setMsg("error");
        }
      })
      .catch(function () { setMsg("error"); })
      .then(function () {
        busy = false;
        subBtn.disabled = false;
        form.removeAttribute("aria-busy");
      });
  }

  closeEl.addEventListener("click", function () { dismiss("dismiss", "copy_nudge_dismiss"); });
  dismissEl.addEventListener("click", function () { dismiss("dismiss", "copy_nudge_dismiss"); });
  signupEl.addEventListener("click", function () {
    setDismissed(Date.now());
    ga("copy_nudge_signup_click", { copy_count: shownCount });
  });
  form.addEventListener("submit", subscribe);
  dialog.addEventListener("cancel", function (e) {
    e.preventDefault();
    dismiss("dismiss", "copy_nudge_dismiss");
  });
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) dismiss("dismiss", "copy_nudge_dismiss");
  });

  render();
  if (window.MutationObserver) {
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  window.mpCopyNudge = { bump: bump, show: show, count: readCount };
})();
