#!/usr/bin/env python3
"""Build dxstudio.dev/motion/ — UI Motion (100 live presets, 8 categories) + /motion/{id}/ detail pages.

Outputs:
  motion/index.html          (SSR cards + JSON-LD CollectionPage/ItemList/BreadcrumbList + copy data)
  motion/motion.css          (page base styles + every preset snippet + preview-only demo rules)
  motion/detail.css|js       (shared assets for detail pages, copied from scripts/motion-detail.*)
  motion/{id}/index.html     (100 static detail pages: live preview, chips, CSS, AI prompt, prev/next, CTA)

Usage: python3 scripts/build-motion.py [site_root]
"""
import html
import json
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from motion_presets_1 import PRESETS_1  # noqa: E402
from motion_presets_2 import PRESETS_2  # noqa: E402
from motion_presets_3 import PRESETS_3  # noqa: E402
from motion_presets_4 import PRESETS_4  # noqa: E402

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(HERE)
SITE = "https://dxstudio.dev"
URL = SITE + "/motion/"
OG = SITE + "/assets/og-dxstudio.png"
V = "20261225d"  # asset cache buster
LAST_MOD = "2026-12-25"

PRESETS = PRESETS_1 + PRESETS_2 + PRESETS_3 + PRESETS_4
N = len(PRESETS)

CATS = [
    ("button", "Button & Hover", "버튼 · 호버", "ボタン・ホバー", "按钮 · 悬停"),
    ("card", "Card & Surface", "카드 · 서피스", "カード・サーフェス", "卡片 · 表面"),
    ("text", "Text & Numbers", "텍스트 · 숫자", "テキスト・数値", "文字 · 数字"),
    ("loading", "Loading & Feedback", "로딩 · 피드백", "ローディング・フィードバック", "加载 · 反馈"),
    ("nav", "UI & Navigation", "UI · 내비게이션", "UI・ナビゲーション", "UI · 导航"),
    ("ambient", "Ambient & Hero", "앰비언트 · 히어로", "アンビエント・ヒーロー", "氛围 · 首屏"),
    ("scroll", "Scroll & Reveal", "스크롤 · 리빌", "スクロール・リビール", "滚动 · 显现"),
    ("data", "Data & Charts", "데이터 · 차트", "データ・チャート", "数据 · 图表"),
]
NCAT = len(CATS)
CAT = {c[0]: {"key": c[0], "en": c[1], "ko": c[2], "ja": c[3], "zh": c[4]} for c in CATS}

PAGE = {
    "title": {
        "ko": f"UI 모션 프리셋 {N}종 · CSS·AI 프롬프트 복사 — DX STUDIO",
        "en": f"{N} Live UI Motion Presets · Copy CSS & AI Prompts — DX STUDIO",
        "ja": f"UIモーション{N}種・ライブプリセット｜CSS・AIプロンプトをコピー — DX STUDIO",
        "zh": f"{N} 款 UI 动效实时预设 · 复制 CSS 与 AI 提示词 — DX STUDIO",
    },
    "desc": {
        "ko": f"버튼·카드·텍스트·로딩·내비게이션·히어로·스크롤 리빌·데이터 차트 {N}종의 UI 모션을 실제로 움직여 보고, 정확한 duration·easing·keyframes 그대로 CSS 코드와 AI 이식 프롬프트로 1클릭 복사하세요. 의존성 0개의 순수 HTML/CSS/JS.",
        "en": f"Preview {N} live UI motion presets across buttons, cards, text, loading, navigation, hero backgrounds, scroll reveals and data charts — then copy the exact CSS and a structured AI porting prompt in one click. Zero dependencies, pure HTML/CSS/JS.",
        "ja": f"ボタン・カード・テキスト・ローディング・ナビゲーション・ヒーロー・スクロールリビール・データチャートまで{N}種のUIモーションを実際に動かし、正確なduration・easing・keyframesのままCSSコードとAI移植プロンプトを1クリックでコピー。依存関係ゼロの純粋なHTML/CSS/JS。",
        "zh": f"实际预览按钮、卡片、文字、加载、导航、首屏背景、滚动显现与数据图表共 {N} 款 UI 动效，一键复制精确的 duration·easing·keyframes CSS 代码与结构化 AI 移植提示词。零依赖，纯 HTML/CSS/JS。",
    },
}


def esc(s):
    return html.escape(str(s), quote=True)


def jd(obj):
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


def prompt_for(p):
    cat = CAT[p["cat"]]
    return (
        "You are adding a production-ready UI motion to an existing web page.\n\n"
        f"Preset: {p['name']} ({p['num']}/{N} · {cat['en']})\n"
        f"Spec: duration {p['dur']} · easing {p['ease']} · {p['metric']}\n\n"
        "Rules:\n"
        "- Keep duration, easing, keyframes and every transform / px / deg value EXACTLY as in the CSS below. Do not round them, shorten them or swap the easing for a generic ease.\n"
        "- If the CSS includes animation-timeline or animation-range (scroll-driven reveals), keep those declarations exactly as given as well.\n"
        "- Change only colors, typography, labels, border-radius and element sizes so it matches my page.\n"
        "- Plain HTML + CSS only. No libraries, no build step.\n"
        "- Keep :focus-visible styles and add a @media (prefers-reduced-motion: reduce) fallback (animation: none; transition: none).\n\n"
        "HTML:\n```html\n" + p["html"] + "\n```\n\n"
        "CSS:\n```css\n" + p["css"] + "\n```\n\n"
        "Apply to: <describe the element on my page and give the brand colors + label text to use>"
    )


def css_for_copy(p):
    cat = CAT[p["cat"]]
    return (
        f"/* UI Motion · {p['name']} ({cat['en']}) — duration {p['dur']} · easing {p['ease']} · {p['metric']}\n"
        f"   https://dxstudio.dev/motion/{p['id']}/ */\n" + p["css"]
    )


