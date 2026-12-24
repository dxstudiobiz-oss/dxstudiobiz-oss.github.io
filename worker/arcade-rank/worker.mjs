/*
 * DX STUDIO mini game arcade — TOP 10 ranking API
 * Route: https://dxstudio.dev/api/arcade/*
 * Storage: Cloudflare D1 (binding DB, database dxstudio-arcade)
 *
 * GET  /api/arcade/health
 * GET  /api/arcade/scores                 -> all boards
 * GET  /api/arcade/scores?game=cat        -> one board
 * GET  /api/arcade/qualify?game=&score=   -> would this score enter the TOP 10?
 * POST /api/arcade/scores  {game, score, nickname, link?, cid?} link=선택 홍보 링크
 */

const GAMES = {
  shooter:  { dir: "DESC", min: 1, max: 300000, decimals: 0 }, // Space Shooter wave/boss score
  breakout: { dir: "DESC", min: 1, max: 300000, decimals: 0 }, // Neon Breakout stage/combo score
  dodge:    { dir: "DESC", min: 1, max: 100000, decimals: 0 }, // Bullet Dodge survival + coins
  blocks:   { dir: "DESC", min: 1, max: 300000, decimals: 0 }, // Arcade Blocks (Tetris) score
  reaction: { dir: "ASC", min: 50, max: 3000, decimals: 0 },   // score = average ms (lower is better)
  cat:      { dir: "DESC", min: 1, max: 300, decimals: 0 },    // 30s catch score
  memory:   { dir: "DESC", min: 1, max: 100, decimals: 0 },    // cleared levels
  click:    { dir: "DESC", min: 1, max: 200, decimals: 0 },    // clicks in 5s
  color:    { dir: "DESC", min: 1, max: 1000, decimals: 0 },    // stroop score
  number:   { dir: "ASC", min: 1, max: 600, decimals: 1 },     // completion seconds (lower is better)
};
const GAME_KEYS = Object.keys(GAMES);
const SITE_ORIGIN = "https://dxstudio.dev";
const MAX_BODY = 2048;
const TOP_N = 10;

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...extraHeaders,
    },
  });
}

// ---- IP 기준 레이트리밋 (POST /scores) ----
// 1) isolate 메모리 Map: 같은 isolate 안의 고정 창 카운터
// 2) Cloudflare Cache API: 같은 콜로의 다른 isolate까지 공유하는 2차 카운터
// 둘 중 하나라도 한도를 넘으면 429를 돌려준다.
const RATE_LIMITS = { scores: { minute: 10, hour: 120 } };
const rateMem = new Map();

function bumpRateMemory(scope, ip, minute, hour, limits) {
  const nowSec = Math.floor(Date.now() / 1000);
  let blocked = false;
  const specs = [
    [`${scope}:${ip}:m:${minute}`, limits.minute, 90],
    [`${scope}:${ip}:h:${hour}`, limits.hour, 3660],
  ];
  for (const [key, max, ttl] of specs) {
    let entry = rateMem.get(key);
    if (!entry || entry.exp <= nowSec) { entry = { n: 0, exp: nowSec + ttl }; rateMem.set(key, entry); }
    entry.n += 1;
    if (entry.n > max) blocked = true;
  }
  if (rateMem.size > 4000) {
    for (const [k, v] of rateMem) if (v.exp <= nowSec) rateMem.delete(k);
    if (rateMem.size > 4000) rateMem.clear();
  }
  return blocked;
}

async function bumpRateCache(scope, ip, minute, hour, limits) {
  if (typeof caches === "undefined" || !caches || !caches.default) return false;
  try {
    const cache = caches.default;
    let blocked = false;
    const specs = [
      ["m:" + minute, limits.minute, 120],
      ["h:" + hour, limits.hour, 3660],
    ];
    for (const [suffix, max, ttl] of specs) {
      const key = new Request(`https://dxstudio.dev/__ratelimit/arcade/${scope}/${encodeURIComponent(ip)}/${suffix}`);
      const hit = await cache.match(key);
      let n = hit ? (parseInt(await hit.text(), 10) || 0) : 0;
      n += 1;
      if (n > max) blocked = true;
      await cache.put(key, new Response(String(n), { headers: { "Cache-Control": `max-age=${ttl}` } }));
    }
    return blocked;
  } catch { return false; }
}

