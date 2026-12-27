/* Gemini DemoLab skills — /agents/gemini-demolab/ — google-gemini/demolab (Apache-2.0), 4 SKILL.md originals.
   Vanilla JS on top of /assets/dx-toolkit.js (window.tk). Copy → "복사" becomes "복사됨" for 1.6s. */
(function () {
  "use strict";

  var DATA = null;
  var LANGS = ["ko", "en", "ja", "zh"];

  var STR = {
    ko: {
      done: "복사됨", copied: "복사했습니다 ✓", copiedBody: "SKILL.md 원문을 복사했습니다 ✓",
      flowHead: "구조", flowHeadNote: "이렇게 흘러갑니다",
      fSkill: "스킬 이름", fLicense: "라이선스", fFile: "원본 파일 (업스트림)", fChar: "글자 수", fChars: "자",
      repoFile: "업스트림 원본 파일 ↗", license: "Apache-2.0 라이선스 원문 ↗", upstream: "저장소 ↗",
      loading: "원문을 불러오는 중입니다…", loadErr: "원문을 불러오지 못했습니다. 업스트림 링크로 확인해 주세요.",
      dlgSub: "Apache-2.0 · SKILL.md 원문",
      copyBody: "원문 복사"
    },
    en: {
      done: "Copied ✓", copied: "Copied ✓", copiedBody: "SKILL.md original copied ✓",
      flowHead: "Structure", flowHeadNote: "how it flows",
      fSkill: "Skill", fLicense: "License", fFile: "Original file (upstream)", fChar: "Characters", fChars: "chars",
      repoFile: "Upstream original file ↗", license: "Apache-2.0 license text ↗", upstream: "Repository ↗",
      loading: "Loading the original…", loadErr: "Could not load the original. Open the upstream link instead.",
      dlgSub: "Apache-2.0 · SKILL.md original",
      copyBody: "Copy original"
    },
    ja: {
      done: "コピー済み ✓", copied: "コピーしました ✓", copiedBody: "SKILL.md 原文をコピーしました ✓",
      flowHead: "構成", flowHeadNote: "この順で進みます",
      fSkill: "スキル名", fLicense: "ライセンス", fFile: "原文ファイル（上流）", fChar: "文字数", fChars: "字",
      repoFile: "上流の原文ファイル ↗", license: "Apache-2.0 ライセンス全文 ↗", upstream: "リポジトリ ↗",
      loading: "原文を読み込み中…", loadErr: "原文を読み込めませんでした。上流リンクから確認してください。",
      dlgSub: "Apache-2.0 · SKILL.md 原文",
      copyBody: "原文をコピー"
    },
    zh: {
      done: "已复制 ✓", copied: "已复制 ✓", copiedBody: "已复制 SKILL.md 原文 ✓",
      flowHead: "结构", flowHeadNote: "大致流程",
      fSkill: "技能名", fLicense: "许可", fFile: "原文文件（上游）", fChar: "字数", fChars: "字",
      repoFile: "上游原文文件 ↗", license: "Apache-2.0 许可全文 ↗", upstream: "仓库 ↗",
      loading: "正在加载原文…", loadErr: "无法加载原文，请打开上游链接查看。",
      dlgSub: "Apache-2.0 · SKILL.md 原文",
      copyBody: "复制原文"
    }
  };

  function L() { return (window.tk && window.tk.lang) || "ko"; }
  function T(k) {
    var t = STR[L()] || STR.ko;
    return t[k] != null ? t[k] : (STR.ko[k] != null ? STR.ko[k] : k);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(n) { return Number(n || 0).toLocaleString("en-US"); }

  /* ── copy → "복사" becomes "복사됨" (all 4 language attrs swapped, then restored) ── */
  var swaps = [];
  function restoreSwaps() {
    var lang = L();
    swaps.forEach(function (s) {
      clearTimeout(s.timer);
      LANGS.forEach(function (l) {
        if (s.orig[l] == null) s.btn.removeAttribute("data-" + l);
        else s.btn.setAttribute("data-" + l, s.orig[l]);
      });
      if (document.body.contains(s.btn)) s.btn.textContent = s.orig[lang] != null ? s.orig[lang] : (s.orig.ko || s.orig.en || "");
    });
    swaps = [];
  }
  function swapLabel(btn) {
    if (!btn) return;
    var lang = L();
    var orig = {};
    var done = {};
    LANGS.forEach(function (l) {
      orig[l] = btn.getAttribute("data-" + l);
      done[l] = btn.getAttribute("data-done-" + l) || T("done");
    });
    // clear any previous timer for this button
    swaps.forEach(function (s) { if (s.btn === btn) clearTimeout(s.timer); });
    LANGS.forEach(function (l) { btn.setAttribute("data-" + l, done[l]); });
    btn.textContent = done[lang] || done.ko;
    var rec = { btn: btn, orig: orig, timer: null };
    rec.timer = setTimeout(function () {
      LANGS.forEach(function (l) {
        if (orig[l] == null) btn.removeAttribute("data-" + l);
        else btn.setAttribute("data-" + l, orig[l]);
      });
      btn.textContent = orig[L()] != null ? orig[L()] : (orig.ko || orig.en || "");
      swaps = swaps.filter(function (s) { return s !== rec; });
    }, 1600);
    swaps = swaps.filter(function (s) { return s.btn !== btn; });
    swaps.push(rec);
  }
  function copyText(text, btn, okMsg) {
    if (window.tk) window.tk.copy(text, okMsg || T("copied"), btn);
    swapLabel(btn);
  }
  function textFor(btn, attr) {
    var lang = L();
    return btn.getAttribute(attr + "-" + lang) || btn.getAttribute(attr + "-ko") || btn.getAttribute(attr + "-en") || btn.getAttribute(attr) || "";
  }

  /* ── dialog: SKILL.md 원문 ── */
  function findItem(id) {
    if (!DATA) return null;
    for (var i = 0; i < DATA.items.length; i++) if (DATA.items[i].id === id) return DATA.items[i];
    return null;
  }
  function openItem(id) {
    if (!window.tk) return;
    var it = findItem(id);
    var btn = document.querySelector('[data-open="' + id + '"]');
    var title = btn ? (btn.getAttribute("data-title-" + L()) || btn.getAttribute("data-title-ko") || it && it.name || id) : (it ? it.name : id);
    var up = it ? it.upstream : ("https://github.com/google-gemini/demolab/blob/main/skills/" + id + "/SKILL.md");
    if (!it) {
      window.tk.openDialog({
        title: title, sub: T("dlgSub"),
        body: '<p class="tk-dim">' + esc(T("loading")) + '</p>',
        foot: '<a class="tk-btn tk-btn-ghost" href="' + esc(up) + '" target="_blank" rel="noopener nofollow">' + esc(T("repoFile")) + "</a>"
      });
      return;
    }
    var ko = (L() === "ko" && it.ko) ? '<p class="gd-dlg-ko" lang="ko">' + esc(it.ko) + "</p>" : "";
    var body = ko +
      '<dl class="tk-kv">' +
        "<dt>" + esc(T("fSkill")) + "</dt><dd><code>" + esc(it.name) + "</code></dd>" +
        "<dt>" + esc(T("fLicense")) + "</dt><dd>Apache-2.0 · © Google LLC</dd>" +
        "<dt>" + esc(T("fFile")) + '</dt><dd><a href="' + esc(it.upstream) + '" target="_blank" rel="noopener nofollow">skills/' + esc(it.name) + "/SKILL.md</a></dd>" +
        "<dt>" + esc(T("fChar")) + "</dt><dd>" + fmt(it.bytes) + " " + esc(T("fChars")) + "</dd>" +
      "</dl>" +
      '<div class="gd-code-head"><span class="tk-code-label">SKILL.md</span>' +
        '<button type="button" class="tk-btn" data-copybody="' + esc(it.id) + '" data-ko="원문 복사" data-en="Copy original" data-ja="原文をコピー" data-zh="复制原文" data-done-ko="복사됨" data-done-en="Copied ✓" data-done-ja="コピー済み ✓" data-done-zh="已复制 ✓">' + esc(T("copyBody")) + "</button></div>" +
      '<pre class="tk-code">' + esc(it.body) + "</pre>";
    var foot = '<a class="tk-btn tk-btn-ghost" href="' + esc(it.upstream) + '" target="_blank" rel="noopener nofollow">' + esc(T("repoFile")) + "</a>" +
      '<a class="tk-btn tk-btn-ghost" href="' + esc(DATA.source.licenseUrl) + '" target="_blank" rel="noopener nofollow">' + esc(T("license")) + "</a>";
    window.tk.openDialog({ title: it.name, sub: T("dlgSub"), body: body, foot: foot });
  }

  /* ── clicks ── */
  document.addEventListener("click", function (e) {
    if (!e.target || !e.target.closest) return;
    var o = e.target.closest("[data-open]");
    if (o) { openItem(o.getAttribute("data-open")); return; }
    var cb = e.target.closest("[data-copybody]");
    if (cb) {
      var it = findItem(cb.getAttribute("data-copybody"));
      if (it) copyText(it.body, cb, T("copiedBody"));
      return;
    }
    var ct = e.target.closest("[data-copytext]");
    if (ct) {
      var text = textFor(ct, "data-copytext");
      if (text) copyText(text, ct, T("copied"));
      return;
    }
  });

  function load() {
    fetch("data/skills.json?v=20261227a").then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    }).then(function (d) { DATA = d; }).catch(function () { DATA = null; });
  }

  function init() {
    if (window.tk) window.tk.onLang(function () { restoreSwaps(); });
    load();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