def card_html(p):
    cat = CAT[p["cat"]]
    search = " ".join([
        p["name"], p["id"], cat["en"], cat["ko"], cat["ja"], cat["zh"],
        p["d"]["ko"], p["d"]["en"], p["d"]["ja"], p["d"]["zh"],
        p["dur"], p["ease"], p["metric"],
    ]).lower()
    demo_ms = p.get("demo_ms", 900)
    detail = f"/motion/{p['id']}/"
    return f'''<article class="mo-card" id="{p["id"]}" data-id="{p["id"]}" data-cat="{p["cat"]}" data-demo="{p["demo"]}" data-demo-ms="{demo_ms}" data-search="{esc(search)}">
<div class="mo-stage" data-p="{p["id"]}">
<div class="mo-pv">{p["html"]}</div>
<button class="mo-replay" type="button" data-replay aria-label="재생" data-aria-ko="재생" data-aria-en="Replay" data-aria-ja="再生" data-aria-zh="重播"><i aria-hidden="true">↻</i><span data-ko="재생" data-en="Replay" data-ja="再生" data-zh="重播">재생</span></button>
</div>
<div class="mo-body">
<div class="mo-head"><span class="mo-cat" data-ko="{esc(cat["ko"])}" data-en="{esc(cat["en"])}" data-ja="{esc(cat["ja"])}" data-zh="{esc(cat["zh"])}">{esc(cat["ko"])}</span><span class="mo-idx" aria-hidden="true">#{p["num"]}</span></div>
<h3 class="mo-name"><a href="{detail}" aria-label="{esc(p["name"])} 상세 페이지" data-aria-ko="{esc(p["name"])} 상세 페이지" data-aria-en="{esc(p["name"])} — detail page" data-aria-ja="{esc(p["name"])} — 詳細ページ" data-aria-zh="{esc(p["name"])} — 详情页">{esc(p["name"])}</a></h3>
<p class="mo-desc" data-ko="{esc(p["d"]["ko"])}" data-en="{esc(p["d"]["en"])}" data-ja="{esc(p["d"]["ja"])}" data-zh="{esc(p["d"]["zh"])}">{esc(p["d"]["ko"])}</p>
<div class="mo-chips"><span class="mo-chip"><i>duration</i><code>{esc(p["dur"])}</code></span><span class="mo-chip"><i>easing</i><code>{esc(p["ease"])}</code></span><span class="mo-chip mo-chip-val"><i>px/deg</i><code>{esc(p["metric"])}</code></span></div>
<div class="mo-actions"><button class="mo-copy mo-copy-prompt" type="button" data-copy="prompt" data-ko="AI 이식 프롬프트 복사" data-en="Copy AI porting prompt" data-ja="AI移植プロンプトをコピー" data-zh="复制 AI 移植提示词">AI 이식 프롬프트 복사</button><button class="mo-copy mo-copy-css" type="button" data-copy="css" data-ko="CSS 코드 복사" data-en="Copy CSS" data-ja="CSSコードをコピー" data-zh="复制 CSS 代码">CSS 코드 복사</button></div>
</div>
</article>'''


def build_jsonld():
    items = []
    for i, p in enumerate(PRESETS, 1):
        items.append({
            "@type": "ListItem",
            "position": i,
            "name": f'{p["name"]} — UI Motion {p["num"]}',
            "url": f'{URL}{p["id"]}/',
            "description": p["d"]["ko"],
            "additionalProperty": [
                {"@type": "PropertyValue", "name": "category", "value": CAT[p["cat"]]["en"]},
                {"@type": "PropertyValue", "name": "duration", "value": p["dur"]},
                {"@type": "PropertyValue", "name": "easing", "value": p["ease"]},
                {"@type": "PropertyValue", "name": "px/deg", "value": p["metric"]},
            ],
        })
    collection = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": f"UI 모션 프리셋 {N}종 · CSS·AI 프롬프트 복사",
        "url": URL,
        "description": PAGE["desc"]["ko"],
        "inLanguage": ["ko", "en", "ja", "zh"],
        "isPartOf": {"@type": "WebSite", "name": "DX STUDIO", "url": SITE + "/"},
        "publisher": {"@type": "Organization", "name": "DX STUDIO", "url": SITE + "/"},
        "mainEntity": {"@type": "ItemList", "numberOfItems": len(PRESETS), "itemListElement": items},
    }
    crumb = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "DX STUDIO", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "UI Motion", "item": URL},
        ],
    }
    return jd(collection), jd(crumb)


def build_filters():
    out = [f'<button type="button" class="mo-chipbtn is-on" data-cat="all" aria-pressed="true"><span data-ko="전체" data-en="All" data-ja="すべて" data-zh="全部">전체</span><b>{N}</b></button>']
    for key, en, ko, ja, zh in CATS:
        n = sum(1 for p in PRESETS if p["cat"] == key)
        out.append(
            f'<button type="button" class="mo-chipbtn" data-cat="{key}" aria-pressed="false">'
            f'<span data-ko="{esc(ko)}" data-en="{esc(en)}" data-ja="{esc(ja)}" data-zh="{esc(zh)}">{esc(ko)}</span><b>{n}</b></button>'
        )
    return "\n".join(out)


