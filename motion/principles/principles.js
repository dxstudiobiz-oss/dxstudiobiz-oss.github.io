/* DX STUDIO — Motion Principles (/motion/principles/)
   Tabs, search/filter (dx-toolkit.js), principle source dialog (fetches SKILL.md), recipe dialog, copy. */
(function () {
  "use strict";
  var dataEl = document.getElementById("prData");
  if (!dataEl || !window.tk) return;
  var DATA = { principles: [], recipes: [], specs: [] };
  try { DATA = JSON.parse(dataEl.textContent); } catch (e) {}
  var P = {}, R = {}, SP = {};
  DATA.principles.forEach(function (x) { P[x.id] = x; });
  DATA.recipes.forEach(function (x) { R[x.id] = x; });
  DATA.specs.forEach(function (x) { SP[x.id] = x; });

  var META = {
    ko: {
      title: "UI 모션 원칙 23종 · 모션 레시피 20종 — Emil Kowalski · DX STUDIO",
      desc: "Emil Kowalski의 오픈소스 모션 스킬 23개에서 뽑은 모션 원칙과 바로 쓰는 모션 레시피 20종. 이징 cubic-bezier(0.23, 1, 0.32, 1), 지속시간 100–500ms, 스프링(duration 0.5·bounce 0.2), 인터럽트 기준을 한눈에 보고 AI 프롬프트와 GSAP 코드를 1클릭으로 복사하세요. (emilkowalski/skills · ui-ux-pro-max-skill, MIT)"
    },
    en: {
      title: "23 UI Motion Principles · 20 Motion Recipes — Emil Kowalski · DX STUDIO",
      desc: "23 motion principles distilled from Emil Kowalski's open-source skills plus 20 ready-to-apply motion recipes. See easing cubic-bezier(0.23, 1, 0.32, 1), duration budgets 100–500ms, spring { duration: 0.5, bounce: 0.2 } and interrupt rules at a glance, then copy the AI prompt or GSAP code in one click. (emilkowalski/skills · ui-ux-pro-max-skill, MIT)"
    },
    ja: {
      title: "UIモーション原則23種・モーションレシピ20種 — Emil Kowalski · DX STUDIO",
      desc: "Emil Kowalskiのオープンソース・スキル23個から抽出したモーション原則と、すぐ使えるモーションレシピ20種。イージング cubic-bezier(0.23, 1, 0.32, 1)、時間 100–500ms、スプリング（duration 0.5・bounce 0.2）、割り込みの基準を一目で確認し、AIプロンプトとGSAPコードをワンクリックでコピー。(emilkowalski/skills · ui-ux-pro-max-skill, MIT)"
    },
    zh: {
      title: "23 条 UI 动效原则 · 20 套动效配方 — Emil Kowalski · DX STUDIO",
      desc: "从 Emil Kowalski 的 23 个开源技能中提炼的动效原则，外加 20 套即取即用的动效配方。一览缓动 cubic-bezier(0.23, 1, 0.32, 1)、时长 100–500ms、弹簧 { duration: 0.5, bounce: 0.2 } 与打断标准，一键复制 AI 提示词或 GSAP 代码。(emilkowalski/skills · ui-ux-pro-max-skill, MIT)"
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n, w) { n = String(n); while (n.length < w) n = "0" + n; return n; }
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

  function openPrinciple(p) {
    var body =
      '<div class="tk-chips"><span class="tk-chip is-accent">' + esc(p.ko) + '</span><code class="pr-skill">/' + esc(p.id) + "</code></div>" +
      "<p>" + esc(p.desc) + "</p>" +
      '<ul class="pr-rules">' + p.rules.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul>" +
      '<h3>원문 SKILL.md <span class="tk-meta">(영문 원문)</span></h3>' +
      '<pre class="tk-code pr-md" id="prMd">불러오는 중…</pre>' +
      '<p class="pr-dlg-note">출처: emilkowalski/skills · <code>' + esc(p.md) + "</code> · MIT License © 2026 Emil Kowalski</p>" +
      '<h3>AI prompt</h3><pre class="tk-code">' + esc(p.prompt) + "</pre>";
    window.tk.openDialog({
      title: p.ko + " — " + p.en,
      sub: "/" + p.id + " · Emil Kowalski · MIT",
      body: body,
      foot: copyBtn("prPrompt", p.id, "copyPrompt", true) +
        '<a class="tk-btn" href="' + esc(p.md) + '" target="_blank" rel="noopener">SKILL.md ↗</a>' + closeBtn()
    });
    var mdEl = document.getElementById("prMd");
    fetch(p.md).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.text();
    }).then(function (t) {
      if (mdEl && document.body.contains(mdEl)) mdEl.textContent = t;
    }).catch(function () {
      if (mdEl) mdEl.textContent = "원문을 불러오지 못했습니다. 위의 SKILL.md 링크로 열어 보세요.";
    });
  }

  function openRecipe(r) {
    var body =
      '<div class="tk-chips"><span class="tk-chip is-accent">' + esc(r.cat) + '</span><span class="tk-chip">' + esc(r.tier) + '</span><span class="tk-chip">' + esc(r.trigger) + "</span></div>" +
      kv([
        ["Duration", r.duration],
        ["Easing", r.easing],
        ["Trigger", r.trigger],
        ["Keywords", r.keywords],
        ["Do", r.do],
        ["Don't", r.dont],
        ["Framework notes", r.framework],
        ["Performance", r.perf]
      ]) +
      '<h3>GSAP snippet</h3><pre class="tk-code">' + esc(r.code) + "</pre>" +
      '<h3>AI prompt</h3><pre class="tk-code">' + esc(r.prompt) + "</pre>";
    window.tk.openDialog({
      title: r.cat + " · #" + pad(r.no, 2),
      sub: r.tier + " · " + r.duration + " · " + r.easing + " · ui-ux-pro-max-skill (MIT)",
      body: body,
      foot: copyBtn("rcCode", r.id, "copyCode", true) + copyBtn("rcPrompt", r.id, "copyPrompt") + closeBtn()
    });
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-copy],[data-open]") : null;
    if (!t) return;
    var open = t.getAttribute("data-open");
    if (open) {
      var idO = t.getAttribute("data-id");
      if (open === "principle") { if (P[idO]) openPrinciple(P[idO]); }
      else if (open === "recipe") { if (R[idO]) openRecipe(R[idO]); }
      return;
    }
    var kind = t.getAttribute("data-copy");
    var id = t.getAttribute("data-id");
    if (kind === "spec") {
      if (SP[id]) window.tk.copy(SP[id].code, window.tk.txt("copiedCode"), t);
      return;
    }
    if (kind === "prPrompt" && P[id]) window.tk.copy(P[id].prompt, window.tk.txt("copiedPrompt"), t);
    else if (kind === "rcPrompt" && R[id]) window.tk.copy(R[id].prompt, window.tk.txt("copiedPrompt"), t);
    else if (kind === "rcCode" && R[id]) window.tk.copy(R[id].code, window.tk.txt("copiedCode"), t);
  });

  var filters = [];
  ["principles", "recipes"].forEach(function (k) {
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
