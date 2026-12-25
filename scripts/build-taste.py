#!/usr/bin/env python3
"""Build /taste/index.html — Taste library explorer: 76 design directions · 64 palettes · 60 type systems · 78 direction ideas.

Source (MIT): Leonxlnx/taste-skill -> skills/taste-skill/library/*.json (text JSON only, no images/assets).

Usage: TOP3_SRC=/path/to/clones python3 scripts/build-taste.py [site_root]
"""
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import tk_shell as S  # noqa: E402

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(HERE)
TOP3 = os.environ.get("TOP3_SRC", "/workspace/worktop3")
LIB = os.path.join(TOP3, "Leonxlnx_taste-skill", "skills", "taste-skill", "library")
URL = S.SITE + "/taste/"
esc = S.esc

FAMILY = {
    "workspace": ("워크스페이스", "Workspace"),
    "operations": ("운용 · 운영", "Operations"),
    "photographic": ("사진", "Photographic"),
    "print": ("인쇄 · 프린트", "Print"),
    "space": ("공간", "Space"),
    "objects": ("오브젝트", "Objects"),
    "type": ("타이포", "Type"),
    "index": ("인덱스", "Index"),
    "signal": ("시그널", "Signal"),
    "character": ("캐릭터", "Character"),
}
KIND = {
    "product": ("프로덕트", "Product"), "portfolio": ("포트폴리오", "Portfolio"), "place": ("플레이스", "Place"),
    "site": ("사이트", "Site"), "software": ("소프트웨어", "Software"), "dashboard": ("대시보드", "Dashboard"),
    "tech": ("테크", "Tech"), "gaming": ("게이밍", "Gaming"), "service": ("서비스", "Service"),
}
CLASS_FONT = {
    "serif": "Georgia, 'Times New Roman', 'Nanum Myeongjo', serif",
    "slab": "Rockwell, 'Roboto Slab', Georgia, serif",
    "neo-grotesk": "'Pretendard Variable', Pretendard, 'Helvetica Neue', Arial, sans-serif",
    "geometric": "'Pretendard Variable', Pretendard, 'Century Gothic', sans-serif",
    "grotesk-soft": "'Pretendard Variable', Pretendard, 'Helvetica Neue', Arial, sans-serif",
    "soft": "'Pretendard Variable', Pretendard, system-ui, sans-serif",
    "wide": "'Pretendard Variable', Pretendard, 'Arial Black', sans-serif",
    "condensed": "'Arial Narrow', 'Roboto Condensed', 'Pretendard Variable', sans-serif",
    "rounded": "'Varela Round', 'Arial Rounded MT Bold', 'Pretendard Variable', sans-serif",
    "mono-voice": "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    "pixel": "'Courier New', ui-monospace, monospace",
    "arcade": "'Courier New', ui-monospace, monospace",
    "blackletter": "'Old English Text MT', Georgia, serif",
    "hand": "'Segoe Script', 'Brush Script MT', cursive",
}
CLASS_KO = {
    "serif": "세리프", "slab": "슬랩", "neo-grotesk": "네오 그로테스크", "geometric": "지오메트릭",
    "grotesk-soft": "그로테스크 소프트", "soft": "소프트", "wide": "와이드", "condensed": "컨덴스드",
    "rounded": "라운드", "mono-voice": "모노", "pixel": "픽셀", "arcade": "아케이드",
    "blackletter": "블랙레터", "hand": "핸드",
}


def load(name):
    with open(os.path.join(LIB, name), encoding="utf-8") as f:
        return json.load(f)


def titleize(s):
    return " ".join(w.capitalize() for w in re.split(r"[-_\s]+", s) if w)


def font_of(cls, kind="display"):
    f = CLASS_FONT.get(cls, "'Pretendard Variable', Pretendard, system-ui, sans-serif")
    return f


def chip(label, value, n, on=False):
    return ('<button type="button" class="tk-chipbtn%s" data-filter="%s" aria-pressed="%s">%s<b>%s</b></button>'
            % (" is-on" if on else "", esc(value), "true" if on else "false", esc(label), n))


