#!/usr/bin/env python3
"""Generate static SEO pages /styles/{id}/index.html for all 752 styles (DX STUDIO)."""
import json, os, re, sys, html

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://dxstudio.dev'

CAT_KO = {
    'dashboard': '대시보드 · SaaS', 'bold': '볼드 · 임팩트', 'commerce': '커머스',
    'editorial': '에디토리얼', 'fintech': '핀테크', 'hero': '히어로 · 랜딩',
}
THEME_KO = {'light': '라이트', 'dark': '다크'}
ROLE_KO = {
    'bg': '배경 (canvas)', 'surface': '표면 (surface)', 'text': '본문 (text)',
    'muted': '보조 텍스트 (muted)', 'accent': '강조 (accent)', 'action': '액션 (action)',
    'border': '보더 (border)', 'brand': '브랜드 (brand)',
}


def esc(s):
    return html.escape(str(s if s is not None else ''), quote=True)


def jd(obj):
    return json.dumps(obj, ensure_ascii=False).replace('</', '<\\/')


def load_data():
    raw = open(os.path.join(ROOT, 'styles/data.js'), encoding='utf-8').read()
    a, b = raw.find('['), raw.rfind(']')
    return json.loads(raw[a:b + 1])


def clip(s, n):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    return s if len(s) <= n else s[:n - 1].rstrip() + '…'


CSS = """
:root{color-scheme:light dark;--sp-max:920px}
*{box-sizing:border-box}
body{margin:0;font:16px/1.65 "Pretendard Variable",Pretendard,Inter,system-ui,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#14151a;background:#fff}
a{color:#1d4ed8;text-decoration-thickness:1px;text-underline-offset:2px}
.sp-bar{display:flex;gap:8px;align-items:center;max-width:var(--sp-max);margin:0 auto;padding:18px 20px;font-size:14px;font-weight:700;letter-spacing:-.01em}
.sp-bar a{color:inherit;text-decoration:none}.sp-bar span{color:#9aa0aa}
.sp-main{max-width:var(--sp-max);margin:0 auto;padding:8px 20px 48px}
.sp-crumb{font-size:13px;color:#5b6270;margin:0 0 18px}
.sp-crumb ol{list-style:none;display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:0}
.sp-crumb li+li::before{content:"›";margin-right:6px;color:#a0a6b0}
.sp-crumb a{color:#5b6270}
h1{font-size:clamp(30px,5vw,46px);line-height:1.08;letter-spacing:-.03em;margin:0 0 6px}
.sp-kicker{display:inline-block;vertical-align:middle;font-size:12px;font-weight:700;letter-spacing:.04em;padding:4px 8px;border-radius:6px;background:#eef1f6;color:#414958;margin-left:8px}
.sp-tag{margin:0 0 14px;font-size:18px;font-weight:600;color:#2a2f3a}
.sp-tag em{display:block;font-style:normal;font-weight:500;font-size:14px;color:#6b7280}
.sp-sum{max-width:760px;margin:0 0 8px}
.sp-sum.en{color:#4b5563;font-size:14px}
.sp-swatches{display:flex;flex-wrap:wrap;gap:8px;margin:22px 0 26px;padding:0;list-style:none}
.sp-swatches li{flex:1 1 88px;min-width:88px}
.sp-swatches span{display:block;height:56px;border-radius:10px;border:1px solid rgba(0,0,0,.12)}
.sp-swatches code{display:block;font-size:11px;margin-top:6px;color:#374151;word-break:break-all}
h2{font-size:21px;letter-spacing:-.02em;margin:34px 0 12px}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{text-align:left;padding:9px 10px;border-bottom:1px solid #e5e7eb;vertical-align:top}
th{width:30%;color:#4b5563;font-weight:600;white-space:nowrap}
.sp-colors td:first-child{width:36px}
.sp-dot{display:inline-block;width:18px;height:18px;border-radius:5px;border:1px solid rgba(0,0,0,.15);vertical-align:middle}
code,pre{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
pre{background:#101216;color:#e5e7eb;padding:16px;border-radius:12px;overflow:auto;font-size:13px;line-height:1.55}
.sp-actions{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0}
.sp-btn{display:inline-block;padding:12px 16px;border-radius:10px;font-weight:700;text-decoration:none;border:1px solid #cfd5df;color:#111827;background:#fff}
.sp-btn.pri{background:#111827;border-color:#111827;color:#fff}
.sp-cta{margin:36px 0 0;padding:22px;border:1px solid #e5e7eb;border-radius:14px;background:#f8fafc}
.sp-cta p{margin:0 0 12px;color:#374151}
.sp-rel{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;padding:0;list-style:none;margin:0}
.sp-rel a{display:block;padding:9px 11px;border:1px solid #e5e7eb;border-radius:9px;text-decoration:none;color:#111827;font-size:14px}
.sp-foot{max-width:var(--sp-max);margin:0 auto;padding:22px 20px 40px;border-top:1px solid #e5e7eb;font-size:13px;color:#6b7280}
.sp-meta{margin:6px 0 0;font-size:13px;color:#6b7280}
@media (prefers-color-scheme:dark){body{background:#0d0f13;color:#e7e9ee}.sp-tag{color:#c9ced8}.sp-tag em,.sp-sum.en,.sp-meta,th,.sp-crumb,.sp-crumb a{color:#98a1b0}.sp-btn{background:#161a21;color:#e7e9ee;border-color:#2b3140}.sp-btn.pri{background:#f3f4f6;color:#0d0f13;border-color:#f3f4f6}.sp-cta{background:#12161c;border-color:#252b36}.sp-cta p{color:#c4cad6}.sp-rel a{color:#e7e9ee;border-color:#252b36}th,td{border-color:#252b36}.sp-kicker{background:#1c222c;color:#b6bfcd}}
"""


