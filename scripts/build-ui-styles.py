#!/usr/bin/env python3
"""Build /styles/ui-styles/index.html — UI Styles dictionary (89 styles · 194 palettes · 74 font pairings · 141 UX rules).

Source (MIT): nextlevelbuilder/ui-ux-pro-max-skill -> src/ui-ux-pro-max/data/*.csv
Only the core CSV data is used; no fonts, images or third-party skill folders.

Usage: TOP3_SRC=/path/to/clones python3 scripts/build-ui-styles.py [site_root]
"""
import csv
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
DATA_DIR = os.path.join(TOP3, "nextlevelbuilder_ui-ux-pro-max-skill", "src", "ui-ux-pro-max", "data")
URL = S.SITE + "/styles/ui-styles/"
LAST_MOD = S.LAST_MOD

esc = S.esc

TYPE_KO = {
    "General": "범용",
    "Mobile": "모바일",
    "BI/Analytics": "BI · 애널리틱스",
    "Landing Page": "랜딩 페이지",
    "Platform/System": "플랫폼 · 시스템",
    "Platform/Material": "플랫폼 · 머티리얼",
}
TYPO_GROUP_KO = {
    "Serif": "세리프", "Sans": "산스", "Display": "디스플레이", "Mono": "모노",
    "Geometric": "지오메트릭", "Script": "스크립트", "Handwritten": "핸드라이팅", "Tech": "테크",
}
UA_KO = {
    "SaaS (General)": None,
}


