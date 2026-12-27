/* DX STUDIO — weekly newsletter capture bar ("매주 인기 AI 프롬프트 · 신규 도구·소식 받아보기").
   Calls the Supabase RPC subscribe_newsletter with the public anon key.
   No login, no tracking. The table itself is closed to anon (RPC only).
   Copy / button / placeholder / aria / status messages switch with html[lang] (ko/en/ja/zh). */
(function () {
  "use strict";
  var ENDPOINT = "https://czloroteotthrhzhgzuj.supabase.co/rest/v1/rpc/subscribe_newsletter";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6bG9yb3Rlb3R0aHJoemhnenVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MzcwNTAsImV4cCI6MjExMjIxMzA1MH0.nlctQfxay0oI9eipzNQr23FgON-WngoHC428mChxdOs";
  var forms = Array.prototype.slice.call(document.querySelectorAll("[data-news-form]"));
  if (!forms.length) return;

  var MSG = {
    subscribed: {
      ko: "구독 완료! 매주 인기 AI 프롬프트와 신규 도구·소식을 보내드려요. (해지는 메일 하단 링크)",
      en: "You're in! Every week we send popular AI prompts, new tools and updates. (Unsubscribe link in every email.)",
      ja: "登録完了！毎週人気のAIプロンプトと新ツール・最新情報をお届けします。（解除はメール内リンクから）",
      zh: "订阅成功！每周发送热门 AI 提示词、新工具与动态。（可通过邮件底部链接退订）"
    },
    already: {
      ko: "이미 구독 중이에요. 다음 소식을 보내드릴게요.",
      en: "You're already subscribed — the next issue is on the way.",
      ja: "すでに登録済みです。次の最新情報をお送りします。",
      zh: "您已经订阅了，下一期内容马上发送。"
    },
    invalid: {
      ko: "이메일 주소를 확인해 주세요.",
      en: "Please check your email address.",
      ja: "メールアドレスを確認してください。",
      zh: "请检查邮箱地址。"
    },
    error: {
      ko: "잠시 후 다시 시도해 주세요.",
      en: "Something went wrong. Please try again.",
      ja: "しばらくしてから再度お試しください。",
      zh: "请稍后再试。"
    }
  };

  function lang() {
    var l = (document.documentElement.lang || "ko").toLowerCase();
    if (l.indexOf("en") === 0) return "en";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("zh") === 0) return "zh";
    return "ko";
  }

  /* data-news-copy-ko / -en / -ja / -zh (same for data-news-btn-*) → pick by html[lang] */
  function loc(node, prefix, l) {
    var v = node.getAttribute(prefix + "-" + l);
    if (!v) v = node.getAttribute(prefix + "-en");
    if (!v) v = node.getAttribute(prefix + "-ko");
    return v;
  }

  function applyLang() {
    var l = lang();
    forms.forEach(function (form) {
      var input = form.querySelector(".dx-news-input");
      if (input) {
        var phJa = input.dataset.newsPhJa || input.getAttribute("data-ja-ph") || input.dataset.newsPhEn;
        var phZh = input.dataset.newsPhZh || input.getAttribute("data-zh-ph") || input.dataset.newsPhEn;
        var arJa = input.dataset.newsAriaJa || input.getAttribute("data-ja-aria") || input.dataset.newsAriaEn;
        var arZh = input.dataset.newsAriaZh || input.getAttribute("data-zh-aria") || input.dataset.newsAriaEn;
        if (input.dataset.newsPhKo) input.setAttribute("placeholder", l === "en" ? input.dataset.newsPhEn : l === "ja" ? phJa : l === "zh" ? phZh : input.dataset.newsPhKo);
        if (input.dataset.newsAriaKo) input.setAttribute("aria-label", l === "en" ? input.dataset.newsAriaEn : l === "ja" ? arJa : l === "zh" ? arZh : input.dataset.newsAriaKo);
      }
      var copy = form.querySelector("[data-news-copy-ko]");
      if (copy) {
        var c = loc(copy, "data-news-copy", l);
        if (c && copy.textContent !== c) copy.textContent = c;
      }
      var btnLabel = form.querySelector("[data-news-btn-ko]");
      if (btnLabel) {
        var b = loc(btnLabel, "data-news-btn", l);
        if (b && btnLabel.textContent !== b) btnLabel.textContent = b;
      }
      var msg = form.querySelector("[data-news-msg]");
      if (msg && msg.dataset.state && MSG[msg.dataset.state]) msg.textContent = MSG[msg.dataset.state][l];
    });
  }

  function setMsg(form, state, tone) {
    var msg = form.querySelector("[data-news-msg]");
    if (!msg) return;
    msg.dataset.state = state;
    msg.textContent = MSG[state] ? (MSG[state][lang()] || MSG[state].en) : "";
    msg.className = "dx-news-msg" + (tone ? " is-" + tone : "");
    msg.hidden = false;
  }

  function valid(email) {
    return /^[a-z0-9._%+\-]+@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}$/i.test(email);
  }

  function trackSignup(source) {
    try {
      if (typeof window.gtag === "function") window.gtag("event", "newsletter_signup", { source: source || "dxstudio" });
      else if (window.dataLayer && typeof window.dataLayer.push === "function") window.dataLayer.push(["event", "newsletter_signup", { source: source || "dxstudio" }]);
    } catch (ex) {}
  }

  forms.forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector(".dx-news-input");
      var btn = form.querySelector("[data-news-submit]");
      if (!input || (btn && btn.disabled)) return;
      var email = (input.value || "").trim();
      if (!valid(email)) {
        setMsg(form, "invalid", "err");
        input.focus();
        return;
      }
      if (btn) btn.disabled = true;
      form.setAttribute("aria-busy", "true");
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON },
        body: JSON.stringify({ p_email: email, p_locale: lang(), p_source: form.dataset.source || "dxstudio.dev" })
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, data: data }; });
        })
        .then(function (res) {
          if (res.ok && res.data && res.data.ok) {
            setMsg(form, res.data.status === "already" ? "already" : "subscribed", "ok");
            try { localStorage.setItem("dx-newsletter-sub", "1"); } catch (ex) {}
            trackSignup(form.dataset.source || "dxstudio");
            form.reset();
          } else if (res.data && res.data.message === "invalid_email") {
            setMsg(form, "invalid", "err");
          } else {
            setMsg(form, "error", "err");
          }
        })
        .catch(function () { setMsg(form, "error", "err"); })
        .then(function () { if (btn) btn.disabled = false; form.removeAttribute("aria-busy"); });
    });
  });

  applyLang();
  if (window.MutationObserver) new MutationObserver(applyLang).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
