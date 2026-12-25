#!/usr/bin/env python3
"""Shared page shell for the DX STUDIO toolkit pages
(/styles/ui-styles/, /motion/principles/, /taste/).

Reuses the exact dx-sitebar header, promo nav and footer that scripts/build-motion.py
renders on /motion/, so the three new pages share one shell with the rest of dxstudio.dev.
"""
import html
import importlib.util
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SITE = "https://dxstudio.dev"
OG = SITE + "/assets/og-dxstudio.png"
TK_V = "20261225a"
LAST_MOD = "2026-12-25"


def _load_motion():
    spec = importlib.util.spec_from_file_location("dx_build_motion", os.path.join(HERE, "build-motion.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


_BM = _load_motion()
PROMO = _BM.PROMO
FOOTER = _BM.FOOTER


def esc(s):
    return html.escape(str(s if s is not None else ""), quote=True)


def jd(obj):
    import json
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


def header(current_label, current_href=None):
    h = _BM.HEADER.replace('id="moTheme"', 'id="tkTheme"').replace('<span class="dx-current">UI Motion</span>',
                           '<span class="dx-current">%s</span>' % esc(current_label))
    h = h.replace('<a class="dx-project-link" href="/motion/" aria-current="page">',
                  '<a class="dx-project-link" href="/motion/">')
    if current_href:
        h = h.replace('<a class="dx-project-link" href="%s">' % current_href,
                      '<a class="dx-project-link" href="%s" aria-current="page">' % current_href, 1)
    return h


CROSS = [
    ("ui-styles", "/styles/ui-styles/", "UI Styles", "89"),
    ("principles", "/motion/principles/", "Motion Principles", "23"),
    ("taste", "/taste/", "Taste", "76·64"),
    ("motion", "/motion/", "UI Motion", "100"),
    ("game-art", "/styles/game-art/", "Game Art", "20"),
    ("styles", "/styles/", "Styles", "752"),
]


def cross_nav(current):
    out = ['<nav class="tk-cross" aria-label="DX STUDIO toolkit">']
    for key, href, label, n in CROSS:
        if key == current:
            out.append('<span aria-current="page">%s <b>%s</b></span>' % (esc(label), esc(n)))
        else:
            out.append('<a href="%s">%s <b>%s</b></a>' % (href, esc(label), esc(n)))
    out.append("</nav>")
    return "".join(out)


def head(title, desc, url, keywords, ld_list, page_css, page_js, lang_alt=None):
    ld = "\n".join('<script type="application/ld+json">%s</script>' % jd(x) for x in ld_list)
    return f'''<meta charset="utf-8">
<meta name="google-adsense-account" content="ca-pub-1186027996487922">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#ffffff">
<meta name="color-scheme" content="light dark">
<meta name="author" content="DX STUDIO">
<meta name="keywords" content="{esc(keywords)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{esc(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DX STUDIO">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(url)}">
<meta property="og:image" content="{OG}">
<meta property="og:image:alt" content="DX STUDIO — design &amp; motion resources">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ko_KR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@kivo_ix">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{OG}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
{ld}
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5.0.18/index.css">
<link rel="stylesheet" href="/assets/dx-platform.css?v=20261223-mob1">
<link rel="stylesheet" href="/prompts/promo.css?v=20261223a">
<link rel="stylesheet" href="/assets/dx-toolkit.css?v={TK_V}">
<link rel="stylesheet" href="{page_css}?v={TK_V}">
<script>try{{var t=localStorage.getItem('dx-theme');if(t==='dark'||t==='light')document.documentElement.dataset.dxTheme=t;}}catch(e){{}}</script>
<script defer src="/assets/dx-platform.js?v=20261218-hub1"></script>
<script defer src="/assets/dx-toolkit.js?v={TK_V}"></script>
<script defer src="{page_js}?v={TK_V}"></script>
<script defer src="/assets/web-monetization-config.js?v=20261209a"></script>
<script defer src="/assets/web-monetization.js?v=20261224b"></script>'''


def mit_box(source_url, project, copyright_line, license_rel, license_text, note):
    files = license_rel.split("|")
    links = "".join(
        '<a href="%s" target="_blank" rel="noopener">LICENSE 원문 파일 (%s)</a>' % (esc(f), esc(os.path.basename(f)))
        for f in files
    )
    return f'''<div class="tk-attr-src">
<p><strong>{esc(project)}</strong> — <span>{note}</span></p>
<p>Copyright {esc(copyright_line)} · <strong>MIT License</strong> · 원본: <a href="{esc(source_url)}" target="_blank" rel="noopener nofollow">{esc(source_url.replace("https://", ""))}</a></p>
<details><summary>MIT 라이선스 전문 보기</summary><pre>{esc(license_text.strip())}</pre></details>
<div class="tk-attr-links">{links}<a href="{esc(source_url)}" target="_blank" rel="noopener nofollow">GitHub 원본 →</a></div>
</div>'''


def read_license(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return f.read()


def attribution(title, intro, blocks, extra_html=""):
    return f'''<section class="tk-attr" aria-label="출처 및 라이선스">
<h2>{esc(title)}</h2>
<p>{intro}</p>
{blocks}
{extra_html}
</section>'''


def cta(from_key, heading, body):
    return f'''<section class="tk-cta" aria-label="제작 및 견적">
<div><h2>{heading}</h2><p>{body}</p></div>
<div class="tk-cta-actions">
<a class="tk-cta-primary" href="/quote/?topic=landing&amp;from={from_key}">이 리소스로 원페이지 제작 맡기기 →</a>
<a class="tk-cta-ghost" href="/quote/?from={from_key}">웹·앱 전체 제작 견적 문의 →</a>
</div>
</section>'''
