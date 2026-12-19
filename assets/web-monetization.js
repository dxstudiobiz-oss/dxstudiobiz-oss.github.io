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

  function enable() {
    if (started) return;
    started = true;
    window["ga-disable-" + id] = false;
    window.dataLayer = window.dataLayer || [];
    function tag() { window.dataLayer.push(arguments); }
    tag("js", new Date());
    var referrer = "";
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch (e) {}
    var arcade = window.location.pathname === "/games/arcade/" || window.location.pathname === "/games/arcade/index.html";
    var safePage = {page_location: window.location.origin + (arcade?"/games/arcade/":"/"), page_referrer: referrer, page_title: arcade?"DX STUDIO — Mini Games":"DX STUDIO"};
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

  window.dxArcadeEvent = function (event, game) {
    if (!started || choice !== "allow" || !location.pathname.startsWith("/games/arcade/") ||
      !["arcade_start","arcade_finish"].includes(event) ||
      !["reaction","cat","memory","click","color","number"].includes(game)) return;
    function tag() { window.dataLayer.push(arguments); }
    tag("event",event,{game_id:game,page_location:location.origin+"/games/arcade/"});
  };

  document.addEventListener('click',function(event){
    if(!started||choice!=='allow'||location.pathname!=='/')return;
    var a=event.target.closest('a[href]');if(!a||a.origin!==location.origin)return;
    if(!['/prompts/','/games/','/launchdesk/','/app-exchange/','/hanbando-sky/','/channels/','/partners/','/account/'].includes(a.pathname))return;
    function tag(){window.dataLayer.push(arguments)}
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
