/* DX STUDIO — email notify bar. Calls the Supabase RPC subscribe_newsletter with the public anon key.
   No login, no tracking. The table itself is closed to anon (RPC only). */
(function () {
  "use strict";
  var ENDPOINT = "https://czloroteotthrhzhgzuj.supabase.co/rest/v1/rpc/subscribe_newsletter";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6bG9yb3Rlb3R0aHJoemhnenVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MzcwNTAsImV4cCI6MjExMjIxMzA1MH0.nlctQfxay0oI9eipzNQr23FgON-WngoHC428mChxdOs";
  var forms = Array.prototype.slice.call(document.querySelectorAll("[data-news-form]"));
  if (!forms.length) return;

  var MSG = {
    subscribed: {
      ko: "알림 신청 완료! 새 소식이 생기면 가끔만 보내드려요. (해지는 메일 회신으로)",
      en: "You're in! We only send occasional updates — reply to unsubscribe."
    },
    already: {
      ko: "이미 구독 중이에요. 새 소식이 생기면 보내드릴게요.",
      en: "You're already on the list — we'll be in touch."
    },
    invalid: {
      ko: "이메일 주소를 확인해 주세요.",
      en: "Please check your email address."
    },
    error: {
      ko: "잠시 후 다시 시도해 주세요.",
      en: "Something went wrong. Please try again."
    }
  };

  function lang() {
    return (document.documentElement.lang || "ko").toLowerCase().indexOf("en") === 0 ? "en" : "ko";
  }

  function applyLang() {
    var l = lang();
    forms.forEach(function (form) {
      var input = form.querySelector(".dx-news-input");
      if (input) {
        if (input.dataset.newsPhKo) input.setAttribute("placeholder", l === "en" ? input.dataset.newsPhEn : input.dataset.newsPhKo);
        if (input.dataset.newsAriaKo) input.setAttribute("aria-label", l === "en" ? input.dataset.newsAriaEn : input.dataset.newsAriaKo);
      }
      var msg = form.querySelector("[data-news-msg]");
      if (msg && msg.dataset.state && MSG[msg.dataset.state]) msg.textContent = MSG[msg.dataset.state][l];
    });
  }

  function setMsg(form, state, tone) {
    var msg = form.querySelector("[data-news-msg]");
    if (!msg) return;
    msg.dataset.state = state;
    msg.textContent = MSG[state] ? MSG[state][lang()] : "";
    msg.className = "dx-news-msg" + (tone ? " is-" + tone : "");
    msg.hidden = false;
  }

  function valid(email) {
    return /^[a-z0-9._%+\-]+@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}$/i.test(email);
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