async function rateLimited(request, scope) {
  const ip = (request.headers.get("CF-Connecting-IP") || "unknown").trim().slice(0, 64);
  const nowSec = Math.floor(Date.now() / 1000);
  const minute = Math.floor(nowSec / 60), hour = Math.floor(nowSec / 3600);
  const limits = RATE_LIMITS[scope];
  const memBlocked = bumpRateMemory(scope, ip, minute, hour, limits);
  const cacheBlocked = await bumpRateCache(scope, ip, minute, hour, limits);
  return memBlocked || cacheBlocked;
}

function cleanNickname(raw) {
  if (typeof raw !== "string") return null;
  let s = raw.normalize("NFC");
  // strip control, bidi and zero-width characters
  s = s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, "");
  // strip HTML-special characters so a stored name can never act as markup
  s = s.replace(/[<>"'`&\\]/g, "");
  s = s.replace(/\s+/g, " ").trim();
  const chars = Array.from(s);
  if (chars.length < 1 || chars.length > 12) return null;
  return chars.join("");
}

// 홍보 링크는 허용된 플랫폼(프로필·페이지)만 붙일 수 있다. 목록 밖 호스트는 기본 차단한다.
const LINK_DOMAINS = [
  "x.com", "twitter.com", "threads.net", "threads.com", "bsky.app",
  "instagram.com", "youtube.com", "youtu.be", "tiktok.com",
  "linkedin.com", "facebook.com", "github.com", "github.io", "itch.io",
  "play.google.com", "apps.apple.com", "discord.gg", "discord.com",
  "notion.site", "substack.com", "medium.com", "dxstudio.dev",
];
function linkHostAllowed(h) {
  return LINK_DOMAINS.some((d) => h === d || h.endsWith("." + d));
}
function cleanLink(raw) {
  if (raw === undefined || raw === null) return "";
  if (typeof raw !== "string") return null;
  let v = raw.trim();
  if (!v) return "";
  if (v.length > 200) return null;
  if (/[\s\u0000-\u001f\u007f-\u009f\\]/.test(v)) return null; // 제어문자·공백·역슬래시 거부
  if (!/^https:\/\//i.test(v)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return null; // http:, javascript: 등은 거부
    v = "https://" + v;
  }
  let u;
  try { u = new URL(v); } catch (e) { return null; }
  if (u.protocol !== "https:") return null;
  if (u.username || u.password) return null;
  if (u.port) return null;
  const h = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!h.includes(".") || h === "localhost") return null;
  if (/^\d+(\.\d+){3}$/.test(h) || h.includes(":")) return null;
  if (h === "github.io" || h === "itch.io") return null; // 베어 도메인 금지 — 계정 하위 도메인만
  if (!linkHostAllowed(h)) return null;
  let decoded;
  try { decoded = decodeURIComponent(u.pathname); } catch (e) { return null; }
  if (/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/.test(decoded)) return null;
  const segs = u.pathname.split("/").filter(Boolean);
  if (segs.some((s) => s === "." || s === "..")) return null;
  // github.io·itch.io(및 그 밖의 플랫폼)는 하위 경로(프로필·프로젝트)가 반드시 있어야 한다. 자사 도메인 루트만 허용
  if (h !== "dxstudio.dev" && segs.length < 1) return null;
  if (u.search.length > 120) return null;
  u.hash = "";
  return u.href;
}
function cleanCid(raw) {
  if (typeof raw !== "string") return null;
  const s = raw.trim();
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(s)) return null;
  return s;
}

function normalizeScore(game, raw) {
  const cfg = GAMES[game];
  if (!cfg) return null;
  let v;
  if (typeof raw === "number") v = raw;
  else if (typeof raw === "string" && /^-?\d+(\.\d+)?$/.test(raw.trim())) v = Number(raw);
  else return null;
  if (!Number.isFinite(v)) return null;
  v = cfg.decimals ? Math.round(v * 10) / 10 : Math.round(v);
  if (v < cfg.min || v > cfg.max) return null;
  return v;
}

