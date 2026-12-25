#!/usr/bin/env python3
"""Build /motion/principles/index.html — 23 motion principles (emilkowalski/skills, MIT)
+ 20 motion recipes (ui-ux-pro-max-skill motion.csv, MIT).

Usage: TOP3_SRC=/path/to/clones python3 scripts/build-motion-principles.py [site_root]
"""
import csv
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import tk_shell as S  # noqa: E402
from motion_principles_data import GROUPS, PRINCIPLES, SPECS  # noqa: E402

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(HERE)
TOP3 = os.environ.get("TOP3_SRC", "/workspace/worktop3")
MOTION_CSV = os.path.join(TOP3, "nextlevelbuilder_ui-ux-pro-max-skill", "src", "ui-ux-pro-max", "data", "motion.csv")
URL = S.SITE + "/motion/principles/"

esc = S.esc
G = {g[0]: g for g in GROUPS}


def read_recipes():
    with open(MOTION_CSV, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    out = []
    for r in rows:
        no = int(r["No"])
        rec = {
            "id": "recipe-%02d" % no, "no": no, "cat": r["Category"], "tier": r["Intensity Tier"],
            "keywords": r["Keywords"], "trigger": r["Trigger"], "duration": r["Duration"], "easing": r["Easing"],
            "snippet": r["GSAP Snippet"], "framework": r["Framework Notes"], "do": r["Do"], "dont": r["Don't"],
            "perf": r["Performance Notes"],
        }
        rec["code"] = ("// UI Motion recipe #%02d - %s · %s · %s · %s\n"
                       "// Source: ui-ux-pro-max-skill (MIT) · https://dxstudio.dev/motion/principles/\n%s") % (
            no, rec["cat"], rec["tier"], rec["duration"], rec["easing"], rec["snippet"])
        rec["prompt"] = (
            "You are adding a motion to an existing web page with GSAP.\n\n"
            "Recipe #%02d - %s · %s\n"
            "Trigger: %s\n"
            "Duration: %s\n"
            "Easing: %s\n"
            "GSAP: %s\n"
            "Framework notes: %s\n"
            "Do: %s\n"
            "Don't: %s\n"
            "Performance: %s\n\n"
            "Rules:\n"
            "- Keep the duration, easing and GSAP snippet values EXACTLY as given.\n"
            "- Respect prefers-reduced-motion: use gsap.matchMedia() or matchMedia('(prefers-reduced-motion: reduce)') to skip non-essential motion and render the final state immediately.\n"
            "- Animate transform/opacity where possible; never animate layout properties.\n\n"
            "Apply to: <describe the element on my page, plus brand colors and label text>"
        ) % (no, rec["cat"], rec["tier"], rec["trigger"], rec["duration"], rec["easing"], rec["snippet"],
             rec["framework"], rec["do"], rec["dont"], rec["perf"])
        out.append(rec)
    return out


def spec_card(sp):
    lis = "".join("<li>%s</li>" % row for row in sp["rows"])
    return f'''<article class="pr-spec" id="spec-{sp["id"]}">
<div class="pr-spec-head"><h2 data-ko="{esc(sp["ko"])}" data-en="{esc(sp["en"])}" data-ja="{esc(sp["ja"])}" data-zh="{esc(sp["zh"])}">{esc(sp["ko"])}</h2><button type="button" class="tk-btn pr-spec-copy" data-copy="spec" data-id="{esc(sp["id"])}" data-tk-key="copyCode">코드 복사</button></div>
<ul>{lis}</ul>
<pre class="tk-code">{esc(sp["code"])}</pre>
</article>'''


def principle_card(p, no):
    g = G[p["group"]]
    rules = "".join("<li>%s</li>" % esc(r) for r in p["rules"])
    chips = "".join('<span class="tk-chip%s">%s</span>' % (" is-mono" if any(c in ch for c in "{}<>") else "", esc(ch)) for ch in p["chips"])
    search = " ".join([p["id"], p["ko"], p["en"], p["desc"]] + p["rules"] + p["chips"]).lower()
    return f'''<article class="tk-card pr-card" id="p-{esc(p["id"])}" data-id="{esc(p["id"])}" data-cat="{esc(p["group"])}" data-search="{esc(search)}">
<div class="pr-top"><span class="pr-no">#{no:02d}</span><span class="tk-chip is-accent" data-ko="{esc(g[1])}" data-en="{esc(g[2])}" data-ja="{esc(g[3])}" data-zh="{esc(g[4])}">{esc(g[1])}</span><code class="pr-skill">/{esc(p["id"])}</code></div>
<h3 class="tk-title">{esc(p["ko"])}<span class="pr-en" lang="en">{esc(p["en"])}</span></h3>
<p class="tk-sub">{esc(p["desc"])}</p>
<ul class="pr-rules">{rules}</ul>
<div class="tk-chips">{chips}</div>
<div class="tk-actions"><button type="button" class="tk-btn tk-btn-pri" data-copy="prPrompt" data-id="{esc(p["id"])}" data-tk-key="copyPrompt">AI 프롬프트 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-open="principle" data-id="{esc(p["id"])}" data-tk-key="viewSource">원문 보기</button></div>
</article>'''


def recipe_card(r):
    search = " ".join([r["cat"], r["tier"], r["keywords"], r["trigger"], r["duration"], r["easing"], r["do"], r["dont"], r["perf"]]).lower()
    return f'''<article class="tk-card rc-card" id="{esc(r["id"])}" data-id="{esc(r["id"])}" data-cat="{esc(r["cat"])}" data-search="{esc(search)}">
<div class="pr-top"><span class="pr-no">#{r["no"]:02d}</span><span class="tk-chip is-accent">{esc(r["cat"])}</span><span class="tk-chip">{esc(r["tier"])}</span></div>
<h3 class="tk-title">{esc(r["cat"])}<span class="pr-en" lang="en">#{r["no"]:02d} · {esc(r["keywords"])}</span></h3>
<div class="tk-chips"><span class="tk-chip"><i>trigger</i> {esc(r["trigger"])}</span><span class="tk-chip"><i>duration</i> {esc(r["duration"])}</span><span class="tk-chip"><i>easing</i> {esc(r["easing"])}</span></div>
<pre class="tk-code rc-snippet">{esc(r["snippet"])}</pre>
<p class="tk-sub"><strong>Do</strong> {esc(r["do"])}</p>
<div class="tk-actions"><button type="button" class="tk-btn tk-btn-pri" data-copy="rcPrompt" data-id="{esc(r["id"])}" data-tk-key="copyPrompt">AI 프롬프트 복사</button><button type="button" class="tk-btn tk-btn-ghost" data-open="recipe" data-id="{esc(r["id"])}" data-tk-key="detail">상세 보기</button></div>
</article>'''


def chip(label, value, n, on=False):
    return ('<button type="button" class="tk-chipbtn%s" data-filter="%s" aria-pressed="%s">%s<b>%s</b></button>'
            % (" is-on" if on else "", esc(value), "true" if on else "false", esc(label), n))


def main():
    recipes = read_recipes()
    n_p, n_r = len(PRINCIPLES), len(recipes)
    assert n_p == 23, n_p

    gcount = {}
    for p in PRINCIPLES:
        gcount[p["group"]] = gcount.get(p["group"], 0) + 1
    f_pr = chip("전체", "all", n_p, True) + "".join(
        chip(g[1], g[0], gcount.get(g[0], 0)) for g in GROUPS if gcount.get(g[0]))

    rcats = {}
    for r in recipes:
        rcats[r["cat"]] = rcats.get(r["cat"], 0) + 1
    f_rc = chip("전체", "all", n_r, True) + "".join(
        chip(c, c, n) for c, n in sorted(rcats.items(), key=lambda kv: -kv[1]))

    specs = "\n".join(spec_card(sp) for sp in SPECS)
    p_cards = "\n".join(principle_card(p, i + 1) for i, p in enumerate(PRINCIPLES))
    r_cards = "\n".join(recipe_card(r) for r in recipes)

    data = {
        "principles": [{"id": p["id"], "group": p["group"], "ko": p["ko"], "en": p["en"], "desc": p["desc"],
                        "rules": p["rules"], "chips": p["chips"], "prompt": p["prompt"],
                        "md": "skills/%s/SKILL.md" % p["id"]} for p in PRINCIPLES],
        "recipes": recipes,
        "specs": [{"id": sp["id"], "code": sp["code"]} for sp in SPECS],
    }

    title_ko = "UI 모션 원칙 23종 · 모션 레시피 20종 — Emil Kowalski · DX STUDIO"
    desc_ko = ("Emil Kowalski의 오픈소스 모션 스킬 23개에서 뽑은 모션 원칙과 바로 쓰는 모션 레시피 20종. "
               "이징 cubic-bezier(0.23, 1, 0.32, 1), 지속시간 100–500ms, 스프링(duration 0.5·bounce 0.2), 인터럽트 기준을 한눈에 보고 "
               "AI 프롬프트와 GSAP 코드를 1클릭으로 복사하세요. (emilkowalski/skills · ui-ux-pro-max-skill, MIT)")
    keywords = ("UI 모션 원칙, 모션 원칙 23, Emil Kowalski, 애니메이션 원칙, 이징, cubic-bezier, duration, 스프링, 인터럽트, prefers-reduced-motion, UI 애니메이션, GSAP 레시피, 모션 레시피, AI 프롬프트, motion principles")

    ld_collection = {
        "@context": "https://schema.org", "@type": "CollectionPage",
        "name": "UI 모션 원칙 23종 · 모션 레시피 20종",
        "url": URL, "description": desc_ko, "inLanguage": ["ko", "en", "ja", "zh"],
        "isPartOf": {"@type": "WebSite", "name": "DX STUDIO", "url": S.SITE + "/"},
        "publisher": {"@type": "Organization", "name": "DX STUDIO", "url": S.SITE + "/"},
        "mainEntity": [
            {"@type": "ItemList", "name": "Emil Kowalski 모션 원칙 23종", "numberOfItems": n_p,
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": "%s — %s" % (p["ko"], p["en"]), "url": URL + "#p-" + p["id"]} for i, p in enumerate(PRINCIPLES)]},
            {"@type": "ItemList", "name": "모션 레시피 20종", "numberOfItems": n_r,
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": "%s · %s · %s · %s" % (r["cat"], r["tier"], r["duration"], r["easing"]), "url": URL + "#" + r["id"]} for i, r in enumerate(recipes)]},
        ],
    }
    ld_crumb = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "DX STUDIO", "item": S.SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "UI Motion", "item": S.SITE + "/motion/"},
            {"@type": "ListItem", "position": 3, "name": "Motion Principles", "item": URL},
        ],
    }

    lic_e = S.read_license("motion/principles/LICENSE-emilkowalski-skills.txt")
    lic_u = S.read_license("motion/principles/LICENSE-ui-ux-pro-max-skill.txt")
    attr = S.attribution(
        "출처 · 라이선스",
        "모션 원칙 23종은 <strong>emilkowalski/skills</strong>의 <code>SKILL.md</code> 23개와 치트시트·보조 문서(총 36개 MD)를 원문 그대로 복사해 한국어 카드로 요약했고, 모션 레시피 20종은 <strong>ui-ux-pro-max-skill</strong>의 <code>motion.csv</code>를 사용했습니다. 두 프로젝트 모두 MIT 라이선스입니다.",
        S.mit_box(
            "https://github.com/emilkowalski/skills", "emilkowalski/skills", "(c) 2026 Emil Kowalski",
            "motion/principles/LICENSE-emilkowalski-skills.txt", lic_e,
            "원문 문서(영문, 수정 없음): <code>skills/&lt;name&gt;/SKILL.md</code> 23개 + <code>performance-cheatsheet.md</code> · <code>ui-cheatsheet.md</code> · 보조 MD → <code>/motion/principles/skills/</code>",
        ) + S.mit_box(
            "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill", "nextlevelbuilder/ui-ux-pro-max-skill", "(c) 2024 Next Level Builder",
            "motion/principles/LICENSE-ui-ux-pro-max-skill.txt", lic_u,
            "출처 파일: <code>src/ui-ux-pro-max/data/motion.csv</code> (20 recipes)",
        ) + '<p class="tk-meta">원문 문서와 레시피 데이터는 영문 그대로이며, 한국어 요약·카드·디자인은 DX STUDIO가 새로 작성했습니다.</p>',
    )

    cta = S.cta("motion-principles",
                '<span data-ko="이 원칙으로, 5만 원 원페이지 홈페이지" data-en="Turn these principles into a $49 one-page site" data-ja="この原則で、5万ウォンの1ページサイト" data-zh="用这些原则做一页官网（5 万韩元）">이 원칙으로, 5만 원 원페이지 홈페이지</span>',
                '<span data-ko="모션 방향은 정해졌습니다. 원페이지 홈페이지는 5만 원에, 웹·앱 전체 제작은 견적 문의로, 해외 런칭은 LaunchDesk가 맡습니다. 프리셋은 UI Motion 100종에서 고르세요." data-en="The motion direction is set. DX STUDIO builds the one-page site for $49, a full web/app build by quote, and LaunchDesk puts it on 1,000+ global channels. Pick a preset from the 100 live UI presets." data-ja="モーションの方向性は決まりました。1ページサイトは5万ウォン、Web・アプリ全体の制作は見積もり相談、海外ローンチはLaunchDeskが担当します。プリセットはUIモーション100種から。">모션 방향은 정해졌습니다. 원페이지 홈페이지는 5만 원에, 웹·앱 전체 제작은 견적 문의로, 해외 런칭은 LaunchDesk가 맡습니다. 프리셋은 UI Motion 100종에서 고르세요.</span>')

    hero = f'''<section class="tk-hero">
<div class="tk-hero-copy">
<p class="tk-eyebrow">MOTION PRINCIPLES — DX STUDIO</p>
<h1 data-ko="UI 모션 원칙 23종" data-en="23 UI Motion Principles" data-ja="UIモーション原則23種" data-zh="23 条 UI 动效原则">UI 모션 원칙 23종</h1>
<p class="tk-lede" data-i18n-html="1" data-ko="Emil Kowalski의 오픈소스 스킬 23개에서 뽑은 <strong>모션 원칙 23종</strong>과 바로 쓰는 <strong>모션 레시피 20종</strong>. 이징·지속시간·스프링·인터럽트 기준을 한눈에 보고, 카드에서 AI 프롬프트와 GSAP 코드를 1클릭으로 복사하세요." data-en="<strong>23 motion principles</strong> distilled from Emil Kowalski&#39;s 23 open-source skills, plus <strong>20 motion recipes</strong> ready to apply. See the easing, duration, spring and interrupt rules at a glance, then copy the AI prompt or GSAP code from any card in one click." data-ja="Emil Kowalskiのオープンソース・スキル23個から抽出した<strong>モーション原則23種</strong>と、すぐ使える<strong>モーションレシピ20種</strong>。イージング・時間・スプリング・割り込みの基準を一目で確認し、カードからAIプロンプトとGSAPコードをワンクリックでコピー。" data-zh="从 Emil Kowalski 的 23 个开源技能中提炼的 <strong>23 条动效原则</strong>，外加即取即用的 <strong>20 套动效配方</strong>。一览缓动、时长、弹簧与打断标准，在卡片上一键复制 AI 提示词或 GSAP 代码。">Emil Kowalski의 오픈소스 스킬 23개에서 뽑은 <strong>모션 원칙 23종</strong>과 바로 쓰는 <strong>모션 레시피 20종</strong>. 이징·지속시간·스프링·인터럽트 기준을 한눈에 보고, 카드에서 AI 프롬프트와 GSAP 코드를 1클릭으로 복사하세요.</p>
<a class="tk-quote-link" href="/motion/" data-ko="← 라이브 UI 모션 프리셋 100종 보기" data-en="← 100 live UI motion presets" data-ja="← ライブUIモーションプリセット100種" data-zh="← 100 款实时 UI 动效预设">← 라이브 UI 모션 프리셋 100종 보기</a>
</div>
<div class="tk-stats" aria-hidden="true">
<div><strong>{n_p}</strong><span data-ko="모션 원칙" data-en="principles" data-ja="原則" data-zh="条原则">모션 원칙</span></div>
<div><strong>{n_r}</strong><span data-ko="모션 레시피" data-en="recipes" data-ja="レシピ" data-zh="套配方">모션 레시피</span></div>
<div><strong>10</strong><span data-ko="비협상 기준" data-en="standards" data-ja="基準" data-zh="条标准">비협상 기준</span></div>
<div><strong>8</strong><span data-ko="레시피 카테고리" data-en="categories" data-ja="カテゴリ" data-zh="个分类">레시피 카테고리</span></div>
</div>
</section>'''

    tabs = f'''<div class="tk-tabbar"><div class="tk-tabs" role="tablist" aria-label="Motion Principles sections" data-aria-ko="모션 원칙 영역" data-aria-en="Motion Principles sections" data-aria-ja="モーション原則セクション" data-aria-zh="动效原则分区">
<button type="button" class="tk-tab" role="tab" id="tab-principles" aria-controls="panel-principles" aria-selected="true" data-tab="principles"><span data-ko="모션 원칙" data-en="Principles" data-ja="原則" data-zh="原则">모션 원칙</span> <b>{n_p}</b></button>
<button type="button" class="tk-tab" role="tab" id="tab-recipes" aria-controls="panel-recipes" aria-selected="false" tabindex="-1" data-tab="recipes"><span data-ko="모션 레시피" data-en="Recipes" data-ja="レシピ" data-zh="配方">모션 레시피</span> <b>{n_r}</b></button>
</div></div>'''

    p_principles = f'''<section class="tk-panel" data-panel="principles" id="panel-principles" role="tabpanel" aria-labelledby="tab-principles"
  data-count-ko="{{n}} / {n_p}종 표시 중" data-count-en="{{n}} of {n_p} principles" data-count-ja="{{n}} / {n_p}件を表示" data-count-zh="显示 {{n}} / {n_p} 条">
<div class="tk-toolbar">
<div class="tk-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
<input type="search" data-search placeholder="원칙·스킬 이름·키워드 검색" aria-label="모션 원칙 검색" autocomplete="off" spellcheck="false" data-ph-ko="원칙·스킬 이름·키워드 검색" data-ph-en="Search principle, skill name, keyword" data-ph-ja="原則・スキル名・キーワードで検索" data-ph-zh="搜索原则、技能名称、关键词" data-aria-ko="모션 원칙 검색" data-aria-en="Search motion principles" data-aria-ja="モーション原則を検索" data-aria-zh="搜索动效原则"><kbd>/</kbd></div>
<div class="tk-filters" data-filters role="group" aria-label="분류" data-aria-ko="분류" data-aria-en="Group" data-aria-ja="分類" data-aria-zh="分类">{f_pr}</div>
</div>
<div class="tk-resultbar"><span data-count role="status">{n_p} / {n_p}종 표시 중</span><button type="button" class="tk-reset" data-reset hidden data-ko="필터 초기화" data-en="Reset filters" data-ja="フィルターを初期化" data-zh="重置筛选">필터 초기화</button></div>
<div class="tk-grid" data-grid>
{p_cards}
</div>
<div class="tk-empty" data-empty hidden><div class="tk-empty-icon" aria-hidden="true">⌕</div><h3 data-ko="검색 결과가 없습니다." data-en="Nothing matched." data-ja="該当する結果がありません。" data-zh="没有找到匹配的结果。">검색 결과가 없습니다.</h3><p data-ko="다른 검색어나 분류를 선택해 보세요." data-en="Try another keyword or group." data-ja="別のキーワードや分類をお試しください。" data-zh="换个关键词或分类试试。">다른 검색어나 분류를 선택해 보세요.</p><button type="button" data-empty-reset data-ko="필터 초기화" data-en="Reset filters" data-ja="フィルターを初期化" data-zh="重置筛选">필터 초기화</button></div>
</section>'''

    p_recipes = f'''<section class="tk-panel" data-panel="recipes" id="panel-recipes" role="tabpanel" aria-labelledby="tab-recipes" hidden
  data-count-ko="{{n}} / {n_r}종 표시 중" data-count-en="{{n}} of {n_r} recipes" data-count-ja="{{n}} / {n_r}件を表示" data-count-zh="显示 {{n}} / {n_r} 套">
<div class="tk-toolbar">
<div class="tk-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
<input type="search" data-search placeholder="레시피·트리거·이징·키워드 검색" aria-label="모션 레시피 검색" autocomplete="off" spellcheck="false" data-ph-ko="레시피·트리거·이징·키워드 검색" data-ph-en="Search recipe, trigger, easing, keyword" data-ph-ja="レシピ・トリガー・イージング・キーワードで検索" data-ph-zh="搜索配方、触发方式、缓动、关键词" data-aria-ko="모션 레시피 검색" data-aria-en="Search motion recipes" data-aria-ja="モーションレシピを検索" data-aria-zh="搜索动效配方"><kbd>/</kbd></div>
<div class="tk-filters" data-filters role="group" aria-label="카테고리" data-aria-ko="카테고리" data-aria-en="Category" data-aria-ja="カテゴリ" data-aria-zh="分类">{f_rc}</div>
</div>
<div class="tk-resultbar"><span data-count role="status">{n_r} / {n_r}종 표시 중</span><button type="button" class="tk-reset" data-reset hidden data-ko="필터 초기화" data-en="Reset filters" data-ja="フィルターを初期化" data-zh="重置筛选">필터 초기화</button></div>
<div class="tk-grid" data-grid>
{r_cards}
</div>
<div class="tk-empty" data-empty hidden><div class="tk-empty-icon" aria-hidden="true">⌕</div><h3 data-ko="검색 결과가 없습니다." data-en="Nothing matched." data-ja="該当する結果がありません。" data-zh="没有找到匹配的结果。">검색 결과가 없습니다.</h3><p data-ko="다른 검색어나 카테고리를 선택해 보세요." data-en="Try another keyword or category." data-ja="別のキーワードやカテゴリをお試しください。" data-zh="换个关键词或分类试试。">다른 검색어나 카테고리를 선택해 보세요.</p><button type="button" data-empty-reset data-ko="필터 초기화" data-en="Reset filters" data-ja="フィルターを初期化" data-zh="重置筛选">필터 초기화</button></div>
</section>'''

    data_json = S.jd(data)
    page = f'''<!DOCTYPE html>
<html lang="ko" data-lang="ko">
<head>
{S.head(title_ko, desc_ko, URL, keywords, [ld_collection, ld_crumb], "/motion/principles/principles.css", "/motion/principles/principles.js")}
</head>
<body class="tk-page">
{S.header("Motion Principles", "/motion/")}
{S.PROMO}
<main class="tk-main" id="main">
{hero}
{S.cross_nav("principles")}
<section class="pr-quick" aria-label="한눈에 보는 모션 기준" data-aria-ko="한눈에 보는 모션 기준" data-aria-en="Motion specs at a glance" data-aria-ja="一目でわかるモーション基準" data-aria-zh="动效标准一览">
<h2 class="pr-quick-title" data-ko="한눈에 보는 모션 기준" data-en="Motion specs at a glance" data-ja="一目でわかるモーション基準" data-zh="动效标准一览">한눈에 보는 모션 기준</h2>
<div class="pr-specs">
{specs}
</div>
</section>
{tabs}
{p_principles}
{p_recipes}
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
<script type="application/json" id="prData">{data_json}</script>
</body>
</html>
'''
    out = os.path.join(ROOT, "motion", "principles")
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)
    print("motion principles: %d principles, %d recipes -> %s (%.0f KB)" % (
        n_p, n_r, os.path.join(out, "index.html"), len(page.encode("utf-8")) / 1024))


if __name__ == "__main__":
    main()
