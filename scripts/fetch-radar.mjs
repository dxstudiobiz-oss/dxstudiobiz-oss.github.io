#!/usr/bin/env node
/**
 * Prompt Trend Radar — daily data builder for https://dxstudio.dev/radar/
 *
 * Pulls Google Trends (7-day interest + rising queries), YouTube videos and X posts
 * through the Mindcase API (server-side only; MINDCASE_API_KEY never reaches the site),
 * matches 3 prompts per model from the MotionPrompt catalog, and writes a static
 * JSON file so visitors load the radar instantly.
 *
 * Usage:
 *   MINDCASE_API_KEY=... node scripts/fetch-radar.mjs
 * Optional env:
 *   RADAR_MODELS=sora-2,veo-3-1   fetch only these model ids (dev / smoke)
 *   RADAR_DRY_RUN=1               do not write radar/data/latest.json
 *   RADAR_CONCURRENCY=3           parallel Mindcase jobs (default 3)
 *   RADAR_OUT=/path/latest.json   override output path
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.mindcase.co/v1';
const KEY = process.env.MINDCASE_API_KEY || '';
const OUT = process.env.RADAR_OUT || path.join(ROOT, 'radar', 'data', 'latest.json');
const SITE = 'https://dxstudio.dev';

if (!KEY) {
  console.error('[radar] MINDCASE_API_KEY is not set. Add it as a repository secret (Settings → Secrets and variables → Actions) or export it before running.');
  process.exit(1);
}

/* ------------------------------------------------------------------ */
/* Models shown on the radar. Every model maps to real MotionPrompt    */
/* models so the prompt card always has matching prompts to copy.      */
/* ------------------------------------------------------------------ */
export const RADAR_MODELS = [
  {
    id: 'sora-2', name: 'Sora 2', query: 'Sora 2', mp: ['Sora 2'],
    xRe: /\bsora\b/i, yt: 'Sora 2 AI video',
    xQuery: '"Sora 2" (AI OR video OR prompt OR cinematic)',
  },
  {
    id: 'veo-3-1', name: 'Veo 3.1', query: 'Google Veo', mp: ['Veo 3.1', 'Veo 3.1 Fast', 'Veo 3.1 Quality'],
    xRe: /veo\s*3\.1|veo3\.?1|google\s+veo|veo\s*3\b[^\n]*(?:ai|video|prompt|model)/i, yt: 'Veo 3.1 AI video',
    xQuery: '"Veo 3.1" OR "Veo 3" (AI OR video OR prompt OR cinematic)',
  },
  {
    id: 'kling-3-0', name: 'Kling 3.0 Omni', query: 'Kling AI', mp: ['Kling 3.0 Omni', 'Kling 3.0'],
    xRe: /\bkling\b/i, yt: 'Kling 3.0 AI video',
    xQuery: '"Kling 3.0" OR "Kling 3.0 Omni" OR "Kling AI" (video OR prompt OR cinematic)',
  },
  {
    id: 'seedance-2-0', name: 'Seedance 2.0', query: 'Seedance', mp: ['Seedance 2.0'],
    xRe: /\bseedance\b/i, yt: 'Seedance 2.0 AI video',
    xQuery: '"Seedance 2.0" OR "Seedance 2" (AI OR video OR prompt OR cinematic)',
  },
  {
    id: 'grok-imagine', name: 'Grok Imagine Video', query: 'Grok Imagine', mp: ['Grok Imagine Video'],
    xRe: /\bgrok\b/i, xMust: /\bimagine\b|\bimage\b|\bvideo\b/i, yt: 'Grok Imagine AI video',
    xQuery: '"Grok Imagine" (AI OR video OR prompt OR cinematic)',
  },
  {
    id: 'muse-video', name: 'Muse Video', query: 'Muse Video', mp: ['Muse Video'],
    xRe: /\bmuse\s*video\b/i, yt: 'Muse Video AI',
    xQuery: '"Muse Video" (AI OR Meta OR video OR prompt OR cinematic)',
  },
  {
    id: 'hailuo-2-3', name: 'Hailuo 2.3', query: 'Hailuo AI', mp: ['Hailuo 2.3'],
    xRe: /\bhailuo\b|\bminimax\b/i, yt: 'Hailuo 2.3 AI video',
    xQuery: '"Hailuo 2.3" OR "Hailuo AI" OR "MiniMax Hailuo" (AI OR video OR prompt OR cinematic)',
    xQueryAlt: '"Hailuo AI" min_faves:2',
  },
  {
    id: 'wan-2-6', name: 'Wan 2.6', query: 'Wan AI', mp: ['Wan 2.6', 'Wan 2.2 + Foley'],
    xRe: /wan\s*2(\.\d)?|wanx|wan-2/i, xMust: /\bvideo\b|\bai\b|\bmodel\b|\b2\.6\b|\b2\.2\b|\bwan\b/i,
    yt: 'Wan 2.6 AI video',
    xQuery: '"Wan 2.6" OR "Wan 2.2" OR "Wan AI" (AI OR video OR prompt OR cinematic)',
    xQueryAlt: '"Wan 2.6" OR "Wan 2.5" OR "Wan 2.2" min_faves:2',
  },
  {
    id: 'vidu-q3', name: 'Vidu Q3 Pro', query: 'Vidu AI', mp: ['Vidu Q3 Pro'],
    xRe: /\bvidu\b/i, yt: 'Vidu Q3 AI video',
    xQuery: '"Vidu Q3" OR "Vidu Q3 Pro" OR "Vidu AI" (AI OR video OR prompt OR cinematic)',
  },
  {
    id: 'ltx-2-3', name: 'LTX-2.3', query: 'LTX Video', mp: ['LTX-2.3', 'LTX-2'],
    xRe: /\bltx\b|\bltx-?2\b/i, yt: 'LTX-2.3 AI video',
    xQuery: '"LTX-2.3" OR "LTX 2.3" OR "LTX-2" (AI OR video OR prompt OR cinematic)',
  },
];