HEADER = '''<header class="dx-sitebar"><div class="dx-bar-inner"><div class="dx-brand-group"><a href="/" class="dx-home" aria-label="DX STUDIO 홈" data-aria-ko="DX STUDIO 홈" data-aria-en="DX STUDIO home" data-aria-ja="DX STUDIO ホーム" data-aria-zh="DX STUDIO 首页"><svg class="dx-brand-mark" viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M7.5 11.5H21.5A20.5 20.5 0 0 1 21.5 52.5H7.5Z M16.2 20.2H21.2A11.8 11.8 0 0 1 21.2 43.8H16.2Z"/><path fill="currentColor" d="M28.6 5.5H38.6L59 58.5H49Z"/><path fill="#F5C443" d="M49.4 5.5H59.4L38 58.5H28Z"/></svg><span class="dx-wordmark">DX STUDIO</span></a><details class="dx-project-menu"><summary aria-label="프로젝트 이동" data-aria-ko="프로젝트 이동" data-aria-en="Project menu" data-aria-ja="プロジェクトメニュー" data-aria-zh="项目导航"><span data-dx-ko="프로젝트" data-dx-en="Projects" data-dx-ja="プロジェクト" data-dx-zh="项目">프로젝트</span><span class="dx-chevron" aria-hidden="true"></span></summary><nav class="dx-project-pop" aria-label="프로젝트 이동" data-aria-ko="프로젝트 이동" data-aria-en="Project menu" data-aria-ja="プロジェクトメニュー" data-aria-zh="项目导航"><a class="dx-project-link" href="/prompts/"><strong>MotionPrompt</strong><small data-dx-ko="AI 프롬프트" data-dx-en="AI Prompts" data-dx-ja="AIプロンプト" data-dx-zh="AI 提示词">AI 프롬프트</small></a><a class="dx-project-link" href="/styles/"><strong>Styles</strong><small data-dx-ko="디자인 스타일 · DESIGN.md" data-dx-en="Design Styles · DESIGN.md" data-dx-ja="デザインスタイル・DESIGN.md" data-dx-zh="设计风格 · DESIGN.md">디자인 스타일 · DESIGN.md</small></a><a class="dx-project-link" href="/motion/" aria-current="page"><strong>UI Motion</strong><small data-dx-ko="UI 모션 프리셋 100종 · CSS" data-dx-en="100 UI motion presets · CSS" data-dx-ja="UIモーションプリセット100種 · CSS" data-dx-zh="100 款 UI 动效预设 · CSS">UI 모션 프리셋 100종 · CSS</small></a><a class="dx-project-link" href="/launchdesk/"><strong>LaunchDesk</strong><small data-dx-ko="서비스 홍보" data-dx-en="Launch Service" data-dx-ja="サービス宣伝" data-dx-zh="服务推广">서비스 홍보</small></a><a class="dx-project-link" href="/app-exchange/"><strong>AppConnect</strong><small data-dx-ko="개발자 커뮤니티" data-dx-en="Developer Community" data-dx-ja="開発者コミュニティ" data-dx-zh="开发者社区">개발자 커뮤니티</small></a><a class="dx-project-link" href="/games/"><strong>Apps &amp; Games</strong><small data-dx-ko="게임 · 앱" data-dx-en="Games · Apps" data-dx-ja="ゲーム・アプリ" data-dx-zh="游戏 · 应用">게임 · 앱</small></a><a class="dx-project-link" href="/hanbando-sky/"><strong>ONNURI</strong><small data-dx-ko="3D 세계 지도" data-dx-en="3D World Map" data-dx-ja="3D世界地図" data-dx-zh="3D 世界地图">3D 세계 지도</small></a><a class="dx-project-link" href="/channels/"><strong>YouTube</strong><small data-dx-ko="운영 채널" data-dx-en="Channels" data-dx-ja="運営チャンネル" data-dx-zh="运营频道">운영 채널</small></a></nav></details><span class="dx-current">UI Motion</span></div><div class="dx-local-controls"><div class="lang dx-lang" role="group" aria-label="Language"><button type="button" data-lang="ko" class="on" aria-pressed="true">KO</button><button type="button" data-lang="en" aria-pressed="false">EN</button><button type="button" data-lang="ja" aria-pressed="false" title="日本語 (JA)" aria-label="日本語 (JA)"><span class="dx-lang-full">日本語</span><span class="dx-lang-short">JA</span></button><button type="button" data-lang="zh" aria-pressed="false" title="中文 (ZH)" aria-label="中文 (ZH)"><span class="dx-lang-full">中文</span><span class="dx-lang-short">中</span></button></div><button id="moTheme" class="dx-action mo-theme-btn" type="button" aria-label="테마 전환" data-aria-ko="테마 전환" data-aria-en="Toggle theme" data-aria-ja="テーマ切替" data-aria-zh="切换主题">◐</button><a class="dx-action dx-account" href="/account/" data-ko="계정" data-en="Account" data-ja="アカウント" data-zh="账户">계정</a></div></div></header>'''

PROMO = '''<nav class="mp-promo" aria-label="DX STUDIO">
  <div class="mp-promo-in">
    <span class="mp-promo-label" aria-hidden="true">DX STUDIO</span>
    <div class="mp-promo-links">
      <a class="mp-promo-link" href="/prompts/"><span class="mp-promo-k">MotionPrompt</span><span class="mp-promo-d" data-ko="AI 영상 프롬프트 22,816개" data-en="22,816 AI video prompts" data-ja="AI動画プロンプト22,816件" data-zh="22,816 条 AI 视频提示词">AI 영상 프롬프트 22,816개</span></a>
      <a class="mp-promo-link" href="/styles/"><span class="mp-promo-k">Styles</span><span class="mp-promo-d" data-ko="웹 디자인 스타일 752종 · DESIGN.md" data-en="752 web design styles · DESIGN.md" data-ja="Webデザインスタイル752種・DESIGN.md" data-zh="752 种网页设计风格 · DESIGN.md">웹 디자인 스타일 752종 · DESIGN.md</span></a>
      <a class="mp-promo-link" href="/launchdesk/"><span class="mp-promo-k">LaunchDesk</span><span class="mp-promo-d" data-ko="글로벌 1,000+ 채널 마케팅" data-en="Global 1,000+ channel marketing" data-ja="グローバル1,000+チャンネル集客" data-zh="全球 1,000+ 渠道营销">글로벌 1,000+ 채널 마케팅</span></a>
    </div>
  </div>
</nav>'''

