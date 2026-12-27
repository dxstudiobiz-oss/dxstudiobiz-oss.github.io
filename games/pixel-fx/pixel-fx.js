/* Pixel FX — /games/pixel-fx/ (pixelfx by Patch & contributors, MIT). Vanilla ES module on top of /assets/dx-toolkit.js */
import { createFrame, clearFrame, createFx, createAct, actBounds, composite, backdrop, drawActor, painterFor, stockActor, actorAlphaOf, PAL, BACKDROPS } from "./pixelfx/core/index.js";

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const STR = {
  ko: { count: "{n}개 이펙트", all: "전체", reset: "필터 초기화", load: "이펙트를 불러오는 중…", err: "이펙트 데이터를 불러오지 못했습니다. 새로고침해 주세요.", emptyT: "검색 결과가 없습니다.", emptyP: "다른 키워드나 카테고리를 선택해 보세요.", play: "재생", pause: "일시정지", again: "다시", speed: "속도", backdrop: "배경", own: "기본 팔레트", palette: "팔레트", seed: "새 시드", flip: "좌우 반전", actor: "캐릭터", copy: "코드 복사", copied: "복사했습니다 ✓", loading: "로딩", kindLoop: "루프", kindOnce: "1회", len: "{d}초 · {n}프레임 @ {fps}fps", canvas: "{w} × {h}px", tags: "태그", category: "카테고리", factsKind: "종류", factsLen: "길이", factsCanvas: "캔버스", factsAct: "캐릭터 동작", yes: "있음", no: "없음" },
  en: { count: "{n} effects", all: "All", reset: "Reset filters", load: "Loading effects…", err: "Could not load the effect data. Please reload the page.", emptyT: "Nothing matched.", emptyP: "Try another keyword or category.", play: "Play", pause: "Pause", again: "Again", speed: "Speed", backdrop: "Backdrop", own: "Its own palette", palette: "Palette", seed: "New seed", flip: "Mirror", actor: "Character", copy: "Copy code", copied: "Copied ✓", loading: "loading", kindLoop: "loop", kindOnce: "one-shot", len: "{d} s · {n} frames @ {fps} fps", canvas: "{w} × {h} px", tags: "Tags", category: "Category", factsKind: "Kind", factsLen: "Length", factsCanvas: "Canvas", factsAct: "Character act", yes: "yes", no: "no" },
  ja: { count: "{n}個のエフェクト", all: "すべて", reset: "フィルターを初期化", load: "エフェクトを読み込み中…", err: "エフェクトデータを読み込めませんでした。再読み込みしてください。", emptyT: "該当する結果がありません。", emptyP: "別のキーワードやカテゴリをお試しください。", play: "再生", pause: "一時停止", again: "もう一度", speed: "速度", backdrop: "背景", own: "標準パレット", palette: "パレット", seed: "新しいシード", flip: "左右反転", actor: "キャラクター", copy: "コードをコピー", copied: "コピーしました ✓", loading: "読込中", kindLoop: "ループ", kindOnce: "1回", len: "{d}秒 · {n}フレーム @ {fps}fps", canvas: "{w} × {h}px", tags: "タグ", category: "カテゴリ", factsKind: "種類", factsLen: "長さ", factsCanvas: "キャンバス", factsAct: "キャラクター動作", yes: "あり", no: "なし" },
  zh: { count: "{n} 个特效", all: "全部", reset: "重置筛选", load: "正在加载特效…", err: "无法加载特效数据，请刷新页面重试。", emptyT: "没有找到匹配的结果。", emptyP: "换个关键词或分类试试。", play: "播放", pause: "暂停", again: "重播", speed: "速度", backdrop: "背景", own: "默认调色板", palette: "调色板", seed: "新随机种子", flip: "水平翻转", actor: "角色", copy: "复制代码", copied: "已复制 ✓", loading: "加载中", kindLoop: "循环", kindOnce: "单次", len: "{d} 秒 · {n} 帧 @ {fps}fps", canvas: "{w} × {h}px", tags: "标签", category: "分类", factsKind: "类型", factsLen: "时长", factsCanvas: "画布", factsAct: "角色动作", yes: "有", no: "无" }
};
function T(k, vars) {
  const t = STR[(window.tk && window.tk.lang) || "ko"] || STR.ko;
  let v = t[k] != null ? t[k] : STR.ko[k];
  if (vars) Object.keys(vars).forEach((x) => { v = v.replace("{" + x + "}", vars[x]); });
  return v;
}
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ── a live effect on a canvas, drawn at 2× density (acts that remap the body stay at 1×) ── */
const MAX_SIM_STEPS = 3;
class Player {
  constructor(canvas, fx, aspect, pad, maxDensity) {
    Object.assign(this, { canvas, fx, ctx: canvas.getContext("2d"), opts: {}, flip: false, actor: true, speed: 1, playing: true, maxDensity: maxDensity || 1 });
    this.bg = fx.meta.bg;
    this.layout(aspect, pad);
  }
  layout(aspect, pad) {
    Object.assign(this, { aspect, pad });
    const acted = this.acted, b = acted ? { ...actBounds(this.fx.mod, this.opts) } : null;
    if (b) b.y1 = Math.min(b.y1, 22);
    const [w, h] = acted ? [b.x1 - b.x0, b.y1 - b.y0] : this.fx.meta.size, [ox, oy] = acted ? [-b.x0, -b.y0] : this.fx.meta.origin;
    this.W = Math.ceil(Math.max(w * (acted ? Math.min(pad, 1.1) : pad), h * (acted ? Math.min(pad, 1.1) : pad) * aspect));
    this.H = Math.ceil(this.W / aspect);
    this.artW = w;
    this.x = Math.floor((this.W - w) / 2) + ox;
    this.y = acted ? Math.max(oy + 2, this.H - b.y1 - 2) : Math.floor((this.H - h) / 2) + oy;
    // grid tiles stay at 1×; the detail view samples small art at 2×, while full-screen, big and body-remapping acts stay 1×
    this.density = this.maxDensity === 1 || this.fx.screen || this.W > 560 || this.H > 460 || (acted && this.fx.mod.act.onBody) ? 1 : 2;
    this.canvas.width = this.W * this.density;
    this.canvas.height = this.H * this.density;
    const shown = this.canvas.getBoundingClientRect().width * (window.devicePixelRatio || 1);
    this.canvas.style.imageRendering = shown && shown < this.W ? "auto" : "";
    this.frame = createFrame(this.W, this.H, 0, 0, this.density);
    this.img = this.ctx.createImageData(this.canvas.width, this.canvas.height);
    this.setBg(this.bg);
    this.restart();
  }
  setBg(kind) {
    this.bg = kind;
    this.bgBuf = kind === "none" ? null : backdrop(kind, this.canvas.width, this.canvas.height, this.y * this.density);
    this.dirty = true;
  }
  get acted() { return !!this.fx.mod.act && this.actor; }
  get anchorX() { return this.flip ? this.x + this.artW - 1 : this.x; }
  restart() {
    this.inst = (this.acted ? createAct : createFx)(this.fx.mod, { x: this.anchorX, y: this.y, flip: this.flip, ...this.opts });
    this.acc = 0;
    this.wait = 0;
    this.dirty = true;
  }
  tick(dt) {
    const m = this.fx.meta, step = 1 / m.fps;
    if (this.playing) this.acc = Math.min(this.acc + dt * this.speed, 0.25);
    let moved = false, steps = 0;
    while (this.acc >= step && steps < MAX_SIM_STEPS) {
      this.acc -= step; steps++;
      if (!m.loop && (this.acted ? this.inst.done() : this.inst.t >= m.duration)) {
        this.wait += step;
        if (this.wait > 0.45) this.restart();
      } else this.inst.update(step);
      moved = true;
    }
    if (this.acc > step * 2) this.acc = step * 2;
    if (moved || this.dirty) this.render();
  }
  seek(t) {
    this.restart();
    this.inst.update(t);
    this.render();
  }
  render() {
    const f = clearFrame(this.frame), d = this.density;
    if (this.acted) {
      this.inst.draw(f);
      composite(f, this.img.data, this.bgBuf);
      const [sx, sy] = this.inst.shake;
      if (sx || sy) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.putImageData(this.img, sx * d, sy * d);
      this.dirty = false;
      return;
    }
    this.inst.draw(f, "back");
    const m = this.fx.meta, tt = m.loop ? this.inst.t % m.duration : Math.min(this.inst.t, m.duration);
    if (m.actor && this.actor) drawActor(painterFor(f).place(this.anchorX, this.y, this.flip), this.inst.options.actor ?? stockActor(), actorAlphaOf(this.fx.mod, tt, this.inst.options));
    this.inst.draw(f, "front");
    composite(f, this.img.data, this.bgBuf);
    this.ctx.putImageData(this.img, 0, 0);
    this.dirty = false;
  }
}

