/* MotionPrompt's optional, first-party analytics consent. */
(function () {
  "use strict";
  var id = (window.DX_WEB_METRICS || {}).measurementId || "";
  var settings = document.getElementById("mp-analytics-settings");
  var panel = document.getElementById("mp-analytics-panel");
  var allow = document.getElementById("mp-analytics-allow");
  var deny = document.getElementById("mp-analytics-deny");
  var isStudio = /^\/prompts\/studio(?:\/|$)/.test(location.pathname);
  if (!/^G-[A-Z0-9]+$/.test(id) || !settings || !panel || !allow || !deny ||
      location.origin !== "https://dxstudio.dev" || !location.pathname.startsWith("/prompts/")) return;

  // The old homepage choice was scoped to the DX STUDIO front page.
  // Ask once for MotionPrompt, sharing that choice between the library and editor.
  var key = "dxstudio.motionprompt.analytics.v1";
  var started = false;
  var choice;
  var openedBySettings = false;
  try { choice = localStorage.getItem(key); } catch (e) {}

  function localize() {
    var l = document.documentElement.lang === "en" ? "en" : document.documentElement.lang === "ja" ? "ja" : document.documentElement.lang === "zh" ? "zh" : "ko";
    [settings].concat(Array.from(panel.querySelectorAll("[data-ko][data-en]"))).forEach(function (node) {
      node.textContent = node.dataset[l] || node.dataset["ko"];
    });
  }
  localize();
  new MutationObserver(localize).observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});

  function show(showPanel) {
    panel.hidden = !showPanel;
    settings.setAttribute("aria-expanded", String(showPanel));
  }
  function enable() {
    if (started || choice !== "allow") return;
    started = true;
    window["ga-disable-" + id] = false;
    window.dataLayer = window.dataLayer || [];
    function tag() { window.dataLayer.push(arguments); }
    var referrer = "";
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch (e) {}
    // Use normalized public routes; never include query strings, hashes or editor contents.
    var page = {
      page_location: location.origin + (isStudio ? "/prompts/studio/" : "/prompts/"),
      page_title: isStudio ? "MotionPrompt — Prompt Studio" : "MotionPrompt — Video Prompt Library",
      page_referrer: referrer
    };
    tag("set", Object.assign({send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false}, page));
    tag("js", new Date());
    tag("config", id, Object.assign({send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false}, page));
    tag("event", "page_view", page);
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(script);
  }
  // Explicitly measure only the opt-in library actions (open, play, copy, official tool open), not search or prompt text.
  window.mpAnalyticsEvent = function (name, videoId, model, tool) {
    if (!started || choice !== "allow" ||
        !["mp_video_open","mp_video_play","mp_prompt_copy","mp_tool_open"].includes(name) ||
        typeof videoId !== "string" || !/^[a-zA-Z0-9_-]{1,120}$/.test(videoId) ||
        typeof model !== "string" || model.length > 100) return;
    var params = {video_id:videoId, video_model:model, page_location:location.origin + "/prompts/"};
    if (name === "mp_tool_open") {
      if (typeof tool !== "string" || !/^[a-zA-Z0-9_-]{1,40}$/.test(tool)) return;
      params.model = model;
      params.tool = tool;
    }
    function tag() { window.dataLayer.push(arguments); }
    tag("event", name, params);
  };
  // Cross-link clicks from /prompts/ to other DX STUDIO resources. Fixed slugs and placements only.
  var CROSS_TARGETS = ["ui-motion", "styles", "ui-styles", "taste", "game-art", "launchdesk", "sponsor", "apps-games", "arcade"];
  var CROSS_PLACES = ["top", "mid", "bottom"];
  window.mpCrossClick = function (target, placement) {
    if (!started || choice !== "allow") return;
    if (CROSS_TARGETS.indexOf(target) === -1 || CROSS_PLACES.indexOf(placement) === -1) return;
    function tag() { window.dataLayer.push(arguments); }
    tag("event", "prompts_cross_click", {cross_target: target, placement: placement, page_location: location.origin + "/prompts/"});
  };
  function choose(next) {
    choice = next;
    try { localStorage.setItem(key, next); } catch (e) {}
    show(false);
    if (openedBySettings) settings.focus({preventScroll:true});
    openedBySettings = false;
    if (next === "allow") enable();
    else {
      window["ga-disable-" + id] = true;
      // The property is shared with the main site. Do not remove its cookies
      // when only MotionPrompt consent has been withdrawn.
      if (started) location.reload();
    }
  }
  settings.hidden = false;
  settings.addEventListener("click", function () {
    openedBySettings = panel.hidden;
    show(panel.hidden);
    if (openedBySettings) deny.focus({preventScroll:true});
  });
  allow.addEventListener("click", function () { choose("allow"); });
  deny.addEventListener("click", function () { choose("deny"); });
  window.addEventListener("storage", function (event) {
    if (event.key === key && event.newValue !== "allow" && started) {
      window["ga-disable-" + id] = true;
      location.reload();
    }
  });
  if (choice === "allow") enable();
  else if (choice !== "deny") show(true);
})();