FOOTER = '''<footer class="dx-footer" id="contact"><div class="dx-footer-inner"><a class="dx-footer-brand" href="/">DX STUDIO</a><nav aria-label="사이트 안내" data-aria-ko="사이트 안내" data-aria-en="Site navigation" data-aria-ja="サイト案内" data-aria-zh="网站导航"><a href="/about/" data-ko="회사 소개" data-en="About" data-ja="会社概要" data-zh="关于我们">회사 소개</a><a href="/notes/" data-ko="개발 블로그" data-en="Dev blog" data-ja="開発ブログ" data-zh="开发博客">개발 블로그</a><a href="/quote/" data-ko="견적 문의" data-en="Get a quote" data-ja="見積もりの相談" data-zh="咨询报价">견적 문의</a><a href="/launchdesk/" data-ko="LaunchDesk" data-en="LaunchDesk" data-ja="LaunchDesk" data-zh="LaunchDesk">LaunchDesk</a><a href="/terms.html" data-ko="이용약관" data-en="Terms" data-ja="利用規約" data-zh="服务条款">이용약관</a><a href="/privacy.html" data-ko="개인정보처리방침" data-en="Privacy" data-ja="プライバシーポリシー" data-zh="隐私政策">개인정보처리방침</a><button id="web-privacy-settings" type="button" hidden data-ko="개인정보 설정" data-en="Privacy choices" data-ja="プライバシー設定" data-zh="隐私设置">개인정보 설정</button></nav><p class="biz" data-i18n-html="1" data-ko="<b>디엑스스튜디오 (DX STUDIO)</b> · 대표 이관승 · 사업자등록번호 404-45-01177 · 인천광역시 남동구 청능대로 581, 502-314호실 (논현동, 광성프라자) · <a href='mailto:kslee@dxstudio.dev'>kslee@dxstudio.dev</a>" data-en="DX Studio (디엑스스튜디오) · Representative Lee Kwan-Seung · Business registration no. 404-45-01177 · Room 502-314, 581 Cheongneung-daero, Namdong-gu, Incheon, Republic of Korea · <a href='mailto:kslee@dxstudio.dev'>kslee@dxstudio.dev</a>" data-ja="DX Studio（DX STUDIO）· 代表 イ・グァンスン · 事業者登録番号 404-45-01177 · 仁川広域市 南洞区 青能大路 581, 502-314号（論峴洞、光成プラザ）· <a href='mailto:kslee@dxstudio.dev'>kslee@dxstudio.dev</a>" data-zh="DX Studio（DX STUDIO）· 代表 Lee Kwan-Seung · 营业执照号 404-45-01177 · 仁川广域市 南洞区 青能大路 581, 502-314室（论岘洞，光成广场）· <a href='mailto:kslee@dxstudio.dev'>kslee@dxstudio.dev</a>"><b>디엑스스튜디오 (DX STUDIO)</b> · 대표 이관승 · 사업자등록번호 404-45-01177 · 인천광역시 남동구 청능대로 581, 502-314호실 (논현동, 광성프라자) · <a href="mailto:kslee@dxstudio.dev">kslee@dxstudio.dev</a></p><p class="dx-copyright">© 2026 DX STUDIO</p></div></footer>
<section id="web-privacy" aria-labelledby="web-privacy-title" hidden>
  <h2 id="web-privacy-title" data-ko="웹 방문 통계" data-en="Website analytics" data-ja="ウェブ訪問統計" data-zh="网站访问统计">웹 방문 통계</h2>
  <p data-ko="사이트 개선을 위한 Google Analytics를 허용할까요? 거부해도 모든 기능을 이용할 수 있어요." data-en="Allow Google Analytics to help us improve this website? You can use every feature without it." data-ja="サイト改善のためGoogle Analyticsを許可しますか？拒否してもすべての機能を使えます。" data-zh="是否允许 Google Analytics 帮助我们改进网站？拒绝也可使用全部功能。">사이트 개선을 위한 Google Analytics를 허용할까요? 거부해도 모든 기능을 이용할 수 있어요.</p>
  <p><a href="/privacy.html#website" data-ko="홈페이지 개인정보 안내" data-en="Website privacy policy" data-ja="サイトのプライバシー案内" data-zh="网站隐私说明">홈페이지 개인정보 안내</a></p>
  <div class="web-privacy-actions"><button id="web-analytics-deny" type="button" data-ko="거부" data-en="Decline" data-ja="拒否" data-zh="拒绝">거부</button><button id="web-analytics-allow" type="button" data-ko="허용" data-en="Allow" data-ja="許可" data-zh="允许">허용</button></div>
</section>'''

HERO_H1 = {
    "ko": f"UI 모션 {N}종, 라이브 프리셋",
    "en": f"{N} live UI motion presets",
    "ja": f"UIモーション{N}種、ライブプリセット",
    "zh": f"{N} 款 UI 动效，实时预设",
}

LEDE = {
    "ko": f"버튼·카드·텍스트·로딩·내비게이션·히어로·스크롤 리빌·데이터 차트까지 <strong>{N}종</strong>의 모션을 실제로 움직여 보세요. 정확한 duration·easing·keyframes 그대로 <strong>CSS 코드</strong>와 <strong>AI 이식 프롬프트</strong>로 1클릭 복사해 Claude·Cursor·v0에 붙여 넣으면 끝. 전부 의존성 0개의 순수 HTML/CSS/JS입니다.",
    "en": f"Watch <strong>{N}</strong> motions run live — buttons, cards, text, loading, navigation, hero backgrounds, scroll reveals and data charts. Copy the exact duration, easing and keyframes as <strong>CSS</strong> or a structured <strong>AI porting prompt</strong> in one click and paste it into Claude, Cursor or v0. Zero dependencies, pure HTML/CSS/JS.",
    "ja": f"ボタン・カード・テキスト・ローディング・ナビゲーション・ヒーロー・スクロールリビール・データチャートまで<strong>{N}種</strong>のモーションを実際に動かせます。正確なduration・easing・keyframesのまま<strong>CSSコード</strong>と<strong>AI移植プロンプト</strong>を1クリックでコピーし、Claude・Cursor・v0に貼り付けるだけ。依存関係ゼロの純粋なHTML/CSS/JSです。",
    "zh": f"实际预览按钮、卡片、文字、加载、导航、首屏背景、滚动显现与数据图表共 <strong>{N} 款</strong>动效。一键复制精确的 duration、easing 与 keyframes 的 <strong>CSS 代码</strong>或结构化 <strong>AI 移植提示词</strong>，粘贴到 Claude、Cursor 或 v0 即可。零依赖，纯 HTML/CSS/JS。",
}


