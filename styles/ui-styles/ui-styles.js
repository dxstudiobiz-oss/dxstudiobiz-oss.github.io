/* DX STUDIO — UI Styles dictionary (/styles/ui-styles/)
   Tabs, search/filter (via dx-toolkit.js), detail dialogs, one-click copy.
   Prompt & CSS text is composed here from the compact data to keep the HTML small. */
(function () {
  "use strict";
  var dataEl = document.getElementById("uiData");
  if (!dataEl || !window.tk) return;
  var DATA = { styles: [], palettes: [], typography: [], ux: [] };
  try { DATA = JSON.parse(dataEl.textContent); } catch (e) {}
  var byId = {};
  ["styles", "palettes", "typography", "ux"].forEach(function (k) {
    (DATA[k] || []).forEach(function (x) { byId[k + ":" + x.id] = x; });
  });

  var META = {
    ko: {
      title: "UI 스타일 89종 사전 · 컬러 팔레트 194 · 타이포 페어 74 · UX 규칙 141 — DX STUDIO",
      desc: "Minimalism·Glassmorphism·Brutalism부터 AI 네이티브까지 UI 스타일 89종의 키워드·컬러·CSS 변수·AI 프롬프트를 한 곳에서. 컬러 팔레트 194종, 타이포 페어 74종, UX 규칙 141종을 검색·필터하고 원클릭으로 복사하세요. (ui-ux-pro-max-skill, MIT)"
    },
    en: {
      title: "89 UI Styles · 194 Color Palettes · 74 Font Pairings · 141 UX Rules — DX STUDIO",
      desc: "Keywords, colors, CSS variables and copy-ready AI prompts for 89 UI styles — from Minimalism and Glassmorphism to AI-native. Plus 194 color palettes, 74 font pairings and 141 UX rules: search, filter and copy in one click. (ui-ux-pro-max-skill, MIT)"
    },
    ja: {
      title: "UIスタイル89種の辞典・カラーパレット194・タイポペア74・UXルール141 — DX STUDIO",
      desc: "Minimalism・Glassmorphism・BrutalismからAIネイティブまで、UIスタイル89種のキーワード・カラー・CSS変数・AIプロンプトを一か所に。カラーパレット194種、タイポペア74種、UXルール141種を検索・絞り込みしてワンクリックでコピー。(ui-ux-pro-max-skill, MIT)"
    },
    zh: {
      title: "89 种 UI 风格辞典 · 194 套配色 · 74 组字体搭配 · 141 条 UX 规则 — DX STUDIO",
      desc: "从 Minimalism、Glassmorphism、Brutalism 到 AI 原生，一站式收录 89 种 UI 风格的关键词、配色、CSS 变量与 AI 提示词。另有 194 套配色、74 组字体搭配、141 条 UX 规则，可搜索、筛选并一键复制。(ui-ux-pro-max-skill, MIT)"
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n, w) { n = String(n); while (n.length < w) n = "0" + n; return n; }
  function camelToKebab(k) { return k.replace(/([A-Z])/g, function (m) { return "-" + m.toLowerCase(); }); }

  /* ── prompt / CSS composers ─────────────────────────── */
  function styleCssText(s) {
    var lines = [
      "/* UI style #" + pad(s.no, 2) + " · " + s.name + " — Design System Variables",
      "   Source: nextlevelbuilder/ui-ux-pro-max-skill (MIT) · https://dxstudio.dev/styles/ui-styles/ */",
      ":root {"
    ];
    s.vars.forEach(function (v) { lines.push("  " + v.k + ": " + v.v + ";"); });
    lines.push("}");
    return lines.join("\n");
  }
  function stylePromptText(s) {
    var v = s.vars.map(function (x) { return x.k + ": " + x.v; }).join("; ");
    return 'You are designing a web interface in the "' + s.name + '" UI style.\n\n' +
      "Style: " + s.name + " (" + s.type + ")\n" +
      "Keywords: " + s.keywords + "\n" +
      "Primary colors: " + s.primary + "\n" +
      "Secondary colors: " + s.secondary + "\n" +
      "Effects & motion: " + s.effects + "\n" +
      "Design system variables: " + v + "\n" +
      "CSS techniques: " + s.cssKeywords + "\n" +
      "Best for: " + s.bestFor + "\n" +
      "Avoid: " + s.notFor + "\n\n" +
      "Rules:\n" +
      "- Apply this style consistently to layout, color, typography, motion and components.\n" +
      "- Keep normal-text contrast at least 4.5:1 and honor prefers-reduced-motion.\n" +
      "- Output production-ready HTML + CSS with no build step; no external libraries unless the style requires them.\n\n" +
      "Apply to: <describe your product, page or component, and the brand colors and labels to use>";
  }
  function paletteCssText(p) {
    var lines = [
      "/* UI palette #" + pad(p.no, 3) + " · " + p.name,
      "   Source: nextlevelbuilder/ui-ux-pro-max-skill (MIT) · https://dxstudio.dev/styles/ui-styles/ */",
      ":root {"
    ];
    p.tokens.forEach(function (t) { lines.push("  --color-" + camelToKebab(t.key) + ": " + t.hex + ";"); });
    lines.push("}");
    return lines.join("\n");
  }
  function palettePromptText(p) {
    var lines = ["You are applying a color palette to a " + p.name + " interface.", ""];
    p.tokens.forEach(function (t) { lines.push("- " + t.label + ": " + t.hex); });
    lines.push("- Notes: " + (p.notes || "—"), "",
      "Rules:",
      "- Use Primary for the main brand fill, Accent for the single most important action, Background/Foreground for page text, Card/Card Foreground for surfaces, Muted/Muted Foreground for secondary text, Border for dividers and Destructive for errors.",
      "- Verify every text/background pairing reaches at least 4.5:1 contrast; darken or lighten the token if it does not.",
      "- Define the palette once as CSS variables (--color-*) and reuse them everywhere. No extra colors outside this palette.",
      "", "Apply to: <describe your page or component>");
    return lines.join("\n");
  }
  function typoPromptText(t) {
    return 'Use this font pairing for a web interface: "' + t.name + '" (' + t.cat + ').\n\n' +
      "Heading font: " + t.head + "\n" +
      "Body font: " + t.body + "\n" +
      "Mood: " + t.mood + "\n" +
      "Best for: " + t.bestFor + "\n" +
      "Notes: " + (t.notes || "—") + "\n\n" +
      "CSS import: " + t.import + "\n" +
      "Tailwind: " + t.tailwind + "\n\n" +
      "Rules:\n" +
      "- Load only the weights listed in the import URL (no extra weights or italics).\n" +
      "- Headline scale: clamp() for 1440 and 390 px; body at least 16 px on phones.\n" +
      "- Fall back to system-ui while the web font loads (font-display: swap).\n\n" +
      "Apply to: <describe your page or component>";
  }
  function uxPromptText(u) {
    return "Follow this UX rule while building the interface.\n\n" +
      "Rule #" + pad(u.no, 3) + " — " + u.cat + " · " + u.issue + " (" + u.platform + ", severity: " + u.severity + ")\n" +
      u.desc + "\n\n" +
      "Do: " + u.good + "\n" +
      "Don't: " + u.dont + "\n\n" +
      "Good example:\n" + (u.goodCode || "—") + "\n\n" +
      "Bad example:\n" + (u.badCode || "—") + "\n\n" +
      "Fix any existing code that violates this rule and explain the change in one line.";
  }

  /* ── dialog builders ────────────────────────────────── */
  function swatchList(hexes, labels) {
    return '<ul class="tk-swatches">' + hexes.map(function (h, i) {
      var lb = labels && labels[i] ? labels[i] : "";
      return '<li><i style="background:' + esc(h) + '"></i><code>' + esc(h) + "</code>" + (lb ? '<span class="tk-meta">' + esc(lb) + "</span>" : "") + "</li>";
    }).join("") + "</ul>";
  }
  function kv(rows) {
    return '<dl class="tk-kv">' + rows.filter(function (r) { return r[1]; }).map(function (r) {
      return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>";
    }).join("") + "</dl>";
  }
  function copyBtn(kind, id, key, pri) {
    return '<button type="button" class="tk-btn' + (pri ? " tk-btn-pri" : "") + '" data-copy="' + kind + '" data-id="' + esc(id) + '" data-tk-key="' + key + '">' +
      window.tk.txt(key) + "</button>";
  }
  function closeBtn() {
    return '<button type="button" class="tk-btn tk-btn-ghost" data-close data-tk-key="close">' + window.tk.txt("close") + "</button>";
  }

  function openStyle(s) {
    var body =
      '<div class="tk-chips">' +
      '<span class="tk-chip is-accent">' + esc(s.type) + "</span>" +
      '<span class="tk-chip">' + esc(s.complexity) + "</span>" +
      '<span class="tk-chip">' + esc(s.preferredMode) + "</span>" +
      (s.status !== "active" ? '<span class="tk-chip is-warn">' + esc(s.status) + "</span>" : "") +
      "</div>" +
      swatchList(s.hexes, null) +
      kv([
        ["Keywords", s.keywords],
        ["Primary colors", s.primary],
        ["Secondary colors", s.secondary],
        ["Effects & motion", s.effects],
        ["Best for", s.bestFor],
        ["Do not use for", s.notFor],
        ["Light / Dark mode", (s.light ? "Light ✓ " : "") + (s.dark ? "Dark ✓" : "")],
        ["Performance", s.performance],
        ["Accessibility", s.accessibility],
        ["Mobile / Conversion", [s.mobile, s.conversion].filter(Boolean).join(" · ")],
        ["Framework", s.frameworks],
        ["Era / Origin", s.era],
        ["Aliases", s.aliases],
        ["Style ID", s.id]
      ]) +
      '<h3>AI prompt</h3><pre class="tk-code">' + esc(stylePromptText(s)) + "</pre>" +
      '<h3>CSS variables</h3><pre class="tk-code">' + esc(styleCssText(s)) + "</pre>" +
      (s.cssKeywords ? '<h3>CSS keywords</h3><p>' + esc(s.cssKeywords) + "</p>" : "") +
      (s.checklist ? '<h3>Implementation checklist</h3><p>' + esc(s.checklist) + "</p>" : "") +
      (s.promptKeywords ? '<h3>Source prompt keywords</h3><p class="tk-dim">' + esc(s.promptKeywords) + "</p>" : "");
    window.tk.openDialog({
      title: s.name,
      sub: "UI style #" + pad(s.no, 2) + " · " + s.type + " · ui-ux-pro-max-skill (MIT)",
      body: body,
      foot: copyBtn("stylePrompt", s.id, "copyPrompt", true) + copyBtn("styleCss", s.id, "copyCss") + closeBtn()
    });
  }

  function openPalette(p) {
    var body =
      swatchList(p.tokens.map(function (t) { return t.hex; }), p.tokens.map(function (t) { return t.label; })) +
      '<p class="tk-dim">' + esc(p.notes) + "</p>" +
      '<h3>CSS variables</h3><pre class="tk-code">' + esc(paletteCssText(p)) + "</pre>" +
      '<h3>AI prompt</h3><pre class="tk-code">' + esc(palettePromptText(p)) + "</pre>";
    window.tk.openDialog({
      title: p.name,
      sub: "Color palette #" + pad(p.no, 3) + " · ui-ux-pro-max-skill (MIT)",
      body: body,
      foot: copyBtn("palCss", p.id, "copyCss", true) + copyBtn("palPrompt", p.id, "copyPrompt") + closeBtn()
    });
  }

  function openTypo(t) {
    var body =
      '<div class="ty-preview"><em style="' + esc(t.headStyle) + '">' + esc(t.head) + ' — Design that speaks first.</em><span style="' + esc(t.bodyStyle) + '">' + esc(t.body) + " · The quick brown fox jumps over the lazy dog. 0123456789</span></div>" +
      kv([
        ["Category", t.cat],
        ["Heading font", t.head],
        ["Body font", t.body],
        ["Mood", t.mood],
        ["Best for", t.bestFor],
        ["Notes", t.notes]
      ]) +
      (t.url ? '<p><a href="' + esc(t.url) + '" target="_blank" rel="noopener nofollow">Google Fonts에서 보기 →</a></p>' : "") +
      '<h3>CSS Import</h3><pre class="tk-code">' + esc(t.import) + "</pre>" +
      '<h3>Tailwind Config</h3><pre class="tk-code">' + esc(t.tailwind) + "</pre>" +
      '<h3>AI prompt</h3><pre class="tk-code">' + esc(typoPromptText(t)) + "</pre>";
    window.tk.openDialog({
      title: t.name,
      sub: "Font pairing #" + pad(t.no, 2) + " · " + t.cat + " · ui-ux-pro-max-skill (MIT)",
      body: body,
      foot: copyBtn("tyPrompt", t.id, "copyPrompt", true) + copyBtn("tyCss", t.id, "copyCode") + closeBtn()
    });
  }

  function openUx(u) {
    var body =
      '<div class="tk-chips"><span class="tk-chip is-accent">' + esc(u.cat) + '</span><span class="tk-chip">' + esc(u.platform) + '</span><span class="tk-chip is-warn">' + esc(u.severity) + "</span></div>" +
      "<p>" + esc(u.desc) + "</p>" +
      '<div class="dlg-cols"><div><h3>Do</h3><p>' + esc(u.good) + '</p></div><div><h3>Don\'t</h3><p>' + esc(u.dont) + "</p></div></div>" +
      '<h3>Code example — Good</h3><pre class="tk-code">' + esc(u.goodCode || "—") + "</pre>" +
      '<h3>Code example — Bad</h3><pre class="tk-code">' + esc(u.badCode || "—") + "</pre>" +
      '<h3>AI prompt</h3><pre class="tk-code">' + esc(uxPromptText(u)) + "</pre>";
    window.tk.openDialog({
      title: u.issue,
      sub: "UX rule #" + pad(u.no, 3) + " · " + u.cat + " · ui-ux-pro-max-skill (MIT)",
      body: body,
      foot: copyBtn("uxPrompt", u.id, "copyPrompt", true) + closeBtn()
    });
  }

  /* ── copy map ───────────────────────────────────────── */
  var COPY = {
    stylePrompt: ["styles", function (x) { return stylePromptText(x); }, "copiedPrompt"],
    styleCss: ["styles", function (x) { return styleCssText(x); }, "copiedCss"],
    palCss: ["palettes", function (x) { return paletteCssText(x); }, "copiedCss"],
    palPrompt: ["palettes", function (x) { return palettePromptText(x); }, "copiedPrompt"],
    tyPrompt: ["typography", function (x) { return typoPromptText(x); }, "copiedPrompt"],
    tyCss: ["typography", function (x) { return x.import; }, "copiedCode"],
    uxPrompt: ["ux", function (x) { return uxPromptText(x); }, "copiedPrompt"]
  };

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-copy],[data-open]") : null;
    if (!t) return;
    var open = t.getAttribute("data-open");
    if (open) {
      var idO = t.getAttribute("data-id");
      if (open === "style") { var s = byId["styles:" + idO]; if (s) openStyle(s); }
      else if (open === "palette") { var p = byId["palettes:" + idO]; if (p) openPalette(p); }
      else if (open === "typo") { var ty = byId["typography:" + idO]; if (ty) openTypo(ty); }
      else if (open === "ux") { var u = byId["ux:" + idO]; if (u) openUx(u); }
      return;
    }
    var kind = t.getAttribute("data-copy");
    var id = t.getAttribute("data-id");
    var m = COPY[kind];
    if (!m) return;
    var item = byId[m[0] + ":" + id];
    if (!item) return;
    window.tk.copy(m[1](item), window.tk.txt(m[2]), t);
  });

  var filters = [];
  ["ui", "palette", "typo", "ux"].forEach(function (k) {
    var p = document.querySelector('.tk-panel[data-panel="' + k + '"]');
    var f = window.tk.bindFilter(p);
    if (f) filters.push(f);
  });
  window.tk.onLang(function (lang) {
    var m = META[lang] || META.ko;
    document.title = m.title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", m.desc);
    filters.forEach(function (f) { f.apply(); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-tk-key]"), function (el) {
      el.textContent = window.tk.txt(el.getAttribute("data-tk-key"));
    });
  });
})();