def read_csv(name):
    with open(os.path.join(DATA_DIR, name), encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def clip(s, n):
    s = re.sub(r"\s+", " ", str(s or "")).strip()
    return s if len(s) <= n else s[: n - 1].rstrip() + "…"


HEX_RE = re.compile(r"#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b")


def hexes_of(s):
    out = []
    for h in HEX_RE.findall(s or ""):
        hu = h.upper()
        if hu not in out:
            out.append(hu)
    return out


def split_top(s):
    parts, buf, depth = [], [], 0
    for ch in s or "":
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth = max(0, depth - 1)
        if ch == "," and depth == 0:
            parts.append("".join(buf).strip())
            buf = []
        else:
            buf.append(ch)
    if "".join(buf).strip():
        parts.append("".join(buf).strip())
    return parts


def parse_vars(s):
    out = []
    for part in split_top(s):
        if ":" not in part:
            continue
        k, v = part.split(":", 1)
        k = k.strip()
        v = v.strip()
        if not k:
            continue
        if not k.startswith("--"):
            k = "--" + k.lstrip("-")
        out.append((k, v))
    return out


TYPO_FALLBACK = {
    "Serif": ("Georgia, 'Times New Roman', 'Nanum Myeongjo', serif", "system-ui, -apple-system, sans-serif"),
    "Display": ("'Arial Black', Impact, 'Pretendard Variable', sans-serif", "system-ui, -apple-system, sans-serif"),
    "Mono": ("ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"),
    "Script": ("'Segoe Script', 'Brush Script MT', cursive", "system-ui, -apple-system, sans-serif"),
    "Handwritten": ("'Comic Sans MS', 'Segoe Print', cursive", "system-ui, -apple-system, sans-serif"),
    "Geometric": ("'Pretendard Variable', Pretendard, 'Century Gothic', sans-serif", "system-ui, -apple-system, sans-serif"),
    "Tech": ("'Courier New', ui-monospace, monospace", "ui-monospace, 'Courier New', monospace"),
    "Sans": ("'Pretendard Variable', Pretendard, 'Helvetica Neue', Arial, sans-serif", "system-ui, -apple-system, sans-serif"),
}


def typo_group(cat):
    first = (cat or "").split("+")[0].strip()
    head = first.split(" ")[0] if first else "Sans"
    return head if head in TYPO_FALLBACK else "Sans"


PAL_FIELDS = [
    ("primary", "Primary", "Primary"), ("onPrimary", "On Primary", "On Primary"),
    ("secondary", "Secondary", "Secondary"), ("onSecondary", "On Secondary", "On Secondary"),
    ("accent", "Accent", "Accent"), ("onAccent", "On Accent", "On Accent"),
    ("background", "Background", "Background"), ("foreground", "Foreground", "Foreground"),
    ("card", "Card", "Card"), ("cardForeground", "Card Foreground", "Card Foreground"),
    ("muted", "Muted", "Muted"), ("mutedForeground", "Muted Foreground", "Muted Foreground"),
    ("border", "Border", "Border"), ("destructive", "Destructive", "Destructive"),
    ("onDestructive", "On Destructive", "On Destructive"), ("ring", "Ring", "Ring"),
]


def build_data():
    styles = []
    for r in read_csv("styles.csv"):
        name = r["Style Category"].strip()
        sid = (r["Style ID"] or re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")).strip()
        vars_ = parse_vars(r["Design System Variables"])
        sw_hex = hexes_of(r["Primary Colors"])
        if not sw_hex:
            sw_hex = hexes_of(r["Secondary Colors"])
        sv = {
            "id": sid, "no": int(r["No"]), "name": name, "type": r["Type"] or "General",
            "keywords": r["Keywords"], "primary": r["Primary Colors"], "secondary": r["Secondary Colors"],
            "effects": r["Effects & Animation"], "bestFor": r["Best For"], "notFor": r["Do Not Use For"],
            "light": "supported" in (r["Light Mode ✓"] or "").lower(), "dark": "supported" in (r["Dark Mode ✓"] or "").lower(),
            "performance": r["Performance"], "accessibility": r["Accessibility"],
            "mobile": r["Mobile-Friendly"], "conversion": r["Conversion-Focused"],
            "frameworks": r["Framework Compatibility"], "era": r["Era/Origin"],
            "complexity": r["Complexity"], "promptKeywords": r["AI Prompt Keywords"],
            "cssKeywords": r["CSS/Technical Keywords"], "checklist": r["Implementation Checklist"],
            "aliases": r["Aliases"], "status": r["Status"] or "active", "preferredMode": r["Preferred Mode"] or "auto",
            "hexes": sw_hex[:8], "vars": [{"k": k, "v": v} for k, v in vars_],
        }
        styles.append(sv)

    palettes = []
    for r in read_csv("colors.csv"):
        no = int(r["No"])
        p = {"id": "pal-%03d" % no, "no": no, "name": r["Product Type"], "notes": r["Notes"],
             "tokens": [{"key": key, "label": label, "hex": r[src]} for key, label, src in PAL_FIELDS]}
        palettes.append(p)

    typography = []
    for r in read_csv("typography.csv"):
        no = int(r["No"])
        cat = r["Category"] or "Sans + Sans"
        g = typo_group(cat)
        hf, bf = TYPO_FALLBACK[g]
        t = {
            "id": "type-%02d" % no, "no": no, "name": r["Font Pairing Name"], "cat": cat, "group": g,
            "head": r["Heading Font"], "body": r["Body Font"], "mood": r["Mood/Style Keywords"],
            "bestFor": r["Best For"], "url": r["Google Fonts URL"], "import": r["CSS Import"],
            "tailwind": r["Tailwind Config"], "notes": r["Notes"],
            "headStyle": "font-family:%s;font-weight:700;" % hf,
            "bodyStyle": "font-family:%s;font-weight:400;" % bf,
        }
        typography.append(t)

    ux = []
    for r in read_csv("ux-guidelines.csv"):
        no = int(r["No"])
        u = {
            "id": "ux-%03d" % no, "no": no, "cat": r["Category"], "issue": r["Issue"], "platform": r["Platform"] or "All",
            "desc": r["Description"], "good": r["Do"], "dont": r["Don't"],
            "goodCode": r["Code Example Good"], "badCode": r["Code Example Bad"], "severity": r["Severity"] or "Medium",
        }
        ux.append(u)

    return {"styles": styles, "palettes": palettes, "typography": typography, "ux": ux}


def s_search(s):
    return " ".join([s["name"], s["id"], s["type"], s["keywords"], s["primary"], s["secondary"], s["bestFor"],
                     s["notFor"], s["aliases"], s["status"], s["complexity"], s["era"], s["frameworks"],
                     " ".join(s["hexes"]), " ".join(x["k"] + " " + x["v"] for x in s["vars"])]).lower()


def p_search(p):
    return " ".join([p["name"], p["notes"]] + [t["hex"] for t in p["tokens"]]).lower()


def t_search(t):
    return " ".join([t["name"], t["cat"], t["group"], t["head"], t["body"], t["mood"], t["bestFor"], t["notes"]]).lower()


def u_search(u):
    return " ".join([u["cat"], u["issue"], u["platform"], u["desc"], u["good"], u["dont"]]).lower()


def style_card(s):
    hexes = s["hexes"]
    sw = ""
    if hexes:
        sw = "".join('<i style="background:%s" title="%s"></i>' % (esc(h), esc(h)) for h in hexes[:5])
        sw += "<code>%s</code>" % esc(" · ".join(hexes[:3]))
    else:
        sw = '<span class="tk-chip">%s</span>' % esc(clip(s["primary"], 48))
    vchips = "".join('<span class="tk-chip is-mono">%s</span>' % esc("%s: %s" % (k, v)) for k, v in
                     [(x["k"], x["v"]) for x in s["vars"]][:3])
    status_chip = "" if s["status"] == "active" else '<span class="tk-chip is-warn">%s</span>' % esc(s["status"])
    return f'''<article class="tk-card us-card" id="ui-{esc(s["id"])}" data-id="{esc(s["id"])}" data-cat="{esc(s["type"])}" data-search="{esc(s_search(s))}">
<div class="us-top"><span class="us-no">#{s["no"]:02d}</span><span class="tk-chip is-accent" title="Type">{esc(s["type"])}</span><span class="tk-chip">{esc(s["complexity"])}</span>{status_chip}</div>
<h3 class="tk-title">{esc(s["name"])}</h3>
<p class="us-kw">{esc(s["keywords"])}</p>
<div class="us-swatches" aria-hidden="true">{sw}</div>
<div class="us-vars">{vchips}</div>
<div class="tk-actions"><button type="button" class="tk-btn tk-btn-pri" data-copy="stylePrompt" data-id="{esc(s["id"])}" data-tk-key="copyPrompt">AI 프롬프트 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-open="style" data-id="{esc(s["id"])}" data-tk-key="detail">상세 보기</button></div>
</article>'''


def palette_card(p):
    strip = "".join('<i style="background:%s" title="%s %s"></i>' % (esc(t["hex"]), esc(t["label"]), esc(t["hex"])) for t in p["tokens"])
    keys = ""
    for t in p["tokens"][:6]:
        keys += '<div><i style="background:%s"></i><em>%s</em><code>%s</code></div>' % (esc(t["hex"]), esc(t["label"]), esc(t["hex"]))
    return f'''<article class="tk-card pal-card" id="{esc(p["id"])}" data-id="{esc(p["id"])}" data-search="{esc(p_search(p))}">
<div class="us-top"><span class="us-no">#{p["no"]:03d}</span></div>
<h3 class="tk-title">{esc(p["name"])}</h3>
<div class="pal-strip" aria-hidden="true">{strip}</div>
<div class="pal-keys">{keys}</div>
<p class="pal-note">{esc(p["notes"])}</p>
<div class="tk-actions"><button type="button" class="tk-btn tk-btn-pri" data-copy="palCss" data-id="{esc(p["id"])}" data-tk-key="copyCss">CSS 변수 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-open="palette" data-id="{esc(p["id"])}" data-tk-key="detail">상세 보기</button></div>
</article>'''


def typo_card(t):
    return f'''<article class="tk-card ty-card" id="{esc(t["id"])}" data-id="{esc(t["id"])}" data-cat="{esc(t["group"])}" data-search="{esc(t_search(t))}">
<div class="us-top"><span class="us-no">#{t["no"]:02d}</span><span class="tk-chip is-accent">{esc(t["group"])}</span><span class="tk-chip">{esc(t["cat"])}</span></div>
<h3 class="tk-title">{esc(t["name"])}</h3>
<div class="ty-preview" aria-hidden="true"><em style="{esc(t["headStyle"])}">{esc(t["head"])}</em><span style="{esc(t["bodyStyle"])}">{esc(t["body"])} — The quick brown fox jumps over the lazy dog.</span></div>
<p class="ty-fonts"><span>Heading</span><b>{esc(t["head"])}</b><span>Body</span><b>{esc(t["body"])}</b></p>
<p class="tk-sub">{esc(clip(t["mood"], 110))}</p>
<div class="tk-actions"><button type="button" class="tk-btn tk-btn-pri" data-copy="tyPrompt" data-id="{esc(t["id"])}" data-tk-key="copyPrompt">AI 프롬프트 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-open="typo" data-id="{esc(t["id"])}" data-tk-key="detail">상세 보기</button></div>
</article>'''


def ux_card(u):
    sev = "sev-" + (u["severity"] or "medium").lower()
    return f'''<article class="tk-card ux-card" id="{esc(u["id"])}" data-id="{esc(u["id"])}" data-cat="{esc(u["cat"])}" data-search="{esc(u_search(u))}">
<div class="ux-head"><span class="us-no">#{u["no"]:03d}</span><span class="tk-chip is-accent">{esc(u["cat"])}</span><span class="tk-chip {sev}">{esc(u["severity"])}</span><span class="tk-chip">{esc(u["platform"])}</span></div>
<h3 class="tk-title">{esc(u["issue"])}</h3>
<p class="ux-desc">{esc(u["desc"])}</p>
<div class="ux-dd"><div class="ux-do"><b>Do</b>{esc(u["good"])}</div><div class="ux-dont"><b>Don't</b>{esc(u["dont"])}</div></div>
<div class="tk-actions"><button type="button" class="tk-btn tk-btn-pri" data-copy="uxPrompt" data-id="{esc(u["id"])}" data-tk-key="copyPrompt">AI 프롬프트 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-open="ux" data-id="{esc(u["id"])}" data-tk-key="detail">상세 보기</button></div>
</article>'''


def chip(label, value, n, on=False, ko=None, extra=""):
    return ('<button type="button" class="tk-chipbtn%s" data-filter="%s" aria-pressed="%s">%s<b>%s</b></button>'
            % (" is-on" if on else "", esc(value), "true" if on else "false", esc(label), n))


def panel(pid, grid_html, count_tpl, placeholder_ko, filter_html, aria_ko, aria_en, total=0):
    ko_t, en_t, ja_t, zh_t = count_tpl
    ph = {
        "ui": ("스타일 이름·키워드·컬러·CSS 변수 검색", "Search style, keyword, color, CSS variable",
               "スタイル名・キーワード・カラー・CSS変数で検索", "搜索风格名称、关键词、配色、CSS 变量"),
        "palette": ("제품 유형·컬러 코드·키워드 검색", "Search product type, hex code, keyword",
                    "プロダクト種別・カラーコード・キーワードで検索", "搜索产品类型、色值、关键词"),
        "typo": ("페어 이름·폰트·무드 검색", "Search pairing, font, mood",
                 "ペア名・フォント・ムードで検索", "搜索搭配名称、字体、风格关键词"),
        "ux": ("이슈·설명·Do·Don't 검색", "Search issue, description, do, don't",
               "課題・説明・Do・Don'tで検索", "搜索问题、说明、Do 与 Don't"),
    }[pid]
    assert ph[0] == placeholder_ko
    return f'''<section class="tk-panel" data-panel="{pid}" id="panel-{pid}" role="tabpanel" aria-labelledby="tab-{pid}"
  data-count-ko="{esc(ko_t)}" data-count-en="{esc(en_t)}" data-count-ja="{esc(ja_t)}" data-count-zh="{esc(zh_t)}">
<div class="tk-toolbar">
<div class="tk-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
<input type="search" data-search placeholder="{esc(ph[0])}" aria-label="{esc(aria_ko)}" autocomplete="off" spellcheck="false" data-ph-ko="{esc(ph[0])}" data-ph-en="{esc(ph[1])}" data-ph-ja="{esc(ph[2])}" data-ph-zh="{esc(ph[3])}" data-aria-ko="{esc(aria_ko)}" data-aria-en="{esc(aria_en)}" data-aria-ja="{esc(aria_ko)}" data-aria-zh="{esc(aria_ko)}"><kbd>/</kbd></div>
{filter_html}
</div>
<div class="tk-resultbar"><span data-count role="status">{esc(ko_t.replace("{n}", str(total)))}</span><button type="button" class="tk-reset" data-reset hidden data-ko="필터 초기화" data-en="Reset filters" data-ja="フィルターを初期化" data-zh="重置筛选">필터 초기화</button></div>
<div class="tk-grid" data-grid>
{grid_html}
</div>
<div class="tk-empty" data-empty hidden><div class="tk-empty-icon" aria-hidden="true">⌕</div><h3 data-ko="검색 결과가 없습니다." data-en="Nothing matched." data-ja="該当する結果がありません。" data-zh="没有找到匹配的结果。">검색 결과가 없습니다.</h3><p data-ko="다른 검색어나 필터를 선택해 보세요." data-en="Try another keyword or filter." data-ja="別のキーワードやフィルターをお試しください。" data-zh="换个关键词或筛选条件试试。">다른 검색어나 필터를 선택해 보세요.</p><button type="button" data-empty-reset data-ko="필터 초기화" data-en="Reset filters" data-ja="フィルターを初期化" data-zh="重置筛选">필터 초기화</button></div>
</section>'''


def main():
    data = build_data()
    styles, palettes, typography, ux = data["styles"], data["palettes"], data["typography"], data["ux"]
    n_s, n_p, n_t, n_u = len(styles), len(palettes), len(typography), len(ux)

    # filter chips
    types = {}
    for s in styles:
        types[s["type"]] = types.get(s["type"], 0) + 1
    f_ui = chip("전체", "all", n_s, True) + "".join(
        chip(t, t, c) for t, c in sorted(types.items(), key=lambda kv: -kv[1]))
    groups = {}
    for t in typography:
        groups[t["group"]] = groups.get(t["group"], 0) + 1
    f_typo = chip("전체", "all", n_t, True) + "".join(
        chip(TYPO_GROUP_KO.get(g, g), g, c) for g, c in sorted(groups.items(), key=lambda kv: -kv[1]))
    cats = {}
    for u in ux:
        cats[u["cat"]] = cats.get(u["cat"], 0) + 1
    f_ux = chip("전체", "all", n_u, True) + "".join(
        chip(c, c, c) for c, c in sorted(cats.items(), key=lambda kv: -kv[1]))

    ui_html = "\n".join(style_card(s) for s in styles)
    pal_html = "\n".join(palette_card(p) for p in palettes)
    ty_html = "\n".join(typo_card(t) for t in typography)
    ux_html = "\n".join(ux_card(u) for u in ux)

    p_ui = panel("ui", ui_html, ("{n} / %d종 표시 중" % n_s, "{n} of %d styles" % n_s, "{n} / %d件を表示" % n_s, "显示 {n} / %d 种" % n_s),
                 "스타일 이름·키워드·컬러·CSS 변수 검색", '<div class="tk-filters" data-filters role="group" aria-label="카테고리" data-aria-ko="카테고리" data-aria-en="Category" data-aria-ja="カテゴリ" data-aria-zh="分类">%s</div>' % f_ui,
                 "UI 스타일 검색", "Search UI styles", n_s)
    p_pal = panel("palette", pal_html, ("{n} / %d종 표시 중" % n_p, "{n} of %d palettes" % n_p, "{n} / %d件を表示" % n_p, "显示 {n} / %d 套" % n_p),
                  "제품 유형·컬러 코드·키워드 검색", "", "컬러 팔레트 검색", "Search color palettes", n_p)
    p_ty = panel("typo", ty_html, ("{n} / %d종 표시 중" % n_t, "{n} of %d pairings" % n_t, "{n} / %d件を表示" % n_t, "显示 {n} / %d 组" % n_t),
                 "페어 이름·폰트·무드 검색", '<div class="tk-filters" data-filters role="group" aria-label="글꼴 분류" data-aria-ko="글꼴 분류" data-aria-en="Font class" data-aria-ja="フォント分類" data-aria-zh="字体分类">%s</div>' % f_typo,
                 "타이포 페어 검색", "Search font pairings", n_t)
    p_ux = panel("ux", ux_html, ("{n} / %d종 표시 중" % n_u, "{n} of %d rules" % n_u, "{n} / %d件を表示" % n_u, "显示 {n} / %d 条" % n_u),
                 "이슈·설명·Do·Don't 검색", '<div class="tk-filters" data-filters role="group" aria-label="카테고리" data-aria-ko="카테고리" data-aria-en="Category" data-aria-ja="カテゴリ" data-aria-zh="分类">%s</div>' % f_ux,
                 "UX 규칙 검색", "Search UX rules", n_u)

    url = URL
    title_ko = "UI 스타일 89종 사전 · 컬러 팔레트 194 · 타이포 페어 74 · UX 규칙 141 — DX STUDIO"
    desc_ko = ("Minimalism·Glassmorphism·Brutalism부터 AI 네이티브까지 UI 스타일 89종의 키워드·컬러·CSS 변수·AI 프롬프트를 한 곳에서. "
               "컬러 팔레트 194종, 타이포 페어 74종, UX 규칙 141종을 검색·필터하고 원클릭으로 복사하세요. (ui-ux-pro-max-skill, MIT)")
    keywords = ("UI 스타일, UI 디자인 스타일, UI 스타일 사전, Glassmorphism, Neumorphism, Brutalism, Minimalism, 컬러 팔레트, 컬러 팔레트 194, 타이포 페어, 폰트 조합, UX 규칙, UX 가이드라인, CSS 변수, AI 프롬프트, DESIGN.md, ui-ux-pro-max, UI style dictionary")

    ld_collection = {
        "@context": "https://schema.org", "@type": "CollectionPage",
        "name": "UI 스타일 89종 사전 · 컬러 팔레트 194 · 타이포 페어 74 · UX 규칙 141",
        "url": url, "description": desc_ko, "inLanguage": ["ko", "en", "ja", "zh"],
        "isPartOf": {"@type": "WebSite", "name": "DX STUDIO", "url": S.SITE + "/"},
        "publisher": {"@type": "Organization", "name": "DX STUDIO", "url": S.SITE + "/"},
        "mainEntity": [
            {"@type": "ItemList", "name": "UI 스타일 89종", "numberOfItems": n_s,
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": s["name"], "url": url + "#ui-" + s["id"]} for i, s in enumerate(styles)]},
            {"@type": "ItemList", "name": "컬러 팔레트 194종", "numberOfItems": n_p,
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": p["name"]} for i, p in enumerate(palettes)]},
            {"@type": "ItemList", "name": "타이포 페어 74종", "numberOfItems": n_t,
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": t["name"]} for i, t in enumerate(typography)]},
            {"@type": "ItemList", "name": "UX 규칙 141종", "numberOfItems": n_u,
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": u["issue"]} for i, u in enumerate(ux)]},
        ],
    }
    ld_crumb = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "DX STUDIO", "item": S.SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Styles — DESIGN.md", "item": S.SITE + "/styles/"},
            {"@type": "ListItem", "position": 3, "name": "UI Styles 사전", "item": url},
        ],
    }

    lic = S.read_license("styles/ui-styles/LICENSE-ui-ux-pro-max-skill.txt")
    attr = S.attribution(
        "출처 · 라이선스",
        "이 페이지의 데이터는 아래 오픈소스 프로젝트의 MIT 라이선스 원문을 확인한 뒤 <code>src/ui-ux-pro-max/data/</code>의 코어 CSV만 가져와 한국어 UI로 다시 구성했습니다. 이미지·폰트·외부 스킬 폴더(OFL/Apache 라이선스 혼재)는 포함하지 않았습니다.",
        S.mit_box(
            "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill",
            "nextlevelbuilder/ui-ux-pro-max-skill",
            "(c) 2024 Next Level Builder",
            "styles/ui-styles/LICENSE-ui-ux-pro-max-skill.txt",
            lic,
            "출처 파일: <code>styles.csv</code> (89) · <code>colors.csv</code> (194) · <code>typography.csv</code> (74) · <code>ux-guidelines.csv</code> (141)",
        ) + '<p class="tk-meta">데이터는 원문 그대로의 영문이며, 한국어 설명·필터·디자인은 DX STUDIO가 새로 작성했습니다.</p>',
    )

    cta = S.cta("ui-styles",
                '<span data-ko="이 UI 스타일로, 5만 원 원페이지 홈페이지" data-en="Turn this UI style into a $49 one-page site" data-ja="このUIスタイルで、5万ウォンの1ページサイト" data-zh="用这款 UI 风格做一页官网（5 万韩元）">이 UI 스타일로, 5만 원 원페이지 홈페이지</span>',
                '<span data-ko="스타일 방향은 정해졌습니다. 원페이지 홈페이지는 5만 원에, 웹·앱 전체 제작은 견적 문의로, 해외 런칭은 LaunchDesk가 맡습니다." data-en="The style direction is set. DX STUDIO builds the one-page site for $49, a full web/app build by quote, and LaunchDesk puts it on 1,000+ global channels." data-ja="スタイルの方向性は決まりました。1ページサイトは5万ウォン、Web・アプリ全体の制作は見積もり相談、海外ローンチはLaunchDeskが担当します。" data-zh="风格方向已定。一页官网 5 万韩元，完整网页·应用制作按报价，海外发布交给 LaunchDesk。">스타일 방향은 정해졌습니다. 원페이지 홈페이지는 5만 원에, 웹·앱 전체 제작은 견적 문의로, 해외 런칭은 LaunchDesk가 맡습니다.</span>')

    hero = f'''<section class="tk-hero">
<div class="tk-hero-copy">
<p class="tk-eyebrow">UI STYLES — DX STUDIO</p>
<h1 data-ko="UI 스타일 사전" data-en="UI Styles Dictionary" data-ja="UIスタイル辞典" data-zh="UI 风格辞典">UI 스타일 사전</h1>
<p class="tk-lede" data-i18n-html="1" data-ko="실제 프로덕트 UI에 쓰이는 <strong>UI 스타일 89종</strong>의 키워드·컬러·CSS 변수·AI 프롬프트를 한 곳에 모았습니다. 컬러 팔레트 <strong>194종</strong>, 타이포 페어 <strong>74종</strong>, UX 규칙 <strong>141종</strong>까지 — 검색하고, 필터하고, 1클릭으로 복사하세요." data-en="Keywords, colors, CSS variables and copy-ready AI prompts for <strong>89 UI styles</strong> used in real product interfaces. Plus <strong>194 color palettes</strong>, <strong>74 font pairings</strong> and <strong>141 UX rules</strong> — search, filter and copy in one click." data-ja="実際のプロダクトUIで使われる<strong>UIスタイル89種</strong>のキーワード・カラー・CSS変数・AIプロンプトを一か所に。<strong>カラーパレット194種</strong>、<strong>タイポペア74種</strong>、<strong>UXルール141種</strong>まで、検索・絞り込みしてワンクリックでコピーできます。" data-zh="汇集真实产品界面常用的 <strong>89 种 UI 风格</strong>的关键词、配色、CSS 变量与 AI 提示词，另有 <strong>194 套配色</strong>、<strong>74 组字体搭配</strong>、<strong>141 条 UX 规则</strong>——搜索、筛选、一键复制。">실제 프로덕트 UI에 쓰이는 <strong>UI 스타일 89종</strong>의 키워드·컬러·CSS 변수·AI 프롬프트를 한 곳에 모았습니다. 컬러 팔레트 <strong>194종</strong>, 타이포 페어 <strong>74종</strong>, UX 규칙 <strong>141종</strong>까지 — 검색하고, 필터하고, 1클릭으로 복사하세요.</p>
<a class="tk-quote-link" href="/styles/" data-ko="← 웹 디자인 스타일 752종 DESIGN.md 보기" data-en="← 752 web design styles · DESIGN.md" data-ja="← Webデザインスタイル752種・DESIGN.md" data-zh="← 752 种网页设计风格 · DESIGN.md">← 웹 디자인 스타일 752종 DESIGN.md 보기</a>
</div>
<div class="tk-stats" aria-hidden="true">
<div><strong>{n_s}</strong><span data-ko="UI 스타일" data-en="UI styles" data-ja="UIスタイル" data-zh="UI 风格">UI 스타일</span></div>
<div><strong>{n_p}</strong><span data-ko="컬러 팔레트" data-en="palettes" data-ja="カラーパレット" data-zh="套配色">컬러 팔레트</span></div>
<div><strong>{n_t}</strong><span data-ko="타이포 페어" data-en="font pairings" data-ja="タイポペア" data-zh="字体搭配">타이포 페어</span></div>
<div><strong>{n_u}</strong><span data-ko="UX 규칙" data-en="UX rules" data-ja="UXルール" data-zh="UX 规则">UX 규칙</span></div>
</div>
</section>'''

    tabs = f'''<div class="tk-tabbar"><div class="tk-tabs" role="tablist" aria-label="UI Styles sections" data-aria-ko="UI 스타일 사전 영역" data-aria-en="UI Styles sections" data-aria-ja="UIスタイル辞典セクション" data-aria-zh="UI 风格辞典分区">
<button type="button" class="tk-tab" role="tab" id="tab-ui" aria-controls="panel-ui" aria-selected="true" data-tab="ui"><span data-ko="UI 스타일" data-en="UI Styles" data-ja="UIスタイル" data-zh="UI 风格">UI 스타일</span> <b>{n_s}</b></button>
<button type="button" class="tk-tab" role="tab" id="tab-palette" aria-controls="panel-palette" aria-selected="false" tabindex="-1" data-tab="palette"><span data-ko="컬러 팔레트" data-en="Color Palettes" data-ja="カラーパレット" data-zh="配色">컬러 팔레트</span> <b>{n_p}</b></button>
<button type="button" class="tk-tab" role="tab" id="tab-typo" aria-controls="panel-typo" aria-selected="false" tabindex="-1" data-tab="typo"><span data-ko="타이포 페어" data-en="Font Pairings" data-ja="タイポペア" data-zh="字体搭配">타이포 페어</span> <b>{n_t}</b></button>
<button type="button" class="tk-tab" role="tab" id="tab-ux" aria-controls="panel-ux" aria-selected="false" tabindex="-1" data-tab="ux"><span data-ko="UX 규칙" data-en="UX Rules" data-ja="UXルール" data-zh="UX 规则">UX 규칙</span> <b>{n_u}</b></button>
</div></div>'''

    data_json = S.jd({"styles": styles, "palettes": palettes, "typography": typography, "ux": ux})

    page = f'''<!DOCTYPE html>
<html lang="ko" data-lang="ko">
<head>
{S.head(title_ko, desc_ko, url, keywords, [ld_collection, ld_crumb], "/styles/ui-styles/ui-styles.css", "/styles/ui-styles/ui-styles.js")}
</head>
<body class="tk-page">
{S.header("UI Styles", "/styles/")}
{S.PROMO}
<main class="tk-main" id="main">
{hero}
{S.cross_nav("ui-styles")}
{tabs}
{p_ui}
{p_pal}
{p_ty}
{p_ux}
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
<script type="application/json" id="uiData">{data_json}</script>
</body>
</html>
'''
    out = os.path.join(ROOT, "styles", "ui-styles")
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)
    print("ui-styles: %d styles, %d palettes, %d typography, %d ux -> %s (%.0f KB)" % (
        n_s, n_p, n_t, n_u, os.path.join(out, "index.html"), len(page.encode("utf-8")) / 1024))


if __name__ == "__main__":
    main()
