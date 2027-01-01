/* First-party basic opt-in: no request to Google until the visitor allows analytics. */
(function () {
  "use strict";
  var id = (window.DX_WEB_METRICS || {}).measurementId || "";
  var panel = document.getElementById("web-privacy");
  var settings = document.getElementById("web-privacy-settings");
  if (!/^G-[A-Z0-9]+$/.test(id) || !panel || !settings || window.location.origin !== "https://dxstudio.dev") return;
  var key = "dxstudio.webAnalytics.v1";
  var allow = document.getElementById("web-analytics-allow");
  var deny = document.getElementById("web-analytics-deny");
  var started = false;
  var settingsOpened = false;
  var choice;
  try { choice = window.localStorage.getItem(key); } catch (e) {}

  // Only these public routes are measured; query strings, hashes and form contents are never sent.
  var path = window.location.pathname;
  var routes = {
    "/launchdesk/": ["/launchdesk/", "LaunchDesk — DX STUDIO"],
    "/launchdesk/index.html": ["/launchdesk/", "LaunchDesk — DX STUDIO"],
    "/quote/": ["/quote/", "DX STUDIO — Quote"],
    "/quote/index.html": ["/quote/", "DX STUDIO — Quote"],
    "/sponsor/": ["/sponsor/", "DX STUDIO — Sponsor"],
    "/sponsor/index.html": ["/sponsor/", "DX STUDIO — Sponsor"],
    "/app-exchange/": ["/app-exchange/", "AppConnect — DX STUDIO"],
    "/app-exchange/index.html": ["/app-exchange/", "AppConnect — DX STUDIO"],
    "/motion/": ["/motion/", "UI Motion — DX STUDIO"],
    "/motion/index.html": ["/motion/", "UI Motion — DX STUDIO"],
    "/motion/principles/": ["/motion/principles/", "Motion Principles — DX STUDIO"],
    "/motion/principles/index.html": ["/motion/principles/", "Motion Principles — DX STUDIO"],
    "/styles/": ["/styles/", "Styles — DX STUDIO"],
    "/styles/index.html": ["/styles/", "Styles — DX STUDIO"],
    "/styles/ui-styles/": ["/styles/ui-styles/", "UI Styles — DX STUDIO"],
    "/styles/ui-styles/index.html": ["/styles/ui-styles/", "UI Styles — DX STUDIO"],
    "/styles/game-art/": ["/styles/game-art/", "Game Art — DX STUDIO"],
    "/styles/game-art/index.html": ["/styles/game-art/", "Game Art — DX STUDIO"],
    "/styles/linear/": ["/styles/linear/", "Linear — Styles · DX STUDIO"],
    "/styles/linear/index.html": ["/styles/linear/", "Linear — Styles · DX STUDIO"],
    "/taste/": ["/taste/", "Taste — DX STUDIO"],
    "/taste/index.html": ["/taste/", "Taste — DX STUDIO"],
    "/games/": ["/games/", "Apps & Games — DX STUDIO"],
    "/games/index.html": ["/games/", "Apps & Games — DX STUDIO"],
    "/channels/": ["/channels/", "Channels — DX STUDIO"],
    "/channels/index.html": ["/channels/", "Channels — DX STUDIO"],
    "/notes/": ["/notes/", "Notes — DX STUDIO"],
    "/notes/index.html": ["/notes/", "Notes — DX STUDIO"],
    "/icons/": ["/icons/", "Icons — DX STUDIO"],
    "/icons/index.html": ["/icons/", "Icons — DX STUDIO"],
    "/games/pixel-fx/": ["/games/pixel-fx/", "Pixel FX — DX STUDIO"],
    "/games/pixel-fx/index.html": ["/games/pixel-fx/", "Pixel FX — DX STUDIO"],
    "/agents/": ["/agents/", "Agents — DX STUDIO"],
    "/agents/index.html": ["/agents/", "Agents — DX STUDIO"],
    "/prompts/patterns/": ["/prompts/patterns/", "Patterns — DX STUDIO"],
    "/prompts/patterns/index.html": ["/prompts/patterns/", "Patterns — DX STUDIO"],
    "/tokens/": ["/tokens/", "Tokens — DX STUDIO"],
    "/tokens/index.html": ["/tokens/", "Tokens — DX STUDIO"],
    "/tools/": ["/tools/", "AI Tool Examples — DX STUDIO"],
    "/tools/index.html": ["/tools/", "AI Tool Examples — DX STUDIO"]
  };
  var arcade = path === "/games/arcade/" || path === "/games/arcade/index.html";
  var note = path.match(/^\/notes\/([a-z0-9-]+)\/(?:index\.html)?$/);
  // 2027-01-01: MotionPrompt model pages (/prompts/models/<slug>/) get their own tracked route
  // instead of falling back to "/".
  var modelSlug = path.match(/^\/prompts\/models\/([a-z0-9-]+)\/(?:index\.html)?$/);
  var modelIndex = path === "/prompts/models/" || path === "/prompts/models/index.html";
  var route = routes[path];
  if (!route && !arcade && note) {
    var noteTitle = (document.title || "").replace(/\s+/g, " ").trim().slice(0, 90);
    route = ["/notes/" + note[1] + "/", noteTitle || "Notes — DX STUDIO"];
  }
  if (!route && modelSlug) {
    var modelTitle = (document.title || "").replace(/\s+/g, " ").trim().slice(0, 90);
    route = ["/prompts/models/" + modelSlug[1] + "/", modelTitle || "MotionPrompt — Model prompts"];
  }
  if (!route && modelIndex) route = ["/prompts/models/", "MotionPrompt — Model prompts"];
  if (!route) route = arcade ? ["/games/arcade/", "DX STUDIO — Mini Games"] : ["/", "DX STUDIO"];
  var pageLocation = window.location.origin + route[0];

  function tag() { window.dataLayer.push(arguments); }

  function enable() {
    if (started) return;
    started = true;
    window["ga-disable-" + id] = false;
    window.dataLayer = window.dataLayer || [];
    tag("js", new Date());
    var referrer = "";
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch (e) {}
    var safePage = {page_location: pageLocation, page_referrer: referrer, page_title: route[1]};
    tag("config", id, Object.assign({
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    }, safePage));
    tag("event", "page_view", safePage);
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(script);
  }

  // Conversion events: only fixed event names and non-personal fields are accepted.
  var EVENTS = ["create_order", "create_quote", "gumroad_click", "paypal_click", "sponsor_inquiry_click", "sponsor_click", "motion_copy_prompt", "motion_copy_css"];
  var PARAMS = ["source", "topic", "package", "amount", "preset", "slot", "sponsor_id"];
  window.dxTrack = function (event, params) {
    if (!started || choice !== "allow" || EVENTS.indexOf(event) === -1) return;
    var clean = { page_location: pageLocation };
    Object.keys(params || {}).forEach(function (k) {
      var v = params[k];
      if (PARAMS.indexOf(k) === -1) return;
      if (typeof v === "string") clean[k] = v.slice(0, 40);
      else if (typeof v === "number" && isFinite(v)) clean[k] = v;
    });
    tag("event", event, clean);
  };

  window.dxArcadeEvent = function (event, game) {
    if (!started || choice !== "allow" || !location.pathname.startsWith("/games/arcade/") ||
      !["arcade_start","arcade_finish"].includes(event) ||
      !["reaction","cat","memory","click","color","number"].includes(game)) return;
    tag("event",event,{game_id:game,page_location:location.origin+"/games/arcade/"});
  };

  document.addEventListener('click',function(event){
    if(!started||choice!=='allow')return;
    var a=event.target.closest?event.target.closest('a[href]'):null;
    if(!a)return;
    var raw=a.getAttribute('href')||'', sponsorPage=path==='/sponsor/'||path==='/sponsor/index.html';
    if(sponsorPage&&/^mailto:kslee@dxstudio\.dev\?subject=/.test(raw)){
      window.dxTrack('sponsor_inquiry_click',{source:'email'});
      return;
    }
    var u;
    try{u=new URL(a.href,window.location.origin);}catch(e){return;}
    if(u.protocol==='mailto:')return;
    if(u.hostname==='paypal.me'&&/^\/dxstudiobiz\/?/.test(u.pathname)){
      window.dxTrack('paypal_click',{source:route[0]});
    }else if(u.hostname==='dxstudio.gumroad.com'){
      window.dxTrack('gumroad_click',{source:route[0]});
    }else if(sponsorPage&&u.hostname===window.location.hostname&&u.pathname==='/quote/'&&u.searchParams.get('topic')==='sponsor'){
      window.dxTrack('sponsor_inquiry_click',{source:'quote'});
    }
    if(location.pathname!=='/')return;
    if(!a||a.origin!==location.origin)return;
    if(!['/prompts/','/games/','/launchdesk/','/app-exchange/','/hanbando-sky/','/channels/','/partners/','/account/','/motion/'].includes(a.pathname))return;
    tag('event','project_click',{project_path:a.pathname,page_location:location.origin+'/'});
  });
  function save(next) {
    choice = next;
    try { window.localStorage.setItem(key, next); } catch (e) {}
    panel.hidden = true;
    if (settingsOpened) settings.focus({preventScroll:true});
    else {
      var main = document.querySelector("main");
      if (main) {
        main.tabIndex = -1;
        main.focus({preventScroll:true});
      }
    }
    settingsOpened = false;
  }
  function removeAnalyticsCookies() {
    document.cookie.split(";").forEach(function (part) {
      var name = part.split("=")[0].trim();
      if (name !== "_ga" && name !== "_ga_" + id.slice(2)) return;
      var deleted = name + "=; Max-Age=0; Path=/; SameSite=Lax; Secure";
      document.cookie = deleted;
      document.cookie = deleted + "; Domain=dxstudio.dev";
    });
  }

  settings.hidden = false;
  settings.addEventListener("click", function () {
    panel.hidden = !panel.hidden;
    settingsOpened = !panel.hidden;
    if (settingsOpened) deny.focus({preventScroll:true});
  });
  allow.addEventListener("click", function () { save("allow"); enable(); });
  deny.addEventListener("click", function () {
    save("deny");
    window["ga-disable-" + id] = true;
    if (started) {
      removeAnalyticsCookies();
      window.location.reload();
    }
  });
  if (choice === "allow") enable();
  else if (choice !== "deny") panel.hidden = false;
})();