def main():
    styles = load("styles.json")
    palettes = load("palettes.json")
    types = load("type.json")
    directions_raw = load("directions.json")
    directions = []
    for kind, arr in directions_raw.items():
        for d in arr:
            x = dict(d)
            x["kind"] = kind
            x["id"] = "%s-%s" % (kind, d["id"])
            x["shortId"] = d["id"]
            x["join"] = d.get("join") or d["idea"]
            directions.append(x)
    n_s, n_p, n_t, n_d = len(styles), len(palettes), len(types), len(directions)
    assert (n_s, n_p, n_t, n_d) == (76, 64, 60, 78), (n_s, n_p, n_t, n_d)

    pal_by_id = {p["id"]: p for p in palettes}

    # ── cards ────────────────────────────────────────────────
    scards = []
    for i, s in enumerate(styles):
        fam = FAMILY.get(s["family"], (s["family"], s["family"]))
        pv = palettes[i % len(palettes)]
        kinds = "".join('<span class="tk-chip">%s</span>' % esc(KIND.get(k, (k, k))[0]) for k in s["kinds"][:4])
        ff = font_of(s["family"]) if s["family"] in ("type", "print", "character") else "'Pretendard Variable', Pretendard, system-ui, sans-serif"
        if s["family"] == "type":
            ff = "Georgia, 'Times New Roman', serif"
        elif s["family"] == "index":
            ff = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
        elif s["family"] == "character":
            ff = "'Varela Round', 'Arial Rounded MT Bold', system-ui, sans-serif"
        search = " ".join([s["id"], s["family"], fam[0], fam[1], s["hint"], s["opening"], s["turn"], s["phone"],
                           s["shape"], s["nav"], s["motion"], " ".join(s["kinds"]), " ".join(s.get("media", [])), " ".join(s.get("when", []))]).lower()
        scards.append(f'''<article class="tk-card ts-card" id="dir-{esc(s["id"])}" data-id="{esc(s["id"])}" data-cat="{esc(s["family"])}" data-search="{esc(search)}">
<div class="ts-pv" style="--pv-bg:{esc(pv["bg"])};--pv-surface:{esc(pv["surface"])};--pv-ink:{esc(pv["ink"])};--pv-muted:{esc(pv["muted"])};--pv-accent:{esc(pv["accent"])};--pv-accent-ink:{esc(pv["accentInk"])}" aria-hidden="true">
<div class="ts-pv-bar"><i></i><i></i><i></i><em>{esc(s["nav"])}</em></div>
<div class="ts-pv-body"><b style="font-family:{esc(ff)}">{esc(s["hint"])}</b><span>{esc(s["opening"])}</span><i class="ts-pv-cta">Action</i></div>
<small>sample palette · {esc(pv["name"])}</small>
</div>
<div class="ts-top"><span class="ts-no">#{i + 1:02d}</span><span class="tk-chip is-accent">{esc(fam[0])}</span><span class="tk-chip">{esc(s["shape"])}</span><span class="tk-chip">{esc(s["motion"])}</span></div>
<h3 class="tk-title">{esc(titleize(s["id"]))}<span class="ts-en" lang="en">{esc(s["id"])} · {esc(s["family"])}</span></h3>
<p class="ts-line">{esc(s["turn"])}</p>
<div class="tk-chips">{kinds}</div>
<div class="tk-actions"><button type="button" class="tk-btn tk-btn-pri" data-copy="stPrompt" data-id="{esc(s["id"])}" data-tk-key="copyPrompt">AI 프롬프트 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-open="style" data-id="{esc(s["id"])}" data-tk-key="detail">상세 보기</button></div>
</article>''')

    pcards = []
    for i, p in enumerate(palettes):
        f0 = (p.get("fields") or [{}])[0]
        tags = "".join('<span class="tk-chip is-accent">%s</span>' % esc(t) for t in p["tags"])
        trades = " ".join(p.get("trades", [])[:5])
        search = " ".join([p["id"], p["name"], p["note"], " ".join(p["tags"]), " ".join(p.get("trades", [])),
                           " ".join(p.get("fits", [])), p["bg"], p["surface"], p["ink"], p["muted"], p["accent"], p["accentInk"]]).lower()
        fbg = f0.get("bg", p["surface"]); fink = f0.get("ink", p["ink"])
        pcards.append(f'''<article class="tk-card tp-card" id="pal-{esc(p["id"])}" data-id="{esc(p["id"])}" data-cat="{esc(p["tags"][0] if p["tags"] else "other")}" data-search="{esc(search)}">
<div class="tp-pv" style="--p-bg:{esc(p["bg"])};--p-surface:{esc(p["surface"])};--p-ink:{esc(p["ink"])};--p-muted:{esc(p["muted"])};--p-accent:{esc(p["accent"])};--p-accent-ink:{esc(p["accentInk"])};--p-f-bg:{esc(fbg)};--p-f-ink:{esc(fink)}" aria-hidden="true">
<div class="tp-pv-surface"><b>Aa</b><span>Body text reads here</span></div>
<div class="tp-pv-row"><i class="tp-btn">Button</i><i class="tp-field">Field</i></div>
</div>
<div class="ts-top"><span class="ts-no">#{i + 1:02d}</span><span class="tp-sw-strip"><i style="background:{esc(p["bg"])}"></i><i style="background:{esc(p["surface"])}"></i><i style="background:{esc(p["ink"])}"></i><i style="background:{esc(p["muted"])}"></i><i style="background:{esc(p["accent"])}"></i></span></div>
<h3 class="tk-title">{esc(p["name"])}<span class="ts-en" lang="en">{esc(p["id"])}</span></h3>
<p class="tk-sub">{esc(p["note"])}</p>
<div class="tk-chips">{tags}<span class="tk-chip is-mono">{esc(p["bg"])}</span><span class="tk-chip is-mono">{esc(p["accent"])}</span></div>
<p class="ts-meta">trades: {esc(trades)}</p>
<div class="tk-actions"><button type="button" class="tk-btn tk-btn-pri" data-copy="paPrompt" data-id="{esc(p["id"])}" data-tk-key="copyPrompt">AI 프롬프트 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-copy="paCss" data-id="{esc(p["id"])}" data-tk-key="copyCss">CSS 변수 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-open="palette" data-id="{esc(p["id"])}" data-tk-key="detail">상세</button></div>
</article>''')

    tcards = []
    for i, t in enumerate(types):
        cls = t.get("class", "neo-grotesk")
        ff = font_of(cls)
        disp = t.get("display", {})
        text = t.get("text", {})
        mono = t.get("mono", {})
        tr = disp.get("tracking")
        trx = disp.get("trackingXl")
        kinds_txt = " ".join("%s %s" % (KIND.get(k, (k, k))[1], v) for k, v in list(t.get("kinds", {}).items())[:4])
        search = " ".join([t["id"], cls, CLASS_KO.get(cls, cls), disp.get("family", ""), text.get("family", ""), mono.get("family", ""),
                           " ".join(t.get("moods", [])), t.get("suits", ""), kinds_txt, t.get("scaleNote", "")]).lower()
        w = disp.get("w") or disp.get("s") or [400, 600]
        tcards.append(f'''<article class="tk-card tt-card" id="type-{esc(t["id"])}" data-id="{esc(t["id"])}" data-cat="{esc(cls)}" data-search="{esc(search)}">
<div class="ts-top"><span class="ts-no">#{i + 1:02d}</span><span class="tk-chip is-accent">{esc(CLASS_KO.get(cls, cls))}</span><span class="tk-chip">{esc(cls)}</span></div>
<h3 class="tk-title">{esc(disp.get("family", t["id"]))}<span class="ts-en" lang="en">display {esc(disp.get("family", ""))} · text {esc(text.get("family", ""))}</span></h3>
<div class="tt-pv" aria-hidden="true"><em style="font-family:{esc(ff)};font-weight:{esc(w[-1] if w else 600)};letter-spacing:{esc(tr if tr is not None else 0)}em">Aa</em><div><b style="font-family:{esc(ff)}">{esc(disp.get("family", ""))}</b><span style="font-family:{esc(ff)}">The quick brown fox — 0123456789</span><small style="font-family:{esc(ff)}">{esc(text.get("family", ""))} · {esc(mono.get("family", "—"))}</small></div></div>
<p class="tk-sub">{esc(t.get("suits", ""))}</p>
<div class="tk-chips">{"".join('<span class="tk-chip">%s</span>' % esc(m) for m in t.get("moods", [])[:4])}<span class="tk-chip is-mono">tracking {esc(tr if tr is not None else 0)}em</span><span class="tk-chip is-mono">w {esc("-".join(str(x) for x in w))}</span></div>
<div class="tk-actions"><button type="button" class="tk-btn tk-btn-pri" data-copy="tyPrompt" data-id="{esc(t["id"])}" data-tk-key="copyPrompt">AI 프롬프트 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-open="type" data-id="{esc(t["id"])}" data-tk-key="detail">상세 보기</button></div>
</article>''')

    dcards = []
    for i, d in enumerate(directions):
        k = KIND.get(d["kind"], (d["kind"], d["kind"]))
        cues = "".join('<span class="tk-chip">%s</span>' % esc(c) for c in d["cues"][:5])
        search = " ".join([d["id"], d["shortId"], d["kind"], k[0], k[1], d["join"], d["idea"], d["test"], " ".join(d["cues"])]).lower()
        dcards.append(f'''<article class="tk-card td-card" id="idea-{esc(d["id"])}" data-id="{esc(d["id"])}" data-cat="{esc(d["kind"])}" data-search="{esc(search)}">
<div class="ts-top"><span class="ts-no">#{i + 1:02d}</span><span class="tk-chip is-accent">{esc(k[0])}</span><code class="ts-code">{esc(d["shortId"])}</code></div>
<h3 class="tk-title">{esc(d["join"])}<span class="ts-en" lang="en">{esc(d["shortId"])} · {esc(d["kind"])}</span></h3>
<p class="tk-sub"><strong>Idea</strong> {esc(d["idea"])}</p>
<p class="ts-line"><strong>Test</strong> {esc(d["test"])}</p>
<div class="tk-chips">{cues}</div>
<div class="tk-actions"><button type="button" class="tk-btn tk-btn-pri" data-copy="diPrompt" data-id="{esc(d["id"])}" data-tk-key="copyPrompt">AI 프롬프트 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-open="direction" data-id="{esc(d["id"])}" data-tk-key="detail">상세 보기</button></div>
</article>''')

    # ── filters ──────────────────────────────────────────────
    famc = {}
    for s in styles:
        famc[s["family"]] = famc.get(s["family"], 0) + 1
    f_styles = chip("전체", "all", n_s, True) + "".join(chip(FAMILY.get(k, (k, k))[0], k, v) for k, v in sorted(famc.items(), key=lambda kv: -kv[1]))
    tagc = {}
    for p in palettes:
        for t in p["tags"]:
            tagc[t] = tagc.get(t, 0) + 1
    f_pal = chip("전체", "all", n_p, True) + "".join(chip(t, t, v) for t, v in sorted(tagc.items(), key=lambda kv: -kv[1]))
    clsc = {}
    for t in types:
        clsc[t.get("class", "neo-grotesk")] = clsc.get(t.get("class", "neo-grotesk"), 0) + 1
    f_type = chip("전체", "all", n_t, True) + "".join(chip(CLASS_KO.get(k, k), k, v) for k, v in sorted(clsc.items(), key=lambda kv: -kv[1]))
    kindc = {}
    for d in directions:
        kindc[d["kind"]] = kindc.get(d["kind"], 0) + 1
    f_dir = chip("전체", "all", n_d, True) + "".join(chip(KIND.get(k, (k, k))[0], k, v) for k, v in kindc.items())

    def panel(pid, grid_html, total, ph, filters_html, aria_ko, aria_en, tabs_ko, tabs_en, tabs_ja, tabs_zh, count_en, count_ja, count_zh):
        return f'''<section class="tk-panel" data-panel="{pid}" id="panel-{pid}" role="tabpanel" aria-labelledby="tab-{pid}"{"" if pid == "styles" else " hidden"}
  data-count-ko="{{n}} / {total}종 표시 중" data-count-en="{count_en}" data-count-ja="{count_ja}" data-count-zh="{count_zh}">
<div class="tk-toolbar">
<div class="tk-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
<input type="search" data-search placeholder="{esc(ph[0])}" aria-label="{esc(aria_ko)}" autocomplete="off" spellcheck="false" data-ph-ko="{esc(ph[0])}" data-ph-en="{esc(ph[1])}" data-ph-ja="{esc(ph[2])}" data-ph-zh="{esc(ph[3])}" data-aria-ko="{esc(aria_ko)}" data-aria-en="{esc(aria_en)}" data-aria-ja="{esc(aria_ko)}" data-aria-zh="{esc(aria_ko)}"><kbd>/</kbd></div>
<div class="tk-filters" data-filters role="group" aria-label="필터" data-aria-ko="필터" data-aria-en="Filter" data-aria-ja="フィルター" data-aria-zh="筛选">{filters_html}</div>
</div>
<div class="tk-resultbar"><span data-count role="status">{total} / {total}종 표시 중</span><button type="button" class="tk-reset" data-reset hidden data-ko="필터 초기화" data-en="Reset filters" data-ja="フィルターを初期化" data-zh="重置筛选">필터 초기화</button></div>
<div class="tk-grid" data-grid>
{grid_html}
</div>
<div class="tk-empty" data-empty hidden><div class="tk-empty-icon" aria-hidden="true">⌕</div><h3 data-ko="검색 결과가 없습니다." data-en="Nothing matched." data-ja="該当する結果がありません。" data-zh="没有找到匹配的结果。">검색 결과가 없습니다.</h3><p data-ko="다른 검색어나 필터를 선택해 보세요." data-en="Try another keyword or filter." data-ja="別のキーワードやフィルターをお試しください。" data-zh="换个关键词或筛选条件试试。">다른 검색어나 필터를 선택해 보세요.</p><button type="button" data-empty-reset data-ko="필터 초기화" data-en="Reset filters" data-ja="フィルターを初期化" data-zh="重置筛选">필터 초기화</button></div>
</section>'''

    p_styles = panel("styles", "\n".join(scards), n_s,
                     ("방향 이름·힌트·오프닝·키워드 검색", "Search direction, hint, opening, keyword", "方向名・ヒント・オープニング・キーワードで検索", "搜索方向名称、提示、开场、关键词"),
                     f_styles, "디자인 방향 검색", "Search design directions",
                     "", "", "", "", "{n} of %d directions" % n_s, "{n} / %d件を表示" % n_s, "显示 {n} / %d 种" % n_s)
    p_pal = panel("palettes", "\n".join(pcards), n_p,
                  ("팔레트 이름·태그·컬러 코드 검색", "Search palette, tag, hex code", "パレット名・タグ・カラーコードで検索", "搜索配色名称、标签、色值"),
                  f_pal, "팔레트 검색", "Search palettes",
                  "", "", "", "", "{n} of %d palettes" % n_p, "{n} / %d件を表示" % n_p, "显示 {n} / %d 套" % n_p)
    p_type = panel("type", "\n".join(tcards), n_t,
                   ("서체·클래스·무드 검색", "Search typeface, class, mood", "書体・クラス・ムードで検索", "搜索字体、类别、风格关键词"),
                   f_type, "타이포 검색", "Search typography",
                   "", "", "", "", "{n} of %d type systems" % n_t, "{n} / %d件を表示" % n_t, "显示 {n} / %d 套" % n_t)
    p_dir = panel("directions", "\n".join(dcards), n_d,
                  ("아이디어·단서·테스트 검색", "Search idea, cue, test", "アイデア・手がかり・テストで検索", "搜索创意、线索、检验"),
                  f_dir, "방향 아이디어 검색", "Search direction ideas",
                  "", "", "", "", "{n} of %d ideas" % n_d, "{n} / %d件を表示" % n_d, "显示 {n} / %d 条" % n_d)

    # ── data for JS (no search strings) ──────────────────────
    styles_pub = []
    for i, s in enumerate(styles):
        pv = palettes[i % len(palettes)]
        styles_pub.append({
            "id": s["id"], "family": s["family"], "kinds": s["kinds"], "media": s.get("media", []), "when": s.get("when", []),
            "shape": s["shape"], "nav": s["nav"], "motion": s["motion"], "hint": s["hint"],
            "opening": s["opening"], "turn": s["turn"], "phone": s["phone"],
            "pv": {"name": pv["name"], "id": pv["id"], "bg": pv["bg"], "surface": pv["surface"], "ink": pv["ink"],
                   "muted": pv["muted"], "accent": pv["accent"], "accentInk": pv["accentInk"]},
        })
    types_pub = [{
        "id": t["id"], "class": t.get("class", "neo-grotesk"), "kinds": t.get("kinds", {}), "moods": t.get("moods", []),
        "display": t.get("display", {}), "text": t.get("text", {}), "mono": t.get("mono", {}),
        "suits": t.get("suits", ""), "scaleNote": t.get("scaleNote", ""), "place": t.get("place"),
    } for t in types]
    dirs_pub = [{"id": d["id"], "shortId": d["shortId"], "kind": d["kind"], "cues": d["cues"], "join": d["join"],
                 "idea": d["idea"], "test": d["test"]} for d in directions]
    data = {"styles": styles_pub, "palettes": palettes, "types": types_pub, "directions": dirs_pub}

    # ── head, hero, tabs, attribution, CTA ───────────────────
    title_ko = "Taste — 디자인 방향 76종 · 팔레트 64종 · 타이포 60종 — DX STUDIO"
    desc_ko = ("taste-skill 라이브러리에서 뽑은 디자인 방향 76종과 팔레트 64종, 타이포 60종, 방향 아이디어 78종. "
               "순수 CSS 컬러 스와치와 타이포 미리보기로 탐색하고 AI 프롬프트와 CSS 변수를 1클릭으로 복사하세요. (Leonxlnx/taste-skill, MIT)")
    keywords = ("Taste, taste-skill, 디자인 방향, 디자인 스타일, 팔레트, 컬러 팔레트 64종, 팔레트 추천, 타이포그래피, 폰트 페어링, UI 디자인, 웹 디자인 방향, AI 프롬프트, CSS 변수, design direction, color palette")

    ld = {
        "@context": "https://schema.org", "@type": "CollectionPage",
        "name": "Taste — 디자인 방향 76종 · 팔레트 64종 · 타이포 60종",
        "url": URL, "description": desc_ko, "inLanguage": ["ko", "en", "ja", "zh"],
        "isPartOf": {"@type": "WebSite", "name": "DX STUDIO", "url": S.SITE + "/"},
        "publisher": {"@type": "Organization", "name": "DX STUDIO", "url": S.SITE + "/"},
        "mainEntity": [
            {"@type": "ItemList", "name": "디자인 방향 76종", "numberOfItems": n_s,
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": titleize(s["id"]), "url": URL + "#dir-" + s["id"]} for i, s in enumerate(styles)]},
            {"@type": "ItemList", "name": "팔레트 64종", "numberOfItems": n_p,
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": p["name"], "url": URL + "#pal-" + p["id"]} for i, p in enumerate(palettes)]},
            {"@type": "ItemList", "name": "타이포 60종", "numberOfItems": n_t,
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": t.get("display", {}).get("family", t["id"])} for i, t in enumerate(types)]},
            {"@type": "ItemList", "name": "방향 아이디어 78종", "numberOfItems": n_d,
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": d["join"]} for i, d in enumerate(directions)]},
        ],
    }
    crumb = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "DX STUDIO", "item": S.SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Taste", "item": URL},
        ],
    }
    lic = S.read_license("taste/LICENSE-taste-skill.txt")
    attr = S.attribution(
        "출처 · 라이선스",
        "이 페이지의 디자인 방향 76종·팔레트 64종·타이포 60종·방향 아이디어 78종은 <strong>Leonxlnx/taste-skill</strong>의 <code>skills/taste-skill/library/*.json</code>에서 가져왔습니다. 이미지·폰트·3D 자산은 포함하지 않고 순수 CSS 스와치와 타이포 미리보기로만 렌더링합니다.",
        S.mit_box(
            "https://github.com/Leonxlnx/taste-skill", "Leonxlnx/taste-skill", "(c) 2026 Leonxlnx",
            "taste/LICENSE-taste-skill.txt", lic,
            "출처 파일: <code>styles.json</code> (76) · <code>palettes.json</code> (64) · <code>type.json</code> (60) · <code>directions.json</code> (78)",
        ) + '<p class="tk-meta">라이브러리 데이터는 영문 그대로이며, 한국어 설명·필터·디자인은 DX STUDIO가 새로 작성했습니다.</p>',
    )

    cta = S.cta("taste",
                '<span data-ko="이 방향으로, 5만 원 원페이지 홈페이지" data-en="Turn this direction into a $49 one-page site" data-ja="この方向で、5万ウォンの1ページサイト" data-zh="用这个方向做一页官网（5 万韩元）">이 방향으로, 5만 원 원페이지 홈페이지</span>',
                '<span data-ko="디자인 방향은 정해졌습니다. 원페이지 홈페이지는 5만 원에, 웹·앱 전체 제작은 견적 문의로, 해외 런칭은 LaunchDesk가 맡습니다." data-en="The direction is set. DX STUDIO builds the one-page site for $49, a full web/app build by quote, and LaunchDesk puts it on 1,000+ global channels." data-ja="デザインの方向性は決まりました。1ページサイトは5万ウォン、Web・アプリ全体の制作は見積もり相談、海外ローンチはLaunchDeskが担当します。" data-zh="设计方向已定。一页官网 5 万韩元，完整网页·应用制作按报价，海外发布交给 LaunchDesk。">디자인 방향은 정해졌습니다. 원페이지 홈페이지는 5만 원에, 웹·앱 전체 제작은 견적 문의로, 해외 런칭은 LaunchDesk가 맡습니다.</span>')

    hero = f'''<section class="tk-hero">
<div class="tk-hero-copy">
<p class="tk-eyebrow">TASTE — DX STUDIO</p>
<h1 data-ko="Taste — 디자인 방향과 팔레트" data-en="Taste — Design Directions &amp; Palettes" data-ja="Taste — デザイン方向とパレット" data-zh="Taste — 设计方向与配色">Taste — 디자인 방향과 팔레트</h1>
<p class="tk-lede" data-i18n-html="1" data-ko="taste-skill 라이브러리에서 뽑은 <strong>디자인 방향 76종</strong>과 <strong>팔레트 64종</strong>, 타이포 <strong>60종</strong>, 방향 아이디어 <strong>78종</strong>. 이미지 없이 순수 CSS 스와치와 타이포 미리보기로 탐색하고, AI 프롬프트와 CSS 변수를 1클릭으로 복사하세요." data-en="<strong>76 design directions</strong>, <strong>64 palettes</strong>, <strong>60 type systems</strong> and <strong>78 direction ideas</strong> from the taste-skill library. Explore them with pure-CSS swatches and type previews — no images — and copy the AI prompt or CSS variables in one click." data-ja="taste-skillライブラリから抽出した<strong>デザイン方向76種</strong>と<strong>パレット64種</strong>、タイポ<strong>60種</strong>、方向アイデア<strong>78種</strong>。画像なしの純粋なCSSスウォッチとタイポプレビューで探索し、AIプロンプトとCSS変数をワンクリックでコピー。" data-zh="来自 taste-skill 库的 <strong>76 种设计方向</strong>、<strong>64 套配色</strong>、<strong>60 套字体系统</strong>与 <strong>78 条方向创意</strong>。无需图片，用纯 CSS 色块与字体预览浏览，一键复制 AI 提示词与 CSS 变量。">taste-skill 라이브러리에서 뽑은 <strong>디자인 방향 76종</strong>과 <strong>팔레트 64종</strong>, 타이포 <strong>60종</strong>, 방향 아이디어 <strong>78종</strong>. 이미지 없이 순수 CSS 스와치와 타이포 미리보기로 탐색하고, AI 프롬프트와 CSS 변수를 1클릭으로 복사하세요.</p>
<a class="tk-quote-link" href="/styles/" data-ko="← 웹 디자인 스타일 752종 DESIGN.md 보기" data-en="← 752 web design styles · DESIGN.md" data-ja="← Webデザインスタイル752種・DESIGN.md" data-zh="← 752 种网页设计风格 · DESIGN.md">← 웹 디자인 스타일 752종 DESIGN.md 보기</a>
</div>
<div class="tk-stats" aria-hidden="true">
<div><strong>{n_s}</strong><span data-ko="디자인 방향" data-en="directions" data-ja="デザイン方向" data-zh="设计方向">디자인 방향</span></div>
<div><strong>{n_p}</strong><span data-ko="팔레트" data-en="palettes" data-ja="パレット" data-zh="配色">팔레트</span></div>
<div><strong>{n_t}</strong><span data-ko="타이포" data-en="type systems" data-ja="タイポ" data-zh="字体系统">타이포</span></div>
<div><strong>{n_d}</strong><span data-ko="방향 아이디어" data-en="ideas" data-ja="アイデア" data-zh="创意">방향 아이디어</span></div>
</div>
</section>'''

    tabs = f'''<div class="tk-tabbar"><div class="tk-tabs" role="tablist" aria-label="Taste sections" data-aria-ko="Taste 영역" data-aria-en="Taste sections" data-aria-ja="Tasteセクション" data-aria-zh="Taste 分区">
<button type="button" class="tk-tab" role="tab" id="tab-styles" aria-controls="panel-styles" aria-selected="true" data-tab="styles"><span data-ko="디자인 방향" data-en="Directions" data-ja="デザイン方向" data-zh="设计方向">디자인 방향</span> <b>{n_s}</b></button>
<button type="button" class="tk-tab" role="tab" id="tab-palettes" aria-controls="panel-palettes" aria-selected="false" tabindex="-1" data-tab="palettes"><span data-ko="팔레트" data-en="Palettes" data-ja="パレット" data-zh="配色">팔레트</span> <b>{n_p}</b></button>
<button type="button" class="tk-tab" role="tab" id="tab-type" aria-controls="panel-type" aria-selected="false" tabindex="-1" data-tab="type"><span data-ko="타이포" data-en="Type" data-ja="タイポ" data-zh="字体系统">타이포</span> <b>{n_t}</b></button>
<button type="button" class="tk-tab" role="tab" id="tab-directions" aria-controls="panel-directions" aria-selected="false" tabindex="-1" data-tab="directions"><span data-ko="방향 아이디어" data-en="Ideas" data-ja="アイデア" data-zh="创意">방향 아이디어</span> <b>{n_d}</b></button>
</div></div>'''

    data_json = S.jd(data)
    page = f'''<!DOCTYPE html>
<html lang="ko" data-lang="ko">
<head>
{S.head(title_ko, desc_ko, URL, keywords, [ld, crumb], "/taste/taste.css", "/taste/taste.js")}
</head>
<body class="tk-page">
{S.header("Taste")}
{S.PROMO}
<main class="tk-main" id="main">
{hero}
{S.cross_nav("taste")}
{tabs}
{p_styles}
{p_pal}
{p_type}
{p_dir}
{attr}
{cta}
</main>
{S.FOOTER}
<dialog id="tkDialog" class="tk-dialog" aria-labelledby="tkDialogTitle">
<div class="tk-dialog-inner">
<header class="tk-dialog-head"><div><h2 id="tkDialogTitle"></h2><p id="tkDialogSub"></p></div><button type="button" class="tk-x" data-close aria-label="닫기" data-aria-ko="닫기" data-aria-en="Close" data-aria-ja="閉じる" data-aria-zh="关闭">×</button></header>
<div class="tk-dialog-body" id="tkDialogBody"></div>
<footer class="tk-dialog-foot" id="tkDialogFoot"></footer>
</div>
</dialog>
<div id="tkToast" class="tk-toast" role="status" aria-live="polite" hidden></div>
<script type="application/json" id="tasteData">{data_json}</script>
</body>
</html>
'''
    out = os.path.join(ROOT, "taste")
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)
    print("taste: %d styles, %d palettes, %d types, %d directions -> %s (%.0f KB)" % (
        n_s, n_p, n_t, n_d, os.path.join(out, "index.html"), len(page.encode("utf-8")) / 1024))


if __name__ == "__main__":
    main()