const SOURCE_URLS = {
  goku: 'https://huggingface.co/datasets/GokuScraper/seedance-2-prompts-datasets',
  film: 'https://huggingface.co/datasets/skylenage/FilmBench',
};
const SOURCE_NAMES = {
  goku: 'Goku OpenLab',
  av: 'Microsoft AVGen-Bench',
  film: 'FilmBench',
  seedance: 'YouMind OpenLab',
  muse: 'Awesome Muse Prompts',
  musecommunity: 'APIModels Muse Prompts',
  grokcommunity: 'YouMind Grok Imagine',
};

const SPAM_RE = /\b(onlyfans|nsfw|porn|pornhub|xxx|hentai|escort|camgirl|sex|nude|nudes|giveaway|follow\s?back|f4f|l4l|airdrop|crypto|cryptocurrency|memecoin|pump|casino|betting|sportsbook|affiliate|promo\s?code|discount\s?code|referral|buy\s+followers|free\s+followers|join\s+my|dm\s+me|18\+|whatsapp|telegram)\b/i;
const LISTICLE_RE = /(\b(?:new\s+|must-?know\s+|top\s+)?\d+\+?\s+(?:new\s+)?ai\s+tools\b)|(?:ai\s+tools\s+(?:you\s+should\s+know|everyone\s+should\s+know|to\s+work\s+smarter|that\s+will\s+save|probably\s+haven))|(?:free\s+ai\s+video\s+generators?\s+(?:for|you))|(?:follow\s+for\s+more|bookmark\s+this|free\s+credits|link\s+in\s+bio|dm\s+me\s+if)|(?:all\s+free,?\s+just\s+copy\s+and\s+paste)/i;
const SPAM_HANDLE_RE = /(bot|giveaway|promo|deals?|casino|bet)\d*$/i;

const STOPWORDS = new Set(('the and for with from this that you your are was how what why who new now out all can has have its into about just more than then them they will not but one two get got use using used make made here there when where which while also like best top free day days today video videos prompt prompts model models image images ai is it to of in on at by or an as be do my we he she his her our their no so up me if vs via per may much very most some any only over after before first last still even ever well off own http https www com tco amp rt a an the').split(/\s+/));

/* ------------------------------------------------------------------ */
/* Mindcase API client                                                 */
/* ------------------------------------------------------------------ */
const spend = { usd: 0, calls: 0, rows: 0 };

