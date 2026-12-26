/* DX STUDIO — affiliate tool strip: language labels + consent-aware GA4 click event.
   Doesn't load analytics itself. Events only reach GA when the page's own consent
   script (prompts/analytics.js or web-monetization.js) has enabled gtag/dataLayer. */
(function () {
  "use strict";
  var root = document.documentElement;

  function langCode() {
    var l = String(root.lang || "ko").toLowerCase().slice(0, 2);
    return l === "en" || l === "ja" || l === "zh" ? l : "ko";
  }
  function pick(node, kind, lang) {
    var v = node.getAttribute(kind + "-" + lang);
    if (!v) v = node.getAttribute(kind + "-en");
    if (!v) v = node.getAttribute(kind + "-ko");
    return v;
  }
  function localize() {
    var lang = langCode();
    var nodes = document.querySelectorAll("[data-aff-ko]");
    for (var i = 0; i < nodes.length; i++) {
      var v = pick(nodes[i], "data-aff", lang);
      if (v != null && nodes[i].textContent !== v) nodes[i].textContent = v;
    }
    var ariaNodes = document.querySelectorAll("[data-aff-aria-ko]");
    for (var j = 0; j < ariaNodes.length; j++) {
      var a = pick(ariaNodes[j], "data-aff-aria", lang);
      if (a != null) ariaNodes[j].setAttribute("aria-label", a);
    }
  }
  localize();
  if (window.MutationObserver) {
    new MutationObserver(localize).observe(root, { attributes: true, attributeFilter: ["lang"] });
  }

  function tag() { window.dataLayer.push(arguments); }
  function track(slug, location) {
    var params = { slug: slug, location: location };
    try {
      if (typeof window.gtag === "function") { window.gtag("event", "affiliate_click", params); return; }
      // Same call shape as gtag('event', ...): only reachable after the page's own
      // consent script has created window.dataLayer for GA4.
      if (window.dataLayer && typeof window.dataLayer.push === "function") tag("event", "affiliate_click", params);
    } catch (e) {}
  }
  document.addEventListener("click", function (event) {
    var t = event.target;
    var a = t && t.closest ? t.closest("a[data-aff-slug]") : null;
    if (!a) return;
    var box = a.closest("[data-aff-loc]");
    var loc = a.getAttribute("data-aff-location") || (box && box.getAttribute("data-aff-loc")) || "";
    track(a.getAttribute("data-aff-slug"), loc);
  }, true);
})();
