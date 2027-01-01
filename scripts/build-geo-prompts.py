#!/usr/bin/env python3
"""Generate static SSR pages for all 30 MotionPrompt models:
   /prompts/models/{slug}/index.html  (with 10-15 representative full prompts)
   and enrich the 16 existing /prompts/v/{id}/ pages with prompt text + JSON-LD.
"""
import gzip, json, os, re, sys, html, urllib.parse, collections

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://dxstudio.dev'
P = os.path.join(ROOT, 'prompts')
D = os.path.join(P, 'data')
TODAY = '2026-12-24'

GUIDE_COPY = {
    'grok-imagine-video': '미리보기와 원본 프롬프트를 확인할 수 있습니다. 같은 프롬프트 비교 기능은 자료 내 동일 프롬프트가 등록된 경우에만 나타납니다.',
    'kling-3-0-omni': '프롬프트 상세에서 제작 방식과 원본 출처를 확인할 수 있습니다. 공개 자료에 영상의 실제 길이가 없는 경우 미확인으로 표시합니다.',
    'muse-video-2': 'Meta Muse Video 2(2026-12-17 공개) 공개 프롬프트 48건을 MIT 라이선스 저장소 APIModels·BeatAPI·mofa-si에서 수집했습니다. 각 항목에 원작자(@handle)와 원본 X 게시물, 상위 저장소 출처를 표기하며, 영상·프롬프트는 원작자에게 권리가 있습니다.',
    'muse-video': '실사 여성, 스마트폰 촬영, 얼굴 클로즈업 등 원문에 표현된 스타일로 분류된 자료가 있습니다. 새 모델 Muse Video 2와는 검색 결과를 구분합니다.',
    'seedance-2-0': '공개 커뮤니티 예시 가운데 짧은 영상과 긴 영상이 함께 있습니다. 같은 모델 안에서도 제작 방식과 원본 자료에 따라 길이 정보가 다르므로 상세 필터를 함께 이용하세요.',
    'sora-2': '다른 모델과 같은 프롬프트를 사용한 예시에서는 실제 출력 차이를 확인할 수 있습니다. 모델명은 원본 데이터에 표시된 명칭을 사용합니다.',
    'veo-3-1': 'AVGen-Bench 등의 자료에서 동일한 프롬프트로 여러 모델을 비교할 수 있습니다. 품질·속도별 모델은 별도 항목으로 구분합니다.',
}


def esc(s):
    return html.escape(str(s if s is not None else ''), quote=True)


def jd(obj):
    return json.dumps(obj, ensure_ascii=False).replace('</', '<\\/')


def slugify(name):
    s = name.lower().replace('+', ' ')
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return s


def load_catalog():
    man = json.load(open(os.path.join(D, 'manifest.json')))
    payload = json.loads(gzip.decompress(b''.join(open(os.path.join(D, x), 'rb').read() for x in man['catalog'])))
    F = {n: i for i, n in enumerate(payload['fields'])}
    rows = list(payload['rows'])
    previews = dict(payload['previews'])
    front = []
    for p in man['patches']:
        raw = open(os.path.join(D, p), 'rb').read()
        patch = json.loads(gzip.decompress(raw) if raw[:2] == b'\x1f\x8b' else raw)
        rows += patch['rows']
        previews.update(patch.get('previews', {}))
        front += patch.get('front', [])
    ex = set(man['excludedIds'])
    rows = [r for r in rows if r[F['id']] not in ex and r[F['source']] not in ('falofficial', 'mofamuse2')]
    assert len(rows) == man['count'], (len(rows), man['count'])
    return rows, F, previews, front


_packs = {}


def load_pack(pf):
    if pf not in _packs:
        path = os.path.join(D, pf + '.gz')
        _packs[pf] = json.loads(gzip.open(path).read()) if os.path.exists(path) else None
    return _packs[pf]


def prompt_text(r, F):
    pf = r[F['promptFile']]
    if not pf:
        return ''
    d = load_pack(pf)
    if not d:
        return ''
    v = d.get(r[F['promptKey']]) or d.get(r[F['id']])
    if v is None:
        return ''
    if isinstance(v, dict):
        return v.get('en') or v.get('ko') or ''
    return str(v)


