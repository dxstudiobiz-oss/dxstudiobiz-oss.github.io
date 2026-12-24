// LaunchDesk — AI 자동 작성(prefill) + 로고·스크린샷 업로드 Worker
// 라우트: dxstudio.dev/api/launchdesk/*
//  - POST /api/launchdesk/prefill  {url, lang}  → 페이지를 읽어 제품명·한 줄 소개·설명·카테고리·타깃 초안 생성
//  - POST /api/launchdesk/upload   {kind, filename, contentType, dataUrl} → Supabase Storage(launchdesk-assets) 업로드 후 공개 URL 반환
//  - GET  /api/launchdesk/health
// 시크릿은 Worker 환경변수(env.AI 바인딩, env.SUPABASE_SERVICE_ROLE)에만 두고 프론트엔드로 내보내지 않는다.

const MODEL = '@cf/meta/llama-4-scout-17b-16e-instruct';
const ALLOWED_ORIGIN = 'https://dxstudio.dev';
const BUCKET = 'launchdesk-assets';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_HTML_BYTES = 512 * 1024;
const MAX_JSON_BYTES = 9 * 1024 * 1024; // base64 포함 업로드 본문 상한

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  'Vary': 'Origin'
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS_HEADERS, ...extraHeaders }
  });
}

const tidy = (value, cap) => typeof value === 'string'
  ? value.replace(/<[^>]{0,800}>/g, ' ')
      .replace(/[\u0000-\u001f\u200b-\u200d\u202a-\u202e\u2066-\u2069]+/g, ' ')
      .replace(/\s+/g, ' ').trim().slice(0, cap)
  : '';