/* ── state ── */
const state = { cat: "all", q: "" };
let FX = [], CATS = [], tiles = [], detail = null;
const mods = new Map();

const elGrid = $("#fxGrid"), elChips = $("#fxChips"), elSearch = $("#fxSearch"), elCount = $("#fxCount"),
  elReset = $("#fxReset"), elEmpty = $("#fxEmpty"), elLoading = $("#fxLoading"), elDlg = $("#tkDialog"), elMore = null;

function fullMod(mod) {
  const meta = { fps: 30, bg: "dark", loop: false, duration: 1, tags: [], options: {}, ...mod.meta };
  return { ...mod, meta };
}

function disposePlayer(t) {
  if (!t.player) return;
  t.player = null;
  t.cv.width = 0; t.cv.height = 0;
  if (t.spin) t.spin.hidden = false;
}

async function ensurePlayer(t) {
  if (t.player || t.loading || !t.visible || t.fig.hidden) return;
  t.loading = true;
  try {
    let full = mods.get(t.fx.id);
    if (!full) { full = fullMod(await import("./pixelfx/fx/" + t.fx.id + ".js")); mods.set(t.fx.id, full); }
    t.loading = false;
    if (!t.visible || t.fig.hidden || t.player) return;
    const fx = { id: t.fx.id, meta: full.meta, mod: full, screen: t.fx.screen };
    t.player = new Player(t.cv, fx, t.fx.screen ? 16 / 9 : 6 / 5, t.fx.screen ? 1 : 1.25, 1);
    if (t.spin) t.spin.hidden = true;
    if (reduced) t.player.seek(full.meta.duration * 0.4);
  } catch (e) { t.loading = false; }
}

