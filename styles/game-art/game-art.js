/* DX STUDIO — Game Art Styles 20 (/styles/game-art/)
   Search + genre filter, detail dialog (large image, 5-color HEX copy, English style prompt copy), 4 languages.
   "© 2026 DX Studio — Images non-redistributable · Style prompt text free to use with attribution" */
(function () {
  "use strict";
  var dataEl = document.getElementById("gaData");
  if (!dataEl || !window.tk) return;
  var DATA = { styles: [], genres: {} };
  try { DATA = JSON.parse(dataEl.textContent); } catch (e) {}
  var GEN = DATA.genres || {};
  var bySlug = {};
  (DATA.styles || []).forEach(function (s) { bySlug[s.slug] = s; });
  var LANGS = ["ko", "en", "ja", "zh"];

  var META = {
    ko: {
      title: "게임 아트 스타일 20종 — 게임 일러스트·5색 팔레트·복사용 영문 프롬프트 | DX STUDIO",
      desc: "인디 게임 미학 20종을 1024×1024 일러스트로 정리한 게임 아트 스타일 레퍼런스. 픽셀 아트·수채화 동화·셀셰이딩·로폴리·복셀·사이버펑크·다크 판타지·스테인드글라스까지 — 각 스타일의 5색 컬러 팔레트(HEX)와 복사용 영문 스타일 프롬프트를 원클릭으로 복사하세요. 이미지 © 2026 DX Studio (무단 재배포 금지)."
    },
    en: {
      title: "20 Game Art Styles — Indie Game Art Illustrations, Palettes & Copy-Ready Prompts | DX STUDIO",
      desc: "20 indie-game art styles as 1024×1024 illustrations — pixel art, watercolor storybook, cel-shaded anime, low-poly, voxel, cyberpunk, dark fantasy, stained glass and more. Copy each style's 5-color palette (HEX) and English style prompt in one click. Images © 2026 DX Studio (non-redistributable)."
    },
    ja: {
      title: "ゲームアートスタイル20種 — インディーゲームのイラスト・5色パレット・コピー用プロンプト | DX STUDIO",
      desc: "インディーゲームの美学20種を1024×1024のイラストでまとめたゲームアートスタイル辞典。ピクセルアート・水彩絵本・セルシェーディング・ローポリ・ボクセル・サイバーパンク・ダークファンタジー・ステンドグラスまで、5色カラーパレット（HEX）とコピー用の英語スタイルプロンプトをワンクリックで。画像 © 2026 DX Studio（無断再配布禁止）。"
    },
    zh: {
      title: "20 种游戏美术风格 — 游戏插画、5 色配色与可复制提示词 | DX STUDIO",
      desc: "用 1024×1024 插画整理的 20 种独立游戏美术风格——像素艺术、水彩绘本、赛璐璐、低多边形、体素、赛博朋克、黑暗奇幻、彩色玻璃等。一键复制每款风格的 5 色配色（HEX）与英文风格提示词。图片 © 2026 DX Studio（禁止未授权再分发）。"
    }
  };

  var STR = {
    ko: {
      count: "{n} / 20종 표시 중", card_copy: "스타일 프롬프트 복사", card_big: "크게 보기",
      pal_aria: "{hex} 복사", dlg_pal: "컬러 팔레트 5색 — 탭하면 HEX 복사", dlg_prompt: "스타일 프롬프트 (English)",
      dlg_pal_copy: "5색 HEX 복사", dlg_pal_copied: "5색 HEX를 복사했습니다 ✓",
      dlg_prompt_copied: "스타일 프롬프트를 복사했습니다 ✓", dlg_hex_copied: "복사했습니다 ✓ · {hex}",
      dlg_close: "닫기", dlg_sub: "Game Art #{no} · {slug}"
    },
    en: {
      count: "{n} of 20 styles", card_copy: "Copy style prompt", card_big: "View large",
      pal_aria: "Copy {hex}", dlg_pal: "5-color palette — tap a swatch to copy HEX", dlg_prompt: "Style prompt (English)",
      dlg_pal_copy: "Copy 5 HEX", dlg_pal_copied: "5 HEX values copied ✓",
      dlg_prompt_copied: "Style prompt copied ✓", dlg_hex_copied: "Copied ✓ · {hex}",
      dlg_close: "Close", dlg_sub: "Game Art #{no} · {slug}"
    },
    ja: {
      count: "{n} / 20件を表示", card_copy: "スタイルプロンプトをコピー", card_big: "大きく見る",
      pal_aria: "{hex} をコピー", dlg_pal: "カラーパレット5色 — タップでHEXをコピー", dlg_prompt: "スタイルプロンプト（English）",
      dlg_pal_copy: "5色HEXをコピー", dlg_pal_copied: "5色のHEXをコピーしました ✓",
      dlg_prompt_copied: "スタイルプロンプトをコピーしました ✓", dlg_hex_copied: "コピーしました ✓ · {hex}",
      dlg_close: "閉じる", dlg_sub: "Game Art #{no} · {slug}"
    },
    zh: {
      count: "显示 {n} / 20 种", card_copy: "复制风格提示词", card_big: "查看大图",
      pal_aria: "复制 {hex}", dlg_pal: "5 色配色 — 点击色块复制 HEX", dlg_prompt: "风格提示词（English）",
      dlg_pal_copy: "复制 5 色 HEX", dlg_pal_copied: "已复制 5 个 HEX ✓",
      dlg_prompt_copied: "已复制风格提示词 ✓", dlg_hex_copied: "已复制 ✓ · {hex}",
      dlg_close: "关闭", dlg_sub: "Game Art #{no} · {slug}"
    }
  };

  function lang() { return window.tk.lang || "ko"; }
  function t(key, vars) {
    var l = lang();
    var s = (STR[l] && STR[l][key]) || STR.ko[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace("{" + k + "}", vars[k]); });
    return s;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad2(n) { n = String(n); return n.length < 2 ? "0" + n : n; }

  /* ── dialog ─────────────────────────────────────────── */
  function swBtn(hex) {
    return '<button type="button" class="ga-sw" data-hex="' + esc(hex) + '" style="--c:' + esc(hex) + '" title="' + esc(hex) +
      '" aria-label="' + esc(t("pal_aria", { hex: hex })) + '"><i aria-hidden="true"></i><code>' + esc(hex) + "</code></button>";
  }
  function openItem(s) {
    if (!s) return;
    var l = lang(), li = LANGS.indexOf(l); if (li < 0) li = 1;
    var name = s.name[l] || s.name.en;
    var line = s.line[l] || s.line.en;
    var genres = s.genres.map(function (g) {
      var gl = GEN[g] || [g, g, g, g];
      return '<span class="tk-chip">' + esc(gl[li] || gl[1]) + "</span>";
    }).join("");
    var body =
      '<div class="ga-dlg">' +
      '<figure class="ga-big"><img src="' + esc(s.image) + '" alt="' + esc(s.name.ko + " — " + s.name.en + " · © 2026 DX Studio") +
      '" width="' + s.width + '" height="' + s.height + '"><figcaption>© 2026 DX Studio · Images non-redistributable</figcaption></figure>' +
      '<div class="ga-dlg-info">' +
      "<p>" + esc(line) + "</p>" +
      '<div class="tk-chips">' + genres + "</div>" +
      "<h3>" + esc(t("dlg_pal")) + "</h3>" +
      '<div class="ga-dlg-pal">' + s.palette.map(swBtn).join("") + "</div>" +
      "<h3>" + esc(t("dlg_prompt")) + "</h3>" +
      '<pre class="tk-code">' + esc(s.prompt) + "</pre>" +
      '<p class="ga-dlg-lic">© 2026 DX Studio — Images non-redistributable (무단 재배포 금지) · Style prompt text free to use with attribution</p>' +
      "</div></div>";
    var foot =
      '<button type="button" class="tk-btn tk-btn-pri" data-copy="prompt" data-id="' + esc(s.slug) + '">' + esc(t("card_copy")) + "</button>" +
      '<button type="button" class="tk-btn tk-btn-ghost" data-copy="palette" data-id="' + esc(s.slug) + '">' + esc(t("dlg_pal_copy")) + "</button>" +
      '<button type="button" class="tk-btn tk-btn-ghost" data-close>' + esc(t("dlg_close")) + "</button>";
    window.tk.openDialog({
      title: name,
      sub: t("dlg_sub", { no: pad2(s.no), slug: s.slug }),
      body: body, foot: foot
    });
  }

  /* ── filter + search ────────────────────────────────── */
  var grid = document.querySelector("[data-ga-grid]");
  var searchEl = document.querySelector("[data-ga-search]");
  var filtersEl = document.querySelector("[data-ga-filters]");
  var countEl = document.querySelector("[data-ga-count]");
  var resetBtn = document.querySelector(".tk-resultbar [data-ga-reset]");
  var emptyEl = document.querySelector("[data-ga-empty]");
  var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll(".ga-card")) : [];
  var state = { genre: "all", q: "" };

  function apply() {
    var tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var shown = 0;
    cards.forEach(function (card) {
      var g = " " + (card.getAttribute("data-genres") || "") + " ";
      var ok = state.genre === "all" || g.indexOf(" " + state.genre + " ") !== -1;
      if (ok && tokens.length) {
        var hay = card.getAttribute("data-search") || "";
        for (var i = 0; i < tokens.length; i++) { if (hay.indexOf(tokens[i]) === -1) { ok = false; break; } }
      }
      card.hidden = !ok;
      if (ok) shown++;
    });
    if (countEl) {
      var tpl = countEl.getAttribute("data-count-" + lang()) || countEl.getAttribute("data-count-ko") || "{n}";
      countEl.textContent = tpl.replace("{n}", shown);
    }
    var dirty = state.genre !== "all" || state.q.trim() !== "";
    if (resetBtn) resetBtn.hidden = !dirty;
    if (emptyEl) emptyEl.hidden = shown > 0;
  }
  function reset() {
    state.genre = "all"; state.q = "";
    if (searchEl) searchEl.value = "";
    if (filtersEl) Array.prototype.forEach.call(filtersEl.querySelectorAll("[data-ga-filter]"), function (b) {
      var on = b.getAttribute("data-ga-filter") === "all";
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    apply();
  }
  var searchTimer = null;
  if (searchEl) searchEl.addEventListener("input", function () {
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { state.q = searchEl.value || ""; apply(); }, 80);
  });

  /* ── delegated clicks ───────────────────────────────── */
  document.addEventListener("click", function (e) {
    var tgt = e.target.closest ? e.target.closest("[data-ga-filter],[data-ga-reset],[data-hex],[data-open],[data-copy]") : null;
    if (!tgt) return;
    if (tgt.hasAttribute("data-ga-filter")) {
      state.genre = tgt.getAttribute("data-ga-filter") || "all";
      Array.prototype.forEach.call(filtersEl.querySelectorAll("[data-ga-filter]"), function (x) {
        var on = x === tgt;
        x.classList.toggle("is-on", on);
        x.setAttribute("aria-pressed", on ? "true" : "false");
      });
      apply();
      return;
    }
    if (tgt.hasAttribute("data-ga-reset")) { reset(); return; }
    if (tgt.hasAttribute("data-hex")) {
      var hex = tgt.getAttribute("data-hex");
      window.tk.copy(hex, t("dlg_hex_copied", { hex: hex }), tgt);
      return;
    }
    if (tgt.getAttribute("data-open") === "ga") {
      openItem(bySlug[tgt.getAttribute("data-id")]);
      return;
    }
    var kind = tgt.getAttribute("data-copy");
    if (kind === "prompt" || kind === "palette") {
      var item = bySlug[tgt.getAttribute("data-id")];
      if (!item) return;
      if (kind === "prompt") window.tk.copy(item.prompt, t("dlg_prompt_copied"), tgt);
      else window.tk.copy(item.palette.join("\n"), t("dlg_pal_copied"), tgt);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.activeElement === searchEl && searchEl.value) {
      searchEl.value = ""; state.q = ""; apply();
    }
  });

  /* ── language ───────────────────────────────────────── */
  window.tk.onLang(function (l) {
    var m = META[l] || META.ko;
    document.title = m.title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", m.desc);
    apply();
  });

  apply();
})();