def ascii_ratio(s):
    if not s:
        return 0
    return sum(1 for ch in s if ord(ch) < 128) / len(s)


def pick_prompts(rows, F, featured_ids, n=12):
    cands = []
    for r in rows:
        t = prompt_text(r, F)
        if not t or len(t) < 60:
            continue
        cands.append((r, t))
    # score
    def score(rt):
        r, t = rt
        sc = 0.0
        if r[F['featured']]:
            sc += 100
        if r[F['id']] in featured_ids:
            sc += 60
        if r[F['duration']] is not None:
            sc += 25
        if r[F['ratio']]:
            sc += 8
        if r[F['title']]:
            sc += 5
        if 120 <= len(t) <= 1400:
            sc += 18
        elif len(t) <= 2600:
            sc += 8
        elif len(t) > 6000:
            sc -= 40
        ar = ascii_ratio(t)
        if ar > 0.9:
            sc += 10
        elif ar < 0.45:
            sc -= 15
        if r[F['author']]:
            sc += 4
        return sc

    cands.sort(key=score, reverse=True)
    picked = []
    seen_keys = set()
    seen_cat = collections.Counter()
    for rt in cands:
        r, t = rt
        key = r[F['promptKey']] or r[F['id']]
        if key in seen_keys:
            continue
        cat = r[F['category']] or ''
        # category diversity: penalize only in the first pass
        if len(picked) < n and cat and seen_cat[cat] >= 3 and score(rt) < 90:
            continue
        picked.append(rt)
        seen_keys.add(key)
        seen_cat[cat] += 1
        if len(picked) >= n:
            break
    if len(picked) < min(n, 10):
        for rt in cands:
            if rt in picked:
                continue
            key = rt[0][F['promptKey']] or rt[0][F['id']]
            if key in seen_keys:
                continue
            picked.append(rt); seen_keys.add(key)
            if len(picked) >= n:
                break
    return picked


def extract_template():
    s = open(os.path.join(P, 'models/veo-3-1/index.html')).read()
    hdr = s[s.find('<body class="guide-body">'):s.find('</header>') + len('</header>')]
    footer = s[s.find('<footer class="guide-footer">'):s.find('</footer>') + len('</footer>')]
    tail = s[s.find('</footer>') + len('</footer>'):]
    return hdr, footer, tail


EXTRA_CSS = (
    '.mp-bc{font-size:.8rem;color:var(--muted,#9aa0ad);margin:0 0 10px}'
    '.mp-bc a{color:var(--muted,#9aa0ad)}'
    '.mp-ssr-item{border:1px solid var(--line,#2a2d36);border-radius:10px;padding:14px 16px;margin:0 0 12px;background:var(--surface,#15171d)}'
    '.mp-ssr-item h3{font-size:1.02rem;margin:0 0 4px;line-height:1.4}'
    '.mp-ssr-meta{font-size:.8rem;color:var(--muted,#9aa0ad);margin:0 0 8px}'
    '.mp-ssr-prompt{margin:0;padding:12px;border-radius:8px;background:#0b0c10;color:#e6e8ef;font:12.5px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere}'
    '.mp-ssr-links{margin-top:8px;font-size:.82rem;display:flex;gap:12px;flex-wrap:wrap}'
    '.mp-ssr-rel{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;list-style:none;padding:0;margin:0;font-size:.86rem}'
    '.mp-ssr-rel a{display:block;padding:8px 10px;border:1px solid var(--line,#2a2d36);border-radius:8px;text-decoration:none}'
)


