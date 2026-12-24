# UI Motion presets 71–100 (Ambient & Hero +5 → 12 total, Scroll & Reveal 13, Data & Charts 12).
# Original DX STUDIO CSS. Each preset: html (preview markup), css (copy-ready snippet),
# pv (preview-only rules that gate the demo behind .mo-stage.is-demo).

_DOT_CELLS = "".join(f'<i style="--i:{i}"></i>' for i in range(18))
_STAR_STYLES = [
    ("12%", "20%", ".1s"), ("26%", "58%", ".9s"), ("41%", "30%", ".4s"), ("54%", "70%", "1.3s"),
    ("66%", "18%", ".7s"), ("78%", "46%", "1.6s"), ("88%", "26%", "1.1s"), ("18%", "78%", ".3s"),
    ("47%", "12%", "1.5s"), ("70%", "80%", ".6s"),
]
_STARS = "".join(
    f'<i style="left:{x};top:{y};animation-delay:{d}"></i>' for x, y, d in _STAR_STYLES
)

PRESETS_4 = [
    # ── Ambient & Hero (71–75) ────────────────────────────────────────────────
    {
        "id": "dot-wave", "num": "71", "cat": "ambient", "name": "Dot Wave",
        "dur": "2400ms", "ease": "ease-in-out",
        "metric": "scale .7 → 1 · delay 70ms × index",
        "demo": "loop",
        "d": {
            "ko": "격자 위의 점들이 왼쪽 위에서 시작해 물결처럼 차례로 밝아지며 맥동하는 앰비언트 배경.",
            "en": "A grid of dots lights up and pulses in a diagonal wave from the top left.",
            "ja": "グリッドの点が左上から波のように順に光って脈打つアンビエント背景。",
            "zh": "网格圆点从左上角开始像波浪一样依次亮起脉动的氛围背景。",
        },
        "html": f'<div class="m71-grid" aria-hidden="true">{_DOT_CELLS}</div>',
        "css": """.m71-grid{display:grid;grid-template-columns:repeat(6,14px);gap:8px}
.m71-grid i{display:block;width:14px;height:14px;border-radius:50%;background:#1e293b;animation:m71-wave 2400ms ease-in-out infinite;animation-delay:calc(var(--i) * 70ms)}
@keyframes m71-wave{0%,100%{background:#1e293b;transform:scale(.7)}50%{background:#38bdf8;transform:scale(1);box-shadow:0 0 10px #38bdf877}}""",
        "pv": """.mo-stage .m71-grid i{animation:none}
.mo-stage.is-demo .m71-grid i{animation:m71-wave 2400ms ease-in-out infinite;animation-delay:calc(var(--i) * 70ms)}""",
    },
    {
        "id": "diagonal-beam", "num": "72", "cat": "ambient", "name": "Diagonal Beam",
        "dur": "2800ms", "ease": "cubic-bezier(.4,0,.2,1)",
        "metric": "translateX -200% → 560% · rotate 24deg",
        "demo": "loop",
        "d": {
            "ko": "어두운 히어로 패널 위로 대각선 빛줄기가 천천히 지나가는 배경 효과.",
            "en": "A slanted beam of light crosses a dark hero panel from left to right.",
            "ja": "暗いヒーローパネルの上を斜めの光の筋がゆっくり横切る背景。",
            "zh": "一道斜向光束缓缓扫过深色首屏面板的背景效果。",
        },
        "html": '<div class="m72-beam" aria-hidden="true"></div>',
        "css": """.m72-beam{position:relative;width:190px;height:104px;border-radius:14px;overflow:hidden;background:linear-gradient(135deg,#0f172a,#1e1b4b)}
.m72-beam:after{content:"";position:absolute;top:-60%;left:-40%;width:34%;height:220%;background:linear-gradient(90deg,transparent,#ffffff59,transparent);transform:rotate(24deg) translateX(-200%);animation:m72-beam 2800ms cubic-bezier(.4,0,.2,1) infinite}
@keyframes m72-beam{0%{transform:rotate(24deg) translateX(-200%)}60%,100%{transform:rotate(24deg) translateX(560%)}}""",
        "pv": """.mo-stage .m72-beam:after{animation:none;transform:rotate(24deg) translateX(180%)}
.mo-stage.is-demo .m72-beam:after{animation:m72-beam 2800ms cubic-bezier(.4,0,.2,1) infinite}""",
    },
    {
        "id": "star-twinkle", "num": "73", "cat": "ambient", "name": "Star Twinkle",
        "dur": "2000ms", "ease": "ease-in-out",
        "metric": "scale .6 → 1.5 · opacity .2 → 1",
        "demo": "loop",
        "d": {
            "ko": "밤하늘 패널 위의 별들이 제각각의 박자로 반짝이는 앰비언트 텍스처.",
            "en": "Tiny stars twinkle at staggered rhythms across a night-sky panel.",
            "ja": "夜空パネルの星々がそれぞれのリズムで瞬くアンビエントテクスチャ。",
            "zh": "夜空面板上的星星按各自节奏闪烁的氛围纹理。",
        },
        "html": f'<div class="m73-stars" aria-hidden="true">{_STARS}</div>',
        "css": """.m73-stars{position:relative;width:190px;height:104px;border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 120%,#1e1b4b,#05070d 72%)}
.m73-stars i{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff;animation:m73-twinkle 2000ms ease-in-out infinite}
@keyframes m73-twinkle{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1.5)}}""",
        "pv": """.mo-stage .m73-stars i{animation:none}
.mo-stage.is-demo .m73-stars i{animation:m73-twinkle 2000ms ease-in-out infinite}""",
    },
    {
        "id": "morph-blob", "num": "74", "cat": "ambient", "name": "Morph Blob",
        "dur": "6000ms", "ease": "ease-in-out",
        "metric": "rotate 0 → 18deg · scale 1 → 1.08 · radius morph",
        "demo": "loop",
        "d": {
            "ko": "유동적인 형태로 계속 일그러지며 천천히 회전하는 그라디언트 블롭.",
            "en": "A gradient blob slowly rotates while its organic border-radius keeps morphing.",
            "ja": "有機的な角丸が変わり続けながらゆっくり回転するグラデーションブロブ。",
            "zh": "有机圆角不断变形并缓慢旋转的渐变液态球。",
        },
        "html": '<div class="m74-wrap" aria-hidden="true"><i class="m74-blob"></i></div>',
        "css": """.m74-wrap{display:grid;place-items:center;width:150px;height:110px}
.m74-blob{display:block;width:84px;height:84px;background:linear-gradient(135deg,#38bdf8,#8b5cf6);border-radius:42% 58% 63% 37% / 44% 39% 61% 56%;animation:m74-morph 6000ms ease-in-out infinite alternate}
@keyframes m74-morph{from{border-radius:42% 58% 63% 37% / 44% 39% 61% 56%;transform:rotate(0) scale(1)}to{border-radius:63% 37% 41% 59% / 38% 62% 38% 62%;transform:rotate(18deg) scale(1.08)}}""",
        "pv": """.mo-stage .m74-blob{animation:none}
.mo-stage.is-demo .m74-blob{animation:m74-morph 6000ms ease-in-out infinite alternate}""",
    },
    {
        "id": "synthwave-sun", "num": "75", "cat": "ambient", "name": "Synthwave Sun",
        "dur": "2400ms", "ease": "linear",
        "metric": "mask-position 0 → 10px · sun 68px",
        "demo": "loop",
        "d": {
            "ko": "줄무늬 마스크가 흘러내리며 레트로 선셋처럼 보이는 신스웨이브 태양.",
            "en": "A neon sunset sun whose striped mask scrolls downward for a retro synthwave look.",
            "ja": "縞マスクが流れ落ちるレトロなサンセット風シンスウェーブの太陽。",
            "zh": "条纹遮罩向下流动、呈现复古落日感的合成波太阳。",
        },
        "html": '<div class="m75-sun" aria-hidden="true"></div>',
        "css": """.m75-sun{position:relative;width:150px;height:104px;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#1a0b2e,#2d1b4e)}
.m75-sun:before{content:"";position:absolute;left:50%;top:14px;width:68px;height:68px;margin-left:-34px;border-radius:50%;background:linear-gradient(180deg,#fde047,#f472b6 55%,#c026d3);-webkit-mask-image:repeating-linear-gradient(180deg,#000 0 7px,transparent 7px 10px);mask-image:repeating-linear-gradient(180deg,#000 0 7px,transparent 7px 10px);animation:m75-sun 2400ms linear infinite}
@keyframes m75-sun{from{mask-position:0 0;-webkit-mask-position:0 0}to{mask-position:0 10px;-webkit-mask-position:0 10px}}""",
        "pv": """.mo-stage .m75-sun:before{animation:none}
.mo-stage.is-demo .m75-sun:before{animation:m75-sun 2400ms linear infinite}""",
    },
    # ── Scroll & Reveal (76–88) — CSS scroll-driven (view()) with time-based fallback ──
    {
        "id": "reveal-fade-up", "num": "76", "cat": "scroll", "name": "Fade Up",
        "dur": "640ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateY 24px → 0 · opacity 0 → 1",
        "demo": "cycle", "demo_ms": 700,
        "d": {
            "ko": "스크롤로 화면에 들어올 때 아래에서 24px 떠오르며 나타나는 기본 리빌.",
            "en": "The classic scroll reveal: the element rises 24px and fades in as it enters the viewport.",
            "ja": "スクロールで画面に入ると下から24px浮き上がりながら現れる基本のリビール。",
            "zh": "滚动进入视口时从下方 24px 上浮并淡入的经典显现效果。",
        },
        "html": '<div class="m76-card"><b>Fade Up</b><span>translateY 24px → 0</span></div>',
        "css": """.m76-card{width:186px;padding:15px 17px;border:1px solid #2a3346;border-radius:13px;background:#161b26;color:#e8ecf5;animation:m76-up 640ms cubic-bezier(.22,1,.36,1) both;animation-timeline:view();animation-range:entry 0% entry 60%}
.m76-card b{display:block;font:700 13.5px/1.2 Inter,system-ui,sans-serif}
.m76-card span{display:block;margin-top:3px;font:500 10.5px/1.35 Inter,system-ui,sans-serif;color:#93a0b8}
@keyframes m76-up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}""",
        "pv": """.mo-stage .m76-card{animation:none}
.mo-stage.is-demo .m76-card{animation:m76-up 640ms cubic-bezier(.22,1,.36,1) both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-slide-left", "num": "77", "cat": "scroll", "name": "Slide In Left",
        "dur": "560ms", "ease": "cubic-bezier(.16,1,.3,1)",
        "metric": "translateX -36px → 0 · opacity 0 → 1",
        "demo": "cycle", "demo_ms": 700,
        "d": {
            "ko": "스크롤 진입 시 왼쪽에서 36px 밀려 들어오며 나타나는 슬라이드 리빌.",
            "en": "The element slides in from 36px to the left and fades in on scroll.",
            "ja": "スクロールで左から36px滑り込みながら現れるスライドリビール。",
            "zh": "滚动进入时从左侧 36px 处滑入并淡入的显现效果。",
        },
        "html": '<div class="m77-card"><b>Slide In Left</b><span>translateX -36px → 0</span></div>',
        "css": """.m77-card{width:186px;padding:15px 17px;border:1px solid #2a3346;border-radius:13px;background:#161b26;color:#e8ecf5;animation:m77-in 560ms cubic-bezier(.16,1,.3,1) both;animation-timeline:view();animation-range:entry 0% entry 55%}
.m77-card b{display:block;font:700 13.5px/1.2 Inter,system-ui,sans-serif}
.m77-card span{display:block;margin-top:3px;font:500 10.5px/1.35 Inter,system-ui,sans-serif;color:#93a0b8}
@keyframes m77-in{from{opacity:0;transform:translateX(-36px)}to{opacity:1;transform:translateX(0)}}""",
        "pv": """.mo-stage .m77-card{animation:none}
.mo-stage.is-demo .m77-card{animation:m77-in 560ms cubic-bezier(.16,1,.3,1) both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-scale-in", "num": "78", "cat": "scroll", "name": "Scale In",
        "dur": "600ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "scale .88 → 1 · opacity 0 → 1",
        "demo": "cycle", "demo_ms": 700,
        "d": {
            "ko": "살짝 작고 투명한 상태에서 원래 크기로 커지며 선명해지는 스크롤 스케일 리빌.",
            "en": "The card grows from 88% scale to full size and fades in as it scrolls into view.",
            "ja": "少し小さい状態から元の大きさへ拡大しながら鮮明になるスクロールリビール。",
            "zh": "滚动进入时从 88% 缩放恢复原大并变清晰的显现效果。",
        },
        "html": '<div class="m78-card"><b>Scale In</b><span>scale .88 → 1</span></div>',
        "css": """.m78-card{width:176px;padding:16px 18px;border:1px solid #334155;border-radius:14px;background:linear-gradient(145deg,#1e293b,#0f172a);color:#e8ecf5;animation:m78-in 600ms cubic-bezier(.22,1,.36,1) both;animation-timeline:view();animation-range:entry 0% entry 60%}
.m78-card b{display:block;font:700 13.5px/1.2 Inter,system-ui,sans-serif}
.m78-card span{display:block;margin-top:3px;font:500 10.5px/1.35 Inter,system-ui,sans-serif;color:#93a0b8}
@keyframes m78-in{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:scale(1)}}""",
        "pv": """.mo-stage .m78-card{animation:none}
.mo-stage.is-demo .m78-card{animation:m78-in 600ms cubic-bezier(.22,1,.36,1) both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-blur-in", "num": "79", "cat": "scroll", "name": "Blur In",
        "dur": "720ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "blur 12px → 0 · translateY 10px → 0",
        "demo": "cycle", "demo_ms": 780,
        "d": {
            "ko": "뿌옇게 흐린 상태에서 선명하게 초점이 맞으며 떠오르는 스크롤 리빌.",
            "en": "The element resolves from a 12px blur and lifts into sharp focus on scroll.",
            "ja": "12pxのぼかしから鮮明にピントが合いながら浮かび上がるスクロールリビール。",
            "zh": "从 12px 模糊中逐渐清晰并上浮的滚动显现。",
        },
        "html": '<div class="m79-card"><b>Blur In</b><span>blur 12px → 0 · translateY 10px → 0</span></div>',
        "css": """.m79-card{width:186px;padding:15px 17px;border:1px solid #2a3346;border-radius:13px;background:#161b26;color:#e8ecf5;animation:m79-in 720ms cubic-bezier(.22,1,.36,1) both;animation-timeline:view();animation-range:entry 0% entry 60%}
.m79-card b{display:block;font:700 13.5px/1.2 Inter,system-ui,sans-serif}
.m79-card span{display:block;margin-top:3px;font:500 10.5px/1.35 Inter,system-ui,sans-serif;color:#93a0b8}
@keyframes m79-in{from{opacity:0;filter:blur(12px);transform:translateY(10px)}to{opacity:1;filter:blur(0);transform:translateY(0)}}""",
        "pv": """.mo-stage .m79-card{animation:none}
.mo-stage.is-demo .m79-card{animation:m79-in 720ms cubic-bezier(.22,1,.36,1) both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-wipe-up", "num": "80", "cat": "scroll", "name": "Wipe Up",
        "dur": "680ms", "ease": "cubic-bezier(.65,0,.35,1)",
        "metric": "clip-path inset(100% 0 0 0) → inset(0)",
        "demo": "cycle", "demo_ms": 760,
        "d": {
            "ko": "아래에서 위로 클립 마스크가 걷히며 카드가 모습을 드러내는 와이프 리빌.",
            "en": "A vertical clip mask wipes upward to uncover the card from its bottom edge.",
            "ja": "下から上へクリップマスクが拭い取られ、カードが現れるワイプリビール。",
            "zh": "裁切遮罩自下而上揭开卡片内容的擦除显现。",
        },
        "html": '<div class="m80-card"><b>Wipe Up</b><span>clip-path inset(100% 0 0 0) → 0</span></div>',
        "css": """.m80-card{width:186px;padding:15px 17px;border-radius:13px;background:linear-gradient(135deg,#1d4ed8,#7c3aed);color:#fff;animation:m80-in 680ms cubic-bezier(.65,0,.35,1) both;animation-timeline:view();animation-range:entry 0% entry 60%}
.m80-card b{display:block;font:700 13.5px/1.2 Inter,system-ui,sans-serif}
.m80-card span{display:block;margin-top:3px;font:500 10.5px/1.35 Inter,system-ui,sans-serif;color:#dbeafe}
@keyframes m80-in{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0 0 0 0)}}""",
        "pv": """.mo-stage .m80-card{animation:none}
.mo-stage.is-demo .m80-card{animation:m80-in 680ms cubic-bezier(.65,0,.35,1) both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-curtain", "num": "81", "cat": "scroll", "name": "Curtain Wipe",
        "dur": "640ms", "ease": "cubic-bezier(.76,0,.24,1)",
        "metric": "clip-path inset(0 100% 0 0) → inset(0)",
        "demo": "cycle", "demo_ms": 720,
        "d": {
            "ko": "왼쪽에서 오른쪽으로 커튼이 걷히듯 콘텐츠가 드러나는 수평 와이프 리빌.",
            "en": "A horizontal curtain wipes from left to right to reveal the panel on scroll.",
            "ja": "左から右へカーテンが開くようにコンテンツが現れる水平ワイプリビール。",
            "zh": "像拉开窗帘一样从左向右显现面板的水平擦除效果。",
        },
        "html": '<div class="m81-frame"><div class="m81-card"><b>Curtain Wipe</b><span>clip-path inset(0 100% 0 0) → 0</span></div></div>',
        "css": """.m81-frame{width:190px;overflow:hidden;border-radius:13px}
.m81-card{width:100%;padding:15px 17px;border-radius:13px;background:linear-gradient(135deg,#0f766e,#0e7490);color:#ecfeff;animation:m81-in 640ms cubic-bezier(.76,0,.24,1) both;animation-timeline:view();animation-range:entry 0% entry 60%}
.m81-card b{display:block;font:700 13.5px/1.2 Inter,system-ui,sans-serif}
.m81-card span{display:block;margin-top:3px;font:500 10.5px/1.35 Inter,system-ui,sans-serif;color:#a5f3fc}
@keyframes m81-in{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}""",
        "pv": """.mo-stage .m81-card{animation:none}
.mo-stage.is-demo .m81-card{animation:m81-in 640ms cubic-bezier(.76,0,.24,1) both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-parallax", "num": "82", "cat": "scroll", "name": "Parallax Drift",
        "dur": "1000ms", "ease": "linear",
        "metric": "translateY 14% → -14% · range cover",
        "demo": "cycle", "demo_ms": 1100,
        "d": {
            "ko": "스크롤하는 동안 배경 레이어가 화면보다 느리게 흐르며 깊이감을 만드는 패럴랙스.",
            "en": "A background layer drifts from +14% to -14% across its full scroll range for depth.",
            "ja": "スクロール中に背景レイヤーがゆっくり流れ、奥行きを生むパララックス。",
            "zh": "滚动过程中背景层以不同速度漂移，营造纵深的视差效果。",
        },
        "html": '<div class="m82-frame"><div class="m82-layer"></div><b class="m82-label">Parallax Drift</b></div>',
        "css": """.m82-frame{position:relative;width:186px;height:104px;border-radius:14px;overflow:hidden;background:#0b1020}
.m82-layer{position:absolute;inset:-14% 0;background:radial-gradient(circle at 30% 30%,#38bdf8,transparent 55%),radial-gradient(circle at 72% 68%,#a855f7,transparent 52%),linear-gradient(160deg,#1e293b,#0f172a);animation:m82-drift 1000ms linear both;animation-timeline:view();animation-range:cover 0% cover 100%}
.m82-label{position:absolute;left:14px;bottom:12px;color:#e0f2fe;font:700 13px/1.2 Inter,system-ui,sans-serif}
@keyframes m82-drift{from{transform:translateY(14%)}to{transform:translateY(-14%)}}""",
        "pv": """.mo-stage .m82-layer{animation:none}
.mo-stage.is-demo .m82-layer{animation:m82-drift 1000ms linear both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-tilt-rise", "num": "83", "cat": "scroll", "name": "Tilt Rise",
        "dur": "700ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "rotate -4deg → 0 · translateY 28px → 0 · scale .96 → 1",
        "demo": "cycle", "demo_ms": 780,
        "d": {
            "ko": "살짝 기울고 작았던 카드가 스크롤 진입과 함께 반듯하게 일어서는 리빌.",
            "en": "The card straightens up from a -4deg tilt and 28px drop as it scrolls into view.",
            "ja": "少し傾いて小さかったカードがスクロールでまっすぐ立ち上がるリビール。",
            "zh": "略微倾斜缩小的卡片在滚动进入时摆正并上浮的显现效果。",
        },
        "html": '<div class="m83-card"><b>Tilt Rise</b><span>rotate -4deg · translateY 28px → 0</span></div>',
        "css": """.m83-card{width:186px;padding:15px 17px;border:1px solid #2a3346;border-radius:13px;background:#161b26;color:#e8ecf5;animation:m83-in 700ms cubic-bezier(.22,1,.36,1) both;animation-timeline:view();animation-range:entry 0% entry 60%}
.m83-card b{display:block;font:700 13.5px/1.2 Inter,system-ui,sans-serif}
.m83-card span{display:block;margin-top:3px;font:500 10.5px/1.35 Inter,system-ui,sans-serif;color:#93a0b8}
@keyframes m83-in{from{opacity:0;transform:translateY(28px) rotate(-4deg) scale(.96)}to{opacity:1;transform:translateY(0) rotate(0) scale(1)}}""",
        "pv": """.mo-stage .m83-card{animation:none}
.mo-stage.is-demo .m83-card{animation:m83-in 700ms cubic-bezier(.22,1,.36,1) both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-stagger-cards", "num": "84", "cat": "scroll", "name": "Stagger Cards",
        "dur": "600ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateY 24px → 0 · range step 12%",
        "demo": "cycle", "demo_ms": 900,
        "d": {
            "ko": "세 장의 카드가 스크롤 범위를 조금씩 나눠 가지며 차례로 떠오르는 스태거 리빌.",
            "en": "Three cards share the scroll range in 12% steps so they rise one after another.",
            "ja": "3枚のカードがスクロール範囲を少しずつ分け合い、順に浮かび上がるスタッガーリビール。",
            "zh": "三张卡片按 12% 的滚动区间依次上浮的错峰显现。",
        },
        "html": '<div class="m84-row"><div class="m84-card">01</div><div class="m84-card">02</div><div class="m84-card">03</div></div>',
        "css": """.m84-row{display:flex;gap:8px}
.m84-card{display:grid;place-items:center;width:54px;height:64px;border-radius:11px;background:linear-gradient(145deg,#334155,#1e293b);color:#e2e8f0;font:800 13px/1 Inter,system-ui,sans-serif;animation:m84-up 600ms cubic-bezier(.22,1,.36,1) both;animation-timeline:view();animation-range:entry 0% entry 55%}
.m84-card:nth-child(2){animation-range:entry 12% entry 67%}
.m84-card:nth-child(3){animation-range:entry 24% entry 79%}
@keyframes m84-up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}""",
        "pv": """.mo-stage .m84-card{animation:none}
.mo-stage.is-demo .m84-card{animation:m84-up 600ms cubic-bezier(.22,1,.36,1) both;animation-timeline:auto;animation-range:normal}
.mo-stage.is-demo .m84-card:nth-child(2){animation-delay:90ms}
.mo-stage.is-demo .m84-card:nth-child(3){animation-delay:180ms}""",
    },
    {
        "id": "reveal-zoom-frame", "num": "85", "cat": "scroll", "name": "Zoom Frame",
        "dur": "1200ms", "ease": "linear",
        "metric": "scale 1.28 → 1 · range cover",
        "demo": "cycle", "demo_ms": 1200,
        "d": {
            "ko": "스크롤하는 동안 프레임 속 이미지가 128%에서 100%로 천천히 당겨지며 안정되는 효과.",
            "en": "The image inside its frame slowly zooms from 128% to 100% across the scroll range.",
            "ja": "スクロール中にフレーム内の画像が128%から100%へゆっくり引いていく効果。",
            "zh": "滚动时画框内图像从 128% 缓慢缩回 100% 的缩放稳定效果。",
        },
        "html": '<div class="m85-frame"><div class="m85-photo"></div><b class="m85-label">Zoom Frame</b></div>',
        "css": """.m85-frame{position:relative;width:186px;height:104px;border-radius:14px;overflow:hidden;background:#0f172a}
.m85-photo{position:absolute;inset:0;background:linear-gradient(135deg,#f97316,#db2777 55%,#4f46e5);animation:m85-zoom 1200ms linear both;animation-timeline:view();animation-range:cover 0% cover 100%}
.m85-label{position:absolute;left:14px;bottom:12px;color:#fff;font:800 13px/1.2 Inter,system-ui,sans-serif;text-shadow:0 1px 6px #0008}
@keyframes m85-zoom{from{transform:scale(1.28)}to{transform:scale(1)}}""",
        "pv": """.mo-stage .m85-photo{animation:none}
.mo-stage.is-demo .m85-photo{animation:m85-zoom 1200ms linear both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-line-grow", "num": "86", "cat": "scroll", "name": "Line Grow",
        "dur": "760ms", "ease": "cubic-bezier(.65,0,.35,1)",
        "metric": "scaleX 0 → 1",
        "demo": "cycle", "demo_ms": 820,
        "d": {
            "ko": "스크롤 진입 시 제목 아래 구분선이 왼쪽에서 오른쪽으로 그어지는 라인 리빌.",
            "en": "A divider line under the heading draws itself from left to right on scroll.",
            "ja": "スクロールで見出し下の区切り線が左から右へ引かれるラインリビール。",
            "zh": "滚动进入时标题下方的分隔线从左向右延伸的线条显现。",
        },
        "html": '<div class="m86-wrap"><b class="m86-title">Line Grow</b><i class="m86-line"></i><span class="m86-sub">scaleX 0 → 1</span></div>',
        "css": """.m86-wrap{width:186px;padding:15px 17px;border:1px solid #2a3346;border-radius:13px;background:#161b26}
.m86-title{display:block;color:#e8ecf5;font:800 15px/1.25 Inter,system-ui,sans-serif}
.m86-line{display:block;height:2px;margin:10px 0 8px;border-radius:2px;background:linear-gradient(90deg,#818cf8,#22d3ee);transform-origin:left center;animation:m86-line 760ms cubic-bezier(.65,0,.35,1) both;animation-timeline:view();animation-range:entry 10% entry 70%}
.m86-sub{display:block;color:#93a0b8;font:500 10.5px/1.35 Inter,system-ui,sans-serif}
@keyframes m86-line{from{transform:scaleX(0)}to{transform:scaleX(1)}}""",
        "pv": """.mo-stage .m86-line{animation:none}
.mo-stage.is-demo .m86-line{animation:m86-line 760ms cubic-bezier(.65,0,.35,1) both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-spring-rise", "num": "87", "cat": "scroll", "name": "Spring Rise",
        "dur": "760ms", "ease": "cubic-bezier(.34,1.56,.64,1)",
        "metric": "translateY 40px → 0 · scale .94 → 1 · overshoot",
        "demo": "cycle", "demo_ms": 860,
        "d": {
            "ko": "아래에서 40px 올라오며 살짝 넘쳤다 돌아오는 스프링 오버슈트 리빌.",
            "en": "The card springs up from 40px below with a slight overshoot on scroll.",
            "ja": "下から40pxせり上がり、少し行き過ぎて戻るスプリングリビール。",
            "zh": "从下方 40px 处带轻微回弹上浮的弹性显现。",
        },
        "html": '<div class="m87-card"><b>Spring Rise</b><span>cubic-bezier(.34,1.56,.64,1)</span></div>',
        "css": """.m87-card{width:186px;padding:15px 17px;border:1px solid #2a3346;border-radius:13px;background:#161b26;color:#e8ecf5;animation:m87-up 760ms cubic-bezier(.34,1.56,.64,1) both;animation-timeline:view();animation-range:entry 0% entry 60%}
.m87-card b{display:block;font:700 13.5px/1.2 Inter,system-ui,sans-serif}
.m87-card span{display:block;margin-top:3px;font:500 10.5px/1.35 Inter,system-ui,sans-serif;color:#93a0b8}
@keyframes m87-up{from{opacity:0;transform:translateY(40px) scale(.94)}to{opacity:1;transform:translateY(0) scale(1)}}""",
        "pv": """.mo-stage .m87-card{animation:none}
.mo-stage.is-demo .m87-card{animation:m87-up 760ms cubic-bezier(.34,1.56,.64,1) both;animation-timeline:auto;animation-range:normal}""",
    },
    {
        "id": "reveal-stagger-list", "num": "88", "cat": "scroll", "name": "Stagger List",
        "dur": "520ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateX -22px → 0 · range step 8%",
        "demo": "cycle", "demo_ms": 900,
        "d": {
            "ko": "네 개의 리스트 항목이 스크롤에 따라 왼쪽에서 차례로 미끄러져 들어오는 스태거 리스트.",
            "en": "Four list rows slide in from the left one after another as the section scrolls in.",
            "ja": "4つのリスト項目がスクロールに合わせて左から順に滑り込むスタッガーリスト。",
            "zh": "四个列表项随滚动从左依次滑入的错峰列表。",
        },
        "html": '<div class="m88-list"><i>01 · Discover</i><i>02 · Compare</i><i>03 · Launch</i><i>04 · Grow</i></div>',
        "css": """.m88-list{display:flex;flex-direction:column;gap:6px;width:170px}
.m88-list i{display:block;padding:8px 11px;border:1px solid #2b3447;border-radius:9px;background:#161b26;color:#dbe3f0;font:600 11.5px/1.2 Inter,system-ui,sans-serif;font-style:normal;animation:m88-in 520ms cubic-bezier(.22,1,.36,1) both;animation-timeline:view();animation-range:entry 0% entry 45%}
.m88-list i:nth-child(2){animation-range:entry 8% entry 53%}
.m88-list i:nth-child(3){animation-range:entry 16% entry 61%}
.m88-list i:nth-child(4){animation-range:entry 24% entry 69%}
@keyframes m88-in{from{opacity:0;transform:translateX(-22px)}to{opacity:1;transform:translateX(0)}}""",
        "pv": """.mo-stage .m88-list i{animation:none}
.mo-stage.is-demo .m88-list i{animation:m88-in 520ms cubic-bezier(.22,1,.36,1) both;animation-timeline:auto;animation-range:normal}
.mo-stage.is-demo .m88-list i:nth-child(2){animation-delay:70ms}
.mo-stage.is-demo .m88-list i:nth-child(3){animation-delay:140ms}
.mo-stage.is-demo .m88-list i:nth-child(4){animation-delay:210ms}""",
    },
    # ── Data & Charts (89–100) ────────────────────────────────────────────────
    {
        "id": "bar-rise", "num": "89", "cat": "data", "name": "Bar Rise",
        "dur": "760ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "scaleY 0 → 1 · stagger 90ms",
        "demo": "cycle", "demo_ms": 1200,
        "d": {
            "ko": "다섯 개의 막대가 바닥에서부터 차례로 자라나 차트를 채우는 바 차트 등장.",
            "en": "Five chart bars grow up from the baseline one after another.",
            "ja": "5本の棒が底辺から順に伸びてチャートを満たすバーチャート登場。",
            "zh": "五根柱条从底部依次生长填充图表的入场效果。",
        },
        "html": '<div class="m89-chart" role="img" aria-label="Bar chart"><i style="--i:0;--h:46%"></i><i style="--i:1;--h:72%"></i><i style="--i:2;--h:58%"></i><i style="--i:3;--h:88%"></i><i style="--i:4;--h:66%"></i></div>',
        "css": """.m89-chart{display:flex;align-items:flex-end;gap:7px;height:92px;width:150px;padding-bottom:2px;border-bottom:1px solid #334155}
.m89-chart i{display:block;flex:1;height:var(--h,60%);border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,#38bdf8,#6366f1);transform-origin:center bottom;animation:m89-rise 760ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 90ms)}
@keyframes m89-rise{from{transform:scaleY(0)}to{transform:scaleY(1)}}""",
        "pv": """.mo-stage .m89-chart i{animation:none}
.mo-stage.is-demo .m89-chart i{animation:m89-rise 760ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 90ms)}""",
    },
    {
        "id": "donut-progress", "num": "90", "cat": "data", "name": "Donut Progress",
        "dur": "1200ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "stroke-dashoffset 251.3 → 70.4 (72%)",
        "demo": "cycle", "demo_ms": 1600,
        "d": {
            "ko": "도넛 링이 0%에서 72%까지 부드럽게 그려지며 중앙에 수치를 보여주는 차트.",
            "en": "A donut ring draws smoothly to 72% around a centered value.",
            "ja": "ドーナツリングが0%から72%まで滑らかに描かれ、中央に数値を示すチャート。",
            "zh": "圆环从 0% 平滑绘制到 72% 并在中央显示数值的图表。",
        },
        "html": '<div class="m90-wrap" role="img" aria-label="72 percent"><svg class="m90-svg" viewBox="0 0 100 100" aria-hidden="true"><circle class="m90-track" cx="50" cy="50" r="40"/><circle class="m90-ring" cx="50" cy="50" r="40"/></svg><b class="m90-val">72%</b></div>',
        "css": """.m90-wrap{position:relative;display:grid;place-items:center;width:104px;height:104px}
.m90-svg{width:100%;height:100%;transform:rotate(-90deg)}
.m90-track{fill:none;stroke:#1f2937;stroke-width:9}
.m90-ring{fill:none;stroke:#38bdf8;stroke-width:9;stroke-linecap:round;stroke-dasharray:251.3;animation:m90-draw 1200ms cubic-bezier(.22,1,.36,1) both}
@keyframes m90-draw{from{stroke-dashoffset:251.3}to{stroke-dashoffset:70.4}}
.m90-val{position:absolute;color:#e8ecf5;font:800 20px/1 Inter,system-ui,sans-serif;letter-spacing:-.03em}""",
        "pv": """.mo-stage .m90-ring{animation:none}
.mo-stage.is-demo .m90-ring{animation:m90-draw 1200ms cubic-bezier(.22,1,.36,1) both}""",
    },
    {
        "id": "line-draw", "num": "91", "cat": "data", "name": "Line Draw",
        "dur": "1500ms", "ease": "cubic-bezier(.65,0,.35,1)",
        "metric": "stroke-dashoffset 280 → 0 · dot fade 1250ms",
        "demo": "cycle", "demo_ms": 1900,
        "d": {
            "ko": "꺾은선 그래프가 왼쪽에서 오른쪽으로 그려지고 끝점에 점이 나타나는 라인 차트.",
            "en": "A line chart draws itself left to right and fades in an endpoint dot.",
            "ja": "折れ線グラフが左から右へ描かれ、終点に点が現れるラインチャート。",
            "zh": "折线图从左向右绘制完成，并在终点淡入圆点的折线图表。",
        },
        "html": '<div class="m91-wrap" role="img" aria-label="Line chart"><svg viewBox="0 0 180 84" aria-hidden="true"><path class="m91-grid" d="M0 24H180M0 48H180M0 72H180"/><path class="m91-line" d="M6 66 C24 58 34 70 52 54 S84 36 102 42 S136 22 174 10"/><circle class="m91-dot" cx="174" cy="10" r="3.5"/></svg></div>',
        "css": """.m91-wrap{width:180px}
.m91-wrap svg{display:block;width:100%;height:auto}
.m91-grid{fill:none;stroke:#1f2937;stroke-width:1}
.m91-line{fill:none;stroke:#34d399;stroke-width:2.6;stroke-linecap:round;stroke-dasharray:280;animation:m91-draw 1500ms cubic-bezier(.65,0,.35,1) both}
.m91-dot{fill:#34d399;animation:m91-dot 300ms ease-out 1250ms both}
@keyframes m91-draw{from{stroke-dashoffset:280}to{stroke-dashoffset:0}}
@keyframes m91-dot{from{opacity:0}to{opacity:1}}""",
        "pv": """.mo-stage .m91-line,.mo-stage .m91-dot{animation:none}
.mo-stage.is-demo .m91-line{animation:m91-draw 1500ms cubic-bezier(.65,0,.35,1) both}
.mo-stage.is-demo .m91-dot{animation:m91-dot 300ms ease-out 1250ms both}""",
    },
    {
        "id": "gauge-sweep", "num": "92", "cat": "data", "name": "Gauge Sweep",
        "dur": "1100ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "needle rotate -90deg → 32deg · arc dash 151 → 48",
        "demo": "cycle", "demo_ms": 1500,
        "d": {
            "ko": "반원 게이지의 호가 68%까지 채워지며 바늘이 왼쪽에서 오른쪽으로 돌아가는 계기판.",
            "en": "A semicircle gauge fills to 68% while its needle sweeps from left to right.",
            "ja": "半円ゲージが68%まで満ち、針が左から右へ回るメーター。",
            "zh": "半圆仪表弧线填充至 68%，指针从左向右扫过。",
        },
        "html": '<div class="m92-wrap" role="img" aria-label="Gauge 68"><svg viewBox="0 0 120 70" aria-hidden="true"><path class="m92-track" d="M12 62 A48 48 0 0 1 108 62"/><path class="m92-arc" d="M12 62 A48 48 0 0 1 108 62"/><line class="m92-needle" x1="60" y1="62" x2="60" y2="22"/><circle class="m92-hub" cx="60" cy="62" r="4"/></svg></div>',
        "css": """.m92-wrap{width:140px}
.m92-wrap svg{display:block;width:100%;height:auto;overflow:visible}
.m92-track{fill:none;stroke:#1f2937;stroke-width:9;stroke-linecap:round}
.m92-arc{fill:none;stroke:#f59e0b;stroke-width:9;stroke-linecap:round;stroke-dasharray:151;animation:m92-arc 1100ms cubic-bezier(.22,1,.36,1) both}
.m92-needle{stroke:#fbbf24;stroke-width:3;stroke-linecap:round;transform-box:view-box;transform-origin:60px 62px;animation:m92-needle 1100ms cubic-bezier(.22,1,.36,1) both}
.m92-hub{fill:#fbbf24}
@keyframes m92-arc{from{stroke-dashoffset:151}to{stroke-dashoffset:48}}
@keyframes m92-needle{from{transform:rotate(-90deg)}to{transform:rotate(32deg)}}""",
        "pv": """.mo-stage .m92-arc,.mo-stage .m92-needle{animation:none}
.mo-stage.is-demo .m92-arc{animation:m92-arc 1100ms cubic-bezier(.22,1,.36,1) both}
.mo-stage.is-demo .m92-needle{animation:m92-needle 1100ms cubic-bezier(.22,1,.36,1) both}""",
    },
    {
        "id": "sparkline-glow", "num": "93", "cat": "data", "name": "Sparkline Glow",
        "dur": "1200ms", "ease": "linear",
        "metric": "stroke-dashoffset 0 → -40 · dash 14 6",
        "demo": "loop",
        "d": {
            "ko": "점선으로 된 스파크라인 위로 빛의 흐름이 지나가고 끝점이 깜빡이는 라이브 지표.",
            "en": "A dashed sparkline with light flowing along it and a pulsing endpoint.",
            "ja": "点線のスパークラインの上を光が流れ、終点が脈打つライブ指標。",
            "zh": "虚线迷你折线图上光流持续流动、端点闪烁的实时指标。",
        },
        "html": '<div class="m93-wrap" role="img" aria-label="Sparkline"><svg viewBox="0 0 180 60" aria-hidden="true"><path class="m93-line" d="M4 46 L28 38 L52 42 L76 24 L100 30 L124 14 L148 20 L176 6"/><circle class="m93-dot" cx="176" cy="6" r="3.5"/></svg></div>',
        "css": """.m93-wrap{width:180px;padding:10px 8px;border:1px solid #1f2937;border-radius:12px;background:#0b1020}
.m93-wrap svg{display:block;width:100%;height:auto;overflow:visible}
.m93-line{fill:none;stroke:#22d3ee;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:14 6;animation:m93-flow 1200ms linear infinite}
.m93-dot{fill:#67e8f9;animation:m93-pulse 1200ms ease-in-out infinite}
@keyframes m93-flow{to{stroke-dashoffset:-40}}
@keyframes m93-pulse{0%,100%{opacity:1}50%{opacity:.35}}""",
        "pv": """.mo-stage .m93-line,.mo-stage .m93-dot{animation:none}
.mo-stage.is-demo .m93-line{animation:m93-flow 1200ms linear infinite}
.mo-stage.is-demo .m93-dot{animation:m93-pulse 1200ms ease-in-out infinite}""",
    },
    {
        "id": "heatmap-fade", "num": "94", "cat": "data", "name": "Heatmap Fade",
        "dur": "800ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "scale .6 → 1 · opacity 0 → 1 · stagger 60ms",
        "demo": "cycle", "demo_ms": 1500,
        "d": {
            "ko": "히트맵의 셀들이 왼쪽 위부터 차례로 커지며 나타나 활동량 표를 채우는 모션.",
            "en": "Heatmap cells pop in cell by cell from the top left, filling out an activity grid.",
            "ja": "ヒートマップのセルが左上から順に現れ、アクティビティ表を満たす。",
            "zh": "热力图格子从左上角依次弹出，填满活跃度表格。",
        },
        "html": '<div class="m94-grid" role="img" aria-label="Heatmap"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i><i style="--i:5"></i><i style="--i:6"></i><i style="--i:7"></i><i style="--i:8"></i><i style="--i:9"></i><i style="--i:10"></i><i style="--i:11"></i></div>',
        "css": """.m94-grid{display:grid;grid-template-columns:repeat(4,26px);grid-auto-rows:26px;gap:5px}
.m94-grid i{display:block;border-radius:6px;background:#1e3a5f;animation:m94-in 800ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 60ms)}
.m94-grid i:nth-child(3n){background:#0ea5e9}
.m94-grid i:nth-child(4n){background:#6366f1}
.m94-grid i:nth-child(5n){background:#22d3ee}
@keyframes m94-in{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}""",
        "pv": """.mo-stage .m94-grid i{animation:none}
.mo-stage.is-demo .m94-grid i{animation:m94-in 800ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 60ms)}""",
    },
    {
        "id": "candle-grow", "num": "95", "cat": "data", "name": "Candle Grow",
        "dur": "620ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "scaleY 0 → 1 · stagger 80ms",
        "demo": "cycle", "demo_ms": 1400,
        "d": {
            "ko": "다섯 개의 캔들스틱이 심지까지 아래에서 위로 자라나 차트를 채우는 모션.",
            "en": "Five candlesticks grow upward from their baseline, wicks included, one after another.",
            "ja": "5本のローソク足がヒゲごと下から上へ順に伸びてチャートを満たす。",
            "zh": "五根 K 线连同影线从底部依次向上生长的图表动效。",
        },
        "html": '<div class="m95-chart" role="img" aria-label="Candlestick chart"><i style="--i:0;--h:46%;--y:10%"></i><i class="is-down" style="--i:1;--h:34%;--y:18%"></i><i style="--i:2;--h:58%;--y:6%"></i><i class="is-down" style="--i:3;--h:40%;--y:14%"></i><i style="--i:4;--h:64%;--y:2%"></i></div>',
        "css": """.m95-chart{display:flex;align-items:flex-end;justify-content:center;gap:10px;height:96px;width:160px;padding:0 6px;border-bottom:1px solid #293548}
.m95-chart i{position:relative;display:block;width:12px;height:var(--h);margin-bottom:var(--y,14%);border-radius:3px;background:#22c55e;transform-origin:center bottom;animation:m95-grow 620ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 80ms)}
.m95-chart i:before{content:"";position:absolute;left:50%;top:-10px;bottom:-10px;width:2px;margin-left:-1px;border-radius:2px;background:inherit}
.m95-chart i.is-down{background:#ef4444}
@keyframes m95-grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}""",
        "pv": """.mo-stage .m95-chart i{animation:none}
.mo-stage.is-demo .m95-chart i{animation:m95-grow 620ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 80ms)}""",
    },
    {
        "id": "stacked-reveal", "num": "96", "cat": "data", "name": "Stacked Reveal",
        "dur": "600ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "scaleX 0 → 1 · stagger 110ms",
        "demo": "cycle", "demo_ms": 1400,
        "d": {
            "ko": "가로 스택 바의 네 세그먼트가 왼쪽에서부터 차례로 펼쳐지며 비율을 채우는 차트.",
            "en": "Four segments of a horizontal stacked bar expand left to right in sequence.",
            "ja": "横積み上げバーの4セグメントが左から順に伸びて比率を満たす。",
            "zh": "横向堆叠条的四个分段从左到右依次展开填充比例的图表。",
        },
        "html": '<div class="m96-wrap" role="img" aria-label="Stacked bar"><div class="m96-bar"><i style="--i:0;--w:46%;--c:#38bdf8"></i><i style="--i:1;--w:28%;--c:#818cf8"></i><i style="--i:2;--w:16%;--c:#f472b6"></i><i style="--i:3;--w:10%;--c:#34d399"></i></div><div class="m96-legend"><span>Web</span><span>App</span><span>API</span><span>Other</span></div></div>',
        "css": """.m96-wrap{width:186px}
.m96-bar{display:flex;gap:2px;height:14px;border-radius:7px;overflow:hidden;background:#1f2937}
.m96-bar i{display:block;width:var(--w,25%);background:var(--c,#38bdf8);transform-origin:left center;animation:m96-in 600ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 110ms)}
.m96-legend{display:flex;justify-content:space-between;margin-top:8px;color:#94a3b8;font:600 10px/1 Inter,system-ui,sans-serif}
@keyframes m96-in{from{transform:scaleX(0)}to{transform:scaleX(1)}}""",
        "pv": """.mo-stage .m96-bar i{animation:none}
.mo-stage.is-demo .m96-bar i{animation:m96-in 600ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 110ms)}""",
    },
    {
        "id": "count-up", "num": "97", "cat": "data", "name": "CSS Count Up",
        "dur": "1600ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "--m97-n 0 → 2480 (CSS counter)",
        "demo": "cycle", "demo_ms": 1900,
        "d": {
            "ko": "자바스크립트 없이 @property 정수와 CSS counter만으로 숫자가 0에서 2,480까지 올라가는 카운터.",
            "en": "A zero-JS count-up: an @property integer animates 0 → 2480 and feeds a CSS counter.",
            "ja": "JavaScriptなしで@propertyの整数とCSSカウンターだけで0から2480まで数え上がる。",
            "zh": "不写 JavaScript，仅用 @property 整数与 CSS counter 从 0 数到 2480 的计数动画。",
        },
        "html": '<div class="m97-wrap" role="img" aria-label="2480 active users"><span class="m97-label">Active users</span><b class="m97-num"></b></div>',
        "css": """@property --m97-n{syntax:"<integer>";inherits:false;initial-value:0}
.m97-wrap{display:flex;flex-direction:column;gap:4px;align-items:flex-start}
.m97-label{color:#94a3b8;font:600 11px/1 Inter,system-ui,sans-serif}
.m97-num{--m97-n:2480;counter-reset:m97 var(--m97-n);color:#f4f6fb;font:800 36px/1 Inter,system-ui,sans-serif;letter-spacing:-.04em;font-variant-numeric:tabular-nums;animation:m97-count 1600ms cubic-bezier(.22,1,.36,1) both}
.m97-num:after{content:counter(m97)}
@keyframes m97-count{from{--m97-n:0}to{--m97-n:2480}}""",
        "pv": """.mo-stage .m97-num{animation:none}
.mo-stage.is-demo .m97-num{animation:m97-count 1600ms cubic-bezier(.22,1,.36,1) both}""",
    },
    {
        "id": "radial-percent", "num": "98", "cat": "data", "name": "Radial Percent",
        "dur": "1300ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "--m98-p 0% → 78% (conic fill)",
        "demo": "cycle", "demo_ms": 1700,
        "d": {
            "ko": "@property 각도 값으로 conic-gradient 원호가 0%에서 78%까지 차오르는 원형 퍼센트.",
            "en": "A conic-gradient ring fills from 0% to 78% by animating a registered percentage property.",
            "ja": "@propertyのパーセント値を動かしてconic-gradientの円弧が0%から78%へ満ちる。",
            "zh": "通过 @property 百分比动画让 conic-gradient 圆环从 0% 填充到 78%。",
        },
        "html": '<div class="m98-ring" role="img" aria-label="78 percent"><b>78%</b></div>',
        "css": """@property --m98-p{syntax:"<percentage>";inherits:false;initial-value:0%}
.m98-ring{--m98-p:78%;position:relative;display:grid;place-items:center;width:96px;height:96px;border-radius:50%;background:conic-gradient(#38bdf8 0 var(--m98-p),#1f2937 var(--m98-p) 100%);animation:m98-fill 1300ms cubic-bezier(.22,1,.36,1) both}
.m98-ring:before{content:"";position:absolute;inset:10px;border-radius:50%;background:#0c0e14}
.m98-ring b{position:relative;color:#e8ecf5;font:800 20px/1 Inter,system-ui,sans-serif;letter-spacing:-.03em}
@keyframes m98-fill{from{--m98-p:0%}to{--m98-p:78%}}""",
        "pv": """.mo-stage .m98-ring{animation:none}
.mo-stage.is-demo .m98-ring{animation:m98-fill 1300ms cubic-bezier(.22,1,.36,1) both}""",
    },
    {
        "id": "row-scan", "num": "99", "cat": "data", "name": "Row Scan",
        "dur": "1800ms", "ease": "ease-in-out",
        "metric": "background #161b26 → #1e3a5f · stagger 180ms",
        "demo": "loop",
        "d": {
            "ko": "데이터 테이블의 행들이 한 줄씩 차례로 파랗게 밝아지며 동기화되는 듯한 스캔 효과.",
            "en": "Table rows highlight one by one in a rolling scan, as if syncing live data.",
            "ja": "テーブルの行が1行ずつ順に青く光り、同期しているようなスキャン効果。",
            "zh": "表格行逐行亮起蓝色高亮，像在同步实时数据的扫描效果。",
        },
        "html": '<div class="m99-table" role="status" aria-label="Syncing"><i><b>ORD-1042</b><span>$128</span></i><i><b>ORD-1043</b><span>$86</span></i><i><b>ORD-1044</b><span>$212</span></i><i><b>ORD-1045</b><span>$44</span></i></div>',
        "css": """.m99-table{display:flex;flex-direction:column;gap:4px;width:186px}
.m99-table i{display:flex;justify-content:space-between;padding:8px 10px;border-radius:7px;background:#161b26;color:#cbd5e1;font:600 11px/1 Inter,system-ui,sans-serif;font-style:normal;animation:m99-scan 1800ms ease-in-out infinite}
.m99-table i:nth-child(2){animation-delay:180ms}
.m99-table i:nth-child(3){animation-delay:360ms}
.m99-table i:nth-child(4){animation-delay:540ms}
.m99-table b{font-weight:700;color:#e2e8f0}
@keyframes m99-scan{0%,100%{background:#161b26;color:#cbd5e1}25%{background:#1e3a5f;color:#e0f2fe}}""",
        "pv": """.mo-stage .m99-table i{animation:none}
.mo-stage.is-demo .m99-table i{animation:m99-scan 1800ms ease-in-out infinite}
.mo-stage.is-demo .m99-table i:nth-child(2){animation-delay:180ms}
.mo-stage.is-demo .m99-table i:nth-child(3){animation-delay:360ms}
.mo-stage.is-demo .m99-table i:nth-child(4){animation-delay:540ms}""",
    },
    {
        "id": "ticker-flow", "num": "100", "cat": "data", "name": "Ticker Flow",
        "dur": "8000ms", "ease": "linear",
        "metric": "translateX 0 → -50% · seamless loop",
        "demo": "loop",
        "d": {
            "ko": "시세 티커가 가장자리 페이드와 함께 끝없이 왼쪽으로 흐르는 라이브 마퀴.",
            "en": "A live market ticker scrolls endlessly to the left with soft faded edges.",
            "ja": "相場ティッカーが両端のフェードとともに左へ流れ続けるライブマーキー。",
            "zh": "行情滚动条两端带渐变遮罩、不断向左流动的实时跑马灯。",
        },
        "html": '<div class="m100-ticker" role="status" aria-label="Live market ticker"><div class="m100-track"><span>BTC ▲ 2.4%</span><span>ETH ▲ 1.1%</span><span>SOL ▼ 0.8%</span><span>BTC ▲ 2.4%</span><span>ETH ▲ 1.1%</span><span>SOL ▼ 0.8%</span></div></div>',
        "css": """.m100-ticker{width:190px;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
.m100-track{display:flex;gap:18px;width:max-content;padding-right:18px;animation:m100-scroll 8000ms linear infinite}
.m100-track span{color:#cbd5e1;font:700 12px/1 Inter,system-ui,sans-serif;white-space:nowrap}
.m100-track span:nth-child(3n+1){color:#34d399}
.m100-track span:nth-child(3n+3){color:#f87171}
@keyframes m100-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}""",
        "pv": """.mo-stage .m100-track{animation:none}
.mo-stage.is-demo .m100-track{animation:m100-scroll 8000ms linear infinite}""",
    },
]