const entities = (s) => String(s || '')
  .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#39;|&apos;/gi, "'")
  .replace(/&quot;/gi, '"').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch { return ' '; } })
  .replace(/&#(\d+);/g, (_, d) => { try { return String.fromCodePoint(parseInt(d, 10)); } catch { return ' '; } });

const attrs = (tag) => Object.fromEntries(
  [...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(([, key, a, b]) => [key.toLowerCase(), a ?? b])
);

// IPv4 사설·예약 대역: 0/8, 10/8, 100.64/10, 127/8, 169.254/16, 172.16/12, 192.168/16, 198.18/15, 224/4 이상
function isPrivateIPv4(p) {
  if (!Array.isArray(p) || p.length !== 4 || p.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  if (p[0] === 0 || p[0] === 10 || p[0] === 127) return true;
  if (p[0] === 169 && p[1] === 254) return true;
  if (p[0] === 172 && p[1] >= 16 && p[1] <= 31) return true;
  if (p[0] === 192 && p[1] === 168) return true;
  if (p[0] === 100 && p[1] >= 64 && p[1] <= 127) return true;
  if (p[0] === 198 && (p[1] === 18 || p[1] === 19)) return true;
  if (p[0] >= 224) return true;
  return false;
}

// IPv6 리터럴을 8개 16비트 그룹으로 펼친다. ::ffff:7f00:1(hex)과 ::ffff:127.0.0.1(dotted) 둘 다 처리한다.
function ipv6Groups(literal) {
  let h = literal.toLowerCase();
  const dotted = h.match(/(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (dotted) {
    const o = dotted[1].split('.').map(Number);
    if (o.some(n => n > 255)) return null;
    h = h.slice(0, dotted.index) + ((o[0] << 8) | o[1]).toString(16) + ':' + ((o[2] << 8) | o[3]).toString(16);
  }
  const halves = h.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const fill = 8 - head.length - tail.length;
  if (halves.length === 1 ? fill !== 0 : fill < 0) return null;
  const groups = [...head, ...Array(Math.max(fill, 0)).fill('0'), ...tail]
    .map(g => (/^[0-9a-f]{1,4}$/.test(g) ? parseInt(g, 16) : NaN));
  if (groups.length !== 8 || groups.some(Number.isNaN)) return null;
  return groups;
}

function isPrivateIPv6(literal) {
  const g = ipv6Groups(literal);
  if (!g) return true; // 해석할 수 없는 IPv6 리터럴은 차단
  if (g.every(x => x === 0)) return true; // ::
  if (g.slice(0, 7).every(x => x === 0) && g[7] === 1) return true; // ::1
  if ((g[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 (unique local)
  if ((g[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 (link-local)
  if ((g[0] & 0xff00) === 0xff00) return true; // ff00::/8 (multicast)
  const v4 = () => isPrivateIPv4([g[6] >> 8, g[6] & 0xff, g[7] >> 8, g[7] & 0xff]);
  if (g.slice(0, 5).every(x => x === 0) && g[5] === 0xffff) return v4(); // IPv4-mapped ::ffff:0:0/96
  if (g.slice(0, 6).every(x => x === 0) && (g[6] || g[7])) return v4(); // IPv4-compatible ::a.b.c.d
  if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every(x => x === 0)) return v4(); // NAT64 64:ff9b::/96
  return false;
}

// DNS 와일드카드로 사설 IP를 가리키는 이름(127.0.0.1.nip.io 등)과 로컬 전용 도메인
const PRIVATE_HOST_SUFFIXES = ['.localhost', '.local', '.internal', '.localtest.me', '.nip.io', '.sslip.io', '.xip.io'];

function isPrivateHost(hostname) {
  const h = String(hostname || '').toLowerCase().trim().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (!h || h === 'localhost') return true;
  if (PRIVATE_HOST_SUFFIXES.some(s => h === s.slice(1) || h.endsWith(s))) return true;
  if (h.includes(':')) return isPrivateIPv6(h);
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) return isPrivateIPv4(h.split('.').map(Number));
  return false;
}

function safeTarget(raw) {
  let u;
  try { u = new URL(String(raw || '').trim()); } catch { return null; }
  // 공개 https(기본 포트 443)만 허용한다. http·비표준 포트·계정정보·사설 호스트는 차단.
  if (u.protocol !== 'https:') return null;
  if (u.username || u.password) return null;
  if (u.port && u.port !== '443') return null;
  if (isPrivateHost(u.hostname)) return null;
  if (u.href.length > 2048) return null;
  return u;
}

// ---- IP 기준 레이트리밋 ----
// 1) isolate 메모리 Map: 같은 isolate 안의 고정 창 카운터
// 2) Cloudflare Cache API: 같은 콜로의 다른 isolate까지 공유하는 2차 카운터
// 둘 중 하나라도 한도를 넘으면 429를 돌려준다.
const RATE_LIMITS = {
  prefill: { minute: 8, hour: 45 },
  upload:  { minute: 10, hour: 60 }
};
const rateMem = new Map();

function bumpRateMemory(scope, ip, minute, hour, limits) {
  const nowSec = Math.floor(Date.now() / 1000);
  let blocked = false;
  const specs = [
    [`${scope}:${ip}:m:${minute}`, limits.minute, 90],
    [`${scope}:${ip}:h:${hour}`, limits.hour, 3660]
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
  if (typeof caches === 'undefined' || !caches || !caches.default) return false;
  try {
    const cache = caches.default;
    let blocked = false;
    const specs = [
      ['m:' + minute, limits.minute, 120],
      ['h:' + hour, limits.hour, 3660]
    ];
    for (const [suffix, max, ttl] of specs) {
      const key = new Request(`https://dxstudio.dev/__ratelimit/launchdesk/${scope}/${encodeURIComponent(ip)}/${suffix}`);
      const hit = await cache.match(key);
      let n = hit ? (parseInt(await hit.text(), 10) || 0) : 0;
      n += 1;
      if (n > max) blocked = true;
      await cache.put(key, new Response(String(n), { headers: { 'Cache-Control': `max-age=${ttl}` } }));
    }
    return blocked;
  } catch { return false; }
}

async function rateLimited(request, scope) {
  const ip = (request.headers.get('CF-Connecting-IP') || 'unknown').trim().slice(0, 64);
  const nowSec = Math.floor(Date.now() / 1000);
  const minute = Math.floor(nowSec / 60), hour = Math.floor(nowSec / 3600);
  const limits = RATE_LIMITS[scope];
  const memBlocked = bumpRateMemory(scope, ip, minute, hour, limits);
  const cacheBlocked = await bumpRateCache(scope, ip, minute, hour, limits);
  return memBlocked || cacheBlocked;
}

async function fetchBounded(rawUrl, maxBytes, accept, timeoutMs = 9000) {
  let current = safeTarget(rawUrl);
  if (!current) throw new Error('invalid_url');
  for (let hop = 0; hop < 4; hop++) {
    const res = await fetch(current.href, {
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        'accept': accept,
        'accept-language': 'ko,en;q=0.8',
        'user-agent': 'Mozilla/5.0 (compatible; LaunchDeskBot/1.0; +https://dxstudio.dev/launchdesk/)'
      }
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) throw new Error('bad_redirect');
      current = safeTarget(new URL(loc, current.href).href);
      if (!current) throw new Error('invalid_redirect');
      continue;
    }
    if (!res.ok || !res.body) throw new Error('fetch_failed_' + res.status);
    const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const reader = res.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (total < maxBytes) {
        const { done, value } = await reader.read();
        if (done) break;
        const part = value.length > maxBytes - total ? value.subarray(0, maxBytes - total) : value;
        chunks.push(part);
        total += part.length;
      }
    } finally {
      await reader.cancel().catch(() => {});
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) { bytes.set(c, offset); offset += c.length; }
    return { bytes, type, url: current.href, truncated: total >= maxBytes };
  }
  throw new Error('too_many_redirects');
}

function extractPage(html) {
  const meta = {};
  for (const m of html.matchAll(/<meta\b[^>]{0,3000}>/gi)) {
    const a = attrs(m[0]);
    const k = (a.property || a.name || a.itemprop || '').toLowerCase();
    if (k && a.content && !(k in meta)) meta[k] = tidy(entities(a.content), 600);
  }
  const titleTag = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const title = tidy(entities(titleTag.replace(/<[^>]+>/g, ' ')), 200);
  const headings = [...html.matchAll(/<h[12]\b[^>]*>([\s\S]{0,500}?)<\/h[12]>/gi)]
    .slice(0, 8)
    .map(m => tidy(entities(m[1].replace(/<[^>]+>/g, ' ')), 160))
    .filter(Boolean);
  let body = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  body = tidy(entities(body), 7000);
  return {
    title,
    ogTitle: meta['og:title'] || meta['twitter:title'] || '',
    ogDesc: meta['og:description'] || meta['twitter:description'] || meta['description'] || '',
    siteName: meta['og:site_name'] || '',
    headings,
    body
  };
}

function extractAppleId(u) {
  const m = u.pathname.match(/\/id(\d+)/i);
  return m ? m[1] : null;
}

async function gatherSource(u, lang) {
  const host = u.hostname.toLowerCase();
  // Apple App Store → 공식 iTunes lookup API
  if (host === 'apps.apple.com' || host.endsWith('.apps.apple.com')) {
    const id = extractAppleId(u);
    if (id) {
      const cc = u.pathname.match(/^\/([a-z]{2})\//i)?.[1]?.toLowerCase() || (lang === 'ko' ? 'kr' : 'us');
      try {
        const lookup = await fetchBounded(`https://itunes.apple.com/lookup?country=${encodeURIComponent(cc)}&entity=software&id=${id}`, 320000, 'application/json');
        const data = JSON.parse(new TextDecoder().decode(lookup.bytes));
        const row = (data.results || []).find(a => String(a.trackId) === id) || (data.results || [])[0];
        if (row) {
          return {
            kind: 'app_store',
            sourceUrl: u.href,
            name: tidy(row.trackName, 80),
            title: tidy(row.trackName, 100),
            desc: tidy(row.description, 5000),
            genre: tidy(row.primaryGenreName, 60),
            seller: tidy(row.sellerName, 80),
            body: ''
          };
        }
      } catch { /* fall through to generic HTML */ }
    }
  }
  // Google Play → HTML og 태그
  if (host === 'play.google.com') {
    const id = u.searchParams.get('id');
    if (id && /^[A-Za-z][\w]*(\.[A-Za-z][\w]*)+$/.test(id)) {
      const pageUrl = `https://play.google.com/store/apps/details?id=${encodeURIComponent(id)}&hl=${lang === 'en' ? 'en' : 'ko'}&gl=${lang === 'en' ? 'US' : 'KR'}`;
      const page = await fetchBounded(pageUrl, MAX_HTML_BYTES, 'text/html,application/xhtml+xml');
      const html = new TextDecoder().decode(page.bytes);
      const p = extractPage(html);
      return {
        kind: 'play_store',
        sourceUrl: u.href,
        name: '',
        title: p.ogTitle || p.title,
        desc: p.ogDesc || '',
        genre: '',
        seller: '',
        body: p.headings.concat([p.body]).join('\n').slice(0, 5000)
      };
    }
  }
  // 일반 웹사이트 / 앱 링크
  const page = await fetchBounded(u.href, MAX_HTML_BYTES, 'text/html,application/xhtml+xml');
  const html = new TextDecoder().decode(page.bytes);
  const p = extractPage(html);
  return {
    kind: 'website',
    sourceUrl: page.url,
    name: '',
    title: p.ogTitle || p.title,
    desc: p.ogDesc || '',
    genre: '',
    seller: p.siteName,
    body: [p.headings.join(' | '), p.body].filter(Boolean).join('\n').slice(0, 6000)
  };
}

function parseAiJson(raw) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) return raw;
  if (typeof raw !== 'string') return null;
  let s = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  try { return JSON.parse(s); } catch { /* continue */ }
  const start = s.indexOf('{');
  const end = s.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try { return JSON.parse(s.slice(start, end + 1)); } catch { /* continue */ }
  }
  return null;
}

const isKo = (lang) => String(lang || '').toLowerCase().startsWith('ko');

function fallbackDraft(src, lang) {
  const ko = isKo(lang);
  let name = tidy(src.name || src.title || '', 80);
  if (!name) name = new URL(src.sourceUrl).hostname.replace(/^www\./, '');
  // "Acme — Analytics for X" / "Acme | Home" → 앞부분 브랜드명만
  const shortName = tidy(name.split(/\s[—|·:-]\s|[\-|–—]\s/)[0] || name, 60);
  const rawDesc = tidy(src.desc || src.body.split('\n').slice(1).join(' '), 600);
  const firstSentence = rawDesc.split(/(?<=[.!?。다])\s+/)[0] || rawDesc;
  const tagline = tidy(firstSentence, 100);
  const description = tidy(rawDesc, 480) || (ko ? `${shortName}에 대한 소개가 페이지에서 확인되지 않았습니다. 내용을 직접 보충해 주세요.` : 'No description could be read from the page. Please add the details manually.');
  const genreBits = [src.genre, src.seller].filter(Boolean);
  return {
    name: shortName || name,
    tagline,
    description,
    category: tidy(src.genre || '', 50),
    target: '',
    _genreBits: genreBits
  };
}

async function aiDraft(src, lang, env) {
  const ko = isKo(lang);
  const sourceText = [
    'URL: ' + src.sourceUrl,
    'Page kind: ' + src.kind,
    'Title: ' + tidy(src.title, 140),
    src.name ? 'Store name: ' + tidy(src.name, 80) : '',
    src.genre ? 'Category: ' + tidy(src.genre, 60) : '',
    src.seller ? 'Seller/Publisher: ' + tidy(src.seller, 80) : '',
    'Description: ' + tidy(src.desc, 2200),
    src.body ? 'Page text: ' + tidy(src.body, 3000) : ''
  ].filter(Boolean).join('\n');

  const system = ko
    ? '당신은 스타트업·앱 디렉터리 등록 대행 서비스의 카피라이터입니다. 아래 공개 페이지 내용만 근거로 제품 소개를 작성해 JSON 객체 하나만 출력하세요. 키는 name, tagline, description, category, target 입니다. name은 제품명(2~60자), tagline은 100자 이하의 매력적인 한 줄 소개, description은 무엇을 하는지·누구에게 좋은지·차별점을 담은 2~4문장(500자 이하), category는 짧은 카테고리(예: "AI 툴 · 생산성"), target은 주요 타깃 사용자(예: "1인 앱 개발자, 인디 창업자")입니다. 페이지에 없는 기능은 지어내지 말고, 가격·연락처·이메일은 쓰지 마세요. 모든 값은 한국어로 쓰세요.'
    : 'You write launch-directory submission copy. Using only the public page content below, output a single JSON object with keys: name (product name, 2-60 chars), tagline (one-line pitch, max 100 chars), description (2-4 sentences, max 500 chars: what it does, who it is for, what makes it different), category (short category, e.g. "AI Tool · Productivity"), target (main target user, e.g. "indie app developers and founders"). Do not invent features that are not on the page and do not include prices, emails or contact details. Write every value in English.';

  const out = await env.AI.run(MODEL, {
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: sourceText }
    ],
    max_tokens: 700,
    temperature: 0.2,
    response_format: { type: 'json_object' }
  });
  const parsed = parseAiJson(out?.response ?? out?.result ?? out);
  if (!parsed) throw new Error('ai_parse_failed');

  const fb = fallbackDraft(src, lang);
  const name = tidy(String(parsed.name || ''), 60) || fb.name;
  const tagline = tidy(String(parsed.tagline || ''), 100) || fb.tagline;
  const description = tidy(String(parsed.description || ''), 500) || fb.description;
  const category = tidy(String(parsed.category || ''), 60) || fb.category;
  const target = tidy(String(parsed.target || ''), 80);
  if (!name || (!tagline && !description)) throw new Error('ai_empty');
  return { name, tagline, description, category, target, provider: 'ai' };
}

function sniffImage(bytes) {
  if (!bytes || bytes.length < 12) return null;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return 'image/gif';
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
  return null;
}

// data URL 전체 길이를 상한(MAX_JSON_BYTES)으로 제한하고, 정규식도 같은 길이 안에서만 동작하게 한다.
// (이전에는 String(dataUrl).slice(0, 200)으로 base64 본문이 133바이트에서 잘렸다.)
const DATA_URL_RE = /^data:([\w.+/-]{1,64});base64,([A-Za-z0-9+/=\s]{1,9000000})$/;

function decodeDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string') return null;
  const raw = dataUrl.trim();
  if (raw.length < 24 || raw.length > MAX_JSON_BYTES) return null;
  const m = DATA_URL_RE.exec(raw);
  if (!m) return null;
  const declared = m[1].toLowerCase();
  let bin;
  try { bin = atob(m[2].replace(/\s+/g, '')); } catch { return null; }
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { declared, bytes };
}

async function handlePrefill(request, env) {
  if (await rateLimited(request, 'prefill')) {
    return json({ ok: false, code: 'rate_limited', message: 'Too many requests. Please try again in a minute.' }, 429, { 'Retry-After': '60' });
  }
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, code: 'bad_json', message: 'Invalid JSON body.' }, 400); }
  const u = safeTarget(body?.url);
  if (!u) return json({ ok: false, code: 'invalid_url', message: 'Enter a valid public http(s) app or website URL.' }, 400);
  const lang = isKo(body?.lang) ? 'ko' : 'en';
  let src;
  try {
    src = await gatherSource(u, lang);
  } catch (e) {
    return json({ ok: false, code: 'fetch_failed', message: 'Could not read the page. Check the link or fill in the fields manually.' }, 422);
  }
  let result = null;
  try {
    result = await aiDraft(src, lang, env);
  } catch (e) {
    if (!env?.AI?.run) {
      // AI 바인딩이 없는 환경에서도 페이지 메타데이터로 초안을 채워 준다.
    }
  }
  if (!result) {
    const fb = fallbackDraft(src, lang);
    result = { name: fb.name, tagline: fb.tagline, description: fb.description, category: fb.category, target: fb.target, provider: 'meta' };
  }
  return json({
    ok: true,
    data: {
      name: result.name,
      tagline: result.tagline,
      description: result.description,
      category: result.category,
      target: result.target,
      website: u.href,
      kind: src.kind,
      provider: result.provider
    }
  });
}