def model_head(model, slug, count, kcnt, title, desc, url, ld_blocks):
    head = (
        '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        f'<title>{esc(title)}</title>'
        f'<meta name="description" content="{esc(desc)}">'
        f'<link rel="canonical" href="{esc(url)}">'
        '<meta name="robots" content="index,follow,max-image-preview:large">'
        '<meta property="og:type" content="website"><meta property="og:site_name" content="DX STUDIO">'
        f'<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">'
        f'<meta property="og:url" content="{esc(url)}">'
        f'<meta property="og:image" content="{SITE}/prompts/share.jpg?v=20261224"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="ko_KR">'
        '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@kivo_ix">'
        f'<meta name="twitter:title" content="{esc(title)}"><meta name="twitter:description" content="{esc(desc)}"><meta name="twitter:image" content="{SITE}/prompts/share.jpg?v=20261224">'
    )
    for b in ld_blocks:
        head += f'<script type="application/ld+json">{jd(b)}</script>'
    head += (
        '<meta name="theme-color" content="#111216"><link rel="icon" href="/prompts/icon-192.png">'
        '<link rel="stylesheet" href="/prompts/style.css?v=dx6">'
        '<link rel="stylesheet" href="/assets/dx-platform.css?v=20261223-mob1">'
        '<script defer src="/assets/dx-platform.js?v=20261218-hub1"></script>'
        f'<style>{EXTRA_CSS}</style>'
        '<script defer src="/assets/web-monetization-config.js?v=20261209a"></script>'
        '<script defer src="/assets/web-monetization.js?v=20270101a"></script></head>'
    )
    return head


