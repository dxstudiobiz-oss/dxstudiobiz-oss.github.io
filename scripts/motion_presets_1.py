# UI Motion presets 01–22 (Button & Hover, Card & Surface, Text & Numbers).
# Original DX STUDIO CSS. Each preset: html (preview markup), css (copy-ready snippet),
# pv (preview-only rules that gate the demo behind .mo-stage.is-demo).

PRESETS_1 = [
    # ── Button & Hover ────────────────────────────────────────────────────────
    {
        "id": "magnetic-press", "num": "01", "cat": "button", "name": "Magnetic Press",
        "dur": "320ms", "ease": "cubic-bezier(.34,1.56,.64,1)",
        "metric": "translateY -4px · scale .94",
        "demo": "cycle", "demo_ms": 900,
        "d": {
            "ko": "누르면 쏙 들어가고 손을 떼면 스프링처럼 되돌아오는 자석 버튼.",
            "en": "A magnetic button that lifts on hover and snaps in with a spring on press.",
            "ja": "ホバーで浮き上がり、押すとバネのように沈み込むマグネットボタン。",
            "zh": "悬停时轻轻浮起，按下时像弹簧一样压入的自吸按钮。",
        },
        "html": '<button class="m01-btn" type="button">Start free</button>',
        "css": """.m01-btn{
  padding:12px 24px;border:0;border-radius:12px;background:#6d5efc;color:#fff;
  font:700 15px/1 Inter,system-ui,sans-serif;letter-spacing:-.01em;cursor:pointer;
  box-shadow:0 8px 18px -8px #6d5efcaa;
  transition:transform 320ms cubic-bezier(.34,1.56,.64,1),box-shadow 320ms cubic-bezier(.34,1.56,.64,1);
}
.m01-btn:hover{transform:translateY(-4px);box-shadow:0 16px 26px -10px #6d5efccc}
.m01-btn:active{transform:translateY(0) scale(.94);box-shadow:0 4px 10px -6px #6d5efcaa}
.m01-btn:focus-visible{outline:2px solid #c4bcff;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m01-btn{animation:m01-demo 760ms cubic-bezier(.34,1.56,.64,1)}
@keyframes m01-demo{0%{transform:translateY(0) scale(1)}35%{transform:translateY(-4px) scale(1.03);box-shadow:0 16px 26px -10px #6d5efccc}70%{transform:translateY(0) scale(.94)}100%{transform:translateY(0) scale(1)}}""",
    },
    {
        "id": "shimmer-sweep", "num": "02", "cat": "button", "name": "Shimmer Sweep",
        "dur": "900ms", "ease": "cubic-bezier(.4,0,.2,1)",
        "metric": "translateX -120% → 120%",
        "demo": "cycle", "demo_ms": 1050,
        "d": {
            "ko": "버튼 위로 한 줄기 빛이 왼쪽에서 오른쪽으로 쓸고 지나가는 호버 효과.",
            "en": "A single band of light sweeps left to right across the button on hover.",
            "ja": "ホバーでボタンの上を一筋の光が左から右へ流れていく。",
            "zh": "悬停时一束光从按钮左侧扫向右侧。",
        },
        "html": '<button class="m02-btn" type="button">Early access</button>',
        "css": """.m02-btn{position:relative;overflow:hidden;padding:12px 24px;border:0;border-radius:12px;background:#171a21;color:#fff;font:700 15px/1 Inter,system-ui,sans-serif;cursor:pointer}
.m02-btn:after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 32%,#ffffff8c 50%,transparent 68%);transform:translateX(-120%);transition:transform 900ms cubic-bezier(.4,0,.2,1);pointer-events:none}
.m02-btn:hover:after{transform:translateX(120%)}
.m02-btn:focus-visible{outline:2px solid #9ca3af;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m02-btn:after{animation:m02-demo 900ms cubic-bezier(.4,0,.2,1)}
@keyframes m02-demo{from{transform:translateX(-120%)}to{transform:translateX(120%)}}""",
    },
    {
        "id": "border-trace", "num": "03", "cat": "button", "name": "Border Trace",
        "dur": "1400ms", "ease": "linear",
        "metric": "conic 0deg → 360deg",
        "demo": "loop",
        "d": {
            "ko": "테두리를 따라 빛이 한 바퀴 도는 그라디언트 보더.",
            "en": "A light gradient runs one full lap around the button border.",
            "ja": "ボタンの縁を光のグラデーションが一周する。",
            "zh": "一束渐变光沿按钮边框环绕一圈。",
        },
        "html": '<button class="m03-btn" type="button">Trace border</button>',
        "css": """@property --m03-a{syntax:"<angle>";inherits:false;initial-value:0deg}
.m03-btn{position:relative;padding:12px 24px;border:0;border-radius:12px;background:#141822;color:#e8edf7;font:700 15px/1 Inter,system-ui,sans-serif;cursor:pointer}
.m03-btn:before{content:"";position:absolute;inset:-1px;border-radius:inherit;padding:1.5px;background:conic-gradient(from var(--m03-a),transparent 0 68%,#63e6ff 84%,#8b7cff 94%,transparent 100%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .2s;pointer-events:none}
.m03-btn:hover:before{opacity:1;animation:m03-trace 1400ms linear infinite}
@keyframes m03-trace{to{--m03-a:360deg}}
.m03-btn:focus-visible{outline:2px solid #67e8f9;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m03-btn:before{opacity:1;animation:m03-trace 1400ms linear infinite}""",
    },
    {
        "id": "elastic-pop", "num": "04", "cat": "button", "name": "Elastic Pop",
        "dur": "520ms", "ease": "cubic-bezier(.3,1.8,.5,1)",
        "metric": "scale 1 → 1.14 → 1",
        "demo": "cycle", "demo_ms": 780,
        "d": {
            "ko": "호버하면 젤리처럼 늘었다 줄며 원래 크기로 돌아오는 버튼.",
            "en": "A jelly-like pop that stretches past its size and settles back on hover.",
            "ja": "ホバーでゼリーのように伸び縮みして元の大きさに戻る。",
            "zh": "悬停时像果冻一样弹开又收回的按钮。",
        },
        "html": '<button class="m04-btn" type="button">Pop me</button>',
        "css": """.m04-btn{padding:12px 24px;border:0;border-radius:999px;background:#ff5d8f;color:#fff;font:700 15px/1 Inter,system-ui,sans-serif;cursor:pointer}
.m04-btn:hover{animation:m04-pop 520ms cubic-bezier(.3,1.8,.5,1)}
@keyframes m04-pop{0%{transform:scale(1)}35%{transform:scale(1.14,.9)}70%{transform:scale(.96,1.07)}100%{transform:scale(1)}}
.m04-btn:focus-visible{outline:2px solid #ffb3c9;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m04-btn{animation:m04-pop 520ms cubic-bezier(.3,1.8,.5,1)}""",
    },
    {
        "id": "liquid-fill", "num": "05", "cat": "button", "name": "Liquid Fill",
        "dur": "480ms", "ease": "cubic-bezier(.65,0,.35,1)",
        "metric": "translateY 100% → 38%",
        "demo": "cycle", "demo_ms": 820,
        "d": {
            "ko": "아래에서 액체가 차오르듯 배경이 밀려올라오는 버튼.",
            "en": "Liquid rises from the bottom and fills the button on hover.",
            "ja": "ホバーで下から液体がせり上がるように背景が満ちる。",
            "zh": "悬停时液体从底部涌起填满按钮。",
        },
        "html": '<button class="m05-btn" type="button">Fill up</button>',
        "css": """.m05-btn{position:relative;z-index:0;overflow:hidden;padding:12px 24px;border:1px solid #38bdf8;border-radius:12px;background:transparent;color:#bae6fd;font:700 15px/1 Inter,system-ui,sans-serif;cursor:pointer;transition:color 300ms ease}
.m05-btn:before{content:"";position:absolute;z-index:-1;left:-10%;right:-10%;bottom:0;height:220%;border-radius:50% 50% 0 0;background:linear-gradient(180deg,#38bdf8,#2563eb);transform:translateY(100%) rotate(-3deg);transition:transform 480ms cubic-bezier(.65,0,.35,1)}
.m05-btn:hover{color:#fff}
.m05-btn:hover:before{transform:translateY(38%) rotate(-3deg)}
.m05-btn:focus-visible{outline:2px solid #7dd3fc;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m05-btn{color:#fff}
.mo-stage.is-demo .m05-btn:before{transform:translateY(38%) rotate(-3deg)}""",
    },
    {
        "id": "dual-split", "num": "06", "cat": "button", "name": "Dual Split",
        "dur": "420ms", "ease": "cubic-bezier(.76,0,.24,1)",
        "metric": "translateX ±101% → 0",
        "demo": "cycle", "demo_ms": 780,
        "d": {
            "ko": "좌우 두 조각이 양쪽에서 안쪽으로 닫히며 배경을 채우는 버튼.",
            "en": "Two halves slide in from both sides and close the button background.",
            "ja": "左右二つの半身が両側から閉じて背景を満たす。",
            "zh": "左右两半从两侧向中间合拢填满按钮。",
        },
        "html": '<button class="m06-btn" type="button">Split fill</button>',
        "css": """.m06-btn{position:relative;z-index:0;overflow:hidden;padding:12px 24px;border:1px solid #f97316;border-radius:12px;background:#141822;color:#ffedd5;font:700 15px/1 Inter,system-ui,sans-serif;cursor:pointer}
.m06-btn:before,.m06-btn:after{content:"";position:absolute;z-index:-1;top:0;bottom:0;width:50%;background:#f97316;transition:transform 420ms cubic-bezier(.76,0,.24,1)}
.m06-btn:before{left:0;transform:translateX(-101%)}
.m06-btn:after{right:0;transform:translateX(101%)}
.m06-btn:hover{color:#1b1105}
.m06-btn:hover:before,.m06-btn:hover:after{transform:translateX(0)}
.m06-btn:focus-visible{outline:2px solid #fdba74;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m06-btn{color:#1b1105}
.mo-stage.is-demo .m06-btn:before,.mo-stage.is-demo .m06-btn:after{transform:translateX(0)}""",
    },
    {
        "id": "glow-pulse", "num": "07", "cat": "button", "name": "Glow Pulse",
        "dur": "1600ms", "ease": "ease-in-out",
        "metric": "box-shadow 0 → 26px",
        "demo": "loop",
        "d": {
            "ko": "호버하면 네온 빛이 호흡하듯 고동치는 버튼.",
            "en": "A neon glow breathes in and out while the button is hovered.",
            "ja": "ホバーでネオンの光が呼吸するように脈打つ。",
            "zh": "悬停时霓虹光像呼吸一样明暗脉动。",
        },
        "html": '<button class="m07-btn" type="button">Glow pulse</button>',
        "css": """.m07-btn{padding:12px 24px;border:1px solid #22d3ee;border-radius:12px;background:#07161b;color:#67e8f9;font:700 15px/1 Inter,system-ui,sans-serif;cursor:pointer}
.m07-btn:hover{animation:m07-pulse 1600ms ease-in-out infinite}
@keyframes m07-pulse{0%,100%{box-shadow:0 0 0 0 #22d3ee00,inset 0 0 0 #22d3ee00}50%{box-shadow:0 0 26px 4px #22d3ee66,inset 0 0 14px #22d3ee33}}
.m07-btn:focus-visible{outline:2px solid #67e8f9;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m07-btn{animation:m07-pulse 1600ms ease-in-out infinite}""",
    },
    {
        "id": "ripple-bloom", "num": "08", "cat": "button", "name": "Ripple Bloom",
        "dur": "640ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "scale 12px → 264px",
        "demo": "cycle", "demo_ms": 800,
        "d": {
            "ko": "누른 지점에서 물결이 퍼지듯 동심원이 번지는 버튼.",
            "en": "A ripple blooms outward from the centre of the button.",
            "ja": "押した点から波紋が広がるように円が広がる。",
            "zh": "点击处像水波一样扩散出同心圆。",
        },
        "html": '<button class="m08-btn" type="button">Ripple</button>',
        "css": """.m08-btn{position:relative;padding:12px 24px;border:1px solid #a78bfa;border-radius:12px;background:#17132a;color:#ede9fe;font:700 15px/1 Inter,system-ui,sans-serif;cursor:pointer}
.m08-btn:after{content:"";position:absolute;left:50%;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#a78bfa;opacity:0;pointer-events:none}
.m08-btn:hover:after{animation:m08-ripple 640ms cubic-bezier(.22,1,.36,1)}
@keyframes m08-ripple{0%{transform:scale(0);opacity:.65}100%{transform:scale(22);opacity:0}}
.m08-btn:focus-visible{outline:2px solid #c4b5fd;outline-offset:3px}""",
        "pv": """.mo-stage.is-demo .m08-btn:after{animation:m08-ripple 640ms cubic-bezier(.22,1,.36,1)}""",
    },
    # ── Card & Surface ────────────────────────────────────────────────────────
    {
        "id": "3d-tilt-glare", "num": "09", "cat": "card", "name": "3D Tilt Glare",
        "dur": "500ms", "ease": "cubic-bezier(.2,.8,.2,1)",
        "metric": "rotateX 8deg · rotateY 10deg",
        "demo": "cycle", "demo_ms": 1150,
        "d": {
            "ko": "마우스를 따라 카드가 3D로 기울고 빛 반사가 미끄러지는 카드.",
            "en": "The card tilts in 3D and a light glare slides across its surface.",
            "ja": "カードが3Dで傾き、光の反射が表面を滑る。",
            "zh": "卡片随悬停做 3D 倾斜，表面滑过一道反光。",
        },
        "html": '<div class="m09-wrap"><div class="m09-card"><b>Pro plan</b><span>$12 / mo · cancel anytime</span></div></div>',
        "css": """.m09-wrap{perspective:600px}
.m09-card{position:relative;overflow:hidden;width:176px;padding:16px 18px;border:1px solid #343b50;border-radius:14px;background:linear-gradient(145deg,#252b3c,#141824);color:#eef1f8;box-shadow:0 18px 30px -20px #000;transform-style:preserve-3d;transition:transform 500ms cubic-bezier(.2,.8,.2,1)}
.m09-card b{display:block;font:700 15px/1.2 Inter,system-ui,sans-serif}
.m09-card span{display:block;margin-top:4px;font:600 11.5px/1.35 Inter,system-ui,sans-serif;color:#94a3b8}
.m09-card:after{content:"";position:absolute;inset:0;background:radial-gradient(120px circle at 72% 18%,#ffffff45,transparent 62%);opacity:0;transition:opacity 500ms}
.m09-wrap:hover .m09-card{transform:rotateX(8deg) rotateY(-10deg) scale(1.04)}
.m09-wrap:hover .m09-card:after{opacity:1}""",
        "pv": """.mo-stage.is-demo .m09-card{transform:rotateX(8deg) rotateY(10deg) scale(1.04)}
.mo-stage.is-demo .m09-card:after{opacity:1}""",
    },
    {
        "id": "spotlight-border", "num": "10", "cat": "card", "name": "Spotlight Border",
        "dur": "700ms", "ease": "cubic-bezier(.4,0,.2,1)",
        "metric": "background-position 100% → 0",
        "demo": "loop",
        "d": {
            "ko": "테두리 위로 무대 조명이 훑고 지나가며 카드를 밝히는 효과.",
            "en": "A stage-light gradient sweeps around the card border in a loop.",
            "ja": "カードの縁をスポットライトのような光が繰り返し走る。",
            "zh": "一道聚光灯般的渐变光沿卡片边框循环扫过。",
        },
        "html": '<div class="m10-card"><b>Spotlight</b><span>Border sweep on hover</span></div>',
        "css": """.m10-card{position:relative;width:190px;padding:16px 18px;border-radius:14px;background:#12151d;color:#e8eaf2;overflow:hidden}
.m10-card b{display:block;font:700 14px/1.2 Inter,system-ui,sans-serif}
.m10-card span{display:block;margin-top:4px;font:500 11px/1.35 Inter,system-ui,sans-serif;color:#94a3b8}
.m10-card:before{content:"";position:absolute;inset:0;padding:1.5px;border-radius:inherit;background:linear-gradient(115deg,transparent 34%,#7dd3fc 48%,#c084fc 55%,transparent 66%);background-size:250% 100%;background-position:100% 0;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .25s;pointer-events:none}
.m10-card:hover:before{opacity:1;animation:m10-spot 700ms cubic-bezier(.4,0,.2,1) infinite}
@keyframes m10-spot{from{background-position:100% 0}to{background-position:0 0}}""",
        "pv": """.mo-stage.is-demo .m10-card:before{opacity:1;animation:m10-spot 700ms cubic-bezier(.4,0,.2,1) infinite}""",
    },
    {
        "id": "stacked-fan", "num": "11", "cat": "card", "name": "Stacked Fan",
        "dur": "460ms", "ease": "cubic-bezier(.34,1.3,.64,1)",
        "metric": "rotate -24deg → 24deg",
        "demo": "cycle", "demo_ms": 950,
        "d": {
            "ko": "쌓여 있던 카드가 부채처럼 한 장씩 펼쳐지는 호버 스택.",
            "en": "Stacked cards fan out like a hand of cards on hover.",
            "ja": "重なったカードがホバーで扇のように開く。",
            "zh": "叠放的卡片在悬停时像扇子一样展开。",
        },
        "html": '<div class="m11-stack"><div class="m11-card">01</div><div class="m11-card">02</div><div class="m11-card">03</div></div>',
        "css": """.m11-stack{position:relative;width:168px;height:92px}
.m11-card{position:absolute;inset:0;display:grid;place-items:center;border:1px solid #475569;border-radius:12px;background:linear-gradient(135deg,#334155,#1e293b);color:#e2e8f0;font:700 13px/1 Inter,system-ui,sans-serif;transform-origin:50% 112%;transition:transform 460ms cubic-bezier(.34,1.3,.64,1)}
.m11-card:nth-child(1){transform:rotate(-6deg) translateY(2px)}
.m11-card:nth-child(2){transform:rotate(0deg)}
.m11-card:nth-child(3){transform:rotate(6deg) translateY(2px)}
.m11-stack:hover .m11-card:nth-child(1){transform:rotate(-24deg) translate(-26px,-4px)}
.m11-stack:hover .m11-card:nth-child(2){transform:translateY(-10px)}
.m11-stack:hover .m11-card:nth-child(3){transform:rotate(24deg) translate(26px,-4px)}""",
        "pv": """.mo-stage.is-demo .m11-card:nth-child(1){transform:rotate(-24deg) translate(-26px,-4px)}
.mo-stage.is-demo .m11-card:nth-child(2){transform:translateY(-10px)}
.mo-stage.is-demo .m11-card:nth-child(3){transform:rotate(24deg) translate(26px,-4px)}""",
    },
    {
        "id": "flip-reveal", "num": "12", "cat": "card", "name": "Flip Reveal",
        "dur": "600ms", "ease": "cubic-bezier(.2,.9,.2,1.15)",
        "metric": "rotateY 0deg → 180deg",
        "demo": "cycle", "demo_ms": 950,
        "d": {
            "ko": "앞면이 뒤집히며 뒷면 정보가 드러나는 카드.",
            "en": "The front face flips over to reveal the back of the card.",
            "ja": "表面が裏返り、裏面の情報が現れるカード。",
            "zh": "卡片翻面，露出背面的信息。",
        },
        "html": '<div class="m12-flip"><div class="m12-inner"><div class="m12-face m12-front">Hover me</div><div class="m12-face m12-back">−20% off</div></div></div>',
        "css": """.m12-flip{width:168px;height:92px;perspective:700px}
.m12-inner{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform 600ms cubic-bezier(.2,.9,.2,1.15)}
.m12-flip:hover .m12-inner{transform:rotateY(180deg)}
.m12-face{position:absolute;inset:0;display:grid;place-items:center;border-radius:12px;backface-visibility:hidden;font:700 13px/1 Inter,system-ui,sans-serif}
.m12-front{border:1px solid #334155;background:#1e293b;color:#e2e8f0}
.m12-back{background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff;transform:rotateY(180deg)}""",
        "pv": """.mo-stage.is-demo .m12-inner{transform:rotateY(180deg)}""",
    },
    {
        "id": "blur-lift", "num": "13", "cat": "card", "name": "Blur Lift",
        "dur": "680ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateY 16px → 0 · blur 10px",
        "demo": "cycle", "demo_ms": 1100,
        "d": {
            "ko": "흐릿하게 떠오르며 선명해지는 콘텐츠 카드 등장.",
            "en": "Content lifts into place from a blur as the card enters.",
            "ja": "ぼかしのかかった状態からせり上がって鮮明になる登場。",
            "zh": "卡片从模糊中上浮并逐渐变清晰。",
        },
        "html": '<div class="m13-card"><span class="m13-dot"></span><div><b>Blur lift</b><span>18px → 0 · blur 10px → 0</span></div></div>',
        "css": """.m13-card{display:flex;align-items:center;gap:10px;width:200px;padding:14px 16px;border:1px solid #2a3347;border-radius:14px;background:#161b26;color:#e6ebf5;box-shadow:0 16px 30px -22px #000;animation:m13-lift 680ms cubic-bezier(.22,1,.36,1) both}
.m13-card b{display:block;font:700 13.5px/1.2 Inter,system-ui,sans-serif}
.m13-card span{display:block;margin-top:2px;font:500 10.5px/1.3 Inter,system-ui,sans-serif;color:#94a3b8}
.m13-card .m13-dot{flex:none;width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#38bdf8,#818cf8)}
@keyframes m13-lift{from{opacity:0;transform:translateY(16px);filter:blur(10px)}to{opacity:1;transform:translateY(0);filter:blur(0)}}""",
        "pv": """.mo-stage .m13-card{animation:none}
.mo-stage.is-demo .m13-card{animation:m13-lift 680ms cubic-bezier(.22,1,.36,1) both}""",
    },
    {
        "id": "bento-zoom", "num": "14", "cat": "card", "name": "Bento Zoom",
        "dur": "550ms", "ease": "cubic-bezier(.2,.7,.2,1)",
        "metric": "scale 1 → 1.08",
        "demo": "cycle", "demo_ms": 850,
        "d": {
            "ko": "벤토 그리드 타일 위로 호버하면 안쪽 콘텐츠가 살짝 당겨지며 확대되는 효과.",
            "en": "Bento tiles gently zoom their inner content on hover.",
            "ja": "ベントーグリッドのタイルにホバーすると中身が少し拡大する。",
            "zh": "悬停 Bento 网格卡片时内部内容轻微放大。",
        },
        "html": '<div class="m14-grid"><div class="m14-tile m14-a"><i></i></div><div class="m14-tile m14-b"><i></i></div><div class="m14-tile m14-c"><i></i></div></div>',
        "css": """.m14-grid{display:grid;grid-template-columns:1.35fr 1fr;grid-template-rows:1fr 1fr;gap:6px;width:186px;height:98px}
.m14-tile{position:relative;overflow:hidden;border-radius:9px;background:#1c2230}
.m14-tile i{position:absolute;inset:0;background:linear-gradient(135deg,#38bdf8,#818cf8);transition:transform 550ms cubic-bezier(.2,.7,.2,1)}
.m14-tile.m14-a{grid-row:1 / 3}
.m14-tile.m14-b i{background:linear-gradient(135deg,#f472b6,#a855f7);transition-delay:60ms}
.m14-tile.m14-c i{background:linear-gradient(135deg,#34d399,#22d3ee);transition-delay:120ms}
.m14-tile:hover i{transform:scale(1.08)}""",
        "pv": """.mo-stage.is-demo .m14-tile i{transform:scale(1.08)}""",
    },
    {
        "id": "parallax-depth", "num": "15", "cat": "card", "name": "Parallax Depth",
        "dur": "600ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "layer shift 18px · 8px",
        "demo": "cycle", "demo_ms": 1150,
        "d": {
            "ko": "호버하면 전경·배경 레이어가 서로 다른 속도로 움직여 깊이감을 만드는 카드.",
            "en": "Background and foreground layers shift at different speeds to build depth.",
            "ja": "前景と背景のレイヤーが違う速度で動き、奥行きを作る。",
            "zh": "前景与背景图层以不同速度移动，营造纵深感。",
        },
        "html": '<div class="m15-card"><i class="m15-back"></i><i class="m15-mid"></i><i class="m15-front"></i></div>',
        "css": """.m15-card{position:relative;overflow:hidden;width:186px;height:100px;border:1px solid #4338ca;border-radius:14px;background:linear-gradient(160deg,#312e81,#0f172a)}
.m15-card i{position:absolute;display:block;transition:transform 600ms cubic-bezier(.22,1,.36,1)}
.m15-back{inset:-12px;background:radial-gradient(circle at 32% 30%,#818cf8,transparent 56%)}
.m15-mid{left:16px;bottom:14px;width:64px;height:44px;border-radius:8px;background:#a5b4fc;opacity:.92}
.m15-front{right:18px;bottom:18px;width:12px;height:52px;border-radius:6px;background:#f0abfc}
.m15-card:hover .m15-back{transform:translateX(-8px) scale(1.06)}
.m15-card:hover .m15-mid{transform:translateX(-18px)}
.m15-card:hover .m15-front{transform:translateX(8px)}""",
        "pv": """.mo-stage.is-demo .m15-back{transform:translateX(-8px) scale(1.06)}
.mo-stage.is-demo .m15-mid{transform:translateX(-18px)}
.mo-stage.is-demo .m15-front{transform:translateX(8px)}""",
    },
    {
        "id": "glass-panel", "num": "16", "cat": "card", "name": "Glass Panel",
        "dur": "520ms", "ease": "cubic-bezier(.4,0,.2,1)",
        "metric": "translateY -6px · blur 12px",
        "demo": "cycle", "demo_ms": 900,
        "d": {
            "ko": "유리처럼 번지며 테두리가 밝아지는 글래스모피즘 패널.",
            "en": "A frosted glass panel lifts and its rim brightens on hover.",
            "ja": "すりガラス調のパネルが浮き上がり、縁が明るくなる。",
            "zh": "毛玻璃面板上浮，边缘渐亮。",
        },
        "html": '<div class="m16-scene"><i class="m16-orb m16-orb1"></i><i class="m16-orb m16-orb2"></i><div class="m16-panel"><b>Glass panel</b><span>blur 12px · lift -6px</span></div></div>',
        "css": """.m16-scene{position:relative;display:grid;place-items:center;width:190px;height:100px;border-radius:14px;overflow:hidden;background:linear-gradient(135deg,#1d4ed8,#7c3aed)}
.m16-orb{position:absolute;display:block;border-radius:50%}
.m16-orb1{width:70px;height:70px;left:-10px;top:-14px;background:#22d3ee;filter:blur(6px);opacity:.8}
.m16-orb2{width:60px;height:60px;right:-8px;bottom:-14px;background:#f472b6;filter:blur(8px);opacity:.8}
.m16-panel{position:relative;padding:12px 14px;border:1px solid #ffffff3d;border-radius:12px;background:#ffffff1a;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;transition:transform 520ms cubic-bezier(.4,0,.2,1),background 520ms,border-color 520ms,box-shadow 520ms}
.m16-panel b{display:block;font:700 13px/1.2 Inter,system-ui,sans-serif}
.m16-panel span{display:block;margin-top:3px;font:500 10.5px/1.3 Inter,system-ui,sans-serif;color:#e0e7ff}
.m16-panel:hover{transform:translateY(-6px);background:#ffffff29;border-color:#ffffff80;box-shadow:0 18px 34px -16px #38bdf899}""",
        "pv": """.mo-stage.is-demo .m16-panel{transform:translateY(-6px);background:#ffffff29;border-color:#ffffff80;box-shadow:0 18px 34px -16px #38bdf899}""",
    },
    # ── Text & Numbers ────────────────────────────────────────────────────────
    {
        "id": "slot-counter", "num": "17", "cat": "text", "name": "Slot Counter",
        "dur": "1400ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateY -4em · -8em",
        "demo": "cycle", "demo_ms": 1900,
        "d": {
            "ko": "숫자가 슬롯머신처럼 위로 굴러 목표 값에 멈추는 카운터.",
            "en": "Digits roll up like a slot machine and settle on the target number.",
            "ja": "数字がスロットのように回転し、目標値で止まるカウンター。",
            "zh": "数字像老虎机一样向上滚动并停在目标值。",
        },
        "html": '<div class="m17-counter" role="img" aria-label="48"><span class="m17-reel m17-a"><span class="m17-list"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span></span></span><span class="m17-reel m17-b"><span class="m17-list"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span></span></span></div>',
        "css": """.m17-counter{display:inline-flex;font:800 34px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#fff;font-variant-numeric:tabular-nums}
.m17-reel{display:block;height:1em;overflow:hidden}
.m17-list{display:flex;flex-direction:column}
.m17-list span{display:block;height:1em;line-height:1em;text-align:center}
.m17-a .m17-list{transform:translateY(-4em)}
.m17-b .m17-list{transform:translateY(-8em)}
.m17-counter:hover .m17-a .m17-list{animation:m17-roll-a 1400ms cubic-bezier(.22,1,.36,1)}
.m17-counter:hover .m17-b .m17-list{animation:m17-roll-b 1400ms cubic-bezier(.22,1,.36,1) 70ms}
@keyframes m17-roll-a{from{transform:translateY(0)}to{transform:translateY(-4em)}}
@keyframes m17-roll-b{from{transform:translateY(0)}to{transform:translateY(-8em)}}""",
        "pv": """.mo-stage.is-demo .m17-a .m17-list{animation:m17-roll-a 1400ms cubic-bezier(.22,1,.36,1)}
.mo-stage.is-demo .m17-b .m17-list{animation:m17-roll-b 1400ms cubic-bezier(.22,1,.36,1) 70ms}""",
    },
    {
        "id": "kinetic-reveal", "num": "18", "cat": "text", "name": "Kinetic Reveal",
        "dur": "640ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateY 110% → 0 · stagger 70ms",
        "demo": "cycle", "demo_ms": 1100,
        "d": {
            "ko": "단어가 아래에서 차례로 튀어 오르며 제목이 조립되는 텍스트.",
            "en": "Words rise one after another from behind a mask to assemble a headline.",
            "ja": "単語が下から順に飛び出し、見出しが組み上がる。",
            "zh": "单词依次从下方升起，拼出标题。",
        },
        "html": '<div class="m18-line" role="img" aria-label="Motion in every pixel"><span class="m18-w" style="--i:0"><i>Motion</i></span> <span class="m18-w" style="--i:1"><i>in</i></span> <span class="m18-w" style="--i:2"><i>every</i></span> <span class="m18-w" style="--i:3"><i>pixel</i></span></div>',
        "css": """.m18-line{display:flex;gap:0 .28em;font:800 20px/1.15 Inter,system-ui,sans-serif;color:#f4f6fb;white-space:nowrap}
.m18-w{display:inline-block;overflow:hidden;padding-bottom:.1em;margin-bottom:-.1em}
.m18-w i{display:inline-block;font-style:normal;transform:translateY(110%);animation:m18-rise 640ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 70ms)}
@keyframes m18-rise{to{transform:translateY(0)}}""",
        "pv": """.mo-stage .m18-w i{animation:none;transform:none}
.mo-stage.is-demo .m18-w i{animation:m18-rise 640ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i) * 70ms)}""",
    },
    {
        "id": "split-mask", "num": "19", "cat": "text", "name": "Split Mask",
        "dur": "560ms", "ease": "cubic-bezier(.76,0,.24,1)",
        "metric": "clip 50% → 0 · ±14px",
        "demo": "cycle", "demo_ms": 1000,
        "d": {
            "ko": "왼쪽·오른쪽에서 글자가 각각 밀려 들어와 한 줄로 맞물리는 리빌.",
            "en": "Two masked halves slide in from opposite sides and lock into one line.",
            "ja": "左右のマスクから文字が滑り込み、一行に噛み合う。",
            "zh": "文字左右两半从两侧滑入，拼合成完整一行。",
        },
        "html": '<div class="m19-text" role="img" aria-label="Split Mask"><span class="m19-half m19-l">Split Mask</span><span class="m19-half m19-r" aria-hidden="true">Split Mask</span></div>',
        "css": """.m19-text{position:relative;height:1.25em;font:800 26px/1.25 Inter,system-ui,sans-serif;color:#fff;white-space:nowrap}
.m19-half{position:absolute;left:0;top:0;display:block}
.m19-l{clip-path:inset(0 50% 0 0);animation:m19-l 560ms cubic-bezier(.76,0,.24,1) both}
.m19-r{clip-path:inset(0 0 0 50%);animation:m19-r 560ms cubic-bezier(.76,0,.24,1) both}
@keyframes m19-l{from{transform:translateX(-14px);opacity:0}to{transform:translateX(0);opacity:1}}
@keyframes m19-r{from{transform:translateX(14px);opacity:0}to{transform:translateX(0);opacity:1}}""",
        "pv": """.mo-stage .m19-half{animation:none}
.mo-stage.is-demo .m19-l{animation:m19-l 560ms cubic-bezier(.76,0,.24,1) both}
.mo-stage.is-demo .m19-r{animation:m19-r 560ms cubic-bezier(.76,0,.24,1) both}""",
    },
    {
        "id": "wave-shimmer", "num": "20", "cat": "text", "name": "Wave Shimmer",
        "dur": "1800ms", "ease": "ease-in-out",
        "metric": "translateY -3px · stagger 60ms",
        "demo": "loop",
        "d": {
            "ko": "글자마다 물결처럼 순서대로 반짝이며 밝아지는 텍스트.",
            "en": "Each letter lifts and brightens in sequence like a wave.",
            "ja": "一文字ずつ波のように順番に浮き上がり光る。",
            "zh": "每个字母像波浪一样依次上浮发亮。",
        },
        "html": '<div class="m20-wave" role="img" aria-label="Shimmer"><span style="--i:0">S</span><span style="--i:1">h</span><span style="--i:2">i</span><span style="--i:3">m</span><span style="--i:4">m</span><span style="--i:5">e</span><span style="--i:6">r</span></div>',
        "css": """.m20-wave{display:inline-flex;font:800 26px/1.1 Inter,system-ui,sans-serif;color:#93c5fd}
.m20-wave span{display:inline-block;animation:m20-wave 1800ms ease-in-out infinite;animation-delay:calc(var(--i) * 60ms)}
@keyframes m20-wave{0%,100%{transform:translateY(0);color:#93c5fd;text-shadow:none}25%{transform:translateY(-3px);color:#fff;text-shadow:0 0 12px #93c5fd}}""",
        "pv": """.mo-stage .m20-wave span{animation:none}
.mo-stage.is-demo .m20-wave span{animation:m20-wave 1800ms ease-in-out infinite;animation-delay:calc(var(--i) * 60ms)}""",
    },
    {
        "id": "typewriter-cursor", "num": "21", "cat": "text", "name": "Typewriter Cursor",
        "dur": "2400ms", "ease": "steps(14)",
        "metric": "width 0 → 14ch · caret 800ms",
        "demo": "cycle", "demo_ms": 2700,
        "d": {
            "ko": "커서가 깜빡이며 문장이 한 글자씩 타이핑되는 헤드라인.",
            "en": "A blinking cursor types the headline one character at a time.",
            "ja": "点滅するカーソルが一文字ずつ見出しを打ち込む。",
            "zh": "闪烁的光标逐字打出标题。",
        },
        "html": '<div class="m21-type"><span class="m21-text">Hello, motion.</span></div>',
        "css": """.m21-type{font:700 21px/1.25 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#e5e7eb}
.m21-text{display:inline-block;box-sizing:content-box;overflow:hidden;white-space:nowrap;vertical-align:bottom;width:14ch;border-right:2px solid #67e8f9;animation:m21-type 2400ms steps(14) both,m21-caret 800ms step-end infinite}
@keyframes m21-type{from{width:0}to{width:14ch}}
@keyframes m21-caret{50%{border-color:transparent}}""",
        "pv": """.mo-stage .m21-text{width:14ch;animation:none}
.mo-stage.is-demo .m21-text{width:0;animation:m21-type 2400ms steps(14) both,m21-caret 800ms step-end infinite}""",
    },
    {
        "id": "gradient-flow", "num": "22", "cat": "text", "name": "Gradient Flow",
        "dur": "3200ms", "ease": "linear",
        "metric": "background-position 0% → 300%",
        "demo": "loop",
        "d": {
            "ko": "그라디언트 색이 글자 안을 따라 끊임없이 흐르는 텍스트.",
            "en": "A multicolour gradient keeps flowing through the letters.",
            "ja": "グラデーションの色が文字の中を絶えず流れる。",
            "zh": "渐变色彩不断从文字中流过。",
        },
        "html": '<div class="m22-flow">Gradient Flow</div>',
        "css": """.m22-flow{font:800 27px/1.2 Inter,system-ui,sans-serif;letter-spacing:-.02em;background:linear-gradient(90deg,#60a5fa,#c084fc,#f472b6,#60a5fa);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:m22-flow 3200ms linear infinite}
@keyframes m22-flow{from{background-position:0% 50%}to{background-position:300% 50%}}""",
        "pv": """.mo-stage .m22-flow{animation:none}
.mo-stage.is-demo .m22-flow{animation:m22-flow 3200ms linear infinite}""",
    },
]