async function apiFetch(url, opts = {}, retry = 1) {
  let lastErr;
  for (let attempt = 0; attempt <= retry; attempt++) {
    try {
      const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(150000) });
      const text = await res.text();
      let body;
      try { body = JSON.parse(text); } catch { body = { error: { message: text.slice(0, 300) } }; }
      if (!res.ok && res.status >= 500 && attempt < retry) { lastErr = new Error(`HTTP ${res.status}`); await sleep(1500); continue; }
      return { res, body };
    } catch (e) {
      lastErr = e;
      if (attempt < retry) await sleep(1500);
    }
  }
  throw lastErr;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function mindcaseRun(apiId, params) {
  const idem = crypto.randomUUID();
  const url = `${API}/data/${apiId}/run?wait=true`;
  const headers = {
    Authorization: `Bearer ${KEY}`,
    'Content-Type': 'application/json',
    'Idempotency-Key': idem,
  };
  let { res, body } = await apiFetch(url, { method: 'POST', headers, body: JSON.stringify({ params }) }, 1);
  if (!res.ok) {
    const msg = body?.error?.message || body?.error || `HTTP ${res.status}`;
    const err = new Error(`${apiId}: ${msg}`);
    err.status = res.status;
    throw err;
  }
  // wait=true holds up to 60s. If still running, poll the job results.
  let job = body;
  let guard = 0;
  let misses = 0;
  const pollMax = Math.max(5, Math.min(150, Number(process.env.RADAR_POLL_MAX || 150)));
  while (job && ['queued', 'running'].includes(job.status) && guard++ < pollMax) {
    await sleep(2000);
    const polled = await apiFetch(`${API}/jobs/${job.job_id}/results`, { headers: { Authorization: `Bearer ${KEY}` } }, 1);
    if (polled.res.status === 404) {
      // The results endpoint is load-balanced and can briefly answer 404 while the job is still running.
      if (++misses > 45) throw new Error(`${apiId}: poll HTTP 404 (job not visible after ${misses} tries)`);
      continue;
    }
    if (!polled.res.ok) throw new Error(`${apiId}: poll HTTP ${polled.res.status}`);
    misses = 0;
    job = polled.body;
  }
  if (job.status && !['completed'].includes(job.status)) {
    throw new Error(`${apiId}: status ${job.status} ${job.error ? '- ' + String(job.error).slice(0, 200) : ''}`);
  }
  spend.calls += 1;
  spend.usd += Number(job.usd_charged || 0);
  spend.rows += Number(job.row_count || 0);
  return job;
}

async function getBalance() {
  try {
    const { res, body } = await apiFetch(`${API}/balance`, { headers: { Authorization: `Bearer ${KEY}` } }, 1);
    return res.ok ? body : null;
  } catch { return null; }
}

/* ------------------------------------------------------------------ */
/* Normalizers                                                         */
/* ------------------------------------------------------------------ */
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const num = (n) => (Number.isFinite(Number(n)) ? Number(n) : 0);
const ymd = (d) => new Date(d).toISOString().slice(0, 10);
const round = (n, p = 0) => { const k = 10 ** p; return Math.round(n * k) / k; };

function downsample(values, maxPoints = 42) {
  const src = values.map((v) => Math.max(0, Math.min(100, Number(v) || 0)));
  if (src.length <= maxPoints) return src.map((v) => Math.round(v));
  const out = [];
  for (let i = 0; i < maxPoints; i++) {
    const a = Math.floor((i * src.length) / maxPoints);
    const b = Math.max(a + 1, Math.floor(((i + 1) * src.length) / maxPoints));
    let sum = 0;
    for (let j = a; j < b; j++) sum += src[j];
    out.push(Math.round(sum / (b - a)));
  }
  return out;
}

function buildTrend(row) {
  if (!row) return null;
  const raw = (row.interestOverTime || []).filter((p) => p && p.hasData !== false && p.value !== undefined && Number.isFinite(Number(p.value)));
  const interest = downsample(raw.map((p) => p.value));
  const vals = raw.map((p) => Number(p.value) || 0);
  const n = vals.length;
  const avg = n ? Math.round(vals.reduce((a, b) => a + b, 0) / n) : 0;
  const peak = n ? Math.max(...vals) : 0;
  const latest = n ? Math.round(vals[n - 1]) : 0;
  let deltaPct = 0;
  if (n >= 8) {
    const q = Math.max(2, Math.floor(n / 4));
    const firstMean = vals.slice(0, q).reduce((a, b) => a + b, 0) / q;
    const lastMean = vals.slice(-q).reduce((a, b) => a + b, 0) / q;
    deltaPct = Math.max(-100, Math.min(500, Math.round(((lastMean - firstMean) / Math.max(firstMean, 1)) * 100)));
  }
  const formatQ = (q) => ({
    q: clean(q.query),
    v: clean(q.formattedValue || (q.breakout ? 'Breakout' : String(q.value ?? ''))),
    breakout: !!q.breakout,
    link: q.link || '',
  });
  const rising = (row.relatedQueries?.rising || []).filter((q) => q && q.query).slice(0, 6).map(formatQ);
  const top = (row.relatedQueries?.top || []).filter((q) => q && q.query).slice(0, 5).map(formatQ);
  return {
    keyword: clean(row.keyword || ''),
    geo: row.geo || 'US',
    timeRange: row.timeRange || 'now 7-d',
    trendsUrl: row.trendsUrl || '',
    interest,
    avg, peak, latest, deltaPct,
    direction: deltaPct >= 5 ? 'up' : deltaPct <= -5 ? 'down' : 'flat',
    rising, top,
    points: n,
    from: raw[0]?.timestamp ? new Date(raw[0].timestamp * 1000).toISOString() : null,
    to: raw[n - 1]?.timestamp ? new Date(raw[n - 1].timestamp * 1000).toISOString() : null,
  };
}