function sortDir(game) {
  return GAMES[game].dir === "ASC" ? "ASC" : "DESC";
}

function isBetter(game, a, b) {
  return GAMES[game].dir === "ASC" ? a < b : a > b;
}

async function topRows(env, game) {
  const sql = `SELECT id, nickname, score, link, created_at FROM arcade_scores
               WHERE game = ? ORDER BY score ${sortDir(game)}, created_at ASC, id ASC LIMIT ?`;
  const res = await env.DB.prepare(sql).bind(game, TOP_N).all();
  return res.results || [];
}

function formatRows(rows) {
  const out = [];
  for (let i = 0; i < TOP_N; i++) {
    const r = rows[i];
    if (!r) { out.push({ rank: i + 1, id: null, nickname: null, link: null, score: null }); continue; }
    out.push({ rank: i + 1, id: r.id, nickname: r.nickname, link: r.link || null, score: r.score });
  }
  return out;
}

function boardFor(rows) {
  // compact list without empty slots for API consumers that only need entries
  return rows.map((r, i) => ({ rank: i + 1, id: r.id, nickname: r.nickname, link: r.link || null, score: r.score }));
}

function classify(game, score, rows) {
  const cfg = GAMES[game];
  let ahead = 0;
  for (const r of rows) {
    if (isBetter(game, r.score, score) || r.score === score) ahead++;
  }
  const rank = ahead + 1;
  const cutoff = rows.length >= TOP_N ? rows[TOP_N - 1].score : null;
  const qualifies = rows.length < TOP_N || isBetter(game, score, rows[TOP_N - 1].score);
  return { qualifies, rank, cutoff, total: rows.length };
}

function originAllowed(request) {
  const origin = request.headers.get("origin");
  return origin === SITE_ORIGIN; // Origin 없는 요청(스크립트·curl)도 차단
}

async function handleGetAll(env) {
  const stmts = GAME_KEYS.map((g) =>
    env.DB.prepare(`SELECT id, nickname, score, link FROM arcade_scores WHERE game = ? ORDER BY score ${sortDir(g)}, created_at ASC, id ASC LIMIT ?`).bind(g, TOP_N)
  );
  const results = await env.DB.batch(stmts);
  const boards = {};
  GAME_KEYS.forEach((g, i) => {
    const rows = (results[i] && results[i].results) || [];
    boards[g] = rows.map((r, idx) => ({ rank: idx + 1, link: r.link || null, id: r.id, nickname: r.nickname, link: r.link || null, score: r.score }));
  });
  return json({ ok: true, games: GAME_KEYS, boards });
}

async function handleGetOne(env, game) {
  const rows = await topRows(env, game);
  return json({
    ok: true,
    game,
    order: GAMES[game].dir,
    entries: boardFor(rows),
    slots: formatRows(rows),
    cutoff: rows.length >= TOP_N ? rows[TOP_N - 1].score : null,
  });
}

async function handleQualify(env, url) {
  const game = url.searchParams.get("game") || "";
  if (!GAMES[game]) return json({ ok: false, error: "bad_game" }, 400);
  const score = normalizeScore(game, url.searchParams.get("score"));
  if (score === null) return json({ ok: false, error: "bad_score" }, 400);
  const rows = await topRows(env, game);
  const c = classify(game, score, rows);
  return json({ ok: true, game, score, order: GAMES[game].dir, qualifies: c.qualifies, rank: c.rank, cutoff: c.cutoff, total: c.total });
}

