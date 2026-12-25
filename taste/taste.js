/* DX STUDIO — Taste (/taste/)
   Tabs, search/filter (dx-toolkit.js), detail dialogs, one-click copy. Pure client-side, no network fonts or images. */
(function () {
  "use strict";
  var dataEl = document.getElementById("tasteData");
  if (!dataEl || !window.tk) return;
  var DATA = { styles: [], palettes: [], types: [], directions: [] };
  try { DATA = JSON.parse(dataEl.textContent); } catch (e) {}
  var byId = {};
  ["styles", "palettes", "types", "directions"].forEach(function (k) {
    (DATA[k] || []).forEach(function (x) { byId[k + ":" + x.id] = x; });
  });

  var META = {
    ko: {
      title: "Taste — 디자인 방향 76종 · 팔레트 64종 · 타이포 60종 — DX STUDIO",
      desc: "taste-skill 라이브러리에서 뽑은 디자인 방향 76종과 팔레트 64종, 타이포 60종, 방향 아이디어 78종. 순수 CSS 컬러 스와치와 타이포 미리보기로 탐색하고 AI 프롬프트와 CSS 변수를 1클릭으로 복사하세요. (Leonxlnx/taste-skill, MIT)"
    },
    en: {
      title: "Taste — 76 Design Directions · 64 Palettes · 60 Type Systems — DX STUDIO",
      desc: "76 design directions, 64 palettes, 60 type systems and 78 direction ideas from the taste-skill library. Explore them with pure-CSS swatches and type previews — no images — and copy the AI prompt or CSS variables in one click. (Leonxlnx/taste-skill, MIT)"
    },
    ja: {
      title: "Taste — デザイン方向76種・パレット64種・タイポ60種 — DX STUDIO",
      desc: "taste-skillライブラリから抽出したデザイン方向76種とパレット64種、タイポ60種、方向アイデア78種。画像なしの純粋なCSSスウォッチとタイポプレビューで探索し、AIプロンプトとCSS変数をワンクリックでコピー。(Leonxlnx/taste-skill, MIT)"
    },
    zh: {
      title: "Taste — 76 种设计方向 · 64 套配色 · 60 套字体系统 — DX STUDIO",
      desc: "来自 taste-skill 库的 76 种设计方向、64 套配色、60 套字体系统与 78 条方向创意。无需图片，用纯 CSS 色块与字体预览浏览，一键复制 AI 提示词与 CSS 变量。(Leonxlnx/taste-skill, MIT)"
    }
  };
  var CLASS_FONT = {
    serif: "Georgia, 'Times New Roman', serif",
    slab: "Rockwell, Georgia, serif",
    condensed: "'Arial Narrow', 'Roboto Condensed', sans-serif",
    rounded: "'Varela Round', 'Arial Rounded MT Bold', sans-serif",
    "mono-voice": "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    pixel: "'Courier New', ui-monospace, monospace",
    arcade: "'Courier New', ui-monospace, monospace",
    blackletter: "'Old English Text MT', Georgia, serif",
    hand: "'Segoe Script', cursive"
  };
  var FAMILY = {
    workspace: "Workspace", operations: "Operations", photographic: "Photographic", print: "Print", space: "Space",
    objects: "Objects", type: "Type", index: "Index", signal: "Signal", character: "Character"
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fontOf(cls) { return CLASS_FONT[cls] || "'Pretendard Variable', Pretendard, system-ui, sans-serif"; }
  function kv(rows) {
    return '<dl class="tk-kv">' + rows.filter(function (r) { return r[1]; }).map(function (r) {
      return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>";
    }).join("") + "</dl>";
  }
  function copyBtn(kind, id, key, pri) {
    return '<button type="button" class="tk-btn' + (pri ? " tk-btn-pri" : "") + '" data-copy="' + kind + '" data-id="' + esc(id) + '" data-tk-key="' + key + '">' + window.tk.txt(key) + "</button>";
  }
  function closeBtn() {
    return '<button type="button" class="tk-btn tk-btn-ghost" data-close data-tk-key="close">' + window.tk.txt("close") + "</button>";
  }
  function swatches(list) {
    return '<ul class="tk-swatches">' + list.map(function (x, i) {
      return '<li><i style="background:' + esc(x.hex) + '"></i><code>' + esc(x.hex) + "</code>" + (x.label ? '<span class="tk-meta">' + esc(x.label) + "</span>" : "") + "</li>";
    }).join("") + "</ul>";
  }

  /* ── prompt / CSS composers ─────────────────────────── */
  function stylePromptText(s) {
    var pv = s.pv;
    return 'Design a web page in the "' + s.id + '" direction (' + (FAMILY[s.family] || s.family) + ' family).\n\n' +
      "Hint: " + s.hint + "\n" +
      "Opening: " + s.opening + "\n" +
      "Turn: " + s.turn + "\n" +
      "Phone: " + s.phone + "\n" +
      "Structure: shape " + s.shape + " · nav " + s.nav + " · motion " + s.motion + "\n" +
      "Fits: " + s.kinds.join(", ") + "\n" +
      "Media: " + s.media.join(", ") + "\n" +
      "Use when: " + s.when.join(", ") + "\n" +
      'Sample palette "' + pv.name + '": bg ' + pv.bg + ', surface ' + pv.surface + ', ink ' + pv.ink + ', muted ' + pv.muted + ', accent ' + pv.accent + ', on-accent ' + pv.accentInk + "\n\n" +
      "Rules:\n" +
      "- Build the opening and the turn exactly as described; recompose for 390px following the phone note.\n" +
      "- Let one subject or typographic idea dominate; skip generic AI-looking UI (no card trios, eyebrows, badges or glow).\n" +
      "- Use one accent color for the primary action and links only; verify 4.5:1 contrast.\n" +
      "- Motion uses transform/opacity only and honors prefers-reduced-motion.\n\n" +
      "Apply to: <describe your product or page>\nReturn production-ready HTML + CSS.";
  }
  function paletteCssText(p) {
    var f0 = (p.fields && p.fields[0]) || { bg: p.surface, ink: p.ink };
    return [
      "/* Taste palette · " + p.name + " (" + p.id + ")",
      "   Source: Leonxlnx/taste-skill (MIT) · https://dxstudio.dev/taste/ */",
      ":root {",
      "  --bg: " + p.bg + ";",
      "  --surface: " + p.surface + ";",
      "  --ink: " + p.ink + ";",
      "  --muted: " + p.muted + ";",
      "  --accent: " + p.accent + ";",
      "  --accent-ink: " + p.accentInk + ";",
      "  --field-bg: " + f0.bg + ";",
      "  --field-ink: " + f0.ink + ";",
      "}"
    ].join("\n");
  }
  function palettePromptText(p) {
    return 'Use this color palette for a web interface: "' + p.name + '" (' + p.id + ").\n\n" +
      "Background: " + p.bg + " · Surface: " + p.surface + " · Ink: " + p.ink + " · Muted: " + p.muted + "\n" +
      "Accent: " + p.accent + " · On accent: " + p.accentInk + "\n" +
      "Tags: " + p.tags.join(", ") + " · Trades: " + p.trades.join(", ") + " · Fits: " + p.fits.join(", ") + "\n" +
      "Note: " + p.note + "\n\n" +
      "Rules:\n" +
      "- Use the page ground (bg) for reading and reserve the accent color for the primary action, links and focus only.\n" +
      "- Surfaces sit on bg; muted is for secondary text only. Verify every text pairing reaches 4.5:1 contrast.\n" +
      "- Define the palette once as CSS variables (--bg, --surface, --ink, --muted, --accent, --accent-ink) and add no extra colors.\n\n" +
      "Apply to: <describe your page or component>";
  }
  function typePromptText(t) {
    var d = t.display || {}, x = t.text || {}, m = t.mono || {};
    return 'Use this typography system for a web interface.\n\n' +
      "Display: " + (d.family || "") + " (weights " + (d.w || []).join("/") + ", tracking " + (d.tracking != null ? d.tracking : 0) + "em)\n" +
      "Text: " + (x.family || "") + " (weights " + (x.w || []).join("/") + ")\n" +
      "Mono: " + (m.family || "—") + "\n" +
      "Class: " + (t.class || "") + " · Mood: " + (t.moods || []).join(", ") + "\n" +
      "Suits: " + t.suits + "\n" +
      "Scale note: " + (t.scaleNote || "—") + "\n\n" +
      "Rules:\n" +
      "- Keep the tracking and weights above; headline scale with clamp() for 1440 and 390px, body at least 16px on phones.\n" +
      "- Load only the listed families/weights with font-display: swap and a system fallback.\n\n" +
      "Apply to: <describe your page or component>";
  }
  function directionPromptText(d) {
    return "Use this direction idea for the page's one signature move.\n\n" +
      "Kind: " + d.kind + " · " + d.shortId + "\n" +
      "Join: " + d.join + "\n" +
      "Idea: " + d.idea + "\n" +
      "Test: " + d.test + "\n" +
      "Cues: " + d.cues.slice(0, 12).join(", ") + "\n\n" +
      "Rules:\n" +
      "- Build one section around this move; show real content, never lorem ipsum.\n" +
      "- Make it work at 390px and with prefers-reduced-motion (static end state).\n\n" +
      "Apply to: <describe your product or page>";
  }

  /* ── dialogs ────────────────────────────────────────── */
  function openStyle(s) {
    var pv = s.pv;
    var preview =
      '<div class="ts-pv ts-dlg-pv" style="--pv-bg:' + esc(pv.bg) + ';--pv-surface:' + esc(pv.surface) + ';--pv-ink:' + esc(pv.ink) + ';--pv-muted:' + esc(pv.muted) + ';--pv-accent:' + esc(pv.accent) + ';--pv-accent-ink:' + esc(pv.accentInk) + '">' +
      '<div class="ts-pv-bar"><i></i><i></i><i></i><em>' + esc(s.nav) + '</em></div>' +
      '<div class="ts-pv-body"><b>' + esc(s.hint) + "</b><span>" + esc(s.opening) + '</span><i class="ts-pv-cta">Action</i></div>' +
      '<small>sample palette · ' + esc(pv.name) + "</small></div>";
    var body = preview +
      kv([
        ["Family", s.family], ["Fits", s.kinds.join(", ")], ["Media", s.media.join(", ")],
        ["Use when", s.when.join(", ")], ["Hint", s.hint], ["Opening", s.opening],
        ["Turn", s.turn], ["Phone", s.phone],
        ["Structure", "shape " + s.shape + " · nav " + s.nav + " · motion " + s.motion],
        ["Sample palette", pv.name + " — bg " + pv.bg + ", surface " + pv.surface + ", ink " + pv.ink + ", muted " + pv.muted + ", accent " + pv.accent + ", on accent " + pv.accentInk]
      ]) +
      '<h3>AI prompt</h3><pre class="tk-code">' + esc(stylePromptText(s)) + "</pre>";
    window.tk.openDialog({
      title: s.id, sub: (FAMILY[s.family] || s.family) + " · taste-skill (MIT)",
      body: body,
      foot: copyBtn("stPrompt", s.id, "copyPrompt", true) + closeBtn()
    });
  }
  function openPalette(p) {
    var f0 = (p.fields && p.fields[0]) || { bg: p.surface, ink: p.ink };
    var sw = [
      { label: "Background", hex: p.bg }, { label: "Surface", hex: p.surface }, { label: "Ink", hex: p.ink },
      { label: "Muted", hex: p.muted }, { label: "Accent", hex: p.accent }, { label: "On accent", hex: p.accentInk },
      { label: "Field bg", hex: f0.bg }, { label: "Field ink", hex: f0.ink }
    ];
    var body = swatches(sw) +
      '<p class="tk-dim">' + esc(p.note) + "</p>" +
      kv([["Tags", p.tags.join(", ")], ["Trades", p.trades.join(", ")], ["Fits", p.fits.join(", ")], ["Seen in", (p.seenIn || []).join(", ")]]) +
      '<h3>CSS variables</h3><pre class="tk-code">' + esc(paletteCssText(p)) + "</pre>" +
      '<h3>AI prompt</h3><pre class="tk-code">' + esc(palettePromptText(p)) + "</pre>";
    window.tk.openDialog({
      title: p.name, sub: p.id + " · taste-skill (MIT)",
      body: body,
      foot: copyBtn("paCss", p.id, "copyCss", true) + copyBtn("paPrompt", p.id, "copyPrompt") + closeBtn()
    });
  }
  function openType(t) {
    var d = t.display || {}, x = t.text || {}, m = t.mono || {};
    var ff = fontOf(t.class);
    var preview = '<div class="tt-pv"><em style="font-family:' + esc(ff) + ";font-weight:" + esc((d.w || [600])[d.w ? d.w.length - 1 : 0] || 600) + ";letter-spacing:" + esc(d.tracking != null ? d.tracking : 0) + 'em">Aa</em><div><b style="font-family:' + esc(ff) + '">' + esc(d.family || "") + '</b><span style="font-family:' + esc(ff) + '">The quick brown fox — 0123456789</span><small>' + esc(x.family || "") + " · " + esc(m.family || "—") + "</small></div></div>";
    var body = preview +
      kv([
        ["Class", t.class], ["Display", (d.family || "") + " · weights " + (d.w || []).join("/") + " · tracking " + (d.tracking != null ? d.tracking : 0) + "em"],
        ["Text", (x.family || "") + " · weights " + (x.w || []).join("/")],
        ["Mono", m.family || "—"], ["Moods", (t.moods || []).join(", ")], ["Kinds", Object.keys(t.kinds || {}).join(", ")],
        ["Suits", t.suits], ["Scale note", t.scaleNote || "—"], ["Place", t.place || "—"]
      ]) +
      '<h3>AI prompt</h3><pre class="tk-code">' + esc(typePromptText(t)) + "</pre>";
    window.tk.openDialog({
      title: d.family || t.id, sub: t.class + " · taste-skill (MIT)",
      body: body,
      foot: copyBtn("tyPrompt", t.id, "copyPrompt", true) + closeBtn()
    });
  }
  function openDirection(d) {
    var body = kv([["Kind", d.kind], ["Join", d.join], ["Idea", d.idea], ["Test", d.test]]) +
      '<div class="tk-chips">' + d.cues.map(function (c) { return '<span class="tk-chip">' + esc(c) + "</span>"; }).join("") + "</div>" +
      '<h3>AI prompt</h3><pre class="tk-code">' + esc(directionPromptText(d)) + "</pre>";
    window.tk.openDialog({
      title: d.join, sub: d.kind + " · " + d.shortId + " · taste-skill (MIT)",
      body: body,
      foot: copyBtn("diPrompt", d.id, "copyPrompt", true) + closeBtn()
    });
  }

  var COPY = {
    stPrompt: ["styles", stylePromptText, "copiedPrompt"],
    paPrompt: ["palettes", palettePromptText, "copiedPrompt"],
    paCss: ["palettes", paletteCssText, "copiedCss"],
    tyPrompt: ["types", typePromptText, "copiedPrompt"],
    diPrompt: ["directions", directionPromptText, "copiedPrompt"]
  };

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-copy],[data-open]") : null;
    if (!t) return;
    var open = t.getAttribute("data-open");
    if (open) {
      var idO = t.getAttribute("data-id");
      if (open === "style") { var s = byId["styles:" + idO]; if (s) openStyle(s); }
      else if (open === "palette") { var p = byId["palettes:" + idO]; if (p) openPalette(p); }
      else if (open === "type") { var ty = byId["types:" + idO]; if (ty) openType(ty); }
      else if (open === "direction") { var d = byId["directions:" + idO]; if (d) openDirection(d); }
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
  ["styles", "palettes", "type", "directions"].forEach(function (k) {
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