function buildYouTube(body) {
  const items = (body?.data || [])
    .filter((v) => v && v.videoUrl)
    .map((v) => ({
      title: clean(v.title).slice(0, 140),
      url: v.videoUrl,
      views: num(v.views),
      likes: num(v.likes),
      comments: num(v.comments),
      published: v.published || '',
      channel: clean(v.channel).slice(0, 80),
      channelUrl: v.channelUrl || '',
      thumbnail: v.thumbnail || '',
      durationS: Number.isFinite(Number(v.durationS)) ? Number(v.durationS) : null,
    }));
  items.sort((a, b) => b.views - a.views);
  return items.slice(0, 5);
}

function buildX(body, model, nowMs, altBody = null) {
  const rows = [...(body?.data || []), ...(altBody?.data || [])];
  const strict = [];
  const relaxed = [];
  const seenId = new Set();
  const seenAuthor = new Set();
  for (const w of rows) {
    if (!w || w.isReply) continue;
    const handle = clean(w.author?.handle || '').replace(/^@/, '');
    let text = clean(w.tweetText || '');
    if (!text || text.length < 16) continue;
    if (!model.xRe.test(text)) continue;
    if (SPAM_RE.test(text) || LISTICLE_RE.test(text) || SPAM_HANDLE_RE.test(handle)) continue;
    if (seenId.has(w.tweetId)) continue;
    seenId.add(w.tweetId);
    text = text.replace(/\s*https?:\/\/t\.co\/\w+\s*$/i, '').trim();
    if (text.length < 16) continue;
    const item = {
      id: String(w.tweetId || ''),
      url: w.tweetUrl || (handle ? `https://x.com/${handle}/status/${w.tweetId}` : ''),
      text: text.slice(0, 420),
      postedDate: w.postedDate || '',
      lang: w.language || '',
      likes: num(w.likes), retweets: num(w.retweets), replies: num(w.replies), quotes: num(w.quotes), views: num(w.views),
      author: {
        name: clean(w.author?.name || handle).slice(0, 60),
        handle,
        profileUrl: w.author?.profileUrl || (handle ? `https://x.com/${handle}` : ''),
        photo: w.author?.photo || '',
        verified: !!w.author?.blueVerified,
        followers: num(w.author?.followers),
      },
      _score: 0,
    };
    const ts = Date.parse(w.postedDate || '');
    const ageH = Number.isFinite(ts) ? Math.max(0, (nowMs - ts) / 3600000) : 24;
    item._score = (item.likes + item.retweets * 2 + item.quotes * 2 + item.replies + item.views / 200) / Math.pow(ageH + 2, 0.35);
    relaxed.push(item);
    if (model.xMust && !model.xMust.test(text)) continue;
    strict.push(item);
  }
  const pool = strict.length >= 4 ? strict : (strict.length >= relaxed.length ? strict : relaxed);
  const out = [];
  for (const item of pool.sort((a, b) => b._score - a._score)) {
    if (seenAuthor.has(item.author.handle)) continue;
    seenAuthor.add(item.author.handle);
    out.push(item);
    if (out.length >= 6) break;
  }
  return out.map(({ _score, ...rest }) => rest);
}

/* ------------------------------------------------------------------ */
/* MotionPrompt catalog + prompt matching                              */
/* ------------------------------------------------------------------ */
let catalogCache = null;
const promptFileCache = new Map();

