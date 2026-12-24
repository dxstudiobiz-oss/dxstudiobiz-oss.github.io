/* DX STUDIO — UI Motion detail page (/motion/{id}/): single live preview scheduler + copy buttons.
   Copied to /motion/detail.js by scripts/build-motion.py. */
(function () {
  "use strict";

  var dataEl = document.getElementById("motionData");
  var item = null;
  try { item = JSON.parse((dataEl && dataEl.textContent) || "null"); } catch (e) {}

  var stage = document.querySelector(".mo-stage");
  var reduceQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(reduceQ && reduceQ.matches); }

  var mode = stage ? (stage.getAttribute("data-demo") || "cycle") : "cycle";
  var demoMs = stage ? Math.max(400, parseInt(stage.getAttribute("data-demo-ms"), 10) || 900) : 900;
  var visible = true;
  var timer = null;

  function stop() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (stage) stage.classList.remove("is-demo");
  }

  function schedule(ms) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      timer = null;
      if (visible && !document.hidden && !reduced()) play();
    }, ms);
  }

  function play() {
    if (!stage) return;
    if (timer) { clearTimeout(timer); timer = null; }
    stage.classList.remove("is-demo");
    void stage.offsetWidth;
    stage.classList.add("is-demo");
    if (mode === "cycle") {
      timer = setTimeout(function () {
        timer = null;
        stage.classList.remove("is-demo");
        if (visible && !document.hidden && !reduced()) schedule(2100);
      }, demoMs);
    }
  }

  function enter() {
    if (!stage || reduced()) return;
    if (mode === "loop") play();
    else schedule(340);
  }

  if (stage) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var now = en.isIntersecting;
          if (now && !visible) { visible = true; enter(); }
          else if (!now && visible) { visible = false; stop(); }
        });
      }, { rootMargin: "80px 0px", threshold: 0.05 });
      io.observe(stage);
    }
    enter();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { stop(); }
    else if (stage && visible && !reduced()) { if (mode === "loop") play(); else schedule(300); }
  });

  if (reduceQ) {
    var onReduceChange = function () {
      if (reduced()) stop();
      else if (stage && visible) enter();
    };
    if (reduceQ.addEventListener) reduceQ.addEventListener("change", onReduceChange);
    else if (reduceQ.addListener) reduceQ.addListener(onReduceChange);
  }

  var replayBtn = document.querySelector("[data-replay]");
  if (replayBtn) {
    replayBtn.addEventListener("click", function () {
      if (reduced()) return;
      stop();
      if (stage) void stage.offsetWidth;
      play();
      track("motion_replay", item && item.id);
    });
  }

  /* ── copy + toast ─────────────────────────────────────────── */
  var toastEl = document.getElementById("moToast");
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    window.requestAnimationFrame(function () { toastEl.classList.add("is-on"); });
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-on");
      toastTimer = setTimeout(function () { toastEl.hidden = true; }, 260);
    }, 2200);
  }

  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) done();
      else toast("복사하지 못했습니다. 다시 시도해 주세요.");
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  function track(name, id) {
    try {
      if (typeof window.dxTrack === "function") window.dxTrack(name, { source: "motion-detail", preset: id || "" });
    } catch (e) {}
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
    var label = btn.textContent;
    btn.addEventListener("click", function () {
      if (!item) return;
      var kind = btn.getAttribute("data-copy");
      var text = kind === "prompt" ? item.prompt : item.css;
      copyText(text, function () {
        btn.classList.add("is-done");
        btn.textContent = "복사됨 ✓";
        toast(kind === "prompt" ? "AI 이식 프롬프트를 복사했습니다 ✓" : "CSS 코드를 복사했습니다 ✓");
        track(kind === "prompt" ? "motion_copy_prompt" : "motion_copy_css", item.id);
        if (btn._t) clearTimeout(btn._t);
        btn._t = setTimeout(function () {
          btn.classList.remove("is-done");
          btn.textContent = label;
        }, 1600);
      });
    });
  });
})();
