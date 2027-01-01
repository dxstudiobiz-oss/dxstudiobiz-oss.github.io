/* DX STUDIO — conditional sponsor slot (2027-01-01).
   Reads /assets/data/sponsor-slots.json. A slot stays hidden (display:none, 0px)
   unless it has active=true with a name and url — so no empty banner is ever shown.
   Click tracking: window.dxTrack('sponsor_click', ...) when the page's consent script
   (web-monetization.js) is active, otherwise a direct dataLayer push on MotionPrompt
   pages only after the visitor allowed analytics. */
(function () {
  "use strict";
  var els = Array.prototype.slice.call(document.querySelectorAll("[data-sponsor-slot]"));
  if (!els.length) return;

  function lang() {
    var l = String(document.documentElement.lang || "ko").toLowerCase().slice(0, 2);
    return l === "en" || l === "ja" || l === "zh" ? l : "ko";
  }
  function tagline(s, l) {
    if (l === "en") return s.tagline_en || s.tagline || "";
    if (l === "ja") return s.tagline_ja || s.tagline || "";
    if (l === "zh") return s.tagline_zh || s.tagline || "";
    return s.tagline || s.tagline_en || "";
  }
  function build(el, key, s, l) {
    var a = document.createElement("a");
    a.href = s.url;
    a.target = "_blank";
    a.rel = "sponsored nofollow noopener noreferrer";
    a.setAttribute("data-sponsor-id", s.id || key);
    a.setAttribute("data-sponsor-slot", key);
    var t = document.createElement("span");
    t.className = "dx-sponsor-slot-tag";
    t.textContent = "SPONSOR";
    var n = document.createElement("span");
    n.className = "dx-sponsor-slot-name";
    n.textContent = s.name;
    var d = document.createElement("span");
    d.className = "dx-sponsor-slot-desc";
    d.textContent = tagline(s, l);
    var c = document.createElement("span");
    c.className = "dx-sponsor-slot-cta";
    c.textContent = l === "en" ? "Learn more →" : l === "ja" ? "詳しく見る →" : l === "zh" ? "了解详情 →" : "자세히 보기 →";
    var note = document.createElement("span");
    note.className = "dx-sponsor-slot-note";
    note.textContent = l === "en" ? "Sponsored placement" : l === "ja" ? "スポンサー枠" : l === "zh" ? "赞助展示位" : "스폰서 노출 · 유료 게재";
    a.appendChild(t);
    a.appendChild(n);
    if (d.textContent) a.appendChild(d);
    a.appendChild(c);
    a.appendChild(note);
    el.replaceChildren(a);
    el.hidden = false;
  }

  fetch("/assets/data/sponsor-slots.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (cfg) {
      if (!cfg || !cfg.slots) return;
      var l = lang();
      els.forEach(function (el) {
        var key = el.getAttribute("data-sponsor-slot");
        var s = cfg.slots[key];
        if (!s || s.active !== true || !s.name || !s.url) return;
        build(el, key, s, l);
      });
    })
    .catch(function () {});

  document.addEventListener("click", function (event) {
    var a = event.target && event.target.closest ? event.target.closest("a[data-sponsor-id]") : null;
    if (!a) return;
    var slot = a.getAttribute("data-sponsor-slot") || "";
    var id = a.getAttribute("data-sponsor-id") || "";
    try {
      if (typeof window.dxTrack === "function") {
        window.dxTrack("sponsor_click", { source: slot, slot: slot, sponsor_id: id });
        return;
      }
      var c = null;
      try { c = localStorage.getItem("dxstudio.motionprompt.analytics.v1") || localStorage.getItem("dxstudio.webAnalytics.v1"); } catch (e) {}
      if (c === "allow" && window.dataLayer && typeof window.dataLayer.push === "function") {
        window.dataLayer.push(["event", "sponsor_click", { slot: slot, sponsor_id: id, page_location: location.origin + location.pathname }]);
      }
    } catch (e) {}
  }, true);
})();