function loadCatalog() {
  if (catalogCache) return catalogCache;
  const dataDir = path.join(ROOT, 'prompts', 'data');
  const manifest = JSON.parse(fs.readFileSync(path.join(dataDir, 'manifest.json'), 'utf8'));
  const chunks = manifest.catalog.map((f) => fs.readFileSync(path.join(dataDir, f)));
  const joined = Buffer.concat(chunks);
  const base = JSON.parse(zlib.gunzipSync(joined).toString('utf8'));
  const fields = base.fields;
  const idIdx = fields.indexOf('id');
  const byId = new Map();
  for (const row of base.rows) byId.set(row[idIdx], row);
  for (const pf of manifest.patches || []) {
    let raw = fs.readFileSync(path.join(dataDir, pf));
    if (raw[0] === 0x1f && raw[1] === 0x8b) raw = zlib.gunzipSync(raw);
    const patch = JSON.parse(raw.toString('utf8'));
    if (JSON.stringify(patch.fields) !== JSON.stringify(fields)) continue;
    for (const row of patch.rows || []) byId.set(row[idIdx], row);
  }
  const excluded = new Set(manifest.excludedIds || []);
  const sourceIdx = fields.indexOf('source');
  const rows = [...byId.values()].filter((r) => !excluded.has(r[idIdx]) && !['falofficial', 'mofamuse2'].includes(r[sourceIdx]));
  catalogCache = {
    fields,
    idx: Object.fromEntries(fields.map((k, i) => [k, i])),
    rows,
    count: rows.length,
    promptCount: manifest.count,
  };
  return catalogCache;
}

/* Live catalog counts shown next to the radar data (measured from the repo, never hard-coded). */
function countStyles() {
  try {
    const raw = fs.readFileSync(path.join(ROOT, 'styles', 'data.js'), 'utf8');
    const a = raw.indexOf('['), b = raw.lastIndexOf(']');
    if (a < 0 || b <= a) return null;
    const n = JSON.parse(raw.slice(a, b + 1)).length;
    return Number.isFinite(n) ? n : null;
  } catch { return null; }
}

function countMotion() {
  try {
    const dir = path.join(ROOT, 'motion');
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, 'index.html'))).length;
  } catch { return null; }
}

function loadPromptFile(name) {
  if (promptFileCache.has(name)) return promptFileCache.get(name);
  const file = path.join(ROOT, 'prompts', 'data', `${name}.gz`);
  let data = null;
  try {
    let raw = fs.readFileSync(file);
    if (raw[0] === 0x1f && raw[1] === 0x8b) raw = zlib.gunzipSync(raw);
    data = JSON.parse(raw.toString('utf8'));
  } catch { data = null; }
  promptFileCache.set(name, data);
  return data;
}

function resolvePoster(row, ix) {
  const p = row[ix.poster] || '';
  if (!p) return '';
  if (/^https?:\/\//i.test(p)) return p;
  const enc = p.split('/').map(encodeURIComponent).join('/');
  if (SOURCE_URLS[row[ix.source]]) return `${SOURCE_URLS[row[ix.source]]}/resolve/main/${enc}`;
  if (fs.existsSync(path.join(ROOT, 'prompts', p))) return `${SITE}/prompts/${enc}`;
  return '';
}

function trendTokens(model, trends, youtube, xposts) {
  const set = new Set();
  const add = (txt) => {
    const words = String(txt || '').toLowerCase().match(/[a-z][a-z0-9-]{2,}/g) || [];
    for (const w of words) {
      const t = w.replace(/^-+|-+$/g, '');
      if (t.length < 3 || t.length > 22) continue;
      if (STOPWORDS.has(t)) continue;
      if (/^\d+$/.test(t)) continue;
      set.add(t);
    }
  };
  for (const q of [...(trends?.rising || []), ...(trends?.top || [])]) add(q.q);
  for (const v of youtube || []) add(v.title);
  for (const p of xposts || []) add(p.text);
  for (const m of model.mp) for (const w of m.toLowerCase().split(/\s+/)) set.delete(w);
  for (const w of model.query.toLowerCase().split(/\s+/)) set.delete(w);
  for (const w of ['ai', 'video', 'videos', 'prompt', 'prompts', 'cinematic', 'scene', 'model', 'film']) set.delete(w);
  return set;
}

function hashUnit(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 1000) / 1000;
}