def main():
    rows, F, previews, front = load_catalog()
    hdr, footer, tail = extract_template()
    models = collections.OrderedDict()
    for r in rows:
        models.setdefault(r[F['model']], []).append(r)
    # order by count desc like manifest modelCounts
    order = sorted(models, key=lambda m: (-len(models[m]), m))
    slugs = {m: slugify(m) for m in order}
    assert len(set(slugs.values())) == len(slugs), 'slug collision'
    model_url = {m: f'{SITE}/prompts/models/{slugs[m]}/' for m in order}
    v_ids = set(os.listdir(os.path.join(P, 'v'))) if os.path.isdir(os.path.join(P, 'v')) else set()
    featured_ids = set(front)

    out_dir = os.path.join(P, 'models')
    os.makedirs(out_dir, exist_ok=True)
    stats = []
    for mi, m in enumerate(order):
        slug = slugs[m]
        rs = models[m]
        n = len(rs)
        dv = sum(1 for r in rs if r[F['duration']] is not None)
        p916 = sum(1 for r in rs if r[F['ratio']] == '9:16')
        sources = len(set(r[F['source']] for r in rs if r[F['source']]))
        picked = pick_prompts(rs, F, featured_ids, 12)
        kcnt = len(picked)
        url = model_url[m]
        title = f'{m} 영상과 프롬프트 | MotionPrompt'
        noun = '이미지' if m == 'Muse Image' else '영상'
        lead = f'{n:,}개 {noun} · 길이 확인 {dv:,}개 · 세로 9:16 {p916:,}개 · 원본 프롬프트 {kcnt}개 수록'
        desc = f'{m} 영상 {n:,}개와 원본 프롬프트. 길이 확인 {dv:,}개, 세로 9:16 {p916:,}개. 대표 프롬프트 원문 {kcnt}개를 바로 읽고 모델별로 검색하세요.'
        filter_url = '/prompts/?model=' + urllib.parse.quote(m)
        if slug in GUIDE_COPY:
            copy = GUIDE_COPY[slug]
        else:
            copy = (f'{m} 공개 영상 {n:,}개 가운데 원본 프롬프트가 공개된 {kcnt}개의 프롬프트 원문을 이 페이지에 바로 정리했습니다. '
                    f'각 항목의 제작자와 출처를 확인하고, 모델·길이·비율·스타일 필터로 원하는 예시를 찾아보세요.')
        copy += f' 자료 등록 현황 기준 {TODAY}. 길이·비율 미확인 영상이 포함될 수 있으며 각 영상의 원본 이용 조건을 확인하세요.'

        # ItemList of representative prompts
        items = []
        for pos, (r, t) in enumerate(picked, 1):
            rid = r[F['id']]
            iurl = f'{SITE}/prompts/v/{rid}/' if rid in v_ids else f'{SITE}/prompts/?video={rid}'
            items.append({'@type': 'ListItem', 'position': pos, 'name': r[F['title']] or rid, 'url': iurl})
        ld_page = {
            '@context': 'https://schema.org', '@type': 'CollectionPage', 'url': url, 'name': title,
            'description': desc, 'inLanguage': 'ko',
            'isPartOf': {'@type': 'WebSite', 'name': 'MotionPrompt', 'url': f'{SITE}/prompts/'},
            'about': {'@type': 'Thing', 'name': m},
            'mainEntity': {'@type': 'ItemList', 'numberOfItems': kcnt, 'itemListElement': items},
        }
        ld_bc = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'DX STUDIO', 'item': f'{SITE}/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'MotionPrompt', 'item': f'{SITE}/prompts/'},
            {'@type': 'ListItem', 'position': 3, 'name': '모델별 프롬프트', 'item': f'{SITE}/prompts/models/'},
            {'@type': 'ListItem', 'position': 4, 'name': m, 'item': url},
        ]}
        head = model_head(m, slug, n, kcnt, title, desc, url, [ld_page, ld_bc])

        arts = []
        for r, t in picked:
            rid = r[F['id']]
            dur_v = r[F['duration']]
            dur_s = (format(dur_v, 'g') + 's') if isinstance(dur_v, (int, float)) else ''
            meta = [x for x in [r[F['ratio']], dur_s] if x]
            auth = r[F['author']] or ''
            span = ' · '.join(meta + ([auth] if auth else []))
            src_url = r[F['sourceUrl']] or ''
            links = f'<a href="/prompts/?video={urllib.parse.quote(rid)}">영상으로 보기 →</a>'
            if src_url.startswith('http'):
                links += f' <a href="{esc(src_url)}" rel="noopener nofollow" target="_blank">원문 출처 ↗</a>'
            if rid in v_ids:
                links += f' <a href="/prompts/v/{urllib.parse.quote(rid)}/">전용 페이지</a>'
            arts.append(
                f'<article class="mp-ssr-item" id="p-{esc(rid)}">'
                f'<h3>{esc(r[F["title"]] or rid)}</h3>'
                f'<p class="mp-ssr-meta">{esc(m)}{(" · " + esc(span)) if span else ""}</p>'
                f'<pre class="mp-ssr-prompt">{html.escape(t, quote=False)}</pre>'
                f'<p class="mp-ssr-links">{links}</p>'
                '</article>'
            )
        rel = ''.join(
            f'<li><a href="/prompts/models/{esc(slugs[x])}/">{esc(x)} <span style="color:var(--muted,#9aa0ad)">{len(models[x]):,}</span></a></li>'
            for x in order if x != m
        )
        main_html = (
            '<main class="guide-main">'
            f'<nav class="mp-bc" aria-label="breadcrumb"><a href="/">DX STUDIO</a> / <a href="/prompts/">MotionPrompt</a> / <a href="/prompts/models/">모델별 프롬프트</a> / {esc(m)}</nav>'
            '<a class="guide-back" href="/prompts/models/">← 모든 모델</a>'
            f'<h1>{esc(m)} 영상과 프롬프트</h1>'
            f'<p class="guide-lead">{esc(lead)}</p>'
            f'<p class="guide-copy">{esc(copy)}</p>'
            f'<a class="primary guide-cta" href="{esc(filter_url)}">{esc(m)} 영상 전체 보기</a>'
            f'<h2>대표 프롬프트 원문 {kcnt}개</h2>'
            + ''.join(arts) +
            f'<h2>다른 모델 ({len(order)}종)</h2><ul class="mp-ssr-rel">{rel}</ul>'
            '<p class="guide-note">자료 등록 현황 기준 · ' + TODAY + '. 각 영상·프롬프트의 권리는 원작자에게 있으며 원본 이용 조건을 확인하세요.</p>'
            '</main>'
        )
        page = head + hdr + main_html + footer + tail
        d = os.path.join(out_dir, slug)
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(page)
        stats.append((m, slug, n, dv, p916, sources, kcnt, len(page)))

    print(f'model pages: {len(stats)}')
    for st in stats:
        print(f'  {st[0]:28s} /{st[1]:26s} n={st[2]:5d} dv={st[3]:4d} 9:16={st[4]:4d} src={st[5]} prompts={st[6]:2d} bytes={st[7]}')
    json.dump({m: {'slug': slugs[m], 'count': len(models[m])} for m in order}, open('/tmp/geo-models.json', 'w'), ensure_ascii=False, indent=1)
    enrich_v_pages(rows, F)