def build_html():
    collection_ld, crumb_ld = build_jsonld()
    cards = "\n".join(card_html(p) for p in PRESETS)
    copy_data = [
        {"id": p["id"], "prompt": prompt_for(p), "css": css_for_copy(p)}
        for p in PRESETS
    ]
    js_data = jd(copy_data)

    return f'''<!DOCTYPE html>
<html lang="ko" data-lang="ko">
<head>
<meta charset="utf-8">
<meta name="google-adsense-account" content="ca-pub-1186027996487922">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(PAGE["title"]["ko"])}</title>
<meta name="description" content="{esc(PAGE["desc"]["ko"])}">
<meta name="theme-color" content="#ffffff">
<meta name="color-scheme" content="light dark">
<meta name="author" content="DX STUDIO">
<meta name="keywords" content="UI 모션, CSS 애니메이션, @keyframes, 마이크로 인터랙션, 버튼 호버 효과, 로딩 애니메이션, 스크롤 리빌, 데이터 차트 애니메이션, 프론트엔드 모션, Cursor, Claude, v0, AI 프롬프트, UI motion, CSS animation presets">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{URL}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DX STUDIO">
<meta property="og:title" content="{esc(PAGE["title"]["ko"])}">
<meta property="og:description" content="{esc(PAGE["desc"]["ko"])}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{OG}">
<meta property="og:image:alt" content="DX STUDIO — UI Motion, {N} live CSS motion presets">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ko_KR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@kivo_ix">
<meta name="twitter:title" content="{esc(PAGE["title"]["ko"])}">
<meta name="twitter:description" content="{esc(PAGE["desc"]["ko"])}">
<meta name="twitter:image" content="{OG}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script type="application/ld+json">{collection_ld}</script>
<script type="application/ld+json">{crumb_ld}</script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5.0.18/index.css">
<link rel="stylesheet" href="/assets/dx-platform.css?v=20261223-mob1">
<link rel="stylesheet" href="/prompts/promo.css?v=20261223a">
<link rel="stylesheet" href="/motion/motion.css?v={V}">
<script>try{{var t=localStorage.getItem('dx-theme');if(t==='dark'||t==='light')document.documentElement.dataset.dxTheme=t;}}catch(e){{}}</script>
<script defer src="/assets/dx-platform.js?v=20261218-hub1"></script>
<script defer src="/motion/motion.js?v={V}"></script>
<script defer src="/assets/web-monetization-config.js?v=20261209a"></script>
<script defer src="/assets/web-monetization.js?v=20261224b"></script>
</head>
<body class="mo-page">
{HEADER}
{PROMO}
<main class="mo-main" id="main">
  <section class="mo-hero">
    <div class="mo-hero-copy">
      <p class="mo-eyebrow">UI MOTION — DX STUDIO</p>
      <h1 data-ko="{esc(HERO_H1["ko"])}" data-en="{esc(HERO_H1["en"])}" data-ja="{esc(HERO_H1["ja"])}" data-zh="{esc(HERO_H1["zh"])}">{esc(HERO_H1["ko"])}</h1>
      <p class="mo-lede" data-i18n-html="1" data-ko="{esc(LEDE["ko"])}" data-en="{esc(LEDE["en"])}" data-ja="{esc(LEDE["ja"])}" data-zh="{esc(LEDE["zh"])}">{LEDE["ko"]}</p>
      <a class="mo-quote-link" href="/quote/?topic=landing&amp;from=motion" data-ko="이 모션 넣어서 원페이지 제작 맡기기 →" data-en="Build this motion into a one-page site →" data-ja="このモーションで1ページ制作を依頼 →" data-zh="用这个动效做一页官网 →">이 모션 넣어서 원페이지 제작 맡기기 →</a>
    </div>
    <div class="mo-stats" aria-hidden="true">
      <div><strong>{N}</strong><span data-ko="라이브 프리셋" data-en="live presets" data-ja="ライブプリセット" data-zh="实时预设">라이브 프리셋</span></div>
      <div><strong>{NCAT}</strong><span data-ko="카테고리" data-en="categories" data-ja="カテゴリ" data-zh="分类">카테고리</span></div>
      <div><strong>0</strong><span data-ko="의존성" data-en="dependencies" data-ja="依存関係" data-zh="依赖">의존성</span></div>
    </div>
  </section>

  <section class="mo-oss" aria-label="awesome-ui-motion — MIT 오픈소스" data-aria-ko="awesome-ui-motion — MIT 오픈소스" data-aria-en="awesome-ui-motion — MIT open source" data-aria-ja="awesome-ui-motion — MITオープンソース" data-aria-zh="awesome-ui-motion — MIT 开源">
    <svg class="mo-oss-mark" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>
    <span class="mo-oss-name"><strong>awesome-ui-motion</strong><span class="mo-oss-tag">MIT</span></span>
    <p class="mo-oss-desc" data-ko="100종 프리셋 전체를 오픈소스로 공개했습니다. CSS·JSON·AI 프롬프트를 내려받아 쓰세요." data-en="all 100 presets are open source. Grab the CSS, JSON and AI prompts." data-ja="100種のプリセットをすべてオープンソースで公開中。CSS・JSON・AIプロンプトを取得できます。" data-zh="全部 100 款预设已开源。可获取 CSS、JSON 与 AI 提示词。">100종 프리셋 전체를 오픈소스로 공개했습니다. CSS·JSON·AI 프롬프트를 내려받아 쓰세요.</p>
    <a class="mo-oss-link" href="https://github.com/dxstudiobiz-oss/awesome-ui-motion" target="_blank" rel="noopener"><span class="mo-oss-long" data-ko="GitHub에서 보기" data-en="View on GitHub" data-ja="GitHubで見る" data-zh="在 GitHub 查看">GitHub에서 보기</span><span class="mo-oss-short">GitHub</span><span aria-hidden="true">→</span></a>
  </section>

  <nav class="mo-sub" aria-label="모션 리소스" data-aria-ko="모션 리소스" data-aria-en="Motion resources" data-aria-ja="モーションリソース" data-aria-zh="动效资源">
    <a href="/motion/principles/"><strong>Motion Principles <b>23</b></strong><span data-ko="Emil Kowalski 모션 원칙 23종 + 레시피 20종" data-en="23 Emil Kowalski motion principles + 20 recipes" data-ja="Emil Kowalski モーション原則23種＋レシピ20種" data-zh="23 条 Emil Kowalski 动效原则 + 20 套配方">Emil Kowalski 모션 원칙 23종 + 레시피 20종</span></a>
    <a href="/taste/"><strong>Taste <b>76·64</b></strong><span data-ko="디자인 방향 76종 · 팔레트 64종 · 타이포 60종" data-en="76 design directions · 64 palettes · 60 type systems" data-ja="デザイン方向76種・パレット64種・タイポ60種" data-zh="76 种设计方向 · 64 套配色 · 60 套字体">디자인 방향 76종 · 팔레트 64종 · 타이포 60종</span></a>
    <a href="/styles/ui-styles/"><strong>UI Styles <b>89</b></strong><span data-ko="UI 스타일 사전 · 팔레트 194 · 타이포 74 · UX 규칙 141" data-en="89 UI styles · 194 palettes · 74 font pairings · 141 UX rules" data-ja="UIスタイル辞典・パレット194・タイポ74・UXルール141" data-zh="89 种 UI 风格 · 194 套配色 · 74 组字体 · 141 条 UX 规则">UI 스타일 사전 · 팔레트 194 · 타이포 74 · UX 규칙 141</span></a>
  </nav>

  <section class="mo-toolbar" aria-label="검색 및 필터" data-aria-ko="검색 및 필터" data-aria-en="Search and filter" data-aria-ja="検索とフィルター" data-aria-zh="搜索与筛选">
    <div class="mo-search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
      <input id="moSearch" type="search" placeholder="모션 이름, 카테고리, 키워드 검색" aria-label="UI 모션 검색" autocomplete="off" spellcheck="false" data-ph-ko="모션 이름, 카테고리, 키워드 검색" data-ph-en="Search presets, categories, keywords" data-ph-ja="モーション名・カテゴリ・キーワードで検索" data-ph-zh="搜索动效名称、分类或关键词" data-aria-ko="UI 모션 검색" data-aria-en="Search UI motions" data-aria-ja="UIモーションを検索" data-aria-zh="搜索 UI 动效">
      <kbd>/</kbd>
    </div>
    <div class="mo-filters" id="moFilters" role="group" aria-label="카테고리" data-aria-ko="카테고리" data-aria-en="Categories" data-aria-ja="カテゴリ" data-aria-zh="分类">
{build_filters()}
    </div>
  </section>
  <div class="mo-resultbar"><span id="moCount" role="status">{N}종 표시 중</span><button type="button" id="moReset" class="mo-reset" hidden data-ko="필터 초기화" data-en="Reset filters" data-ja="フィルターを初期化" data-zh="重置筛选">필터 초기화</button></div>

  <section class="mo-grid" id="moGrid" aria-label="UI 모션 프리셋 {N}종" data-aria-ko="UI 모션 프리셋 {N}종" data-aria-en="{N} UI motion presets" data-aria-ja="UIモーションプリセット{N}種" data-aria-zh="{N} 款 UI 动效预设">
{cards}
  </section>

  <div class="mo-empty" id="moEmpty" hidden>
    <div class="mo-empty-icon" aria-hidden="true">⌕</div>
    <h3 data-ko="검색 결과가 없습니다." data-en="No presets found." data-ja="該当するモーションがありません。" data-zh="没有找到匹配的动效。">검색 결과가 없습니다.</h3>
    <p data-ko="다른 검색어나 카테고리를 선택해 보세요." data-en="Try another keyword or category." data-ja="別のキーワードやカテゴリをお試しください。" data-zh="换个关键词或分类试试。">다른 검색어나 카테고리를 선택해 보세요.</p>
    <button type="button" id="moEmptyReset" data-ko="필터 초기화" data-en="Reset filters" data-ja="フィルターを初期化" data-zh="重置筛选">필터 초기화</button>
  </div>

  <section class="mo-cta" aria-label="제작 및 견적" data-aria-ko="제작 및 견적" data-aria-en="Build &amp; quote" data-aria-ja="制作・見積もり" data-aria-zh="制作与报价">
    <div>
      <h2 data-ko="이 모션으로, 5만 원 원페이지 홈페이지" data-en="Turn this motion into a $49 one-page site" data-ja="このモーションで、5万ウォンの1ページサイト" data-zh="用这款动效做一页官网（5 万韩元）">이 모션으로, 5만 원 원페이지 홈페이지</h2>
      <p data-ko="모션 방향은 정해졌습니다. 원페이지 홈페이지는 5만 원에, 웹·앱 전체 제작은 견적 문의로, 해외 런칭은 LaunchDesk가 맡습니다." data-en="The motion direction is set. DX STUDIO builds the one-page site for $49, a full web/app build by quote, and LaunchDesk puts it on 1,000+ global channels." data-ja="モーションの方向性は決まりました。1ページサイトは5万ウォン、Web・アプリ全体の制作は見積もり相談、海外ローンチはLaunchDeskが担当します。" data-zh="动效方向已定。一页官网 5 万韩元，完整网页·应用制作按报价，海外发布交给 LaunchDesk。">모션 방향은 정해졌습니다. 원페이지 홈페이지는 5만 원에, 웹·앱 전체 제작은 견적 문의로, 해외 런칭은 LaunchDesk가 맡습니다.</p>
    </div>
    <div class="mo-cta-actions">
      <a class="mo-cta-primary" href="/quote/?topic=landing&amp;from=motion" data-ko="이 모션 넣어서 원페이지 제작 맡기기 →" data-en="Build this motion into a one-page site →" data-ja="このモーションで1ページ制作を依頼 →" data-zh="用这个动效做一页官网 →">이 모션 넣어서 원페이지 제작 맡기기 →</a>
      <a class="mo-cta-ghost" href="/quote/?from=motion" data-ko="웹·앱 전체 제작 견적 문의 →" data-en="Full web/app build — request a quote →" data-ja="Web・アプリ制作の見積もり相談 →" data-zh="完整网页·应用制作报价 →">웹·앱 전체 제작 견적 문의 →</a>
    </div>
  </section>
  <p class="mo-note" data-ko="모든 프리셋은 DX STUDIO가 직접 작성한 순수 CSS입니다. 외부 라이브러리·폰트·스크립트 의존성이 없습니다." data-en="Every preset is hand-written pure CSS by DX STUDIO. No external libraries, fonts or scripts." data-ja="すべてのプリセットはDX STUDIOが直接書いた純粋なCSSです。外部ライブラリ・フォント・スクリプトへの依存はありません。" data-zh="所有预设均为 DX STUDIO 手写的纯 CSS，不依赖任何外部库、字体或脚本。">모든 프리셋은 DX STUDIO가 직접 작성한 순수 CSS입니다. 외부 라이브러리·폰트·스크립트 의존성이 없습니다.</p>
</main>
{FOOTER}
<div id="moToast" class="mo-toast" role="status" aria-live="polite" hidden></div>
<script type="application/json" id="motionData">{js_data}</script>
</body>
</html>
'''