function matchPrompts(model, tokens) {
  const cat = loadCatalog();
  const ix = cat.idx;
  const mpSet = new Set(model.mp);
  const candidates = cat.rows.filter((r) => mpSet.has(r[ix.model]));
  if (!candidates.length) return [];

  const scored = [];
  for (const r of candidates) {
    const title = String(r[ix.title] || '');
    const tags = Array.isArray(r[ix.tags]) ? r[ix.tags] : [];
    const category = String(r[ix.category] || '');
    const tl = title.toLowerCase();
    const tagl = tags.join(' ').toLowerCase();
    let score = 0;
    if (tokens.size) {
      for (const t of tokens) {
        if (tl.includes(t)) score += 3;
        else if (tagl.includes(t)) score += 2;
        else if (category.toLowerCase().includes(t)) score += 1.5;
      }
    }
    if (r[ix.featured]) score += 1.2;
    if (resolvePoster(r, ix)) score += 0.6;
    if (r[ix.ratio]) score += 0.2;
    if (Number.isFinite(Number(r[ix.duration])) && Number(r[ix.duration]) > 1) score += 0.2;
    score += hashUnit(String(r[ix.id])) * 0.9;
    scored.push({ row: r, score });
  }
  scored.sort((a, b) => b.score - a.score);

  const picked = [];
  const usedCats = new Map();
  const globalUsed = globalThis.__radarUsedPromptKeys || (globalThis.__radarUsedPromptKeys = new Set());
  let tried = 0;
  for (const { row } of scored) {
    if (picked.length >= 3 || tried > 800) break;
    const rowCat = String(row[ix.category] || 'other');
    if (usedCats.get(rowCat)) continue; // one prompt per category for variety
    const pf = row[ix.promptFile];
    const pk = row[ix.promptKey];
    if (!pf || !pk) continue;
    if (globalUsed.has(`${row[ix.promptFile]}|${pk}`)) continue;
    tried++;
    const pd = loadPromptFile(pf);
    const p = pd && pd[pk];
    const en = p && typeof p.en === 'string' ? p.en.trim() : '';
    if (!en || en.length < 100) continue;
    if (/(?:\.\.\.|…)\s*$/.test(en)) continue;
    if (SPAM_RE.test(en) || SPAM_RE.test(String(row[ix.title] || ''))) continue;
    if (picked.some((x) => x._id === row[ix.id])) continue;
    const rowTags = Array.isArray(row[ix.tags]) ? row[ix.tags] : [];
    usedCats.set(rowCat, 1);
    globalUsed.add(`${pf}|${pk}`);
    const text = en.replace(/\r\n/g, '\n');
    const rawRatio = String(row[ix.ratio] || '');
    const ratioOk = /^\d{1,2}(?:\.\d+)?:\d{1,2}(?:\.\d+)?$/.test(rawRatio) && Math.max.apply(null, rawRatio.split(':').map(Number)) <= 32;
    const durNum = Number(row[ix.duration]);
    picked.push({
      _id: row[ix.id],
      id: row[ix.id],
      title: clean(row[ix.title]).slice(0, 120),
      model: row[ix.model],
      category: rowCat,
      tags: rowTags.filter((t) => t && !/^(Benchmark|FilmBench)$/i.test(t)).slice(0, 4),
      ratio: ratioOk ? rawRatio : '',
      duration: Number.isFinite(durNum) && durNum > 0 ? durNum : null,
      author: clean(row[ix.author] || ''),
      source: SOURCE_NAMES[row[ix.source]] || String(row[ix.source] || ''),
      sourceUrl: row[ix.sourceUrl] || '',
      poster: resolvePoster(row, ix),
      pageUrl: `${SITE}/prompts/#video=${encodeURIComponent(row[ix.id])}`,
      prompt: text.slice(0, 4000),
      excerpt: clean(text).slice(0, 230),
    });
  }
  return picked.map(({ _id, ...rest }) => rest);
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */
async function pool(tasks, limit) {
  const results = new Array(tasks.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, tasks.length) }, async () => {
    while (i < tasks.length) {
      const at = i++;
      try { results[at] = { ok: true, value: await tasks[at]() }; }
      catch (e) { results[at] = { ok: false, error: e.message }; }
    }
  });
  await Promise.all(workers);
  return results;
}

