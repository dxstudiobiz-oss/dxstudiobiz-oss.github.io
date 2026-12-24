# UI Motion presets 41–70 (Button & Hover +5, Card & Surface +5, Text & Numbers +7,
# Loading & Feedback +6, UI & Navigation +6, Ambient & Hero +1).
# Original DX STUDIO CSS. Each preset: html (preview markup), css (copy-ready snippet),
# pv (preview-only rules that gate the demo behind .mo-stage.is-demo).

PRESETS_3 = [
    # ── Button & Hover (41–45) ────────────────────────────────────────────────
    {
        "id": "arrow-nudge", "num": "41", "cat": "button", "name": "Arrow Nudge",
        "dur": "360ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateX 0 → 6px · active scale .97",
        "demo": "cycle", "demo_ms": 820,
        "d": {
            "ko": "호버하면 화살표가 오른쪽으로 부드럽게 미끄러지며 다음 행동을 가리키는 버튼.",
            "en": "On hover the arrow eases to the right, nudging the eye toward the next step.",
            "ja": "ホバーで矢印が右へすっと滑り、次のアクションへ視線を導くボタン。",
            "zh": "悬停时箭头平滑右移，引导视线走向下一步的按钮。",
        },
        "html": '<button class="m41-btn" type="button"><span>Get started</span><i aria-hidden="true">→</i></button>',
        "css": """.m41-btn{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border:0;border-radius:12px;background:#f4f6fb;color:#0f1220;font:700 15px/1 Inter,system-ui,sans-serif;cursor:pointer;transition:transform 320ms cubic-bezier(.22,1,.36,1)}
.m41-btn i{display:inline-block;font-style:normal;line-height:1;transition:transform 360ms cubic-bezier(.22,1,.36,1)}
.m41-btn:hover i{transform:translateX(6px)}
.m41-btn:active{transform:scale(.97)}
.m41-btn:focus-visible{outline:2px solid #93c5fd;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m41-btn i{transform:translateX(6px)}""",
    },
    {
        "id": "underline-grow", "num": "42", "cat": "button", "name": "Underline Grow",
        "dur": "360ms", "ease": "cubic-bezier(.65,0,.35,1)",
        "metric": "scaleX 0 → 1",
        "demo": "cycle", "demo_ms": 820,
        "d": {
            "ko": "호버하면 밑줄이 왼쪽에서 오른쪽으로 자라나며 링크 버튼임을 알려주는 텍스트 버튼.",
            "en": "A text button whose underline grows from left to right on hover.",
            "ja": "ホバーで下線が左から右へ伸びるテキストボタン。",
            "zh": "悬停时下划线从左向右生长的文字按钮。",
        },
        "html": '<button class="m42-btn" type="button">Read the docs</button>',
        "css": """.m42-btn{position:relative;padding:10px 2px;border:0;background:none;color:#cbd5e1;font:700 17px/1.2 Inter,system-ui,sans-serif;cursor:pointer;transition:color 300ms cubic-bezier(.65,0,.35,1)}
.m42-btn:after{content:"";position:absolute;left:0;right:0;bottom:2px;height:2px;border-radius:2px;background:#7c6cff;transform:scaleX(0);transform-origin:left center;transition:transform 360ms cubic-bezier(.65,0,.35,1)}
.m42-btn:hover{color:#fff}
.m42-btn:hover:after{transform:scaleX(1)}
.m42-btn:focus-visible{outline:2px solid #a5b4fc;outline-offset:4px}""",
        "pv": """.mo-stage.is-demo .m42-btn{color:#fff}
.mo-stage.is-demo .m42-btn:after{transform:scaleX(1)}""",
    },
    {
        "id": "push-depth", "num": "43", "cat": "button", "name": "Push Depth",
        "dur": "140ms", "ease": "cubic-bezier(.4,0,.2,1)",
        "metric": "translateY 0 → 5px · shadow 5px → 0",
        "demo": "cycle", "demo_ms": 620,
        "d": {
            "ko": "두께가 있는 3D 버튼이 눌리면 실제로 아래로 꺼지듯 움직이는 입체 버튼.",
            "en": "A thick 3D key-style button that physically sinks when pressed.",
            "ja": "厚みのある3Dボタンが押すと実際に沈み込む立体的なボタン。",
            "zh": "有厚度的 3D 按钮，按下时像实体键一样下沉。",
        },
        "html": '<button class="m43-btn" type="button">Pay now</button>',
        "css": """.m43-btn{padding:12px 24px;border:0;border-radius:12px;background:#34d399;color:#052e1c;font:800 15px/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 5px 0 #0f7a54;transform:translateY(0);transition:transform 140ms cubic-bezier(.4,0,.2,1),box-shadow 140ms cubic-bezier(.4,0,.2,1)}
.m43-btn:hover{transform:translateY(2px);box-shadow:0 3px 0 #0f7a54}
.m43-btn:active{transform:translateY(5px);box-shadow:0 0 0 #0f7a54}
.m43-btn:focus-visible{outline:2px solid #6ee7b7;outline-offset:4px}""",
        "pv": """.mo-stage.is-demo .m43-btn{transform:translateY(5px);box-shadow:0 0 0 #0f7a54}""",
    },
    {
        "id": "label-roll", "num": "44", "cat": "button", "name": "Label Roll",
        "dur": "380ms", "ease": "cubic-bezier(.76,0,.24,1)",
        "metric": "translateY 0 → -1.2em",
        "demo": "cycle", "demo_ms": 900,
        "d": {
            "ko": "호버하면 기존 문구가 위로 굴러 사라지고 새 문구가 아래에서 올라오는 롤링 버튼.",
            "en": "The label rolls up and out while a second call-to-action rolls in from below.",
            "ja": "ホバーで元の文言が上へ転がり、新しい文言が下から現れるボタン。",
            "zh": "悬停时旧文案向上滚走，新文案从下方滚入的按钮。",
        },
        "html": '<button class="m44-btn" type="button"><span class="m44-mask"><span class="m44-stack"><span>Book a call</span><span aria-hidden="true">Let\'s talk →</span></span></span></button>',
        "css": """.m44-btn{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 24px;border:0;border-radius:12px;background:#242b3d;color:#f1f4fb;font:700 14px/1 Inter,system-ui,sans-serif;cursor:pointer}
.m44-mask{display:block;height:1.2em;overflow:hidden}
.m44-stack{display:flex;flex-direction:column;transition:transform 380ms cubic-bezier(.76,0,.24,1)}
.m44-stack>span{display:block;flex:none;height:1.2em;line-height:1.2em;text-align:center;white-space:nowrap}
.m44-btn:hover .m44-stack{transform:translateY(-1.2em)}
.m44-btn:focus-visible{outline:2px solid #a5b4fc;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m44-stack{transform:translateY(-1.2em)}""",
    },
    {
        "id": "sticker-pop", "num": "45", "cat": "button", "name": "Sticker Pop",
        "dur": "220ms", "ease": "cubic-bezier(.34,1.56,.64,1)",
        "metric": "translate -3px · shadow 5px → 9px · rotate -1.5deg",
        "demo": "cycle", "demo_ms": 780,
        "d": {
            "ko": "호버하면 스티커처럼 살짝 기울며 떠오르고 하드 섀도가 길어지는 버튼.",
            "en": "A sticker-like button that tilts up on hover with a longer hard shadow.",
            "ja": "ホバーでシールのように少し傾いて浮き上がり、ハードシャドウが伸びるボタン。",
            "zh": "悬停时像贴纸一样微微倾斜浮起，硬阴影拉长的按钮。",
        },
        "html": '<button class="m45-btn" type="button">Join now</button>',
        "css": """.m45-btn{padding:12px 22px;border:2px solid #fde047;border-radius:12px;background:#141720;color:#fde047;font:800 15px/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:5px 5px 0 #fde047;transition:transform 220ms cubic-bezier(.34,1.56,.64,1),box-shadow 220ms cubic-bezier(.34,1.56,.64,1)}
.m45-btn:hover{transform:translate(-3px,-3px) rotate(-1.5deg);box-shadow:9px 9px 0 #fde047}
.m45-btn:active{transform:translate(2px,2px) rotate(0);box-shadow:2px 2px 0 #fde047}
.m45-btn:focus-visible{outline:2px solid #fde047;outline-offset:4px}""",
        "pv": """.mo-stage.is-demo .m45-btn{transform:translate(-3px,-3px) rotate(-1.5deg);box-shadow:9px 9px 0 #fde047}""",
    },
    # ── Card & Surface (46–50) ────────────────────────────────────────────────
    {
        "id": "lift-shadow", "num": "46", "cat": "card", "name": "Lift Shadow",
        "dur": "360ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateY 0 → -8px · shadow 2px → 24px",
        "demo": "cycle", "demo_ms": 1000,
        "d": {
            "ko": "호버하면 카드가 8px 떠오르며 깊고 부드러운 그림자가 생기는 기본 카드 리프트.",
            "en": "The card rises 8px on hover and casts a deeper, softer shadow.",
            "ja": "ホバーでカードが8px浮き上がり、深く柔らかい影を落とす。",
            "zh": "悬停时卡片上浮 8px，投下更深更柔和的阴影。",
        },
        "html": '<div class="m46-card" tabindex="0"><b>Analytics</b><span>Weekly report is ready</span></div>',
        "css": """.m46-card{width:186px;padding:16px 18px;border:1px solid #2b3347;border-radius:14px;background:#151a25;color:#e8ecf5;box-shadow:0 2px 4px #0006;transition:transform 360ms cubic-bezier(.22,1,.36,1),box-shadow 360ms cubic-bezier(.22,1,.36,1),border-color 360ms cubic-bezier(.22,1,.36,1)}
.m46-card b{display:block;font:700 14px/1.2 Inter,system-ui,sans-serif}
.m46-card span{display:block;margin-top:4px;font:500 11px/1.4 Inter,system-ui,sans-serif;color:#93a0b8}
.m46-card:hover{transform:translateY(-8px);border-color:#4b5b7d;box-shadow:0 24px 34px -18px #000,0 8px 16px -12px #38bdf833}
.m46-card:focus-visible{outline:2px solid #93c5fd;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m46-card{transform:translateY(-8px);border-color:#4b5b7d;box-shadow:0 24px 34px -18px #000,0 8px 16px -12px #38bdf833}""",
    },
    {
        "id": "corner-brackets", "num": "47", "cat": "card", "name": "Corner Brackets",
        "dur": "300ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translate ±8px → 0 · opacity 0 → 1",
        "demo": "cycle", "demo_ms": 900,
        "d": {
            "ko": "호버하면 카드의 왼쪽 위·오른쪽 아래 모서리 괄호가 바깥에서 안으로 닫히는 프레임 효과.",
            "en": "Cyan corner brackets slide in and lock onto the card's corners on hover.",
            "ja": "ホバーで左上と右下のコーナーブラケットが外から内へ閉じるフレーム。",
            "zh": "悬停时左上与右下角括号由外向内收拢的边框效果。",
        },
        "html": '<div class="m47-card" tabindex="0"><b>Frame</b><span>Corner brackets on hover</span></div>',
        "css": """.m47-card{position:relative;width:186px;padding:16px 18px;border-radius:14px;background:#131722;color:#e8ecf5}
.m47-card b{display:block;font:700 14px/1.2 Inter,system-ui,sans-serif}
.m47-card span{display:block;margin-top:4px;font:500 11px/1.4 Inter,system-ui,sans-serif;color:#93a0b8}
.m47-card:before,.m47-card:after{content:"";position:absolute;width:24px;height:24px;border:2px solid #67e8f9;opacity:0;transition:opacity 300ms cubic-bezier(.22,1,.36,1),transform 300ms cubic-bezier(.22,1,.36,1)}
.m47-card:before{top:0;left:0;border-right:0;border-bottom:0;border-top-left-radius:14px;transform:translate(8px,8px)}
.m47-card:after{bottom:0;right:0;border-left:0;border-top:0;border-bottom-right-radius:14px;transform:translate(-8px,-8px)}
.m47-card:hover:before,.m47-card:hover:after{opacity:1;transform:translate(0,0)}
.m47-card:focus-visible{outline:2px solid #67e8f9;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m47-card:before,.mo-stage.is-demo .m47-card:after{opacity:1;transform:translate(0,0)}""",
    },
    {
        "id": "hover-reveal", "num": "48", "cat": "card", "name": "Hover Reveal",
        "dur": "420ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateY 100% → 0",
        "demo": "cycle", "demo_ms": 1100,
        "d": {
            "ko": "호버하면 카드 아래에서 추가 정보 패널이 위로 슬라이드되어 드러나는 리빌 카드.",
            "en": "A hidden info panel slides up from the bottom of the card on hover.",
            "ja": "ホバーでカード下部から追加情報パネルが上へスライドして現れる。",
            "zh": "悬停时附加信息面板从卡片底部向上滑出。",
        },
        "html": '<div class="m48-card" tabindex="0"><div class="m48-body"><b>Summer drop</b><span>New arrivals</span></div><div class="m48-more">Free shipping this week</div></div>',
        "css": """.m48-card{position:relative;overflow:hidden;width:186px;height:104px;border-radius:14px;background:linear-gradient(135deg,#0ea5e9,#6366f1);color:#fff}
.m48-body{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:14px 16px}
.m48-body b{display:block;font:800 15px/1.2 Inter,system-ui,sans-serif}
.m48-body span{display:block;margin-top:3px;font:600 11px/1.3 Inter,system-ui,sans-serif;color:#e0f2fe}
.m48-more{position:absolute;left:0;right:0;bottom:0;padding:9px 16px;background:#0b1020cc;color:#dbeafe;font:600 11px/1.35 Inter,system-ui,sans-serif;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);transform:translateY(100%);transition:transform 420ms cubic-bezier(.22,1,.36,1)}
.m48-card:hover .m48-more{transform:translateY(0)}
.m48-card:focus-visible{outline:2px solid #93c5fd;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m48-more{transform:translateY(0)}""",
    },
    {
        "id": "color-wash", "num": "49", "cat": "card", "name": "Color Wash",
        "dur": "600ms", "ease": "cubic-bezier(.4,0,.2,1)",
        "metric": "background-position 0% → 100% · 220% size",
        "demo": "cycle", "demo_ms": 1050,
        "d": {
            "ko": "호버하면 카드 배경의 그라디언트가 넓은 캔버스를 따라 천천히 쓸려 색이 바뀌는 카드.",
            "en": "The card's gradient shifts across a 220% canvas on hover, washing the surface in new color.",
            "ja": "ホバーでカード背景のグラデーションが220%の幅を滑り、色がゆっくり移ろう。",
            "zh": "悬停时卡片渐变在 220% 画布上滑动，颜色缓缓过渡。",
        },
        "html": '<div class="m49-card" tabindex="0"><b>Color wash</b><span>background-position 0% → 100%</span></div>',
        "css": """.m49-card{width:190px;padding:16px 18px;border-radius:14px;background:linear-gradient(120deg,#1e293b 0%,#312e81 45%,#7c3aed 100%);background-size:220% 100%;background-position:0% 0;color:#eef2ff;transition:background-position 600ms cubic-bezier(.4,0,.2,1)}
.m49-card b{display:block;font:700 14px/1.2 Inter,system-ui,sans-serif}
.m49-card span{display:block;margin-top:4px;font:500 11px/1.4 Inter,system-ui,sans-serif;color:#c7d2fe}
.m49-card:hover{background-position:100% 0}
.m49-card:focus-visible{outline:2px solid #a5b4fc;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m49-card{background-position:100% 0}""",
    },
    {
        "id": "slide-affordance", "num": "50", "cat": "card", "name": "Slide Affordance",
        "dur": "320ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateX card -6px · arrow +6px",
        "demo": "cycle", "demo_ms": 900,
        "d": {
            "ko": "호버하면 카드가 왼쪽으로 살짝 물러나고 화살표가 오른쪽으로 나와 이동 가능함을 알려주는 리스트 카드.",
            "en": "A list card that nudges left while its arrow points right, hinting the row can be opened.",
            "ja": "ホバーでカードが左へ少し引き、矢印が右へ出て開ける行だと伝えるリストカード。",
            "zh": "悬停时卡片略微左移、箭头向右伸出，提示这一行可以点开。",
        },
        "html": '<div class="m50-card" tabindex="0"><b>Inbox</b><span>3 new</span><i aria-hidden="true">→</i></div>',
        "css": """.m50-card{display:flex;align-items:center;gap:10px;width:190px;padding:14px 16px;border:1px solid #2b3347;border-radius:14px;background:#161b26;color:#e6ebf5;transition:transform 320ms cubic-bezier(.22,1,.36,1),border-color 320ms cubic-bezier(.22,1,.36,1)}
.m50-card b{font:700 13.5px/1.2 Inter,system-ui,sans-serif}
.m50-card span{font:500 11px/1.3 Inter,system-ui,sans-serif;color:#93a0b8}
.m50-card i{margin-left:auto;font-style:normal;color:#60a5fa;transition:transform 320ms cubic-bezier(.22,1,.36,1)}
.m50-card:hover{transform:translateX(-6px);border-color:#60a5fa}
.m50-card:hover i{transform:translateX(6px)}
.m50-card:focus-visible{outline:2px solid #60a5fa;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m50-card{transform:translateX(-6px);border-color:#60a5fa}
.mo-stage.is-demo .m50-card i{transform:translateX(6px)}""",
    },
    # ── Text & Numbers (51–57) ────────────────────────────────────────────────
    {
        "id": "focus-pull", "num": "51", "cat": "text", "name": "Focus Pull",
        "dur": "900ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "blur 10px → 0 · tracking .14em → -.02em",
        "demo": "cycle", "demo_ms": 1500,
        "d": {
            "ko": "흐릿하고 넓게 퍼져 있던 제목이 선명해지며 자간이 좁혀져 초점이 맞는 텍스트.",
            "en": "A blurred, widely tracked headline sharpens into focus as its letter-spacing tightens.",
            "ja": "ぼかして広がっていた見出しが鮮明になり、字間が詰まってピントが合う。",
            "zh": "模糊而字距很宽的标题逐渐清晰，字距收紧并聚焦。",
        },
        "html": '<div class="m51-text">Focus Pull</div>',
        "css": """.m51-text{font:800 27px/1.2 Inter,system-ui,sans-serif;letter-spacing:-.02em;color:#f4f6fb;animation:m51-focus 900ms cubic-bezier(.22,1,.36,1) both}
@keyframes m51-focus{from{opacity:0;letter-spacing:.14em;filter:blur(10px)}to{opacity:1;letter-spacing:-.02em;filter:blur(0)}}""",
        "pv": """.mo-stage .m51-text{animation:none}
.mo-stage.is-demo .m51-text{animation:m51-focus 900ms cubic-bezier(.22,1,.36,1) both}""",
    },
    {
        "id": "pop-number", "num": "52", "cat": "text", "name": "Pop Number",
        "dur": "560ms", "ease": "cubic-bezier(.34,1.56,.64,1)",
        "metric": "scale .55 → 1.12 → 1 · blur 6px → 0",
        "demo": "cycle", "demo_ms": 1100,
        "d": {
            "ko": "숫자가 흐림에서 튀어나와 살짝 커졌다가 제자리에 안착하는 지표 강조 모션.",
            "en": "A stat number springs out of a blur, overshoots a little and settles into place.",
            "ja": "数字がぼかしから弾んで少し大きくなり、元の位置に収まる指標強調モーション。",
            "zh": "数字从模糊中弹出、略微放大后落回原位的指标强调动效。",
        },
        "html": '<div class="m52-num" role="img" aria-label="1,024">1,024</div>',
        "css": """.m52-num{font:800 38px/1 Inter,system-ui,sans-serif;letter-spacing:-.04em;color:#34d399;font-variant-numeric:tabular-nums;animation:m52-pop 560ms cubic-bezier(.34,1.56,.64,1) both}
@keyframes m52-pop{0%{opacity:0;transform:scale(.55);filter:blur(6px)}60%{opacity:1;transform:scale(1.12);filter:blur(0)}100%{opacity:1;transform:scale(1)}}""",
        "pv": """.mo-stage .m52-num{animation:none}
.mo-stage.is-demo .m52-num{animation:m52-pop 560ms cubic-bezier(.34,1.56,.64,1) both}""",
    },
    {
        "id": "highlight-swipe", "num": "53", "cat": "text", "name": "Highlight Swipe",
        "dur": "520ms", "ease": "cubic-bezier(.65,0,.35,1)",
        "metric": "scaleX 0 → 1 · text color → #1a1500",
        "demo": "cycle", "demo_ms": 1100,
        "d": {
            "ko": "호버하면 형광펜이 글자 뒤를 왼쪽에서 오른쪽으로 칠하고 글자색이 어두워지는 하이라이트.",
            "en": "A marker highlight swipes behind the words from left to right and flips the text dark.",
            "ja": "ホバーで蛍光ペンが文字の背後を左から右へ塗り、文字色が暗くなるハイライト。",
            "zh": "悬停时荧光笔从左向右划过文字背后，文字随之变深的高亮效果。",
        },
        "html": '<div class="m53-wrap"><span class="m53-text">Ship faster</span></div>',
        "css": """.m53-text{position:relative;z-index:0;display:inline-block;padding:2px 8px;font:800 24px/1.25 Inter,system-ui,sans-serif;color:#f4f6fb;transition:color 300ms cubic-bezier(.65,0,.35,1)}
.m53-text:before{content:"";position:absolute;z-index:-1;left:0;right:0;top:10%;bottom:10%;border-radius:6px;background:#facc15;transform:scaleX(0);transform-origin:left center;transition:transform 520ms cubic-bezier(.65,0,.35,1)}
.m53-text:hover{color:#1a1500}
.m53-text:hover:before{transform:scaleX(1)}""",
        "pv": """.mo-stage.is-demo .m53-text{color:#1a1500}
.mo-stage.is-demo .m53-text:before{transform:scaleX(1)}""",
    },
    {
        "id": "letter-flip", "num": "54", "cat": "text", "name": "Letter Flip",
        "dur": "600ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "rotateX -95deg → 0 · stagger 45ms",
        "demo": "cycle", "demo_ms": 1400,
        "d": {
            "ko": "글자 하나하나가 아래에서 위로 뒤집히듯 차례로 나타나 단어를 완성하는 3D 텍스트 리빌.",
            "en": "Each letter flips up on its X axis in sequence to assemble the word in 3D.",
            "ja": "一文字ずつX軸で下から上へ反転しながら順に現れ、単語を組み立てる3Dリビール。",
            "zh": "每个字母沿 X 轴依次从下向上翻起，拼出单词的 3D 显现。",
        },
        "html": '<div class="m54-word" role="img" aria-label="Motion"><span style="--i:0">M</span><span style="--i:1">o</span><span style="--i:2">t</span><span style="--i:3">i</span><span style="--i:4">o</span><span style="--i:5">n</span></div>',
        "css": """.m54-word{display:inline-flex;font:800 29px/1.1 Inter,system-ui,sans-serif;color:#fff;perspective:420px}
.m54-word span{display:inline-block;transform-origin:50% 100%;animation:m54-flip 600ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 45ms)}
@keyframes m54-flip{from{opacity:0;transform:rotateX(-95deg)}to{opacity:1;transform:rotateX(0)}}""",
        "pv": """.mo-stage .m54-word span{animation:none}
.mo-stage.is-demo .m54-word span{animation:m54-flip 600ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 45ms)}""",
    },
    {
        "id": "tracking-expand", "num": "55", "cat": "text", "name": "Tracking Expand",
        "dur": "1400ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "letter-spacing .34em → -.01em · opacity .15 → 1",
        "demo": "cycle", "demo_ms": 2100,
        "d": {
            "ko": "넓게 흩어져 희미하던 글자가 자간을 좁히며 또렷하게 모여드는 시네마틱 타이틀.",
            "en": "Cinematic title text that contracts from wide, faint tracking into a crisp headline.",
            "ja": "広く薄く散っていた文字が字間を詰めてくっきり集まるシネマティックタイトル。",
            "zh": "从宽疏而微弱的字距收拢成清晰标题的电影感文字效果。",
        },
        "html": '<div class="m55-text">WIDE OPEN</div>',
        "css": """.m55-text{font:800 25px/1.2 Inter,system-ui,sans-serif;color:#c4b5fd;letter-spacing:-.01em;animation:m55-track 1400ms cubic-bezier(.22,1,.36,1) both}
@keyframes m55-track{from{opacity:.15;letter-spacing:.34em}to{opacity:1;letter-spacing:-.01em}}""",
        "pv": """.mo-stage .m55-text{animation:none}
.mo-stage.is-demo .m55-text{animation:m55-track 1400ms cubic-bezier(.22,1,.36,1) both}""",
    },
    {
        "id": "glitch-slice", "num": "56", "cat": "text", "name": "Glitch Slice",
        "dur": "900ms", "ease": "steps(2)",
        "metric": "translate ±3px · 2 clipped layers",
        "demo": "loop",
        "d": {
            "ko": "시안·핑크 두 레이어가 잘린 띠마다 어긋나며 흔들리는 스텝식 글리치 텍스트.",
            "en": "Cyan and pink copies slice into offset bands and jitter in stepped frames behind the text.",
            "ja": "シアンとピンクの2層が帯状にずれてステップで揺れるグリッチテキスト。",
            "zh": "青色与粉色两层文字按条带错位、步进抖动的故障风文字。",
        },
        "html": '<div class="m56-text" data-text="GLITCH">GLITCH</div>',
        "css": """.m56-text{position:relative;display:inline-block;font:800 34px/1.15 Inter,system-ui,sans-serif;letter-spacing:.04em;color:#f4f6fb}
.m56-text:before,.m56-text:after{content:attr(data-text);position:absolute;inset:0;pointer-events:none}
.m56-text:before{color:#22d3ee;animation:m56-a 900ms steps(2) infinite}
.m56-text:after{color:#f472b6;animation:m56-b 900ms steps(2) infinite}
@keyframes m56-a{0%,100%{transform:translate(0);clip-path:inset(0 0 58% 0)}33%{transform:translate(-3px,1px);clip-path:inset(18% 0 34% 0)}66%{transform:translate(2px,-1px);clip-path:inset(62% 0 0 0)}}
@keyframes m56-b{0%,100%{transform:translate(0);clip-path:inset(58% 0 0 0)}33%{transform:translate(3px,-1px);clip-path:inset(34% 0 18% 0)}66%{transform:translate(-2px,1px);clip-path:inset(0 0 62% 0)}}""",
        "pv": """.mo-stage .m56-text:before,.mo-stage .m56-text:after{animation:none;opacity:0}
.mo-stage.is-demo .m56-text:before{opacity:1;animation:m56-a 900ms steps(2) infinite}
.mo-stage.is-demo .m56-text:after{opacity:1;animation:m56-b 900ms steps(2) infinite}""",
    },
    {
        "id": "price-strike", "num": "57", "cat": "text", "name": "Price Strike",
        "dur": "420ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "strike scaleX 0 → 1 · swap translateY 10px → 0 (delay 160ms)",
        "demo": "cycle", "demo_ms": 1200,
        "d": {
            "ko": "호버하면 기존 가격에 취소선이 그어지고 할인 가격이 아래에서 올라와 교체되는 가격 태그.",
            "en": "The old price gets struck through while the new price slides up to replace it on hover.",
            "ja": "ホバーで元の価格に取り消し線が引かれ、割引価格が下から上がって入れ替わる。",
            "zh": "悬停时旧价格被划掉，新价格从下方升起替换。",
        },
        "html": '<div class="m57-line"><span class="m57-old">$29/mo</span><span class="m57-new" aria-hidden="true">$19/mo</span></div>',
        "css": """.m57-line{position:relative;display:inline-flex;font:800 28px/1.2 Inter,system-ui,sans-serif}
.m57-old{color:#94a3b8;position:relative;transition:color 300ms}
.m57-old:after{content:"";position:absolute;left:0;right:0;top:52%;height:2px;border-radius:2px;background:#f472b6;transform:scaleX(0);transform-origin:left center;transition:transform 400ms cubic-bezier(.65,0,.35,1)}
.m57-new{position:absolute;left:0;top:0;color:#34d399;opacity:0;transform:translateY(10px);transition:opacity 420ms cubic-bezier(.22,1,.36,1) 160ms,transform 420ms cubic-bezier(.22,1,.36,1) 160ms}
.m57-line:hover .m57-old:after{transform:scaleX(1)}
.m57-line:hover .m57-new{opacity:1;transform:translateY(0)}""",
        "pv": """.mo-stage.is-demo .m57-old:after{transform:scaleX(1)}
.mo-stage.is-demo .m57-new{opacity:1;transform:translateY(0)}""",
    },
    # ── Loading & Feedback (58–63) ────────────────────────────────────────────
    {
        "id": "bar-bounce", "num": "58", "cat": "loading", "name": "Bar Bounce",
        "dur": "900ms", "ease": "ease-in-out",
        "metric": "scaleY .35 → 1 · stagger 120ms",
        "demo": "loop",
        "d": {
            "ko": "네 개의 막대가 차례로 늘었다 줄었다 하며 로딩 중임을 알려주는 인디케이터.",
            "en": "Four vertical bars stretch and shrink in sequence as a loading indicator.",
            "ja": "4本のバーが順に伸び縮みして読み込み中を知らせるインジケーター。",
            "zh": "四根竖条依次伸缩，提示正在加载的指示器。",
        },
        "html": '<div class="m58-bars" role="status" aria-label="Loading"><i></i><i></i><i></i><i></i></div>',
        "css": """.m58-bars{display:flex;align-items:flex-end;gap:5px;height:38px}
.m58-bars i{display:block;width:7px;height:100%;border-radius:4px;background:linear-gradient(180deg,#818cf8,#38bdf8);transform-origin:center bottom;animation:m58-bounce 900ms ease-in-out infinite}
.m58-bars i:nth-child(2){animation-delay:120ms}
.m58-bars i:nth-child(3){animation-delay:240ms}
.m58-bars i:nth-child(4){animation-delay:360ms}
@keyframes m58-bounce{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}""",
        "pv": """.mo-stage .m58-bars i{animation:none}
.mo-stage.is-demo .m58-bars i{animation:m58-bounce 900ms ease-in-out infinite}
.mo-stage.is-demo .m58-bars i:nth-child(2){animation-delay:120ms}
.mo-stage.is-demo .m58-bars i:nth-child(3){animation-delay:240ms}
.mo-stage.is-demo .m58-bars i:nth-child(4){animation-delay:360ms}""",
    },
    {
        "id": "shimmer-text", "num": "59", "cat": "loading", "name": "Shimmer Text",
        "dur": "1300ms", "ease": "linear",
        "metric": "background-position 200% → -200%",
        "demo": "loop",
        "d": {
            "ko": "로딩 문구 위로 밝은 빛이 왼쪽에서 오른쪽으로 지나가는 그라디언트 텍스트.",
            "en": "A loading label with a bright gradient sweeping through the letters.",
            "ja": "読み込み中の文言を明るい光が左から右へ流れるグラデーションテキスト。",
            "zh": "加载文字上有一道明亮渐变从左向右扫过。",
        },
        "html": '<div class="m59-text" role="status" aria-label="Loading">Loading…</div>',
        "css": """.m59-text{font:800 24px/1.2 Inter,system-ui,sans-serif;background:linear-gradient(90deg,#334155 30%,#e2e8f0 50%,#334155 70%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:m59-shimmer 1300ms linear infinite}
@keyframes m59-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}""",
        "pv": """.mo-stage .m59-text{animation:none}
.mo-stage.is-demo .m59-text{animation:m59-shimmer 1300ms linear infinite}""",
    },
    {
        "id": "typing-dots", "num": "60", "cat": "loading", "name": "Typing Dots",
        "dur": "1200ms", "ease": "ease-in-out",
        "metric": "translateY 0 → -6px · stagger 160ms",
        "demo": "loop",
        "d": {
            "ko": "채팅 입력 중을 알리는 세 점이 차례로 튀어 오르며 맥동하는 말풍선.",
            "en": "Three chat typing dots bounce up in turn inside a message bubble.",
            "ja": "チャット入力中を示す3つの点が順に跳ねるメッセージバブル。",
            "zh": "聊天气泡里三个表示正在输入的圆点依次弹起。",
        },
        "html": '<div class="m60-dots" role="status" aria-label="Typing"><i></i><i></i><i></i></div>',
        "css": """.m60-dots{display:inline-flex;align-items:center;gap:6px;padding:11px 15px;border:1px solid #2b3447;border-radius:999px;background:#1a2233}
.m60-dots i{display:block;width:7px;height:7px;border-radius:50%;background:#94a3b8;animation:m60-dot 1200ms ease-in-out infinite}
.m60-dots i:nth-child(2){animation-delay:160ms}
.m60-dots i:nth-child(3){animation-delay:320ms}
@keyframes m60-dot{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-6px);opacity:1}}""",
        "pv": """.mo-stage .m60-dots i{animation:none}
.mo-stage.is-demo .m60-dots i{animation:m60-dot 1200ms ease-in-out infinite}
.mo-stage.is-demo .m60-dots i:nth-child(2){animation-delay:160ms}
.mo-stage.is-demo .m60-dots i:nth-child(3){animation-delay:320ms}""",
    },
    {
        "id": "error-shake", "num": "61", "cat": "loading", "name": "Error Shake",
        "dur": "420ms", "ease": "cubic-bezier(.36,.07,.19,.97)",
        "metric": "translateX ±5px · 3 cycles",
        "demo": "cycle", "demo_ms": 700,
        "d": {
            "ko": "잘못된 입력을 알리기 위해 필드가 좌우로 세 번 빠르게 흔들리는 에러 피드백.",
            "en": "An invalid field shakes left and right three times to signal an error.",
            "ja": "入力エラーを知らせるため、フィールドが左右に3回素早く揺れるフィードバック。",
            "zh": "对无效输入进行左右快速抖动三次的错误反馈。",
        },
        "html": '<div class="m61-field" role="alert"><span aria-hidden="true">!</span><span>Enter a valid email</span></div>',
        "css": """.m61-field{display:inline-flex;align-items:center;gap:8px;padding:11px 14px;border:1.5px solid #ef4444;border-radius:10px;background:#1c1215;color:#fecaca;font:600 12.5px/1.2 Inter,system-ui,sans-serif}
.m61-field span:first-child{display:grid;place-items:center;flex:none;width:16px;height:16px;border-radius:50%;background:#ef4444;color:#fff;font:800 10px/1 Inter,system-ui,sans-serif}
.m61-field:hover{animation:m61-shake 420ms cubic-bezier(.36,.07,.19,.97)}
@keyframes m61-shake{0%,100%{transform:translateX(0)}15%,45%,75%{transform:translateX(-5px)}30%,60%,90%{transform:translateX(5px)}}""",
        "pv": """.mo-stage.is-demo .m61-field{animation:m61-shake 420ms cubic-bezier(.36,.07,.19,.97)}""",
    },
    {
        "id": "progress-fill", "num": "62", "cat": "loading", "name": "Progress Fill",
        "dur": "2200ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "scaleX 0 → 1 · holds 70%",
        "demo": "loop",
        "d": {
            "ko": "진행 바가 왼쪽에서 오른쪽으로 차오르고 끝에서 잠시 머무는 업로드 진행률 바.",
            "en": "An upload bar fills from left to right, eases out and holds near full before repeating.",
            "ja": "左から右へ満ちて端で少し止まるアップロード進行バー。",
            "zh": "进度条从左向右填满并在末端稍作停顿的上传进度条。",
        },
        "html": '<div class="m62-bar" role="progressbar" aria-label="Uploading" aria-valuemin="0" aria-valuemax="100"><i></i></div>',
        "css": """.m62-bar{width:180px;height:10px;border-radius:999px;background:#1f2937;overflow:hidden}
.m62-bar i{display:block;width:100%;height:100%;border-radius:inherit;background:linear-gradient(90deg,#34d399,#22d3ee);transform-origin:left center;animation:m62-fill 2200ms cubic-bezier(.22,1,.36,1) infinite}
@keyframes m62-fill{0%{transform:scaleX(0)}70%,100%{transform:scaleX(1)}}""",
        "pv": """.mo-stage .m62-bar i{animation:none}
.mo-stage.is-demo .m62-bar i{animation:m62-fill 2200ms cubic-bezier(.22,1,.36,1) infinite}""",
    },
    {
        "id": "success-pop", "num": "63", "cat": "loading", "name": "Success Pop",
        "dur": "700ms", "ease": "cubic-bezier(.34,1.56,.64,1)",
        "metric": "scale .3 → 1 · ring → 1.4",
        "demo": "cycle", "demo_ms": 1300,
        "d": {
            "ko": "완료 배지가 스프링처럼 튀어나오며 바깥 링이 퍼져나가는 성공 피드백.",
            "en": "A success badge pops in with a spring while an outer ring expands and fades.",
            "ja": "完了バッジがバネのように弾み、外側のリングが広がって消える成功フィードバック。",
            "zh": "完成徽章弹性弹出，外圈光环扩散淡出的成功反馈。",
        },
        "html": '<div class="m63-badge" role="img" aria-label="Saved"><span aria-hidden="true">✓</span></div>',
        "css": """.m63-badge{position:relative;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:#22c55e;color:#052e16;font:800 24px/1 Inter,system-ui,sans-serif;animation:m63-pop 700ms cubic-bezier(.34,1.56,.64,1) both}
.m63-badge:after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid #22c55e;animation:m63-ring 700ms cubic-bezier(.22,1,.36,1) both}
@keyframes m63-pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}
@keyframes m63-ring{from{opacity:.9;transform:scale(.6)}to{opacity:0;transform:scale(1.4)}}""",
        "pv": """.mo-stage .m63-badge,.mo-stage .m63-badge:after{animation:none}
.mo-stage.is-demo .m63-badge{animation:m63-pop 700ms cubic-bezier(.34,1.56,.64,1) both}
.mo-stage.is-demo .m63-badge:after{animation:m63-ring 700ms cubic-bezier(.22,1,.36,1) both}""",
    },
    # ── UI & Navigation (64–69) ───────────────────────────────────────────────
    {
        "id": "dropdown-open", "num": "64", "cat": "nav", "name": "Dropdown Open",
        "dur": "260ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "scaleY .85 → 1 · translateY -6px → 0 · stagger 40ms",
        "demo": "cycle", "demo_ms": 1200,
        "d": {
            "ko": "호버하면 드롭다운 메뉴가 위쪽 스위치에서 펼쳐지고 항목이 차례로 나타나는 메뉴.",
            "en": "A dropdown unfolds from its top edge while its items appear one after another.",
            "ja": "ホバーでドロップダウンが上端から開き、項目が順に現れるメニュー。",
            "zh": "悬停时下拉菜单从上边缘展开，各项依次出现的菜单。",
        },
        "html": '<div class="m64-dd" tabindex="0"><span class="m64-trigger">File ▾</span><div class="m64-menu"><i>New file</i><i>Open…</i><i>Save as</i></div></div>',
        "css": """.m64-dd{position:relative;width:150px;font:600 12px/1 Inter,system-ui,sans-serif;color:#e2e8f0}
.m64-trigger{display:inline-flex;align-items:center;gap:5px;padding:8px 12px;border:1px solid #334155;border-radius:9px;background:#1e293b}
.m64-menu{position:absolute;left:0;top:calc(100% + 6px);width:150px;padding:5px;border:1px solid #334155;border-radius:10px;background:#172033;box-shadow:0 16px 28px -14px #000;transform-origin:top left;transform:scaleY(.85) translateY(-6px);opacity:0;pointer-events:none;transition:transform 260ms cubic-bezier(.22,1,.36,1),opacity 260ms cubic-bezier(.22,1,.36,1)}
.m64-menu i{display:block;padding:7px 9px;border-radius:6px;font-style:normal;color:#cbd5e1;opacity:0;transform:translateY(-4px);transition:transform 240ms cubic-bezier(.22,1,.36,1),opacity 240ms cubic-bezier(.22,1,.36,1)}
.m64-menu i:nth-child(2){transition-delay:40ms}
.m64-menu i:nth-child(3){transition-delay:80ms}
.m64-dd:hover .m64-menu,.m64-dd:focus-within .m64-menu{opacity:1;transform:none;pointer-events:auto}
.m64-dd:hover .m64-menu i,.m64-dd:focus-within .m64-menu i{opacity:1;transform:none}""",
        "pv": """.mo-stage.is-demo .m64-menu{opacity:1;transform:none;pointer-events:auto}
.mo-stage.is-demo .m64-menu i{opacity:1;transform:none}""",
    },
    {
        "id": "burger-morph", "num": "65", "cat": "nav", "name": "Burger Morph",
        "dur": "320ms", "ease": "cubic-bezier(.65,0,.35,1)",
        "metric": "translateY ±7px · rotate ±45deg",
        "demo": "cycle", "demo_ms": 1000,
        "d": {
            "ko": "호버하면 햄버거 메뉴의 세 줄이 X자로 모이며 닫기 버튼으로 변하는 토글.",
            "en": "A hamburger toggle whose three bars fold into an X on hover.",
            "ja": "ホバーで3本線がX字に折れ、閉じるボタンへ変わるハンバーガートグル。",
            "zh": "悬停时三条线折成 X 形的汉堡菜单开关。",
        },
        "html": '<button class="m65-burger" type="button" aria-label="Menu"><i></i><i></i><i></i></button>',
        "css": """.m65-burger{display:flex;flex-direction:column;justify-content:center;gap:5px;width:46px;height:46px;padding:11px;border:1px solid #334155;border-radius:12px;background:#1e293b;cursor:pointer}
.m65-burger i{display:block;height:2px;border-radius:2px;background:#e2e8f0;transition:transform 320ms cubic-bezier(.65,0,.35,1),opacity 220ms cubic-bezier(.65,0,.35,1)}
.m65-burger:hover i:nth-child(1){transform:translateY(7px) rotate(45deg)}
.m65-burger:hover i:nth-child(2){opacity:0}
.m65-burger:hover i:nth-child(3){transform:translateY(-7px) rotate(-45deg)}
.m65-burger:focus-visible{outline:2px solid #93c5fd;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m65-burger i:nth-child(1){transform:translateY(7px) rotate(45deg)}
.mo-stage.is-demo .m65-burger i:nth-child(2){opacity:0}
.mo-stage.is-demo .m65-burger i:nth-child(3){transform:translateY(-7px) rotate(-45deg)}""",
    },
    {
        "id": "reading-progress", "num": "66", "cat": "nav", "name": "Reading Progress",
        "dur": "2600ms", "ease": "linear",
        "metric": "scaleX 0 → 1 · holds 85%",
        "demo": "loop",
        "d": {
            "ko": "글을 읽는 속도처럼 상단 진행 바가 끝까지 차오르는 페이지 리딩 인디케이터.",
            "en": "A slim top progress bar that fills steadily like reading progress through a page.",
            "ja": "読書の進み具合のように上端のバーが一定速度で伸びるリーディング表示。",
            "zh": "像阅读进度一样匀速填满的顶部细进度条。",
        },
        "html": '<div class="m66-wrap"><div class="m66-bar" role="progressbar" aria-label="Reading progress" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="m66-lines"><b></b><b></b><b></b></div></div>',
        "css": """.m66-wrap{width:190px}
.m66-bar{height:4px;border-radius:2px;background:#1f2937;overflow:hidden}
.m66-bar i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#6366f1,#22d3ee);transform-origin:left center;animation:m66-prog 2600ms linear infinite}
.m66-lines{display:flex;flex-direction:column;gap:6px;margin-top:12px}
.m66-lines b{display:block;height:7px;border-radius:4px;background:#1f2937}
.m66-lines b:nth-child(2){width:82%}
.m66-lines b:nth-child(3){width:58%}
@keyframes m66-prog{0%{transform:scaleX(0)}85%,100%{transform:scaleX(1)}}""",
        "pv": """.mo-stage .m66-bar i{animation:none}
.mo-stage.is-demo .m66-bar i{animation:m66-prog 2600ms linear infinite}""",
    },
    {
        "id": "bottom-sheet", "num": "67", "cat": "nav", "name": "Bottom Sheet",
        "dur": "420ms", "ease": "cubic-bezier(.32,.72,0,1)",
        "metric": "translateY 62% → 0",
        "demo": "cycle", "demo_ms": 1100,
        "d": {
            "ko": "호버하면 화면 아래에 숨어 있던 바텀 시트가 핸들을 따라 위로 끌려 올라오는 시트.",
            "en": "A mobile bottom sheet peeks up and slides fully into view on hover.",
            "ja": "ホバーで画面下に隠れていたボトムシートが上へ引き上げられて現れる。",
            "zh": "悬停时隐藏在底部的面板沿把手向上滑动展开。",
        },
        "html": '<div class="m67-sheet" tabindex="0"><div class="m67-ghost"><i></i><i></i><i></i></div><div class="m67-sheet-b"><span class="m67-handle"></span><b>Filters</b></div></div>',
        "css": """.m67-sheet{position:relative;width:190px;height:104px;border:1px solid #1e293b;border-radius:14px;overflow:hidden;background:#0f172a}
.m67-ghost{position:absolute;inset:12px 14px;display:flex;flex-direction:column;gap:7px}
.m67-ghost i{display:block;height:8px;border-radius:4px;background:#1e293b}
.m67-ghost i:nth-child(2){width:72%}
.m67-ghost i:nth-child(3){width:46%}
.m67-sheet-b{position:absolute;left:0;right:0;bottom:0;padding:8px 12px 12px;border-radius:14px 14px 0 0;border-top:1px solid #334155;background:#1e293b;transform:translateY(62%);transition:transform 420ms cubic-bezier(.32,.72,0,1)}
.m67-handle{display:block;width:34px;height:4px;margin:0 auto 8px;border-radius:2px;background:#475569}
.m67-sheet-b b{display:block;font:700 11.5px/1 Inter,system-ui,sans-serif;color:#e2e8f0}
.m67-sheet:hover .m67-sheet-b{transform:translateY(0)}""",
        "pv": """.mo-stage.is-demo .m67-sheet-b{transform:translateY(0)}""",
    },
    {
        "id": "fab-expand", "num": "68", "cat": "nav", "name": "FAB Expand",
        "dur": "380ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "max-width 0 → 96px · opacity 0 → 1",
        "demo": "cycle", "demo_ms": 1150,
        "d": {
            "ko": "호버하면 원형 플로팅 버튼이 라벨을 밀어내듯 가로로 늘어나 알약 모양이 되는 FAB.",
            "en": "A floating action button stretches sideways to reveal its label on hover.",
            "ja": "ホバーでフローティングボタンがラベルを押し出して横に伸びるFAB。",
            "zh": "悬停时悬浮按钮向两侧伸展，露出文字的 FAB。",
        },
        "html": '<button class="m68-fab" type="button"><i aria-hidden="true">✎</i><span>New message</span></button>',
        "css": """.m68-fab{display:inline-flex;align-items:center;justify-content:center;height:46px;padding:0 15px;border:0;border-radius:999px;background:#6366f1;color:#fff;font:700 13px/1 Inter,system-ui,sans-serif;cursor:pointer;overflow:hidden;box-shadow:0 12px 24px -10px #6366f1}
.m68-fab i{font-style:normal;font-size:17px;line-height:1}
.m68-fab span{display:block;max-width:0;opacity:0;overflow:hidden;white-space:nowrap;transition:max-width 380ms cubic-bezier(.22,1,.36,1),opacity 300ms cubic-bezier(.22,1,.36,1),margin-left 380ms cubic-bezier(.22,1,.36,1)}
.m68-fab:hover span,.m68-fab:focus-visible span{max-width:96px;opacity:1;margin-left:8px}
.m68-fab:focus-visible{outline:2px solid #c7d2fe;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m68-fab span{max-width:96px;opacity:1;margin-left:8px}""",
    },
    {
        "id": "bell-ring", "num": "69", "cat": "nav", "name": "Bell Ring",
        "dur": "600ms", "ease": "ease-in-out",
        "metric": "rotate ±12deg · badge scale 1.25",
        "demo": "cycle", "demo_ms": 800,
        "d": {
            "ko": "호버하면 알림 벨이 좌우로 흔들리며 빨간 배지가 맥동하는 알림 버튼.",
            "en": "A notification bell swings left and right on hover while its red badge pulses.",
            "ja": "ホバーで通知ベルが左右に揺れ、赤いバッジが脈打つ通知ボタン。",
            "zh": "悬停时通知铃左右摇摆，红色角标同时脉动的通知按钮。",
        },
        "html": '<div class="m69-bell" tabindex="0" aria-label="Notifications"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg><i>3</i></div>',
        "css": """.m69-bell{position:relative;display:grid;place-items:center;width:48px;height:48px;border:1px solid #2b3447;border-radius:14px;background:#1a2133;color:#e2e8f0;cursor:pointer}
.m69-bell i{position:absolute;top:-5px;right:-5px;display:grid;place-items:center;min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:#ef4444;color:#fff;font:800 10px/1 Inter,system-ui,sans-serif;font-style:normal;animation:m69-badge 1200ms ease-in-out infinite}
.m69-bell:hover{animation:m69-ring 600ms ease-in-out}
@keyframes m69-ring{0%,100%{transform:rotate(0)}20%{transform:rotate(12deg)}40%{transform:rotate(-10deg)}60%{transform:rotate(6deg)}80%{transform:rotate(-4deg)}}
@keyframes m69-badge{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}""",
        "pv": """.mo-stage .m69-bell,.mo-stage .m69-bell i{animation:none}
.mo-stage.is-demo .m69-bell{animation:m69-ring 600ms ease-in-out}
.mo-stage.is-demo .m69-bell i{animation:m69-badge 1200ms ease-in-out infinite}""",
    },
    # ── Ambient & Hero (70) ───────────────────────────────────────────────────
    {
        "id": "halo-sweep", "num": "70", "cat": "ambient", "name": "Halo Sweep",
        "dur": "3600ms", "ease": "linear",
        "metric": "rotate 0 → 360deg · conic 70% → 100%",
        "demo": "loop",
        "d": {
            "ko": "카드 테두리를 따라 보랏빛과 청록빛 후광이 천천히 한 바퀴 도는 히어로 카드 배경.",
            "en": "A violet-and-cyan halo orbits slowly around the rim of a dark hero card.",
            "ja": "カードの縁を紫とシアンの後光がゆっくり一周するヒーローカード背景。",
            "zh": "紫青双色光环沿深色卡片边缘缓慢环绕一圈的首屏背景。",
        },
        "html": '<div class="m70-halo" aria-hidden="true"><b>Halo</b></div>',
        "css": """.m70-halo{position:relative;display:grid;place-items:center;width:176px;height:104px;border-radius:14px;overflow:hidden;background:#05070d}
.m70-halo:before{content:"";position:absolute;inset:-40%;background:conic-gradient(from 0deg,transparent 0 70%,#818cf8 86%,#67e8f9 96%,transparent 100%);animation:m70-spin 3600ms linear infinite}
.m70-halo:after{content:"";position:absolute;inset:2px;border-radius:12px;background:#0a0d16}
.m70-halo b{position:relative;z-index:1;color:#c7d2fe;font:800 17px/1 Inter,system-ui,sans-serif;letter-spacing:-.02em}
@keyframes m70-spin{to{transform:rotate(360deg)}}""",
        "pv": """.mo-stage .m70-halo:before{animation:none}
.mo-stage.is-demo .m70-halo:before{animation:m70-spin 3600ms linear infinite}""",
    },
]