/* ── build tiles ── */
function build() {
  elChips.innerHTML = '<button type="button" class="tk-chipbtn is-on" data-cat="all" aria-pressed="true">' + esc(T("all")) + " <b>" + FX.length + "</b></button>" +
    CATS.map((c) => '<button type="button" class="tk-chipbtn" data-cat="' + esc(c.id) + '" aria-pressed="false">' + esc(c.name) + " <b>" + c.n + "</b></button>").join("");
  const frag = [];
  CATS.forEach((c) => FX.filter((f) => f.cat === c.id).forEach((f) => {
    frag.push('<button type="button" class="fx-card' + (f.screen ? " is-screen" : "") + '" data-id="' + esc(f.id) + '" aria-label="' + esc(f.name) + '">' +
      '<span class="fx-stage"><canvas></canvas><span class="fx-play-spin">' + esc(T("loading")) + "</span></span>" +
      '<span class="fx-cap"><span class="fx-name">' + esc(f.name) + '</span><span class="fx-badge">' + (f.loop ? "loop" : (+f.duration.toFixed(2)) + "s") + "</span></span></button>");
  }));
  elGrid.innerHTML = frag.join("");
  tiles = $$(".fx-card", elGrid).map((fig) => {
    const fx = FX.find((f) => f.id === fig.getAttribute("data-id"));
    return { fx, fig, cv: $("canvas", fig), spin: $(".fx-play-spin", fig), player: null, visible: false, loading: false, hover: false };
  });
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const t = tiles.find((x) => x.fig === e.target);
      if (!t) continue;
      t.visible = e.isIntersecting;
      if (t.visible) ensurePlayer(t); else disposePlayer(t);
    }
  }, { rootMargin: "200px" });
  tiles.forEach((t) => io.observe(t.fig));
  tiles.forEach((t) => {
    t.fig.addEventListener("pointerenter", () => { t.hover = true; });
    t.fig.addEventListener("pointerleave", () => { t.hover = false; });
  });
}

function applyFilter() {
  const q = state.q.trim().toLowerCase();
  let shown = 0;
  for (const t of tiles) {
    const f = t.fx;
    const hit = (state.cat === "all" || state.cat === f.cat) && (!q || [f.id, f.name, f.desc, ...(f.tags || [])].join(" ").toLowerCase().includes(q));
    t.fig.hidden = !hit;
    if (!hit && t.player) disposePlayer(t);
    if (hit) shown++;
  }
  elEmpty.hidden = shown > 0;
  elCount.textContent = T("count", { n: shown });
  elReset.hidden = !(state.cat !== "all" || q !== "");
}