def enrich_v_pages(rows, F):
    import glob
    byid = {r[F['id']]: r for r in rows}
    models = collections.OrderedDict()
    for r in rows:
        models.setdefault(r[F['model']], []).append(r)
    order = sorted(models, key=lambda m: (-len(models[m]), m))
    slugs = {m: slugify(m) for m in order}
    vdir = os.path.join(P, 'v')
    extra_css = '.bc{font-size:12.5px;color:#9aa0ad;margin:0 0 10px}.bc a{color:#9aa0ad}.prompt{white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;background:#0b0c10;color:#e6e8ef;padding:14px;border-radius:12px;font:13px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;margin:10px 0 18px}'
    done = 0
    for d in sorted(os.listdir(vdir)):
        f = os.path.join(vdir, d, 'index.html')
        if not os.path.isfile(f):
            continue
        r = byid.get(d)
        if not r:
            print('v missing row', d); continue
        t = prompt_text(r, F)
        s = open(f, encoding='utf-8').read()
        if 'application/ld+json' in s:
            # already enriched: skip
            continue
        url = f'{SITE}/prompts/v/{d}/'
        title = r[F['title']] or d
        model = r[F['model']]
        parts = [model, str(r[F['ratio']] or ''), (str(r[F['duration']]) + 's') if r[F['duration']] is not None else '', str(r[F['author']] or ''), title]
        desc = ' · '.join(x for x in parts if x) + ' 영상과 원본 프롬프트'
        cw = {
            '@context': 'https://schema.org', '@type': 'CreativeWork', '@id': url + '#creativework',
            'name': title, 'headline': title, 'url': url, 'description': desc, 'inLanguage': 'ko',
            'about': {'@type': 'Thing', 'name': model},
            'genre': r[F['category']] or '',
            'keywords': ', '.join(r[F['tags']] or []),
            'isPartOf': {'@type': 'CollectionPage', 'name': 'MotionPrompt', 'url': f'{SITE}/prompts/'},
            'text': t,
        }
        if r[F['author']]:
            cw['creator'] = {'@type': 'Person', 'name': r[F['author']]}
        if r[F['date']]:
            cw['datePublished'] = r[F['date']]
        if r[F['sourceUrl']]:
            cw['sameAs'] = r[F['sourceUrl']]
        bc = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'DX STUDIO', 'item': f'{SITE}/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'MotionPrompt', 'item': f'{SITE}/prompts/'},
            {'@type': 'ListItem', 'position': 3, 'name': model, 'item': model_url(model) if False else f'{SITE}/prompts/models/{slugs[model]}/'},
            {'@type': 'ListItem', 'position': 4, 'name': title, 'item': url},
        ]}
        head_ins = f'<script type="application/ld+json">{jd(cw)}</script><script type="application/ld+json">{jd(bc)}</script>'
        if 'name="robots"' not in s:
            s = s.replace('</head>', '<meta name="robots" content="noindex,follow"></head>', 1)
        s = s.replace('</head>', head_ins + f'<style>{extra_css}</style></head>', 1)
        nav = (f'<nav class="bc" aria-label="breadcrumb"><a href="/">DX STUDIO</a> / <a href="/prompts/">MotionPrompt</a> / '
               f'<a href="/prompts/models/{esc(slugs[model])}/">{esc(model)}</a> / {esc(title)}</nav>')
        s = s.replace('<body>', '<body>' + nav, 1)
        block = (f'<h2>원본 프롬프트</h2><pre class="prompt" id="promptText">{html.escape(t, quote=False)}</pre>'
                 + (f'<p>원작자: {esc(r[F["author"]])}</p>' if r[F['author']] else ''))
        k = s.rfind('<script>')
        s = s[:k] + block + s[k:]
        open(f, 'w', encoding='utf-8').write(s)
        done += 1
    print('v pages enriched:', done)


if __name__ == '__main__':
    main()
