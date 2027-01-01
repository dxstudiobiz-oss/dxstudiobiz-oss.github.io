/* DX STUDIO · MotionPrompt — "Open in …" tool links (single config map)
 *
 * Every "Open in <tool>" button in the prompt detail view reads from this file.
 * When an AI creator / affiliate program approves a tracking link, change ONLY
 * that tool's `url` line below (and set `affiliate: true` so the link gets
 * rel="sponsored nofollow"). Every catalog model mapped to that tool updates
 * at once — no other file needs editing.
 *
 * status: official = plain official tool page. No affiliate / referral code yet.
 *
 * 2026-12-26 — approved affiliate tools (11) are listed below with
 * `affiliate: true` and point at the site's own redirect pages
 * https://dxstudio.dev/go/{slug}/ (noindex,nofollow; the partner URL lives in
 * that page, so a link change is a one-file edit there). app.js already sets
 * rel="sponsored nofollow noopener noreferrer" when affiliate is true and
 * adds the 1-line disclosure (제휴 링크 포함 · 수수료 수취 / Includes affiliate links)
 * next to the button. A catalog model only shows the
 * button once it is mapped to one of these keys in `models` below.
 */
window.DX_TOOL_LINKS = {
  tools: {
    kling:      { name: "Kling AI",            url: "https://kling.ai/app/",                           affiliate: false },
    sora:       { name: "Sora",                url: "https://sora.com/",                               affiliate: false },
    veo:        { name: "Google Flow",         url: "https://flow.google.com/",                        affiliate: false },
    gemini:     { name: "Gemini",              url: "https://gemini.google.com/",                      affiliate: false },
    seedance:   { name: "Dreamina",            url: "https://dreamina.capcut.com/seedance/seedance-model", affiliate: false },
    grok:       { name: "Grok Imagine",        url: "https://grok.com/imagine",                        affiliate: false },
    vidu:       { name: "Vidu",                url: "https://www.vidu.com/",                           affiliate: false },
    hailuo:     { name: "Hailuo AI",           url: "https://hailuoai.video/",                         affiliate: false },
    wan:        { name: "Wan",                 url: "https://wan.video/",                              affiliate: false },
    ltx:        { name: "LTX Studio",          url: "https://ltx.io/studio",                           affiliate: false },
    muse:       { name: "fal.ai · Muse",       url: "https://fal.ai/muse-video-2",                     affiliate: false },
    museImage:  { name: "fal.ai · Muse Image", url: "https://fal.ai/muse-image",                       affiliate: false },
    happyhorse: { name: "HappyHorse",          url: "https://www.happyhorse.com/",                     affiliate: false },
    ovi:        { name: "Ovi",                 url: "https://aaxwaz.github.io/Ovi/",                   affiliate: false },
    mova:       { name: "MOVA",                url: "https://github.com/OpenMOSS/MOVA",                affiliate: false },

    /* ── 승인된 제휴 툴 (2026-12-26 · 11개) — /go/{slug}/ 리다이렉트 경유, rel="sponsored nofollow noopener noreferrer" ── */
    pixverse:   { name: "PixVerse",   url: "https://dxstudio.dev/go/pixverse/",    affiliate: true },
    pixeldojo:  { name: "Pixel Dojo", url: "https://dxstudio.dev/go/pixeldojo/",   affiliate: true },
    elevenlabs: { name: "ElevenLabs", url: "https://dxstudio.dev/go/elevenlabs/",  affiliate: true },
    akool:      { name: "AKOOL",      url: "https://dxstudio.dev/go/akool/",       affiliate: true },
    railway:    { name: "Railway",    url: "https://dxstudio.dev/go/railway/",     affiliate: true },
    make:       { name: "Make",       url: "https://dxstudio.dev/go/make/",        affiliate: true },
    bolt:       { name: "Bolt.new",   url: "https://dxstudio.dev/go/bolt/",        affiliate: true },
    submagic:   { name: "Submagic",   url: "https://dxstudio.dev/go/submagic/",    affiliate: true },
    opusclip:   { name: "OpusClip",   url: "https://dxstudio.dev/go/opusclip/",    affiliate: true },
    higgsfield: { name: "Higgsfield", url: "https://dxstudio.dev/go/higgsfield/",  affiliate: true },
    firecrawl:  { name: "Firecrawl",  url: "https://dxstudio.dev/go/firecrawl/",   affiliate: true },

    /* ── 2027-01-01 추가: 영상 생성 제휴 pollo · 신규 승인 fishaudio · kolbo (CodeRabbit은 리다이렉트 금지 조건이라 넣지 않음) ── */
    pollo:      { name: "Pollo AI",    url: "https://dxstudio.dev/go/pollo/",      affiliate: true },
    fishaudio:  { name: "Fish Audio",  url: "https://dxstudio.dev/go/fishaudio/",  affiliate: true },
    kolbo:      { name: "Kolbo.AI",    url: "https://dxstudio.dev/go/kolbo/",      affiliate: true }
  },
  /* catalog model name → tool key (unlisted model = button hidden) */
  models: {
    "Kling 2.6": "kling",
    "Kling 3.0": "kling",
    "Kling 3.0 Omni": "kling",
    "Sora 2": "sora",
    "Veo 3.1": "veo",
    "Veo 3.1 Fast": "veo",
    "Veo 3.1 Quality": "veo",
    "Gemini Omni 1.0": "gemini",
    "Seedance 2.5": "seedance",
    "Seedance 2.0": "seedance",
    "Seedance 1.5 Pro": "seedance",
    "Seedance 1.0": "seedance",
    "Grok Imagine Video": "grok",
    "Vidu Q3 Pro": "vidu",
    "Vidu Q2 Pro": "vidu",
    "Hailuo 3": "hailuo",
    "Hailuo 2.3": "hailuo",
    "Wan 3.0": "wan",
    "Wan 2.6": "wan",
    "Wan 2.2 + Foley": "wan",
    "LTX-2.3": "ltx",
    "LTX-2": "ltx",
    "Muse Video": "muse",
    "Muse Video 2": "muse",
    "Muse Image": "museImage",
    "HappyHorse 1.1": "happyhorse",
    "HappyHorse 1.0": "happyhorse",
    "Ovi 11": "ovi",
    "MOVA 360p (Emu3.5)": "mova",
    "MOVA 360p (NanoBanana 2)": "mova"
  },
  /* 복사 직후 추천 버튼(프롬프트 → 영상 호환 제휴 생성 서비스). 순서대로 표시 */
  videoReco: ["pixverse", "higgsfield", "pixeldojo", "pollo"]
};