def build_css():
    base = open(os.path.join(HERE, "motion-base.css"), encoding="utf-8").read().strip()
    parts = [base, f"\n/* ═══════════════════════════════════════════════════════════\n   {N} UI Motion presets — copy-ready snippets + preview-only demo rules\n   ═══════════════════════════════════════════════════════════ */\n"]
    for p in PRESETS:
        parts.append(f"\n/* ── #{p['num']} {p['name']} · {p['dur']} · {p['ease']} · {p['metric']} ── */\n{p['css']}\n{p['pv']}\n")
    return "\n".join(parts)


def detail_title(p):
    return f"{p['name']} UI 모션 — {p['dur']} · {p['ease']} · CSS & AI 프롬프트 복사 | DX STUDIO"


def detail_desc(p):
    return f"{p['d']['ko']} duration {p['dur']} · easing {p['ease']} · {p['metric']}. CSS 코드와 AI 이식 프롬프트 1클릭 복사."


def related_for(p, limit=6):
    same = [x for x in PRESETS if x["cat"] == p["cat"]]
    k = next(i for i, x in enumerate(same) if x["id"] == p["id"])
    out = same[k + 1:] + same[:k]
    return out[:limit]


def build_detail_html(idx, p):
    cat = CAT[p["cat"]]
    detail_url = f"{URL}{p['id']}/"
    prevp = PRESETS[idx - 1] if idx > 0 else None
    nextp = PRESETS[idx + 1] if idx < len(PRESETS) - 1 else None
    title = detail_title(p)
    desc = detail_desc(p)

    work = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        "@id": detail_url + "#creativework",
        "name": f"{p['name']} — UI Motion preset",
        "headline": f"{p['name']} UI 모션",
        "url": detail_url,
        "description": p["d"]["ko"],
        "inLanguage": ["ko", "en", "ja", "zh"],
        "genre": cat["en"],
        "keywords": ", ".join(["UI motion", "CSS animation", "@keyframes", p["name"], cat["en"], p["dur"], p["ease"]]),
        "isPartOf": {"@type": "CollectionPage", "name": f"UI 모션 프리셋 {N}종 · CSS·AI 프롬프트 복사", "url": URL},
        "creator": {"@type": "Organization", "name": "DX STUDIO", "url": SITE + "/"},
        "publisher": {"@type": "Organization", "name": "DX STUDIO", "url": SITE + "/"},
        "datePublished": LAST_MOD,
        "dateModified": LAST_MOD,
        "position": idx + 1,
        "about": {"@type": "Thing", "name": f"{p['name']} CSS animation"},
        "additionalProperty": [
            {"@type": "PropertyValue", "name": "category", "value": cat["en"]},
            {"@type": "PropertyValue", "name": "duration", "value": p["dur"]},
            {"@type": "PropertyValue", "name": "easing", "value": p["ease"]},
            {"@type": "PropertyValue", "name": "px/deg", "value": p["metric"]},
        ],
    }
    crumb = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "DX STUDIO", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "UI Motion", "item": URL},
            {"@type": "ListItem", "position": 3, "name": p["name"], "item": detail_url},
        ],
    }
    prev_link = (
        f'<a class="md-prev" href="/motion/{prevp["id"]}/"><small>← #{prevp["num"]}</small><b>{esc(prevp["name"])}</b></a>'
        if prevp else f'<a class="md-prev" href="/motion/"><small>← 전체 목록</small><b>UI Motion {N}종</b></a>'
    )
    next_link = (
        f'<a class="md-next" href="/motion/{nextp["id"]}/"><small>#{nextp["num"]} →</small><b>{esc(nextp["name"])}</b></a>'
        if nextp else f'<a class="md-next" href="/motion/"><small>전체 목록 →</small><b>UI Motion {N}종</b></a>'
    )
    rel_html = "".join(
        f'<li><a href="/motion/{x["id"]}/"><span>{esc(x["name"])}</span><small>#{x["num"]}</small></a></li>'
        for x in related_for(p)
    )
    data = jd({"id": p["id"], "prompt": prompt_for(p), "css": css_for_copy(p)})
    demo_ms = p.get("demo_ms", 900)

    return f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{esc(detail_url)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="DX STUDIO">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(detail_url)}">