async function handlePost(request, env) {
  if (!originAllowed(request)) return json({ ok: false, error: "bad_origin" }, 403);
  if (await rateLimited(request, "scores")) {
    return json({ ok: false, error: "rate_limited", message: "Too many submissions. Please try again in a minute." }, 429, { "Retry-After": "60" });
  }
  let text;
  try { text = await request.text(); } catch (e) { return json({ ok: false, error: "bad_body" }, 400); }
  if (text.length > MAX_BODY) return json({ ok: false, error: "too_large" }, 413);
  let body;
  try { body = JSON.parse(text); } catch (e) { return json({ ok: false, error: "bad_json" }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ ok: false, error: "bad_body" }, 400);

  const game = body.game;
  if (typeof game !== "string" || !GAMES[game]) return json({ ok: false, error: "bad_game" }, 400);
  const score = normalizeScore(game, body.score);
  if (score === null) return json({ ok: false, error: "bad_score" }, 400);
  const nickname = cleanNickname(body.nickname); const link = cleanLink(body.link); if (link === null) return json({ ok: false, error: "bad_link" }, 400);
  if (nickname === null) return json({ ok: false, error: "bad_nickname" }, 400);
  const cid = cleanCid(body.cid);

  const rowsBefore = await topRows(env, game);

  // idempotent retry: the same browser already saved this exact score
  if (cid) {
    const existing = await env.DB.prepare("SELECT id, nickname, score, link FROM arcade_scores WHERE game = ? AND cid = ? AND score = ? LIMIT 1")
      .bind(game, cid, score).first();
    if (existing) { if (link && link !== (existing.link || "")) { await env.DB.prepare("UPDATE arcade_scores SET link = ? WHERE id = ?").bind(link, existing.id).run(); existing.link = link; }
      const rank = rowsBefore.findIndex((r) => r.id === existing.id) + 1;
      if (rank > 0) {
        return json({
          ok: true, duplicate: true, game, id: existing.id, rank, nickname: existing.nickname, link: existing.link || null, score: existing.score,
          entries: boardFor(rowsBefore), cutoff: rowsBefore.length >= TOP_N ? rowsBefore[TOP_N - 1].score : null,
        });
      }
    }
  }

  const c = classify(game, score, rowsBefore);
  if (!c.qualifies) {
    return json({ ok: false, error: "not_top10", cutoff: c.cutoff, rank: c.rank, total: c.total }, 409);
  }

  const id = crypto.randomUUID();
  const createdAt = Date.now();
  const dir = GAMES[game].dir;
  const insert = env.DB.prepare(
    "INSERT INTO arcade_scores (id, game, nickname, link, score, cid, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(id, game, nickname, link || null, score, cid || null, createdAt);
  const prune = env.DB.prepare(
    `DELETE FROM arcade_scores WHERE game = ? AND id NOT IN (
       SELECT id FROM arcade_scores WHERE game = ? ORDER BY score ${dir}, created_at ASC, id ASC LIMIT ?
     )`
  ).bind(game, game, TOP_N);
  await env.DB.batch([insert, prune]);

  const rowsAfter = await topRows(env, game);
  const idx = rowsAfter.findIndex((r) => r.id === id);
  if (idx < 0) {
    return json({ ok: false, error: "not_top10", cutoff: rowsAfter.length >= TOP_N ? rowsAfter[TOP_N - 1].score : null, rank: null, total: rowsAfter.length }, 409);
  }
  return json({
    ok: true,
    game,
    id,
    rank: idx + 1, link: link || null,
    nickname,
    score,
    entries: boardFor(rowsAfter),
    cutoff: rowsAfter.length >= TOP_N ? rowsAfter[TOP_N - 1].score : null,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "");
    if (path === "/api/arcade/health") {
      return json({ ok: true, service: "dxstudio-arcade", games: GAME_KEYS });
    }
    if (path === "/api/arcade/scores") {
      if (request.method === "GET") {
        const game = url.searchParams.get("game");
        if (game) {
          if (!GAMES[game]) return json({ ok: false, error: "bad_game" }, 400);
          return handleGetOne(env, game);
        }
        return handleGetAll(env);
      }
      if (request.method === "POST") return handlePost(request, env);
      return json({ ok: false, error: "method_not_allowed" }, 405);
    }
    if (path === "/api/arcade/qualify") {
      if (request.method !== "GET") return json({ ok: false, error: "method_not_allowed" }, 405);
      return handleQualify(env, url);
    }
    if (path === "/api/arcade" || path === "/api/arcade/") {
      return json({ ok: true, service: "dxstudio-arcade", games: GAME_KEYS });
    }
    return json({ ok: false, error: "not_found" }, 404);
  },
};
