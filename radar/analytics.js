/* Prompt Trend Radar — optional first-party analytics (GA4, same property as the rest of dxstudio.dev).
   No request to Google until the visitor allows analytics. */
(function () {
  "use strict";
  var id = (window.DX_WEB_METRICS || {}).measurementId || "";
  var KEY = "dxstudio.radar.analytics.v1";
  var isRadar = location.origin === "https://dxstudio.dev" && /^\/radar\/(?:index\.html)?$/.test(location.pathname);
  var bar = document.getElementById("radarConsent");
  var allowBtn = document.getElementById("radarConsentAllow");
  var denyBtn = document.getElementById("radarConsentDeny");
  var settings = document.getElementById("radarPrivacyBtn");
  var started = false;
  var choice = null;

  function readStore(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  choice = readStore(KEY);
  if (!choice && (readStore("dxstudio.motionprompt.analytics.v1") === "allow" || readStore("dxstudio.webAnalytics.v1") === "allow")) {
    // Same GA property and same visitor: honour an allow choice already made on MotionPrompt / the homepage.
    choice = "allow";
  }

  function enable() {
    if (started || !/^G-[A-Z0-9]+$/.test(id) || !isRadar || choice !== "allow") return;
    started = true;
    window["ga-disable-" + id] = false;
    window.dataLayer = window.dataLayer || [];
    function tag() { window.dataLayer.push(arguments); }
    var referrer = "";
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch (e) {}
    var page = {
      page_location: location.origin + "/radar/",
      page_title: "Prompt Trend Radar — DX STUDIO",
      page_referrer: referrer
    };
    tag("js", new Date());
    tag("config", id, Object.assign({ send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false }, page));
    tag("event", "page_view", page);
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(script);
  }

  function showBar(show) {
    if (!bar) return;
    bar.hidden = !show;
  }

  function choose(next) {
    choice = next;
    try { localStorage.setItem(KEY, next); } catch (e) {}
    showBar(false);
    if (settings) settings.focus({ preventScroll: true });
    if (next === "allow") {
      enable();
      try { window.dispatchEvent(new CustomEvent("radar-consent-allow")); } catch (e) {}
    } else if (started) window.location.reload();
  }

  if (allowBtn) allowBtn.addEventListener("click", function () { choose("allow"); });
  if (denyBtn) denyBtn.addEventListener("click", function () { choose("deny"); });
  if (settings) settings.addEventListener("click", function () {
    if (choice === "allow" && started) window["ga-disable-" + id] = true;
    choice = null;
    try { localStorage.removeItem(KEY); } catch (e) {}
    showBar(true);
    if (denyBtn) denyBtn.focus({ preventScroll: true });
  });

  if (choice === "allow") enable();
  else if (choice === "deny") showBar(false);
  else showBar(true); // slim, non-blocking ask

  // Only these product events are measured; never query strings, prompt text or handles.
  window.radarTrack = function (name, params) {
    if (!started || choice !== "allow") return;
    if (["radar_view", "radar_model_select", "radar_prompt_copy", "radar_outbound_click", "radar_brief_start", "radar_brief_complete"].indexOf(name) === -1) return;
    var clean = { page_location: location.origin + "/radar/" };
    Object.keys(params || {}).forEach(function (k) {
      var v = params[k];
      if (typeof v === "string") clean[k] = v.slice(0, 120);
      else if (typeof v === "number" || typeof v === "boolean") clean[k] = v;
    });
    function tag() { window.dataLayer.push(arguments); }
    tag("event", name, clean);
  };
})();