def build_style(style, by_cat, md_exists):
    sid = style['id']
    name = style['name']
    cat = style.get('cat') or 'hero'
    theme = style.get('theme') or 'light'
    colors = style.get('colors') or []
    font = style.get('font') or 'system-ui'
    weight = style.get('weight')
    radius = style.get('radius') or ''
    action = style.get('action') or ''
    action_text = style.get('actionText') or ''
    source = style.get('source') or ''
    tagline_ko = style.get('taglineKo') or ''
    tagline_en = style.get('tagline') or ''
    sum_ko = style.get('summaryKo') or ''
    sum_en = style.get('summary') or ''
    cat_ko = CAT_KO.get(cat, cat)
    theme_ko = THEME_KO.get(theme, theme)
    url = f'{SITE}/styles/{sid}/'
    md_url = f'{SITE}/styles/md/{sid}.md'
    title = f'{name} 디자인 스타일 — 컬러·타이포·DESIGN.md | DX STUDIO'
    desc_core = clip(sum_ko or sum_en, 150)
    description = f'{name} 디자인 스타일 가이드. {desc_core}' if desc_core else f'{name} 디자인 스타일 가이드 — 컬러 팔레트, 타이포그래피, 라운드 토큰과 DESIGN.md.'

    # role lookup
    role = {}
    for c in colors:
        if len(c) >= 2 and c[1] and c[1] not in role:
            role[c[1]] = c[0]
    bg = role.get('bg', '#ffffff'); surface = role.get('surface', '#f5f6f8')
    text = role.get('text', '#111111'); muted = role.get('muted', '#6b7280')
    accent = role.get('accent', action or '#2563eb')
    font_stack = f'"{font}", system-ui, -apple-system, sans-serif' if font else 'system-ui, sans-serif'
    css_vars = (
        ':root {\n'
        f'  --color-bg: {bg};\n'
        f'  --color-surface: {surface};\n'
        f'  --color-text: {text};\n'
        f'  --color-muted: {muted};\n'
        f'  --color-accent: {accent};\n'
        f'  --color-action: {action or accent};\n'
        f'  --color-action-text: {action_text or bg};\n'
        f'  --radius-card: {radius or "12px"};\n'
        f'  --font-display: {font_stack};\n'
        f'  --font-body: {font_stack};\n'
        '}'
    )

    sw_html = ''.join(
        f'<li><span style="background:{esc(c[0])}"></span><code>{esc(c[0])}</code></li>'
        for c in colors[:8]
    )
    color_rows = ''
    for c in colors:
        hexv = c[0] if len(c) > 0 else ''
        rl = c[1] if len(c) > 1 else ''
        nm = c[2] if len(c) > 2 else ''
        color_rows += (
            '<tr>'
            f'<td><span class="sp-dot" style="background:{esc(hexv)}"></span></td>'
            f'<td><strong>{esc(nm or hexv)}</strong></td>'
            f'<td><code>{esc(hexv)}</code></td>'
            f'<td>{esc(ROLE_KO.get(rl, rl) if rl else "—")}</td>'
            '</tr>'
        )

    rel = [s for s in by_cat.get(cat, []) if s['id'] != sid][:8]
    rel_html = ''.join(f'<li><a href="/styles/{esc(s["id"])}/">{esc(s["name"])}</a></li>' for s in rel)

    md_link = (f'<a class="sp-btn" href="/styles/md/{esc(sid)}.md">DESIGN.md 원문 (Markdown) →</a>' if md_exists
               else f'<a class="sp-btn" href="/styles/md/{esc(sid)}.md" rel="nofollow">DESIGN.md (Markdown) →</a>')

    webpage = {
        '@context': 'https://schema.org', '@type': 'WebPage', '@id': url + '#webpage',
        'url': url, 'name': title, 'description': description, 'inLanguage': 'ko',
        'isPartOf': {'@type': 'CollectionPage', 'name': '웹 디자인 스타일 752종 · DESIGN.md', 'url': f'{SITE}/styles/'},
        'about': {'@type': 'Thing', 'name': f'{name} 디자인 스타일'},
        'mainEntity': {'@type': 'CreativeWork', 'name': f'{name} DESIGN.md', 'url': md_url, 'encodingFormat': 'text/markdown'},
        'publisher': {'@type': 'Organization', 'name': 'DX STUDIO', 'url': f'{SITE}/'},
    }
    crumb = {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'DX STUDIO', 'item': f'{SITE}/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Styles — DESIGN.md', 'item': f'{SITE}/styles/'},
            {'@type': 'ListItem', 'position': 3, 'name': name, 'item': url},
        ],
    }

    return f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{esc(url)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="DX STUDIO">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:url" content="{esc(url)}">
<meta property="og:image" content="{SITE}/assets/og-dxstudio.png">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@kivo_ix">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(description)}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script type="application/ld+json">{jd(webpage)}</script>
<script type="application/ld+json">{jd(crumb)}</script>
<style>{CSS}</style>
</head>
<body>
<header class="sp-bar"><a href="/">DX STUDIO</a><span>/</span><a href="/styles/">Styles</a><span>/</span><span>{esc(name)}</span></header>
<main class="sp-main">
<nav class="sp-crumb" aria-label="breadcrumb"><ol><li><a href="/">DX STUDIO</a></li><li><a href="/styles/">웹 디자인 스타일</a></li><li aria-current="page">{esc(name)}</li></ol></nav>
<h1>{esc(name)}<span class="sp-kicker">{esc(cat_ko)}</span></h1>
<p class="sp-tag">{esc(tagline_ko or tagline_en)}{f'<em>{esc(tagline_en)}</em>' if tagline_ko and tagline_en else ''}</p>
<p class="sp-sum">{esc(sum_ko or sum_en)}</p>
{f'<p class="sp-sum en" lang="en">{esc(sum_en)}</p>' if sum_ko and sum_en else ''}
<ul class="sp-swatches" aria-label="{esc(name)} 컬러 팔레트">{sw_html}</ul>
<h2>한눈에 보기</h2>
<table><tbody>
<tr><th>브랜드</th><td><strong>{esc(name)}</strong>{f' · <a href="{esc(source)}" rel="noopener nofollow" target="_blank">{esc(source.replace("https://", "").replace("http://", "").rstrip("/"))}</a>' if source else ''}</td></tr>
<tr><th>카테고리</th><td>{esc(cat_ko)}</td></tr>
<tr><th>테마</th><td>{esc(theme_ko)}</td></tr>
<tr><th>대표 폰트</th><td>{esc(font)}{f' · 기본 두께 {esc(weight)}' if weight else ''}{' · 세리프' if style.get('serif') else ''}</td></tr>
<tr><th>카드 라운드</th><td>{esc(radius or '—')}</td></tr>
<tr><th>주요 액션 색</th><td>{f'<span class="sp-dot" style="background:{esc(action)}"></span> <code>{esc(action)}</code>' if action else '—'}</td></tr>
</tbody></table>
<h2>컬러 토큰</h2>
<table class="sp-colors"><thead><tr><th></th><th>토큰</th><th>HEX</th><th>역할</th></tr></thead><tbody>{color_rows}</tbody></table>
<h2>타이포그래피</h2>
<table><tbody>
<tr><th>Display / Body</th><td>{esc(font)} (fallback: system-ui, sans-serif)</td></tr>
<tr><th>기본 두께</th><td>{esc(weight or '—')}</td></tr>
<tr><th>폰트 분류</th><td>{'Serif' if style.get('serif') else 'Sans-serif'}</td></tr>
</tbody></table>
<h2>CSS 변수 토큰</h2>
<pre><code>{esc(css_vars)}</code></pre>
<div class="sp-actions">
{md_link}
<a class="sp-btn pri" href="/quote/?topic=landing&amp;from=styles">이 스타일 그대로 원페이지 홈페이지 제작 →</a>
<a class="sp-btn" href="/styles/">← Styles 전체 752종 보기</a>
</div>
<section class="sp-cta">
<h2 style="margin-top:0">{esc(name)} 스타일로 바로 만들기</h2>
<p>{esc(name)}의 컬러·타이포·라운드 토큰을 그대로 써서 랜딩 페이지를 만들 수 있습니다. 원페이지 홈페이지는 5만 원, 웹·앱 전체 제작은 <a href="/quote/?topic=landing&amp;from=styles">견적 문의</a>로 안내합니다. DESIGN.md 원문은 <a href="/styles/md/{esc(sid)}.md">/styles/md/{esc(sid)}.md</a>에서 내려받아 Cursor·Claude Code에 붙여 넣으세요.</p>
</section>
{f'<h2>{esc(cat_ko)} 카테고리의 다른 스타일</h2><ul class="sp-rel">{rel_html}</ul>' if rel_html else ''}
<p class="sp-meta">참고용 스타일 가이드입니다. 각 브랜드의 공식 문서가 아닙니다. · 최종 확인 2026-12-24</p>
</main>
<footer class="sp-foot"><a href="/">DX STUDIO</a> · <a href="/styles/">Styles</a> · <a href="/quote/">견적 문의</a> · <a href="/privacy.html">개인정보처리방침</a> · © 2026 DX STUDIO</footer>
</body>
</html>
'''


def main():
    data = load_data()
    by_cat = {}
    for s in data:
        by_cat.setdefault(s.get('cat') or 'hero', []).append(s)
    out_root = os.path.join(ROOT, 'styles')
    count = 0
    total_bytes = 0
    for s in data:
        sid = s['id']
        md_exists = os.path.exists(os.path.join(out_root, 'md', sid + '.md'))
        html_out = build_style(s, by_cat, md_exists)
        d = os.path.join(out_root, sid)
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(html_out)
        count += 1
        total_bytes += len(html_out.encode('utf-8'))
    print(f'styles pages written: {count}, total {total_bytes/1024/1024:.2f} MB, avg {total_bytes/count:.0f} bytes')


if __name__ == '__main__':
    main()