<meta property="og:image" content="{OG}">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@kivo_ix">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{OG}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script type="application/ld+json">{jd(work)}</script>
<script type="application/ld+json">{jd(crumb)}</script>
<link rel="stylesheet" href="/motion/detail.css?v={V}">
<style>{p["css"]}
{p["pv"]}</style>
<script>try{{var t=localStorage.getItem('dx-theme');if(t==='dark'||t==='light')document.documentElement.dataset.dxTheme=t;}}catch(e){{}}</script>
</head>
<body class="md-page">
<header class="md-bar"><a href="/">DX STUDIO</a><span>/</span><a href="/motion/">UI Motion</a><span>/</span><span>{esc(p["name"])}</span></header>
<main class="md-main">
<nav class="md-crumb" aria-label="breadcrumb"><ol><li><a href="/">DX STUDIO</a></li><li><a href="/motion/">UI Motion</a></li><li aria-current="page">{esc(p["name"])}</li></ol></nav>
<div class="md-head">
  <div class="md-tags"><span class="md-cat">{esc(cat["ko"])}</span><span class="md-idx">#{p["num"]} / {N}</span></div>
  <h1>{esc(p["name"])}</h1>
  <p class="md-desc">{esc(p["d"]["ko"])}</p>
  <p class="md-desc-sub" lang="en"><b>EN</b>{esc(p["d"]["en"])}</p>
  <p class="md-desc-sub" lang="ja"><b>JA</b>{esc(p["d"]["ja"])}</p>
  <p class="md-desc-sub" lang="zh"><b>ZH</b>{esc(p["d"]["zh"])}</p>