document.addEventListener("keydown", (e) => {
  if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = (e.target && e.target.tagName) || "";
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
  e.preventDefault(); elSearch.focus();
});
elChips.addEventListener("click", (e) => {
  const b = e.target.closest ? e.target.closest(".tk-chipbtn[data-cat]") : null;
  if (!b) return;
  state.cat = b.getAttribute("data-cat");
  $$(".tk-chipbtn", elChips).forEach((x) => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
  applyFilter();
});
elSearch.addEventListener("input", () => { state.q = elSearch.value || ""; applyFilter(); });
elReset.addEventListener("click", () => {
  state.q = ""; state.cat = "all"; elSearch.value = "";
  $$(".tk-chipbtn", elChips).forEach((x) => { const on = x.getAttribute("data-cat") === "all"; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
  applyFilter();
});

/* ── detail ── */
function codeText(fx, d) {
  const v = fx.id.split("/")[1].replace(/-(\w)/g, (_, c) => c.toUpperCase());
  const opts = { x: 160, y: 120, ...(d.opts.palette ? { palette: "[…]" } : {}), ...(d.flip ? { flip: true } : {}) };
  const acted = !!fx.mod.act, make = acted ? "createAct" : "createFx";
  return [
    "import { createFrame, " + make + ', composite } from "pixelfx";',
    'import * as ' + v + ' from "pixelfx/fx/' + fx.id + '";',
    "",
    "const frame = createFrame(320, 180);",
    "const fx = " + make + "(" + v + ", " + JSON.stringify(opts).replace('"[…]"', "[…]").replace(/"(\w+)":/g, "$1: ").replace(/,/g, ", ") + ");",
    "",
    "// every tick",
    "fx.update(dt);",
    "fx.draw(frame);          // color + light buffers",
    "composite(frame, imageData.data, null);",
    ...(acted ? ["", "// your own character? read the timing: " + v + ".act (poses, hits, freezes)"] : []),
  ].join("\n");
}

function btn(label, pressed, attrs) {
  return '<button type="button" class="fx-btn" ' + (attrs || "") + ' aria-pressed="' + (pressed ? "true" : "false") + '">' + esc(label) + "</button>";
}

function openDetail(fxId) {
  const f = FX.find((x) => x.id === fxId);
  if (!f || !window.tk) return;
  const full = mods.get(f.id);
  if (!full) return;
  const fx = { id: f.id, meta: full.meta, mod: full, screen: f.screen };
  const m = fx.meta;
  const aspect = f.screen ? 16 / 9 : 6 / 5, pad = f.screen ? 1 : 1.25;
  const frames = Math.round(m.duration * m.fps) + (m.loop ? 0 : 1);
  const body =
    '<div class="fx-dlg"><div class="fx-dlg-stage' + (f.screen ? " is-screen" : "") + '"><canvas id="fxBig"></canvas></div><div class="fx-dlg-info">' +
    '<p class="fx-id">' + esc(f.id) + "</p>" +
    "<p>" + esc(m.desc || f.desc) + "</p>" +
    '<dl class="fx-facts"><dt>' + esc(T("factsKind")) + "</dt><dd>" + esc(m.loop ? T("kindLoop") : T("kindOnce")) + "</dd>" +
    "<dt>" + esc(T("factsLen")) + "</dt><dd>" + esc(T("len", { d: +m.duration.toFixed(2), n: frames, fps: m.fps })) + "</dd>" +
    "<dt>" + esc(T("factsCanvas")) + "</dt><dd>" + esc(T("canvas", { w: m.size[0], h: m.size[1] })) + "</dd>" +
    (fx.mod.act ? "<dt>" + esc(T("factsAct")) + "</dt><dd>" + esc(T("yes")) + "</dd>" : "") +
    "<dt>" + esc(T("tags")) + "</dt><dd>" + esc((m.tags || []).join(", ")) + "</dd></dl>" +
    '<div class="fx-ctl">' +
    '<div class="fx-row"><label>' + esc(T("play")) + "</label>" + btn(T("pause"), true, 'id="fxPlay"') + btn(T("again"), false, 'id="fxAgain"') + "</div>" +
    '<div class="fx-row"><label>' + esc(T("speed")) + "</label>" + [0.25, 0.5, 1].map((s) => btn(s + "×", s === 1, 'data-speed="' + s + '"')).join("") + "</div>" +
    '<div class="fx-row"><label>' + esc(T("backdrop")) + "</label>" + BACKDROPS.concat("none").map((b) => btn(b, b === m.bg, 'data-bg="' + b + '"')).join("") + "</div>" +
    '<div class="fx-row"><label for="fxPal">' + esc(T("palette")) + '</label><select id="fxPal" class="fx-pal"><option value="">' + esc(T("own")) + "</option>" + Object.keys(PAL).map((k) => '<option value="' + k + '">' + k + "</option>").join("") + "</select>" + btn(T("seed"), false, 'id="fxSeed"') + "</div>" +
    '<div class="fx-row"><label>' + esc(T("flip").split(" ")[0]) + "</label>" + btn(T("flip"), false, 'id="fxFlip"') + (m.actor ? btn(T("actor"), true, 'id="fxActor"') : "") + "</div>" +
    "</div>" +
    '<div class="fx-code-head"><span class="tk-code-label">import</span><button type="button" class="fx-btn" id="fxCopy">' + esc(T("copy")) + "</button></div>" +
    '<pre class="tk-code" id="fxCode"></pre>' +
    "</div></div>";
  window.tk.openDialog({ title: m.name || f.name, sub: f.id, body, foot: "" });
  const cv = $("#fxBig");
  detail = new Player(cv, fx, aspect, pad, 2);
  if (reduced) detail.seek(m.duration * 0.4);
  const codeEl = $("#fxCode");
  const refresh = () => { codeEl.textContent = codeText(fx, detail); };
  refresh();

  $("#fxPlay").addEventListener("click", (e) => {
    detail.playing = !detail.playing;
    e.currentTarget.setAttribute("aria-pressed", String(detail.playing));
    e.currentTarget.textContent = detail.playing ? T("pause") : T("play");
  });
  $("#fxAgain").addEventListener("click", () => detail.restart());
  $$("[data-speed]", elDlg).forEach((b) => b.addEventListener("click", () => {
    detail.speed = parseFloat(b.getAttribute("data-speed"));
    $$("[data-speed]", elDlg).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  $$("[data-bg]", elDlg).forEach((b) => b.addEventListener("click", () => {
    detail.setBg(b.getAttribute("data-bg"));
    $$("[data-bg]", elDlg).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  $("#fxPal").addEventListener("change", (e) => {
    if (e.target.value) detail.opts.palette = PAL[e.target.value]; else delete detail.opts.palette;
    detail.restart(); refresh();
  });
  $("#fxSeed").addEventListener("click", () => { detail.opts.seed = 1 + Math.floor(Math.random() * 9999); detail.restart(); });
  $("#fxFlip").addEventListener("click", (e) => {
    detail.flip = !detail.flip; e.currentTarget.setAttribute("aria-pressed", String(detail.flip));
    detail.restart(); refresh();
  });
  const actBtn = $("#fxActor");
  if (actBtn) actBtn.addEventListener("click", (e) => {
    detail.actor = !detail.actor; e.currentTarget.setAttribute("aria-pressed", String(detail.actor));
    if (fx.mod.act) detail.layout(aspect, pad);
    detail.dirty = true;
  });
  $("#fxCopy").addEventListener("click", (e) => {
    window.tk.copy(codeEl.textContent, T("copied"), e.currentTarget);
  });
}

if (elDlg) elDlg.addEventListener("close", () => { detail = null; });

elGrid.addEventListener("click", (e) => {
  const card = e.target.closest ? e.target.closest(".fx-card") : null;
  if (!card) return;
  const t = tiles.find((x) => x.fig === card);
  if (!t) return;
  if (t.player) openDetail(t.fx.id);
  else if (t.loading) { const once = setInterval(() => { if (t.player) { clearInterval(once); openDetail(t.fx.id); } else if (!t.loading) clearInterval(once); }, 60); }
});
elGrid.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const card = e.target.closest ? e.target.closest(".fx-card") : null;
  if (!card) return;
  e.preventDefault();
  const t = tiles.find((x) => x.fig === card);
  if (t && t.player) openDetail(t.fx.id);
});

if (window.tk) window.tk.onLang(() => {
  if (FX.length) { build(); applyFilter(); }
});

/* ── the clock ── */
let last = performance.now();
function frameLoop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (detail) detail.tick(dt);
  else for (const t of tiles) if (t.visible && t.player && !t.fig.hidden && (!reduced || t.hover)) t.player.tick(dt);
  window.requestAnimationFrame(frameLoop);
}

/* ── load ── */
fetch("effects.json?v=20261227b").then((r) => { if (!r.ok) throw new Error("http " + r.status); return r.json(); }).then((data) => {
  FX = data.effects || []; CATS = data.categories || [];
  elLoading.hidden = true;
  build();
  applyFilter();
  window.requestAnimationFrame(frameLoop);
}).catch(() => {
  if (elLoading) { elLoading.hidden = false; const p = $("p", elLoading); if (p) p.textContent = T("err"); }
});