function writeOut(out) {
  if (process.env.RADAR_DRY_RUN === '1') {
    console.log('[radar] dry run — not writing', OUT);
    return;
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const tmp = `${OUT}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(out));
  fs.renameSync(tmp, OUT);
  console.log(`[radar] wrote ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(1)} KB)`);
}

async function fetchTrendsWithFallback(models, errors) {
  const rows = [];
  const attempt = async (qs) => {
    const body = await mindcaseRun('google-trends/trends', { queries: qs, country: 'US', timeRange: 'now 7-d' });
    rows.push(...(body.data || []));
    console.log(`[radar] google-trends (${qs.length} ${qs.length > 1 ? 'queries' : 'query'}): ${(body.data || []).length} rows, $${Number(body.usd_charged || 0).toFixed(4)}`);
  };
  const queries = models.map((m) => m.query);
  if (queries.length > 4) {
    // A single large batch fails on the provider side; send chunks of three.
    for (let i = 0; i < queries.length; i += 3) {
      const chunk = queries.slice(i, i + 3);
      try { await attempt(chunk); }
      catch (e) {
        console.warn(`[radar] google-trends chunk [${chunk.join(', ')}] failed: ${e.message}`);
        for (const q of chunk) {
          try { await attempt([q]); }
          catch (e2) { errors.push(`trends ${q}: ${e2.message}`); console.error(`[radar] google-trends ${q} failed:`, e2.message); }
        }
      }
    }
    return rows;
  }
  try { await attempt(queries); return rows; }
  catch (e) { console.warn('[radar] google-trends batch failed, retrying in chunks:', e.message); }
  for (let i = 0; i < queries.length; i += 3) {
    const chunk = queries.slice(i, i + 3);
    try { await attempt(chunk); }
    catch (e) {
      console.warn(`[radar] google-trends chunk [${chunk.join(', ')}] failed: ${e.message}`);
      for (const q of chunk) {
        try { await attempt([q]); }
        catch (e2) { errors.push(`trends ${q}: ${e2.message}`); console.error(`[radar] google-trends ${q} failed:`, e2.message); }
      }
    }
  }
  return rows;
}

const heatOf = (trend) => (trend ? round(trend.avg + Math.max(-20, Math.min(60, trend.deltaPct)) * 0.25, 1) : 0);
const kstStamp = (d) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short', timeStyle: 'short' }).format(d);

async function main() {
  const t0 = Date.now();
  const now = new Date();
  const nowMs = now.getTime();
  const only = (process.env.RADAR_MODELS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const models = only.length ? RADAR_MODELS.filter((m) => only.includes(m.id)) : RADAR_MODELS;
  if (!models.length) throw new Error(`No models matched RADAR_MODELS=${only.join(',')}`);
  const concurrency = Math.max(1, Math.min(6, Number(process.env.RADAR_CONCURRENCY || 3)));
  const skipX = process.env.RADAR_SKIP_X === '1';
  const errors = [];

  // Trends-only refresh: fills/refreshes the Google Trends card while keeping
  // the YouTube, X and prompt data already in latest.json.
  if (process.env.RADAR_TRENDS_ONLY === '1') {
    const prev = JSON.parse(fs.readFileSync(OUT, 'utf8'));
    const byId = new Map(prev.models.map((m) => [m.id, m]));
    const order = new Map(prev.models.map((m, i) => [m.id, i]));
    const targets = models.filter((m) => byId.has(m.id));
    console.log(`[radar] trends-only refresh for ${targets.length} models…`);
    const rows = await fetchTrendsWithFallback(targets, errors);
    const tmap = new Map(rows.map((r) => [clean(r.keyword || '').toLowerCase(), r]));
    for (const cfg of targets) {
      const rec = byId.get(cfg.id);
      rec.trend = buildTrend(tmap.get(cfg.query.toLowerCase()) || null);
      rec.heat = heatOf(rec.trend);
    }
    prev.models.sort((a, b) => (order.get(a.id) - order.get(b.id)));
    prev.generatedAt = now.toISOString();
    prev.updatedKst = kstStamp(now);
    if (errors.length) prev.errors = errors.slice(0, 10); else delete prev.errors;
    writeOut(prev);
    const balance = await getBalance();
    console.log(`[radar] API spend this run: $${spend.usd.toFixed(4)} (${spend.calls} calls, ${spend.rows} rows) · balance: ${balance ? '$' + Number(balance.usd_remaining).toFixed(4) : 'n/a'} · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    if (errors.length) console.log(`[radar] warnings (${errors.length}): ${errors.slice(0, 5).join(' | ')}`);
    return;
  }

  console.log(`[radar] fetching ${models.length} models via Mindcase API…`);

  // 1) Google Trends — one request carries every query (chunked fallback on error).
  const trendRows = await fetchTrendsWithFallback(models, errors);
  const trendsByQuery = new Map(trendRows.map((r) => [clean(r.keyword || '').toLowerCase(), r]));

  // 2) YouTube + X — bounded parallel pool.
  const sinceX = ymd(nowMs - 9 * 864e5);
  const sinceYt = ymd(nowMs - 30 * 864e5);
  const tasks = [];
  for (const model of models) {
    tasks.push(async () => {
      try {
        return { kind: 'yt', model: model.id, body: await mindcaseRun('youtube/videos', { query: model.yt, maxResults: 5, onlyVideosNewerThan: sinceYt }) };
      } catch (e) { return { kind: 'yt', model: model.id, error: e.message }; }
    });
    if (!skipX) tasks.push(async () => {
      try {
        return { kind: 'x', model: model.id, body: await mindcaseRun('twitter/tweets', { query: `${model.xQuery} -filter:retweets -filter:replies since:${sinceX}`, maxResults: 12 }) };
      } catch (e) { return { kind: 'x', model: model.id, error: e.message }; }
    });
  }
  const results = await pool(tasks, concurrency);
  const ytByModel = new Map();
  const xByModel = new Map();
  // Each task reports its own kind and model id, so task order does not matter.
  results.forEach((r) => {
    const v = r.ok ? r.value : null;
    if (!v) return;
    if (v.error) { errors.push(`${v.model} ${v.kind}: ${v.error}`); console.error(`[radar] ${v.model} ${v.kind} failed:`, v.error); return; }
    if (v.kind === 'yt') ytByModel.set(v.model, v.body);
    else xByModel.set(v.model, v.body);
  });

  // 2b) Alternate X query for models with sparse chatter (keeps the X card useful).
  const xAltByModel = new Map();
  for (const model of models) {
    if (skipX) break;
    if (!model.xQueryAlt) continue;
    if (buildX(xByModel.get(model.id), model, nowMs).length >= 3) continue;
    try {
      const altBody = await mindcaseRun('twitter/tweets', { query: `${model.xQueryAlt} -filter:retweets -filter:replies since:${sinceX}`, maxResults: 12 });
      xAltByModel.set(model.id, altBody);
      console.log(`[radar] ${model.name} alt X query: ${(altBody.data || []).length} rows, $${Number(altBody.usd_charged || 0).toFixed(4)}`);
    } catch (e) { errors.push(`${model.id} x-alt: ${e.message}`); console.error(`[radar] ${model.id} x-alt failed:`, e.message); }
  }

  // 3) Compose model records.
  const outModels = [];
  for (const model of models) {
    const trendRow = trendsByQuery.get(model.query.toLowerCase()) || null;
    const trend = buildTrend(trendRow);
    const ytBody = ytByModel.get(model.id);
    const xBody = xByModel.get(model.id);
    const youtube = buildYouTube(ytBody);
    const xposts = buildX(xBody, model, nowMs, xAltByModel.get(model.id) || null);
    const tokens = trendTokens(model, trend, youtube, xposts);
    const prompts = matchPrompts(model, tokens);
    outModels.push({
      id: model.id,
      name: model.name,
      query: model.query,
      heat: heatOf(trend),
      trend,
      youtube,
      x: xposts,
      prompts,
    });
    console.log(`[radar] ${model.name}: trend ${trend ? `${trend.avg}/100 Δ${trend.deltaPct}%` : 'n/a'} · yt ${youtube.length} · x ${xposts.length} · prompts ${prompts.length}`);
  }

  // Keep the curated chip order (Sora 2 first); heat stays as a data field for badges.
  const balance = await getBalance();
  const out = {
    version: 1,
    generatedAt: now.toISOString(),
    updatedKst: kstStamp(now),
    geo: 'US',
    window: 'now 7-d',
    source: 'Mindcase API',
    modelCount: outModels.length,
    promptPool: loadCatalog().promptCount,
    styles: countStyles(),
    motion: countMotion(),
    models: outModels,
  };
  if (errors.length) out.errors = errors.slice(0, 10);
  writeOut(out);

  console.log(`[radar] API spend this run: $${spend.usd.toFixed(4)} (${spend.calls} calls, ${spend.rows} rows) · balance: ${balance ? '$' + Number(balance.usd_remaining).toFixed(4) : 'n/a'} · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  if (errors.length) console.log(`[radar] warnings (${errors.length}): ${errors.slice(0, 5).join(' | ')}`);
}

export { loadCatalog, countStyles, countMotion, matchPrompts, buildTrend, buildYouTube, buildX, trendTokens, resolvePoster };

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  main().catch((e) => {
    console.error('[radar] fatal:', e.message);
    process.exit(1);
  });
}