</div>
<section class="md-preview" aria-label="라이브 프리뷰">
  <div class="mo-stage md-stage" data-p="{p["id"]}" data-demo="{p["demo"]}" data-demo-ms="{demo_ms}">
    <div class="mo-pv">{p["html"]}</div>
    <button class="mo-replay" type="button" data-replay aria-label="재생"><i aria-hidden="true">↻</i><span>재생</span></button>
  </div>
</section>
<ul class="md-chips" aria-label="모션 수치">
  <li class="md-chip"><i>duration</i><code>{esc(p["dur"])}</code></li>
  <li class="md-chip"><i>easing</i><code>{esc(p["ease"])}</code></li>
  <li class="md-chip"><i>px/deg</i><code>{esc(p["metric"])}</code></li>
</ul>
<div class="md-actions">
  <button class="md-btn md-btn-primary" type="button" data-copy="prompt">AI 이식 프롬프트 복사</button>
  <button class="md-btn" type="button" data-copy="css">CSS 코드 복사</button>
</div>
<section class="md-section">
  <h2>CSS 코드</h2>
  <pre class="md-pre"><code>{esc(css_for_copy(p))}</code></pre>
</section>
<section class="md-section">
  <h2>HTML</h2>
  <pre class="md-pre"><code>{esc(p["html"])}</code></pre>
</section>
<details class="md-prompt">
  <summary>AI 이식 프롬프트 미리보기</summary>
  <pre class="md-pre"><code>{esc(prompt_for(p))}</code></pre>
</details>
<nav class="md-prevnext" aria-label="이전 · 다음 프리셋">{prev_link}{next_link}</nav>
<section class="md-cta" aria-label="제작 및 견적">
  <h2>이 모션 그대로, 5만 원 원페이지 홈페이지</h2>
  <p>모션 방향은 정해졌습니다. <strong>{esc(p["name"])}</strong> 모션을 넣은 원페이지 홈페이지는 5만 원에, 웹·앱 전체 제작은 견적 문의로, 해외 런칭은 LaunchDesk가 맡습니다. 디자인 스타일은 <a href="/styles/">Styles</a>에서 고르세요.</p>
  <div class="md-cta-actions">
    <a class="md-btn md-btn-primary" href="/quote/?topic=landing&amp;from=motion-{p["id"]}">이 모션 넣어서 원페이지 제작 맡기기 →</a>
    <a class="md-btn" href="/motion/">← UI Motion 전체 {N}종 보기</a>
    <a class="md-btn" href="/styles/">디자인 스타일 Styles 보기</a>
  </div>
</section>
<section class="md-rel">
  <h2>{esc(cat["ko"])} 카테고리의 다른 모션</h2>
  <ul>{rel_html}</ul>
</section>
<p class="md-note">모든 프리셋은 DX STUDIO가 직접 작성한 순수 CSS입니다. 외부 라이브러리·폰트·스크립트 의존성이 없습니다.</p>
</main>
<footer class="md-foot"><a href="/">DX STUDIO</a> · <a href="/motion/">UI Motion</a> · <a href="/styles/">Styles</a> · <a href="/quote/">견적 문의</a> · <a href="/privacy.html">개인정보처리방침</a> · © 2026 DX STUDIO</footer>
<div id="moToast" class="mo-toast" role="status" aria-live="polite" hidden></div>
<script type="application/json" id="motionData">{data}</script>
<script defer src="/motion/detail.js?v={V}"></script>
</body>
</html>
'''


def main():
    out_dir = os.path.join(ROOT, "motion")
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(build_html())
    with open(os.path.join(out_dir, "motion.css"), "w", encoding="utf-8") as f:
        f.write(build_css())
    shutil.copyfile(os.path.join(HERE, "motion-detail.css"), os.path.join(out_dir, "detail.css"))
    shutil.copyfile(os.path.join(HERE, "motion-detail.js"), os.path.join(out_dir, "detail.js"))
    for idx, p in enumerate(PRESETS):
        d = os.path.join(out_dir, p["id"])
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
            f.write(build_detail_html(idx, p))
    print(f"built motion/index.html + motion.css + detail.css/js + {len(PRESETS)} detail pages:", len(PRESETS), "presets,", NCAT, "categories")


if __name__ == "__main__":
    main()
