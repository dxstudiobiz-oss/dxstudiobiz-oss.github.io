/* DX STUDIO · MotionPrompt — "Open in …" tool links (single config map)
 *
 * Every "Open in <tool>" button in the prompt detail view reads from this file.
 * When an AI creator / affiliate program approves a tracking link, change ONLY
 * that tool's `url` line below (and set `affiliate: true` so the link gets
 * rel="sponsored nofollow"). Every catalog model mapped to that tool updates
 * at once — no other file needs editing.
 *
 * status: official = plain official tool page. No affiliate / referral code yet.
 */
window.DX_TOOL_LINKS = {
  tools: {
    kling:      { name: "Kling AI",            url: "https://kling.ai/app/",                           affiliate: false },
    runway:     { name: "Runway",              url: "https://runway.com/",                             affiliate: false },
    pixverse:   { name: "PixVerse",            url: "https://pixverse.ai/",                            affiliate: false },
    sora:       { name: "Sora",                url: "https://sora.com/",                               affiliate: false },
    veo:        { name: "Google Flow",         url: "https://flow.google.com/",                        affiliate: false },
    gemini:     { name: "Gemini",              url: "https://gemini.google.com/",                      affiliate: false },
    seedance:   { name: "Dreamina",            url: "https://dreamina.capcut.com/tools/seedance-2-0",  affiliate: false },
    grok:       { name: "Grok Imagine",        url: "https://grok.com/imagine",                        affiliate: false },
    vidu:       { name: "Vidu",                url: "https://www.vidu.com/",                           affiliate: false },
    hailuo:     { name: "Hailuo AI",           url: "https://hailuoai.video/",                         affiliate: false },
    wan:        { name: "Wan",                 url: "https://wan.video/",                              affiliate: false },
    ltx:        { name: "LTX Studio",          url: "https://ltx.io/studio",                           affiliate: false },
    muse:       { name: "fal.ai · Muse",       url: "https://fal.ai/muse-video-2",                     affiliate: false },
    museImage:  { name: "fal.ai · Muse Image", url: "https://fal.ai/muse-image",                       affiliate: false },
    happyhorse: { name: "HappyHorse",          url: "https://www.happyhorse.com/",                     affiliate: false },
    ovi:        { name: "Ovi",                 url: "https://aaxwaz.github.io/Ovi/",                   affiliate: false },
    mova:       { name: "MOVA",                url: "https://github.com/OpenMOSS/MOVA",                affiliate: false }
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
    "Seedance 2.0": "seedance",
    "Seedance 1.5 Pro": "seedance",
    "Seedance 1.0": "seedance",
    "Grok Imagine Video": "grok",
    "Vidu Q3 Pro": "vidu",
    "Vidu Q2 Pro": "vidu",
    "Hailuo 2.3": "hailuo",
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
  }
};