async function handleUpload(request, env) {
  if (await rateLimited(request, 'upload')) {
    return json({ ok: false, code: 'rate_limited', message: 'Too many uploads. Please try again in a minute.' }, 429, { 'Retry-After': '60' });
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE) {
    return json({ ok: false, code: 'not_configured', message: 'Upload is not configured.' }, 503);
  }
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, code: 'bad_json', message: 'Invalid JSON body.' }, 400); }
  const kind = body?.kind === 'logo' ? 'logo' : body?.kind === 'screenshot' ? 'screenshot' : null;
  if (!kind) return json({ ok: false, code: 'bad_kind', message: 'kind must be logo or screenshot.' }, 400);
  const decoded = decodeDataUrl(body?.dataUrl);
  if (!decoded) return json({ ok: false, code: 'bad_file', message: 'Image data is invalid.' }, 400);
  const { declared, bytes } = decoded;
  if (bytes.length === 0) return json({ ok: false, code: 'empty_file', message: 'File is empty.' }, 400);
  if (bytes.length > MAX_IMAGE_BYTES) return json({ ok: false, code: 'too_large', message: 'Image must be 5MB or smaller.' }, 413);
  const sniffed = sniffImage(bytes);
  const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  if (!sniffed || !allowed.includes(sniffed) || (declared !== sniffed && !(declared === 'image/jpg' && sniffed === 'image/jpeg'))) {
    return json({ ok: false, code: 'unsupported_type', message: 'Only PNG, JPG, WEBP or GIF images are allowed.' }, 415);
  }
  const ext = sniffed === 'image/jpeg' ? 'jpg' : sniffed.split('/')[1];
  const path = `${kind}/${crypto.randomUUID()}.${ext}`;
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  const uploadUrl = `${env.SUPABASE_URL}/storage/v1/object/${BUCKET}/${encodedPath}`;
  const up = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'apikey': env.SUPABASE_SERVICE_ROLE,
      'Authorization': 'Bearer ' + env.SUPABASE_SERVICE_ROLE,
      'Content-Type': sniffed,
      'Cache-Control': 'max-age=31536000',
      'x-upsert': 'false'
    },
    body: bytes
  });
  if (!up.ok) {
    const detail = await up.text().catch(() => '');
    console.warn('launchdesk_upload_failed', up.status, detail.slice(0, 200));
    return json({ ok: false, code: 'storage_failed', message: 'Upload failed. Please try again.' }, 502);
  }
  const publicUrl = `${env.SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${encodedPath}`;
  return json({ ok: true, data: { url: publicUrl, kind, bytes: bytes.length, contentType: sniffed } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');
    const origin = request.headers.get('Origin');
    const isHealth = path === '/api/launchdesk/health' && request.method === 'GET';
    // health GET만 Origin 없이 허용한다. 나머지(prefill·upload·OPTIONS)는 허용 오리진을 정확히 요구한다.
    if (!isHealth && origin !== ALLOWED_ORIGIN) {
      return new Response(JSON.stringify({ ok: false, code: 'forbidden_origin' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
    }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
    try {
      if (isHealth) {
        return json({ ok: true, service: 'dxstudio-launchdesk', ai: Boolean(env?.AI?.run) });
      }
      if (path === '/api/launchdesk/prefill' && request.method === 'POST') {
        return await handlePrefill(request, env);
      }
      if (path === '/api/launchdesk/upload' && request.method === 'POST') {
        if (Number(request.headers.get('content-length') || 0) > MAX_JSON_BYTES) {
          return json({ ok: false, code: 'too_large', message: 'Image must be 5MB or smaller.' }, 413);
        }
        return await handleUpload(request, env);
      }
      return json({ ok: false, code: 'not_found' }, 404);
    } catch (e) {
      console.warn('launchdesk_worker_error', e && e.message);
      return json({ ok: false, code: 'server_error', message: 'Something went wrong. Please try again.' }, 500);
    }
  }
};
