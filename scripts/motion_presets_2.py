# UI Motion presets 23–40 (Loading & Feedback, UI & Navigation, Ambient & Hero).
# Original DX STUDIO CSS. Each preset: html (preview markup), css (copy-ready snippet),
# pv (preview-only rules that gate the demo behind .mo-stage.is-demo).

PRESETS_2 = [
    # ── Loading & Feedback ────────────────────────────────────────────────────
    {
        "id": "morph-ring", "num": "23", "cat": "loading", "name": "Morph Ring",
        "dur": "1200ms", "ease": "cubic-bezier(.65,0,.35,1)",
        "metric": "rotate 360deg · radius 50% → 22%",
        "demo": "loop",
        "d": {
            "ko": "원이 둥근 사각형으로 바뀌며 도는 로딩 링.",
            "en": "A loading ring that rotates while morphing between a circle and a squircle.",
            "ja": "円と角丸四角の間を行き来しながら回るローディングリング。",
            "zh": "圆环在圆形与圆角方形之间变形并旋转。",
        },
        "html": '<span class="m23-ring" role="status" aria-label="Loading"></span>',
        "css": """.m23-ring{display:block;width:38px;height:38px;border:3px solid #1f2937;border-top-color:#38bdf8;border-right-color:#818cf8;border-radius:50%;animation:m23-spin 1200ms cubic-bezier(.65,0,.35,1) infinite}
@keyframes m23-spin{0%{transform:rotate(0);border-radius:50%}50%{transform:rotate(180deg);border-radius:22%}100%{transform:rotate(360deg);border-radius:50%}}""",
        "pv": """.mo-stage .m23-ring{animation:none}
.mo-stage.is-demo .m23-ring{animation:m23-spin 1200ms cubic-bezier(.65,0,.35,1) infinite}""",
    },
    {
        "id": "skeleton-wave", "num": "24", "cat": "loading", "name": "Skeleton Wave",
        "dur": "1500ms", "ease": "linear",
        "metric": "background-position 200% → -200%",
        "demo": "loop",
        "d": {
            "ko": "로딩 중인 콘텐츠 위로 밝은 물결이 지나가는 스켈레톤.",
            "en": "Skeleton placeholder bars with a bright wave sweeping across them.",
            "ja": "読み込み中のプレースホルダーを明るい波が横切る。",
            "zh": "骨架屏占位条上扫过一道明亮波纹。",
        },
        "html": '<div class="m24-skel" aria-hidden="true"><i></i><i></i><i></i></div>',
        "css": """.m24-skel{display:flex;flex-direction:column;gap:8px;width:170px}
.m24-skel i{display:block;height:10px;border-radius:6px;background:linear-gradient(90deg,#1f2937 25%,#3b475c 42%,#1f2937 58%) 0 0/220% 100%;animation:m24-wave 1500ms linear infinite}
.m24-skel i:nth-child(2){width:84%;animation-delay:120ms}
.m24-skel i:nth-child(3){width:58%;animation-delay:240ms}
@keyframes m24-wave{from{background-position:200% 0}to{background-position:-200% 0}}""",
        "pv": """.mo-stage .m24-skel i{animation:none}
.mo-stage.is-demo .m24-skel i{animation:m24-wave 1500ms linear infinite}
.mo-stage.is-demo .m24-skel i:nth-child(2){animation-delay:120ms}
.mo-stage.is-demo .m24-skel i:nth-child(3){animation-delay:240ms}""",
    },
    {
        "id": "orbit-dots", "num": "25", "cat": "loading", "name": "Orbit Dots",
        "dur": "1100ms", "ease": "linear",
        "metric": "rotate 360deg · stagger 180ms",
        "demo": "loop",
        "d": {
            "ko": "세 점이 궤도를 돌며 서로를 따라가는 로딩 인디케이터.",
            "en": "Three dots chase each other around an orbit as a loading indicator.",
            "ja": "3つの点が軌道を回りながら追いかけるローディング表示。",
            "zh": "三个圆点在轨道上互相追逐的加载指示器。",
        },
        "html": '<div class="m25-orbit" role="status" aria-label="Loading"><i></i><i></i><i></i></div>',
        "css": """.m25-orbit{position:relative;width:46px;height:46px;animation:m25-spin 1100ms linear infinite}
.m25-orbit i{position:absolute;left:50%;top:50%;display:block;width:8px;height:8px;margin:-4px;border-radius:50%;background:#60a5fa;animation:m25-pulse 550ms ease-in-out infinite alternate}
.m25-orbit i:nth-child(1){transform:rotate(0deg) translateY(-16px);animation-delay:0ms}
.m25-orbit i:nth-child(2){transform:rotate(120deg) translateY(-16px);background:#a78bfa;animation-delay:180ms}
.m25-orbit i:nth-child(3){transform:rotate(240deg) translateY(-16px);background:#f472b6;animation-delay:360ms}
@keyframes m25-spin{to{transform:rotate(360deg)}}
@keyframes m25-pulse{from{opacity:.45}to{opacity:1}}""",
        "pv": """.mo-stage .m25-orbit,.mo-stage .m25-orbit i{animation:none}
.mo-stage.is-demo .m25-orbit{animation:m25-spin 1100ms linear infinite}
.mo-stage.is-demo .m25-orbit i{animation:m25-pulse 550ms ease-in-out infinite alternate}
.mo-stage.is-demo .m25-orbit i:nth-child(2){animation-delay:180ms}
.mo-stage.is-demo .m25-orbit i:nth-child(3){animation-delay:360ms}""",
    },
    {
        "id": "elastic-bar", "num": "26", "cat": "loading", "name": "Elastic Bar",
        "dur": "1400ms", "ease": "cubic-bezier(.65,0,.35,1)",
        "metric": "scaleX .2 → 1 → .62",
        "demo": "loop",
        "d": {
            "ko": "좌우로 늘었다 줄어드는 탄성 있는 진행 바.",
            "en": "A progress bar that stretches and recoils with an elastic feel.",
            "ja": "左右に伸び縮みする弾力のある進行バー。",
            "zh": "左右伸缩、富有弹性的进度条。",
        },
        "html": '<div class="m26-track" role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100"><span class="m26-fill"></span></div>',
        "css": """.m26-track{width:170px;height:8px;border-radius:999px;background:#1f2937;overflow:hidden}
.m26-fill{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#22d3ee,#818cf8);transform-origin:left center;animation:m26-elastic 1400ms cubic-bezier(.65,0,.35,1) infinite alternate}
@keyframes m26-elastic{0%{transform:scaleX(.2)}55%{transform:scaleX(1)}100%{transform:scaleX(.62)}}""",
        "pv": """.mo-stage .m26-fill{animation:none}
.mo-stage.is-demo .m26-fill{animation:m26-elastic 1400ms cubic-bezier(.65,0,.35,1) infinite alternate}""",
    },
    {
        "id": "liquid-check", "num": "27", "cat": "loading", "name": "Liquid Check",
        "dur": "900ms", "ease": "cubic-bezier(.65,0,.35,1)",
        "metric": "scaleY 0 → 1 · dash 24 → 0",
        "demo": "cycle", "demo_ms": 1300,
        "d": {
            "ko": "원 안에 초록빛이 차오른 뒤 체크가 그려지는 완료 표시.",
            "en": "A success badge where green liquid fills the circle, then the check draws in.",
            "ja": "円の中に緑が満ちたあと、チェックが描かれる完了表示。",
            "zh": "绿色填满圆圈后描出对勾的完成标记。",
        },
        "html": '<div class="m27-check" role="img" aria-label="Done"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg></div>',
        "css": """.m27-check{position:relative;display:grid;place-items:center;width:46px;height:46px;border:2px solid #22c55e;border-radius:50%;overflow:hidden}
.m27-check:before{content:"";position:absolute;inset:0;border-radius:50%;background:#22c55e;transform:scaleY(0);transform-origin:bottom;transition:transform 900ms cubic-bezier(.65,0,.35,1)}
.m27-check svg{position:relative;width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;stroke-dashoffset:24;transition:stroke-dashoffset 900ms cubic-bezier(.65,0,.35,1) 250ms}
.m27-check:hover:before{transform:scaleY(1)}
.m27-check:hover svg{stroke-dashoffset:0}""",
        "pv": """.mo-stage.is-demo .m27-check:before{transform:scaleY(1)}
.mo-stage.is-demo .m27-check svg{stroke-dashoffset:0}""",
    },
    {
        "id": "step-pulse", "num": "28", "cat": "loading", "name": "Step Pulse",
        "dur": "1500ms", "ease": "ease-in-out",
        "metric": "scale 1 → 1.35 · stagger 160ms",
        "demo": "loop",
        "d": {
            "ko": "단계별 점이 차례로 맥동하며 진행 상태를 알려주는 스텝 인디케이터.",
            "en": "Step dots pulse in sequence to show progress through a flow.",
            "ja": "ステップの点が順に脈打ち、進行状況を伝える。",
            "zh": "步骤圆点依次脉动，提示当前进度。",
        },
        "html": '<div class="m28-steps" role="status" aria-label="Loading"><i></i><i></i><i></i><i></i></div>',
        "css": """.m28-steps{display:flex;align-items:center;gap:10px}
.m28-steps i{display:block;width:10px;height:10px;border-radius:50%;background:#475569;animation:m28-step 1500ms ease-in-out infinite}
.m28-steps i:nth-child(2){animation-delay:160ms}
.m28-steps i:nth-child(3){animation-delay:320ms}
.m28-steps i:nth-child(4){animation-delay:480ms}
@keyframes m28-step{0%,100%{background:#475569;transform:scale(1);box-shadow:0 0 0 0 #38bdf800}50%{background:#38bdf8;transform:scale(1.35);box-shadow:0 0 12px #38bdf8aa}}""",
        "pv": """.mo-stage .m28-steps i{animation:none}
.mo-stage.is-demo .m28-steps i{animation:m28-step 1500ms ease-in-out infinite}
.mo-stage.is-demo .m28-steps i:nth-child(2){animation-delay:160ms}
.mo-stage.is-demo .m28-steps i:nth-child(3){animation-delay:320ms}
.mo-stage.is-demo .m28-steps i:nth-child(4){animation-delay:480ms}""",
    },
    # ── UI & Navigation ───────────────────────────────────────────────────────
    {
        "id": "pill-tab-slide", "num": "29", "cat": "nav", "name": "Pill Tab Slide",
        "dur": "380ms", "ease": "cubic-bezier(.34,1.56,.64,1)",
        "metric": "translateX 0 → 200%",
        "demo": "cycle", "demo_ms": 1750,
        "d": {
            "ko": "탭을 고르면 알약 모양 표시가 스프링처럼 미끄러져 이동하는 탭 바.",
            "en": "A pill indicator springs across the tabs to the selected option.",
            "ja": "タブを選ぶとピル型のインジケーターがバネのように移動する。",
            "zh": "胶囊形指示器像弹簧一样滑向所选标签。",
        },
        "html": '<div class="m29-tabs" role="tablist" aria-label="View"><button class="m29-tab" type="button">Day</button><button class="m29-tab" type="button">Week</button><button class="m29-tab" type="button">Month</button><span class="m29-pill" aria-hidden="true"></span></div>',
        "css": """.m29-tabs{position:relative;display:inline-grid;grid-template-columns:repeat(3,1fr);padding:4px;border:1px solid #2b3447;border-radius:999px;background:#141a26}
.m29-tab{position:relative;z-index:1;min-width:62px;padding:8px 10px;border:0;border-radius:999px;background:transparent;color:#9aa6bb;font:650 12px/1 Inter,system-ui,sans-serif;cursor:pointer}
.m29-pill{position:absolute;z-index:0;top:4px;bottom:4px;left:4px;width:calc((100% - 8px) / 3);border-radius:999px;background:#6366f1;transition:transform 380ms cubic-bezier(.34,1.56,.64,1)}
.m29-tab:hover{color:#fff}
.m29-tab:nth-of-type(1):hover ~ .m29-pill{transform:translateX(0)}
.m29-tab:nth-of-type(2):hover ~ .m29-pill{transform:translateX(100%)}
.m29-tab:nth-of-type(3):hover ~ .m29-pill{transform:translateX(200%)}""",
        "pv": """.mo-stage.is-demo .m29-pill{animation:m29-slide 1500ms cubic-bezier(.34,1.56,.64,1) both}
@keyframes m29-slide{0%,25%{transform:translateX(0)}40%,65%{transform:translateX(100%)}80%,100%{transform:translateX(200%)}}""",
    },
    {
        "id": "spring-modal", "num": "30", "cat": "nav", "name": "Spring Modal",
        "dur": "420ms", "ease": "cubic-bezier(.34,1.56,.64,1)",
        "metric": "scale .82 → 1 · translateY 14px",
        "demo": "cycle", "demo_ms": 900,
        "d": {
            "ko": "살짝 튀어 오르며 등장하는 스프링 모달.",
            "en": "A modal that pops in with a subtle spring overshoot.",
            "ja": "バネのように少し弾んで現れるモーダル。",
            "zh": "带弹簧回弹效果弹出的模态框。",
        },
        "html": '<div class="m30-modal" role="dialog" aria-label="Spring modal"><b>Upgrade to Pro</b><span>Unlock every preset</span><button type="button">Continue</button></div>',
        "css": """.m30-modal{width:180px;padding:16px;border:1px solid #34405a;border-radius:14px;background:#1a2130;color:#eef2fa;box-shadow:0 22px 40px -18px #000;animation:m30-pop 420ms cubic-bezier(.34,1.56,.64,1) both}
.m30-modal b{display:block;font:700 14px/1.25 Inter,system-ui,sans-serif}
.m30-modal span{display:block;margin:3px 0 10px;font:500 11px/1.35 Inter,system-ui,sans-serif;color:#9aa6bb}
.m30-modal button{width:100%;padding:8px 10px;border:0;border-radius:8px;background:#6366f1;color:#fff;font:700 12px/1 Inter,system-ui,sans-serif;cursor:pointer}
@keyframes m30-pop{from{opacity:0;transform:translateY(14px) scale(.82)}to{opacity:1;transform:translateY(0) scale(1)}}""",
        "pv": """.mo-stage .m30-modal{animation:none}
.mo-stage.is-demo .m30-modal{animation:m30-pop 420ms cubic-bezier(.34,1.56,.64,1) both}""",
    },
    {
        "id": "toast-stack", "num": "31", "cat": "nav", "name": "Toast Stack",
        "dur": "3000ms", "ease": "cubic-bezier(.22,1,.36,1)",
        "metric": "translateX 24px → 0 · stagger 260ms",
        "demo": "loop",
        "d": {
            "ko": "알림 토스트가 한 장씩 밀려 들어와 차례로 쌓였다가 사라지는 스택.",
            "en": "Notification toasts slide in one by one, stack up, then clear out.",
            "ja": "通知トーストが一枚ずつ滑り込み、積み重なって消える。",
            "zh": "通知提示逐条滑入堆叠，随后依次消失。",
        },
        "html": '<div class="m31-stack" role="status" aria-label="Notifications"><div class="m31-toast"><i>✓</i>Payment received</div><div class="m31-toast"><i>✓</i>File uploaded</div><div class="m31-toast"><i>✓</i>Invite sent</div></div>',
        "css": """.m31-stack{display:flex;flex-direction:column;gap:6px}
.m31-toast{display:flex;align-items:center;gap:7px;width:176px;padding:8px 10px;border:1px solid #34405a;border-radius:9px;background:#1a2130;color:#e6ecf7;font:600 11.5px/1.2 Inter,system-ui,sans-serif;box-shadow:0 10px 18px -12px #000;opacity:0;transform:translateX(24px);animation:m31-in 3000ms cubic-bezier(.22,1,.36,1) infinite}
.m31-toast i{display:grid;place-items:center;flex:none;width:16px;height:16px;border-radius:50%;background:#22c55e;color:#052e16;font:800 10px/1 Inter,system-ui,sans-serif;font-style:normal}
.m31-toast:nth-child(2){animation-delay:260ms}
.m31-toast:nth-child(3){animation-delay:520ms}
@keyframes m31-in{0%{opacity:0;transform:translateX(24px)}14%,72%{opacity:1;transform:translateX(0)}86%,100%{opacity:0;transform:translateY(-8px)}}""",
        "pv": """.mo-stage .m31-toast{animation:none;opacity:1;transform:none}
.mo-stage.is-demo .m31-toast{animation:m31-in 3000ms cubic-bezier(.22,1,.36,1) infinite}
.mo-stage.is-demo .m31-toast:nth-child(2){animation-delay:260ms}
.mo-stage.is-demo .m31-toast:nth-child(3){animation-delay:520ms}""",
    },
    {
        "id": "accordion-snap", "num": "32", "cat": "nav", "name": "Accordion Snap",
        "dur": "460ms", "ease": "cubic-bezier(.3,1.1,.4,1)",
        "metric": "grid row 0fr → 1fr (~56px)",
        "demo": "cycle", "demo_ms": 1100,
        "d": {
            "ko": "호버한 항목만 유연하게 열리고 나머지는 접히는 아코디언.",
            "en": "The hovered row expands smoothly while the rest stay collapsed.",
            "ja": "ホバーした項目だけがなめらかに開き、他は閉じたまま。",
            "zh": "悬停的一项平滑展开，其余保持收起。",
        },
        "html": '<div class="m32-acc"><div class="m32-item"><div class="m32-h">What is a preset?</div><div class="m32-b"><div>A live CSS snippet you can copy.</div></div></div><div class="m32-item"><div class="m32-h">Is it free to use?</div><div class="m32-b"><div>Yes — copy CSS or the AI prompt anytime.</div></div></div><div class="m32-item"><div class="m32-h">Do I need a library?</div><div class="m32-b"><div>No. Plain HTML and CSS only.</div></div></div></div>',
        "css": """.m32-acc{display:flex;flex-direction:column;gap:6px;width:200px}
.m32-item{display:grid;grid-template-rows:auto 0fr;border:1px solid #2b3447;border-radius:10px;background:#151b27;color:#dbe3f0;overflow:hidden;transition:grid-template-rows 460ms cubic-bezier(.3,1.1,.4,1),background 460ms,border-color 460ms}
.m32-item:hover{grid-template-rows:auto 1fr;background:#1e2940;border-color:#3b4a68}
.m32-h{padding:9px 11px;font:700 12px/1.2 Inter,system-ui,sans-serif}
.m32-b{overflow:hidden;font:500 11px/1.4 Inter,system-ui,sans-serif;color:#94a3b8}
.m32-b>div{padding:0 11px 10px}""",
        "pv": """.mo-stage.is-demo .m32-item:nth-child(2){grid-template-rows:auto 1fr;background:#1e2940;border-color:#3b4a68}""",
    },
    {
        "id": "drawer-glide", "num": "33", "cat": "nav", "name": "Drawer Glide",
        "dur": "480ms", "ease": "cubic-bezier(.32,.72,0,1)",
        "metric": "translateX 100% → 0",
        "demo": "cycle", "demo_ms": 1000,
        "d": {
            "ko": "오른쪽에서 미끄러져 나오는 슬라이드 드로어와 어두워지는 배경.",
            "en": "A side drawer glides in from the right while the page dims behind it.",
            "ja": "右から滑り出すドロワーと、背後が暗くなるベール。",
            "zh": "抽屉从右侧滑出，背景同时变暗。",
        },
        "html": '<div class="m33-frame"><div class="m33-ghost"><i></i><i></i><i></i></div><div class="m33-veil"></div><div class="m33-drawer"><b>Filters</b><i></i><i></i><i></i></div></div>',
        "css": """.m33-frame{position:relative;width:188px;height:98px;border:1px solid #1e293b;border-radius:12px;overflow:hidden;background:#0f172a}
.m33-ghost{position:absolute;inset:12px 14px;display:flex;flex-direction:column;gap:7px}
.m33-ghost i{display:block;height:8px;border-radius:4px;background:#1e293b}
.m33-ghost i:nth-child(2){width:72%}
.m33-ghost i:nth-child(3){width:46%}
.m33-veil{position:absolute;inset:0;background:#00000066;opacity:0;transition:opacity 480ms cubic-bezier(.32,.72,0,1)}
.m33-drawer{position:absolute;top:0;right:0;bottom:0;width:66%;padding:11px;border-left:1px solid #334155;background:#1e293b;transform:translateX(100%);transition:transform 480ms cubic-bezier(.32,.72,0,1)}
.m33-drawer b{display:block;margin-bottom:8px;font:700 11.5px/1 Inter,system-ui,sans-serif;color:#e2e8f0}
.m33-drawer i{display:block;height:7px;margin-bottom:6px;border-radius:4px;background:#334155}
.m33-frame:hover .m33-veil{opacity:1}
.m33-frame:hover .m33-drawer{transform:translateX(0)}""",
        "pv": """.mo-stage.is-demo .m33-veil{opacity:1}
.mo-stage.is-demo .m33-drawer{transform:translateX(0)}""",
    },
    {
        "id": "magnetic-dock", "num": "34", "cat": "nav", "name": "Magnetic Dock",
        "dur": "260ms", "ease": "cubic-bezier(.34,1.56,.64,1)",
        "metric": "scale 1 → 1.5 · neighbor 1.2",
        "demo": "cycle", "demo_ms": 800,
        "d": {
            "ko": "커서가 가까워진 아이콘만 탄력 있게 커지는 독(dock).",
            "en": "Dock icons spring up on hover while their neighbours grow a little too.",
            "ja": "ホバーしたアイコンと隣のアイコンがバネのように拡大するドック。",
            "zh": "悬停的图标弹性放大，相邻图标也略微变大。",
        },
        "html": '<div class="m34-dock"><span class="m34-item">⌂</span><span class="m34-item">⌕</span><span class="m34-item">✉</span><span class="m34-item">♥</span><span class="m34-item">⚙</span></div>',
        "css": """.m34-dock{display:flex;align-items:flex-end;gap:8px;padding:8px 10px;border:1px solid #2b3648;border-radius:14px;background:#1b2230}
.m34-item{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:#334155;color:#e2e8f0;font:700 14px/1 system-ui,sans-serif;transition:transform 260ms cubic-bezier(.34,1.56,.64,1)}
.m34-item:hover{transform:scale(1.5)}
.m34-item:has(+ .m34-item:hover),.m34-item:hover + .m34-item{transform:scale(1.2)}""",
        "pv": """.mo-stage.is-demo .m34-item:nth-child(3){transform:scale(1.5)}
.mo-stage.is-demo .m34-item:nth-child(2),.mo-stage.is-demo .m34-item:nth-child(4){transform:scale(1.2)}""",
    },
    # ── Ambient & Hero ────────────────────────────────────────────────────────
    {
        "id": "aurora-mesh", "num": "35", "cat": "ambient", "name": "Aurora Mesh",
        "dur": "9000ms", "ease": "ease-in-out",
        "metric": "rotate 18deg · translate 12%",
        "demo": "loop",
        "d": {
            "ko": "여러 겹의 오로라 빛이 천천히 흐르는 히어로 배경.",
            "en": "Layered aurora light drifts slowly behind your hero section.",
            "ja": "幾重ものオーロラの光がゆっくり流れるヒーロー背景。",
            "zh": "多层极光缓慢流动的首屏背景。",
        },
        "html": '<div class="m35-aurora" aria-hidden="true"><i></i><i></i><i></i></div>',
        "css": """.m35-aurora{position:relative;width:190px;height:100px;border-radius:14px;overflow:hidden;background:#05070d}
.m35-aurora i{position:absolute;display:block;border-radius:50%;filter:blur(18px);mix-blend-mode:screen;animation:m35-drift 9000ms ease-in-out infinite alternate}
.m35-aurora i:nth-child(1){width:130px;height:80px;left:-20px;top:-10px;background:#22d3ee;opacity:.65}
.m35-aurora i:nth-child(2){width:120px;height:90px;right:-20px;top:10px;background:#a855f7;opacity:.6;animation-delay:-3s}
.m35-aurora i:nth-child(3){width:100px;height:60px;left:30px;bottom:-20px;background:#34d399;opacity:.5;animation-delay:-6s}
@keyframes m35-drift{0%{transform:translate(-12%,0) rotate(-10deg) scale(1)}100%{transform:translate(12%,14%) rotate(18deg) scale(1.25)}}""",
        "pv": """.mo-stage .m35-aurora i{animation:none}
.mo-stage.is-demo .m35-aurora i{animation:m35-drift 9000ms ease-in-out infinite alternate}
.mo-stage.is-demo .m35-aurora i:nth-child(2){animation-delay:-3s}
.mo-stage.is-demo .m35-aurora i:nth-child(3){animation-delay:-6s}""",
    },
    {
        "id": "grid-spotlight", "num": "36", "cat": "ambient", "name": "Grid Spotlight",
        "dur": "6000ms", "ease": "linear",
        "metric": "spotlight translate ±30% · ±20%",
        "demo": "loop",
        "d": {
            "ko": "격자 위를 조명이 천천히 쓸고 지나가는 어두운 히어로 그리드.",
            "en": "A soft spotlight wanders slowly across a dark grid backdrop.",
            "ja": "暗いグリッドの上を光がゆっくり漂うヒーロー背景。",
            "zh": "暗色网格上，一束柔光缓缓游走。",
        },
        "html": '<div class="m36-grid" aria-hidden="true"></div>',
        "css": """.m36-grid{position:relative;width:190px;height:100px;border-radius:14px;overflow:hidden;background:#080b12;background-image:linear-gradient(#1e293b 1px,transparent 1px),linear-gradient(90deg,#1e293b 1px,transparent 1px);background-size:20px 20px}
.m36-grid:before{content:"";position:absolute;inset:-40%;background:radial-gradient(circle at 50% 50%,#38bdf899 0,#38bdf826 22%,transparent 42%);animation:m36-spot 6000ms linear infinite}
@keyframes m36-spot{0%{transform:translate(-30%,-20%)}50%{transform:translate(30%,20%)}100%{transform:translate(-30%,-20%)}}""",
        "pv": """.mo-stage .m36-grid:before{animation:none}
.mo-stage.is-demo .m36-grid:before{animation:m36-spot 6000ms linear infinite}""",
    },
    {
        "id": "floating-orbs", "num": "37", "cat": "ambient", "name": "Floating Orbs",
        "dur": "7000ms", "ease": "ease-in-out",
        "metric": "translateY -12px · rotate 6deg",
        "demo": "loop",
        "d": {
            "ko": "작은 구체들이 부유하듯 떠다니는 앰비언트 배경.",
            "en": "Small glowing orbs bob gently in the background.",
            "ja": "小さな球体がふわふわと漂うアンビエント背景。",
            "zh": "发光小球在背景中轻轻漂浮。",
        },
        "html": '<div class="m37-orbs" aria-hidden="true"><i></i><i></i><i></i><i></i></div>',
        "css": """.m37-orbs{position:relative;width:190px;height:100px;border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 120%,#172554,#070a12 70%)}
.m37-orbs i{position:absolute;display:block;border-radius:50%;box-shadow:0 0 18px currentColor;animation:m37-float 7000ms ease-in-out infinite alternate}
.m37-orbs i:nth-child(1){width:20px;height:20px;left:28px;top:28px;background:#38bdf8;color:#38bdf866}
.m37-orbs i:nth-child(2){width:12px;height:12px;left:92px;top:56px;background:#a78bfa;color:#a78bfa66;animation-delay:-2s;animation-duration:5600ms}
.m37-orbs i:nth-child(3){width:28px;height:28px;right:24px;top:18px;background:#f472b6;color:#f472b666;animation-delay:-4s;animation-duration:8200ms}
.m37-orbs i:nth-child(4){width:9px;height:9px;right:64px;bottom:18px;background:#34d399;color:#34d39966;animation-delay:-1s;animation-duration:6400ms}
@keyframes m37-float{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(6px,-12px) rotate(6deg)}}""",
        "pv": """.mo-stage .m37-orbs i{animation:none}
.mo-stage.is-demo .m37-orbs i{animation:m37-float 7000ms ease-in-out infinite alternate}
.mo-stage.is-demo .m37-orbs i:nth-child(2){animation-delay:-2s;animation-duration:5600ms}
.mo-stage.is-demo .m37-orbs i:nth-child(3){animation-delay:-4s;animation-duration:8200ms}
.mo-stage.is-demo .m37-orbs i:nth-child(4){animation-delay:-1s;animation-duration:6400ms}""",
    },
    {
        "id": "scanline-beam", "num": "38", "cat": "ambient", "name": "Scanline Beam",
        "dur": "3200ms", "ease": "linear",
        "metric": "translateY -100% → 460% (22px beam)",
        "demo": "loop",
        "d": {
            "ko": "화면을 위아래로 훑고 지나가는 스캔라인 빔.",
            "en": "A cyan scan beam sweeps down over a fine scanline texture.",
            "ja": "画面を上から下へ走査するスキャンラインビーム。",
            "zh": "扫描光束自上而下扫过细密扫描线。",
        },
        "html": '<div class="m38-scan" aria-hidden="true"></div>',
        "css": """.m38-scan{position:relative;width:190px;height:100px;border-radius:14px;overflow:hidden;background:#070a10;background-image:repeating-linear-gradient(0deg,#ffffff0d 0 1px,transparent 1px 4px)}
.m38-scan:after{content:"";position:absolute;left:0;right:0;top:0;height:22px;background:linear-gradient(180deg,transparent,#22d3ee55 55%,#67e8f9cc);animation:m38-beam 3200ms linear infinite}
@keyframes m38-beam{from{transform:translateY(-100%)}to{transform:translateY(460%)}}""",
        "pv": """.mo-stage .m38-scan:after{animation:none;transform:translateY(180%)}
.mo-stage.is-demo .m38-scan:after{animation:m38-beam 3200ms linear infinite}""",
    },
    {
        "id": "noise-grain", "num": "39", "cat": "ambient", "name": "Noise Grain",
        "dur": "800ms", "ease": "steps(6)",
        "metric": "translate ±3% · 6 frames",
        "demo": "loop",
        "d": {
            "ko": "미세한 필름 노이즈가 실시간으로 흔들리는 텍스처 오버레이.",
            "en": "A fine film-grain overlay that flickers in six stepped frames.",
            "ja": "微細なフィルムノイズが6コマで揺らぐテクスチャ。",
            "zh": "细碎胶片噪点以六帧步进闪烁的叠加纹理。",
        },
        "html": '<div class="m39-grain" aria-hidden="true"></div>',
        "css": """.m39-grain{position:relative;width:190px;height:100px;border-radius:14px;overflow:hidden;background:linear-gradient(135deg,#1e293b,#0f172a)}
.m39-grain:after{content:"";position:absolute;inset:-20%;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E");opacity:.16;mix-blend-mode:normal;animation:m39-grain 800ms steps(6) infinite}
@keyframes m39-grain{0%{transform:translate(0,0)}20%{transform:translate(-3%,2%)}40%{transform:translate(2%,-3%)}60%{transform:translate(-2%,-2%)}80%{transform:translate(3%,1%)}100%{transform:translate(0,0)}}""",
        "pv": """.mo-stage .m39-grain:after{animation:none}
.mo-stage.is-demo .m39-grain:after{animation:m39-grain 800ms steps(6) infinite}""",
    },
    {
        "id": "radial-radar", "num": "40", "cat": "ambient", "name": "Radial Radar",
        "dur": "2400ms", "ease": "linear",
        "metric": "rotate 360deg · ping 30px",
        "demo": "loop",
        "d": {
            "ko": "중심에서 전파가 퍼져나가는 레이더 스윕.",
            "en": "A radar sweep rotates while a ping ring pulses outward from the centre.",
            "ja": "レーダーのスイープが回り、中心から波紋が広がる。",
            "zh": "雷达扫描旋转，中心向外扩散一圈脉冲。",
        },
        "html": '<div class="m40-radar" aria-hidden="true"></div>',
        "css": """.m40-radar{position:relative;width:86px;height:86px;border:1px solid #164e63;border-radius:50%;background:radial-gradient(circle,#0f2a35 0,#07131a 70%);overflow:hidden}
.m40-radar:before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 76%,#22d3eebb 92%,#67e8f9 100%);animation:m40-sweep 2400ms linear infinite}
.m40-radar:after{content:"";position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#67e8f9;box-shadow:0 0 0 0 #22d3ee88;animation:m40-ping 2400ms cubic-bezier(.2,.7,.2,1) infinite}
@keyframes m40-sweep{to{transform:rotate(360deg)}}
@keyframes m40-ping{0%{box-shadow:0 0 0 0 #22d3ee88}70%,100%{box-shadow:0 0 0 30px #22d3ee00}}""",
        "pv": """.mo-stage .m40-radar:before,.mo-stage .m40-radar:after{animation:none}
.mo-stage.is-demo .m40-radar:before{animation:m40-sweep 2400ms linear infinite}
.mo-stage.is-demo .m40-radar:after{animation:m40-ping 2400ms cubic-bezier(.2,.7,.2,1) infinite}""",
    },
]
