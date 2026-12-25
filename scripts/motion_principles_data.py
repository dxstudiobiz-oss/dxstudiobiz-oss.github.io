# -*- coding: utf-8 -*-
"""23 motion principles from emilkowalski/skills (MIT, (c) 2026 Emil Kowalski).

Each entry is one SKILL.md in the upstream repository, summarised in Korean with
copy-ready English prompts that carry the skill's exact numbers. Order follows
ask-emil's router: build flow -> upkeep -> references -> standalone.
"""

PRINCIPLES = [
    # ── Build flow: idea → ship ───────────────────────────────
    {
        "id": "ui-research", "group": "flow", "ko": "UI 리서치", "en": "UI Research",
        "desc": "만들기 전에 질문을 정하고, 잘 푼 제품·오픈소스·문서를 열어 상태·키보드·모션·카피를 실측한 뒤 이 프로젝트에 맞는 값 하나로 추천한다.",
        "rules": [
            "결정할 질문을 한 문장으로 먼저 적는다",
            "참고 제품 4~6곳을 열어 상태·키보드·모션·카피를 실제로 잰다",
            "비교표 → 추천 하나 + 정확한 값 + 다른 에이전트용 핸드오프 프롬프트",
        ],
        "chips": ["4–6 레퍼런스", "실측", "추천 1개"],
        "prompt": "Research a UI question before building.\n\nQuestion: <the one decision to make>\n\nSteps:\n1. Pick 4-6 reference products, open-source components or docs that solve it best.\n2. Open each one and measure what it does: states, keyboard behavior, motion (durations, easings), copy.\n3. Compare them in a table.\n4. End with ONE recommendation with exact values for this project, plus a self-contained handoff prompt another agent can execute.\n\nDo not list options without a decision.",
    },
    {
        "id": "prototype", "group": "flow", "ko": "프로토타입", "en": "Prototype",
        "desc": "말로 정하기 어려운 디자인 결정은 실제로 다른 시안 여러 개를 만들어 라이브 피커로 넘겨 보게 하고, 고른 하나를 실제 코드로 승격한다.",
        "rules": [
            "진짜로 다른 방향 3개 이상을 만든다",
            "한 화면의 라이브 피커로 즉시 넘겨 비교한다",
            "고른 하나만 실제 코드로 승격하고 하네스는 버린다",
        ],
        "chips": ["3+ 시안", "라이브 피커", "1개 승격"],
        "prompt": "Prototype a UI decision instead of arguing about it in words.\n\nPiece: <describe the UI piece>\n\n1. Scope the piece and recon the codebase.\n2. Choose 3+ genuinely different directions.\n3. Build them behind one visual picker so I can flip through them live.\n4. Verify every variant renders correctly.\n5. Promote ONLY the one I pick into the real code, then delete the picker harness.\n\nReturn the picker URL and what each direction does differently.",
    },
    {
        "id": "pick-ui-library", "group": "flow", "ko": "UI 라이브러리 선택", "en": "Pick a UI Library",
        "desc": "드롭다운·다이얼로그·토스트·드로어·커맨드 메뉴·차트·드래그처럼 의존성이 필요한 일은 직접 만들기 전에 검증된 라이브러리를 고른다.",
        "rules": [
            "토스트·드로어·커맨드 메뉴·다이얼로그를 손으로 만들지 않는다",
            "프리미티브 base-ui · 토스트 Sonner · ⌘K cmdk · 드로어 Base UI Drawer · 모션 motion · 차트 recharts / Liveline",
            "hover·fade 같은 간단한 건 CSS transition — motion 라이브러리 금지",
        ],
        "chips": ["base-ui", "Sonner", "cmdk", "motion", "recharts"],
        "prompt": "Pick the right library for this frontend task before writing code.\n\nTask: <the component or interaction>\n\nCurated picks:\n- Unstyled accessible primitives (dialog, popover, menu, select): base-ui\n- Command menu (Cmd+K): cmdk\n- Toasts: Sonner\n- Drawers / bottom sheets: Base UI Drawer\n- OTP inputs: input-otp\n- General animation (springs, layout, exit): motion (motion.dev)\n- Animated numbers: NumberFlow · Charts: recharts (static) or Liveline (live streaming)\n- Drag and drop: dnd kit · Virtualization: Virtuoso\n- State: zustand · classes: clsx · variants: cva · themes: next-themes\n\nRules: never hand-roll a toast, drawer or command menu. A simple hover or fade needs plain CSS transitions, not a motion library. Name ONE pick and why.",
    },
    {
        "id": "animate", "group": "flow", "ko": "애니메이션 빌드", "en": "Build an Animation",
        "desc": "요청 하나를 리뷰를 통과할 구현으로 바꾼다. 애니메이션 여부 → 목적 → 도구 → 속성 → 커브·시간 → 인터럽트·퇴장 순서로 결정한다.",
        "rules": [
            "100+/일·키보드 트리거는 애니메이션 없음 — Raycast처럼",
            "transform·opacity만. scale(0) 금지, scale(0.9~0.97) + opacity 0에서 시작",
            "UI는 300ms 미만, ease-in 금지. ease-out cubic-bezier(0.23, 1, 0.32, 1)",
            "빠른 트리거는 keyframes 대신 transition, 제스처는 spring",
        ],
        "chips": ["ease-out .23,1,.32,1", "<300ms", "transform·opacity", "transition > keyframes"],
        "prompt": "Build a UI animation for the web following Emil Kowalski's animate principles.\n\n1. Gate: 100+/day or keyboard-triggered actions get NO animation; tens/day gets a near-imperceptible one; occasional gets standard; rare/first-time can have delight.\n2. Name the purpose: feedback, spatial consistency, state indication, preventing a jarring change, explanation, or delight (rare only).\n3. Cheapest tool that works: CSS transition -> @starting-style -> CSS animation -> WAAPI -> Motion.\n4. Animate transform and opacity only. Never scale(0): start at scale(0.9-0.97) + opacity 0. transform-origin at the trigger for popovers, dropdowns, tooltips.\n5. Easing: enter/exit ease-out cubic-bezier(0.23, 1, 0.32, 1); on-screen move ease-in-out cubic-bezier(0.77, 0, 0.175, 1); hover/color ease; constant motion linear. Never ease-in on UI.\n6. Duration: press 100-160ms, tooltips/small popovers 125-200ms, dropdowns/selects 150-250ms, modals/drawers 200-500ms. UI stays under 300ms (modals, drawers, sheets, toasts are the documented exceptions).\n7. Interruptible: transitions or springs (not keyframes) for rapid triggers. Exit the way it entered.\n8. Reduced motion: keep opacity/color, drop movement. Gate hover behind @media (hover: hover) and (pointer: fine).\n\nTask: <describe the element and the motion you want>\nReturn production-ready HTML/CSS (or Motion/React) code.",
    },
    {
        "id": "choreograph", "group": "flow", "ko": "모션 안무", "en": "Choreograph",
        "desc": "여러 요소가 함께 움직일 때 무엇이 먼저, 얼마나 겹쳐, 무엇은 가만히 있을지 정해 하나의 동작처럼 읽히게 한다.",
        "rules": [
            "컨테이너당 입장은 하나 — 패널이 들어오면 내용은 이미 있다",
            "스태거는 30~80ms, 전체 300ms 이내. 균일 스태거 금지",
            "자주·키보드로 여는 UI엔 스태거 금지",
            "떠나는 요소는 즉시 레이아웃에서 빼 형제가 메우게 (popLayout)",
        ],
        "chips": ["30–80ms stagger", "one entrance/container", "lead·support·decoration"],
        "prompt": "Choreograph several elements that animate together into ONE intentional motion.\n\nRules:\n1. One entrance per container: if the panel slides in, its content is already there.\n2. Never stagger on high-frequency or keyboard-triggered UI (dropdown items, menus, command palette, tab content).\n3. Uniform stagger is forbidden. Product UI: 30-80ms between items, total under ~300ms; marketing/first-run can use 100-150ms steps on 0.5-0.6s entrances.\n4. Give each element a role: lead moves first and farthest; support follows smaller; decoration fades only or stays still.\n5. Pair relationships: together by default; overlap only when order carries meaning; sequence only when showing both at once would look broken.\n6. An element that leaves stops taking space immediately (AnimatePresence mode='popLayout', or position:absolute before animating out) so siblings close the gap while it fades.\n7. Choreography never blocks interaction, and every sequence must survive interruption.\n\nTask: <describe the group and event>\nReturn production-ready code.",
    },
    {
        "id": "gestures", "group": "flow", "ko": "제스처", "en": "Gestures",
        "desc": "드래그·스와이프·시트가 손가락에 1:1로 붙어 있고, 중간에 잡아도 끊기지 않게 만든다.",
        "rules": [
            "TRACK 중엔 1:1 — 이징·스프링·시간 없음. 요소가 곧 손가락",
            "RELEASE는 속도를 실은 스프링으로. 거리 또는 속도로 닫기",
            "경계는 rubber-band (dragElastic ≈ 0.2)",
            "제스처가 닿는 것엔 keyframes 금지 — transition/spring만",
        ],
        "chips": ["1:1 track", "spring release", "elastic 0.2", "bounce 0.1–0.3"],
        "prompt": "Build a drag, swipe or sheet interaction that tracks the finger 1:1 and stays interruptible.\n\nTrack phase (pointer down): position maps 1:1 to the pointer with NO easing, duration or spring. Drive transform directly (motion value or direct style write), never React state per pointermove and never a CSS variable on a parent. Respect the grab offset. Rubber-band at edges (dragElastic ~0.2).\n\nRelease phase: finish with a spring seeded with the gesture's velocity. Dismiss on distance OR velocity (threshold ~40-50% of travel or a fast flick). Bounce only at the end of a drag (0.1-0.3); zero bounce when closed by a button press. Snap-back is fast.\n\nLink secondary values (overlay opacity, background scale) to drag progress instead of animating them separately. Never use @keyframes on anything a gesture can touch. Keep reduced-motion support.\n\nTask: <describe the gesture and component>\nReturn production-ready code (Motion / Reanimated / CSS as fits the stack).",
    },
    {
        "id": "animate-expo", "group": "flow", "ko": "Expo·React Native 모션", "en": "Animate in Expo",
        "desc": "React Native·Expo에서도 같은 순서로 모션을 결정하되, UI 스레드·제스처·햅틱·플랫폼 시트까지 Expo 방식으로 구현한다.",
        "rules": [
            "Reanimated 워클렛을 쓴다 — 코어 Animated 금지",
            "탭 전환은 슬라이드 없음 (animation: 'none')",
            "시트는 presentation: 'formSheet', 탭바는 NativeTabs, 메뉴는 Link.Menu",
            "느린 실기기의 릴리즈 빌드에서만 느낌을 판정한다",
        ],
        "chips": ["Reanimated", "UI thread", "formSheet", "NativeTabs"],
        "prompt": "Build a React Native / Expo animation following the same decision order as web motion.\n\n1. Gate: 100+/day (tab switches, keyboard open/close, settings toggles) = no animation. Tens/day = under 150ms or nothing. Occasional = standard. Rare/first-time = delight.\n2. Pick the cheapest tool: Reanimated CSS transition -> Reanimated CSS animation -> layout animations (entering/exiting/itemLayoutAnimation) -> useSharedValue + Gesture + useAnimatedStyle for anything a finger touches -> Expo Router native stack options -> presentation: 'formSheet' for sheets -> NativeTabs for tab bars -> Link.Menu/Link.Preview for native menus.\n3. Use Reanimated worklets on the UI thread, not core Animated; no setState per frame; animate transform/opacity, not height.\n4. Tab switches never slide (animation: 'none').\n5. Reduced motion and haptics ship with the animation.\n6. Judge feel only on a release build on the slowest device you support.\n\nTask: <describe the screen and motion>\nReturn production-ready Expo code.",
    },
    {
        "id": "ask-sonner", "group": "flow", "ko": "Sonner 토스트", "en": "Sonner Toasts",
        "desc": "React 토스트 라이브러리 Sonner를 설치·연결하고, promise·loading·업데이트·해제·스타일·위치를 올바르게 고른다.",
        "rules": [
            "Toaster 마운트 → 상황에 맞는 toast() 호출 선택",
            "promise·loading 토스트로 비동기 상태를 전달",
            "스타일은 에스컬레이션 순서대로, 문제는 트러블슈팅 표로",
            "안 보임·중복·스타일 누락·모달 뒤·Tailwind 무시 문제 해결",
        ],
        "chips": ["Sonner", "promise toast", "400ms ease"],
        "prompt": "Wire up Sonner toasts correctly in a React app.\n\n- Mount <Toaster /> once, then pick the right call: toast(), toast.success/error(), toast.promise() for loading -> success/error, toast.loading(), update by id, dismiss.\n- Use promise/loading toasts for async actions instead of firing separate messages.\n- Style with the escalation ladder (unstyled -> classNames -> custom components); keep toasts accessible and above modals.\n- Fix the usual trouble: toasts that do not appear, appear twice, lose styles, ignore Tailwind classes, sit behind a modal.\n- Sonner-style toasts use 400ms ease (the documented exception to the 300ms UI budget) and must stay interruptible when toasts stack.\n\nTask: <describe where the toast is triggered and what it should say>\nReturn production-ready React code.",
    },
    {
        "id": "break-ui", "group": "flow", "ko": "최악 케이스로 부수기", "en": "Break the UI",
        "desc": "긴 이름·깨지지 않는 이메일·한 글자 이름·빈 목록·큰 숫자·번역 배지·비라틴 문자·이모지 같은 현실적인 최악 데이터로 UI가 깨지는 곳을 찾아 고친다.",
        "rules": [
            "그럴듯하거나 스키마가 허용하는 값만 — 무작위 문자열 금지",
            "'Demo data / Worst case' 토글로 나란히 렌더해 비교한다",
            "깨진 것마다 원인과 수정안을 제시한다",
            "긴 이름 말고도 1명('1 members')·빈 목록·아바타 없음·번역 배지까지",
        ],
        "chips": ["worst-case data", "Demo toggle", "report + fix"],
        "prompt": "Stress-test this component with worst-case but plausible data, then report what broke.\n\n1. Map the surface: every text slot, number, list, badge, avatar and optional field.\n2. Use realistic worst cases only (never random noise): long names, unbreakable emails, one-letter names, missing fields, huge counts, zero items, long labels, non-Latin text, emoji, extreme numbers, exactly 1 item ('1 members').\n3. Render the real UI and a 'Demo data / Worst case' toggle side by side.\n4. Try every state and list what broke with the exact fix for each.\n5. Stop and report; fix only on request.\n\nTask: <describe the component or page>",
    },
    {
        "id": "review-animations", "group": "flow", "ko": "모션 리뷰", "en": "Review Animations",
        "desc": "Emil Kowalski의 기준 10개로 모션 코드를 리뷰한다. 기본은 지적이고, 통과는 증명해야 얻는다.",
        "rules": [
            "정당한 목적 · 빈도에 맞음 · ease-out 계열 (ease-in은 차단)",
            "UI 300ms 미만 — 모달·드로어·시트·토스트는 문서화된 예외",
            "트리거 기준 transform-origin, scale(0) 금지",
            "GPU 속성만 · reduced-motion·hover 게이트 · 비대칭 입·퇴장 · 제품 성격과 일관",
        ],
        "chips": ["10 기준", "default flag", "blocking violations"],
        "prompt": "Review the animation code in this diff against Emil Kowalski's ten non-negotiable standards. Default to flagging; approval must be earned.\n\n1. Justified motion: every animation names a purpose (feedback, spatial consistency, state indication, preventing a jarring change, explanation).\n2. Frequency-appropriate: 100+/day and keyboard-initiated get no animation; tens/day reduced; occasional standard; rare/first-time may delight.\n3. Responsive easing: enter/exit ease-out or a strong custom curve; ease-in on UI is a block; custom cubic-beziers expected.\n4. Sub-300ms UI: UI stays under 300ms (modals, drawers, sheets, toasts are documented exceptions).\n5. Origin and physical correctness: popovers/dropdowns/tooltips scale from their trigger; never scale(0) - start at scale(0.9-0.97) + opacity.\n6. Interruptibility: rapid or gesture-driven motion uses transitions/springs that retarget from current state, not keyframes.\n7. GPU-only properties: transform/opacity (clip-path and measured height only as documented exceptions).\n8. Accessibility: prefers-reduced-motion honored (gentler, not zero); hover gated by (hover: hover) and (pointer: fine).\n9. Asymmetric enter/exit where the user is deciding (deliberate phase slower, system response snaps).\n10. Cohesion with the component's personality and the rest of the product.\n\nOutput: findings table (where, violation, fix), then a verdict. Flag transition: all, scale(0), ease-in, keyframes on toasts/toggles, ungated hover, missing reduced-motion, and symmetric hold timing on sight.\n\nDiff/files: <paste or name the files>",
    },
    {
        "id": "mobile-native", "group": "flow", "ko": "모바일 네이티브 감각", "en": "Mobile-native Feel",
        "desc": "'브라우저의 웹사이트'와 '설치한 앱'을 가르는 작은 CSS·메타 수정 — sticky hover, 탭 하이라이트, 100vh, 입력 확대, safe area를 잡는다.",
        "rules": [
            "hover는 @media (hover: hover) and (pointer: fine) 안에만",
            "input 폰트 16px 이상 — user-scalable=no·maximum-scale=1 금지",
            "100dvh(앱)·100svh(히어로), viewport-fit=cover + env(safe-area-inset-*)",
            "tap 하이라이트 제거, 터치 피드백은 pointer-down + touch-action: manipulation",
        ],
        "chips": ["hover gate", "16px input", "100dvh", "safe-area"],
        "prompt": "Make this web app feel native on a phone.\n\nApply the fixes where their reason applies:\n- Wrap every :hover style in @media (hover: hover) and (pointer: fine); give touch press feedback via :active.\n- Kill -webkit-tap-highlight-color.\n- Use 100dvh for app shells (100svh for heroes) instead of 100vh.\n- Inputs at least 16px so iOS does not zoom. Never disable zoom.\n- Feedback on pointer-down, touch-action: manipulation to remove the tap delay.\n- overscroll-behavior: none when pull-to-refresh hijacks scroll.\n- viewport-fit=cover + env(safe-area-inset-*) for notches.\n- user-select: none on buttons, not body text. touch-action: pan-y on horizontal carousels.\n- theme-color per color scheme.\n\nVerify on real hardware when possible; say which fixes you verified from code.\n\nTask: <describe the page or symptom>",
    },
    {
        "id": "animation-performance", "group": "flow", "ko": "애니메이션 성능", "en": "Animation Performance",
        "desc": "60fps는 16.7ms, 120Hz는 8ms 예산. 합성 전용 속성과 메인 스레드 밖 실행으로 프레임을 지키고, 버벅임의 원인을 먼저 지목한다.",
        "rules": [
            "transform·opacity 기본, transition: all 금지",
            "프레임 예산 16.7ms(60Hz) · 8ms(120Hz) — 느린 폰 기준으로 설계",
            "CSS/WAAPI로 메인 스레드 밖 — 로딩·내비게이션 중 jank 줄임",
            "will-change는 마지막 수단. 빠른 기기로 '괜찮다' 판단 금지",
        ],
        "chips": ["16.7ms / 8ms", "compositor only", "no transition: all"],
        "prompt": "Diagnose and fix animation jank.\n\nRules:\n1. Animate transform and opacity by default. width/height/margin/padding/top/left trigger layout - avoid them (measured height only for accordions).\n2. The frame budget is 16.7ms at 60Hz and 8ms at 120Hz - design for the smaller number, on a mid-range phone.\n3. Name the cause before changing code: wrong property, busy main thread, state-driven React re-render, parent CSS variable driving a child transform, transition: all, oversized blur.\n4. Move predetermined motion to CSS or WAAPI so it runs off the main thread while the page loads; write to ref.current.style instead of state in React.\n5. will-change: transform is a last step after seeing a 1px shift, never the first fix.\n6. Never conclude it is fine from a fast machine. Say which findings were verified from code and which need a recording.\n\nSymptom to fix: <describe the jank and the animation>",
    },
    {
        "id": "fix-layout-shift", "group": "flow", "ko": "레이아웃 시프트 수정", "en": "Fix Layout Shift",
        "desc": "느린 연결·캐시 없음·390/1440 두 폭에서 로드와 상호작용 후의 점프를 기록하고, 최종 레이아웃을 미리 알고 있게 고친다.",
        "rules": [
            "Slow 4G + 캐시 끔 + 모바일·데스크톱 두 폭, 매번",
            "원인만 수정 — 자리 예약, 명시적 크기, 폰트 메트릭, 고정폭 숫자",
            "숨김·페이드·지연으로 덮지 않는다",
            "수정마다 전/후 영상을 기록한다",
        ],
        "chips": ["Slow 4G", "390 & 1440", "before/after"],
        "prompt": "Find and fix every layout shift in this app.\n\n1. Load every route on Slow 4G with the cache disabled at 390px and 1440px; record shifts with the Layout Instability API and video, before and after interaction (not only on load).\n2. Fix the cause, not the symptom: reserve space (aspect-ratio, width/height), explicit dimensions, matched font metrics (size-adjust), fixed-width numbers (font-variant-numeric: tabular-nums), skeletons the same size as the content.\n3. Never hide, fade or delay content to mask a shift.\n4. Expected movement the user asked for (opening an accordion, adding an item) is not a shift.\n5. Record a before and after video of every fix under the same throttling.\n\nReport: what moved, what changed and why, what could not be fixed.\n\nTask: <app/routes or the page that jumps>",
    },
    {
        "id": "interrupt-ui", "group": "flow", "ko": "인터럽트 UI", "en": "Interruptible UI",
        "desc": "여는 도중 닫기, 연타, 세 번째 탭 전환, Escape. 중간에 끊어도 지금 위치에서 뒤집히게 만든다.",
        "rules": [
            "지금 있는 위치에서 애니메이션 — 마지막 목표값이 아니라",
            "애니메이션 때문에 클릭을 막거나 대기시키지 않는다",
            "상태는 클릭 순간 바뀐다 — 애니메이션이 결정하지 않는다",
            "keyframes→transition, isAnimating 가드 삭제, 닫는 중 pointer-events: none",
        ],
        "chips": ["30%·70% interrupt", "no guard", "pointer-events none"],
        "prompt": "Make every animation in this UI interruptible.\n\n1. List everything that opens, closes, moves or switches: dialogs, menus, popovers, drawers, toasts, accordions, tabs, toggles.\n2. Interrupt each at ~30% and ~70% of its duration: close while opening, open while closing, toggle five times in a second, switch to a third tab before the second settles, press Escape halfway, click the page behind while closing, grab a moving drawer.\n3. Fix the cause: @keyframes always restart from frame one -> use a CSS transition between two states (or @starting-style / data-mounted for entry); a changing key or re-applied initial values -> keep the element mounted and change state; an isAnimating guard or disabled trigger -> delete it; AnimatePresence mode='wait' -> popLayout or sync; overlay catching clicks while fading out -> pointer-events: none as soon as it starts closing; stale timeouts -> cancel on every change.\n4. Always animate from the element's current value, change state on the click, never make the user wait for the animation. Keyframes are fine only for what cannot be reversed (spinners, marquees, a one-time entrance).\n\nTask: <describe the component or the problem you see>",
    },
    {
        "id": "learn-taste", "group": "flow", "ko": "취향 학습", "en": "Learn Taste",
        "desc": "세션에서 나온 디자인 수정(직접 고친 것 포함)을 이유와 함께 규칙으로 바꿔 DESIGN.md·프로젝트 스킬·린트 체크에 남긴다.",
        "rules": [
            "수정 수집 → 필터 → 일반화와 '왜'",
            "규칙이 갈 곳(DESIGN.md·프로젝트 스킬·린트)을 정하고 승인 후 기록",
            "다음 에이전트가 같은 실수를 반복하지 않게 한다",
        ],
        "chips": ["corrections → rules", "with why", "DESIGN.md / lint"],
        "prompt": "Turn this session's design corrections into rules so the next agent does not repeat the mistake.\n\n1. Collect every design correction from the session (including edits made by the assistant itself).\n2. Filter out one-off or contradictory notes.\n3. Generalise each into a rule with its WHY.\n4. Decide where it belongs: DESIGN.md, a project skill, or a lint check.\n5. Report the rules and wait for approval before writing.\n\nCorrections from this session: <list them>",
    },
    # ── Upkeep ────────────────────────────────────────────────
    {
        "id": "improve-animations", "group": "upkeep", "ko": "모션 감사", "en": "Improve Animations",
        "desc": "코드베이스의 모션을 읽고 우선순위 감사와 다른 에이전트가 실행할 독립적인 구현 플랜을 만든다. 원본 코드는 수정하지 않는다.",
        "rules": [
            "Recon → Audit → Vet/Prioritize → Plans 순서",
            "읽기 전용 — 계획만 만들고 소스는 건드리지 않는다",
            "다른 에이전트(또는 저렴한 모델)가 바로 실행할 자체 완결 플랜으로 쓴다",
        ],
        "chips": ["read-only", "prioritized plans"],
        "prompt": "Audit the animation and motion code in this codebase as a senior motion advisor. Read-only: plan improvements, do not apply them.\n\nPhase 1 - Recon: find every animation (CSS keyframes/transitions, JS animation loops, Motion/Framer usage, gesture code).\nPhase 2 - Audit against Emil Kowalski's standards: justified motion, frequency-appropriate, responsive easing, sub-300ms UI, origin and physical correctness, interruptibility, GPU-only properties, accessibility, asymmetric enter/exit, cohesion.\nPhase 3 - Vet, prioritize and confirm with me.\nPhase 4 - Write prioritized, self-contained implementation plans another agent can execute.\n\nProject: <path or description>",
    },
    {
        "id": "find-animation-opportunities", "group": "upkeep", "ko": "모션 기회 발굴", "en": "Find Animation Opportunities",
        "desc": "애니메이션할 곳을 찾되 빈도·목적·속도·기능 4문을 모두 통과한 것만 정확한 값과 함께 제안한다. 읽기 전용.",
        "rules": [
            "4문 게이트: 빈도 · 목적 · 속도 · 기능",
            "100+/일·키보드 트리거는 거절",
            "후보 표 + 거절 표 + 판정",
        ],
        "chips": ["4-question gate", "read-only"],
        "prompt": "Search this codebase or UI for places that do not animate but should - and reject everything that should not. Read-only: propose motion with exact values, do not implement.\n\nEvery candidate must pass four questions in order:\n1. Frequency: 100+/day or keyboard-initiated = reject. Tens/day = reject or near-imperceptible only. Occasional = eligible. Rare/first-time = delight budget.\n2. Purpose: feedback, spatial consistency, state indication, preventing a jarring change, explanation, or delight (rare only). 'Looks cool' is not a purpose.\n3. Speed: inside budget (press 100-160ms, tooltips 125-200ms, dropdowns 150-250ms, modals/drawers 200-500ms; UI under 300ms).\n4. Function: motion must help, never move data the user is reading.\n\nOutput: opportunities table (where, motion, exact duration/easing/properties), rejected candidates with reasons, verdict.\n\nTarget: <path or app>",
    },
    {
        "id": "remove-animations", "group": "upkeep", "ko": "불필요 모션 제거", "en": "Remove Animations",
        "desc": "키보드 동작·고빈도 표면·기능성 데이터·장식용 모션을 빼고 남은 정리를 한다. 더하기 없이 빼기만.",
        "rules": [
            "키보드·100+/일·기능성 데이터의 모션은 삭제",
            "tens/day는 색·투명도 ≤150ms로 축소",
            "300ms 초과는 200–250ms로, 스태거는 30ms/항목으로. 다른 애니메이션으로 바꾸지 않는다",
        ],
        "chips": ["subtract only", "reduce not replace"],
        "prompt": "Find the animations this interface does not need and remove them. Edit code only to subtract; never add or retune into a different animation.\n\nGate:\n- Keyboard-triggered (shortcut, command palette, focus jump, arrow-key navigation): DELETE.\n- Seen 100+ times a day (core navigation, tab switches, list rows): DELETE.\n- On functional data the user reads (charts, tables, numbers): DELETE unless it shows a real value change on user action.\n- No nameable purpose and not a rare first-time moment: DELETE.\n- Tens/day: REDUCE to colour/opacity only, <=150ms, existing curve.\n- Over budget (>300ms outside modal/drawer/sheet/toast): REDUCE to 200-250ms, same curve. Stagger over 80ms per item or 300ms total: cap at 30ms per item or fade the group as one.\n- Infinite loop on a persistent element: run once or remove the loop.\n\nOutput: removed and reduced list, what you kept and why, cleanup notes.\n\nTarget: <path or app>",
    },
    # ── References ────────────────────────────────────────────
    {
        "id": "emil-design-eng", "group": "ref", "ko": "Emil의 디자인 엔지니어링", "en": "Design Engineering Philosophy",
        "desc": "UI 폴리시·컴포넌트 상호작용·애니메이션 결정·보이지 않는 디테일에 대한 Emil Kowalski의 핵심 철학. 더 좁은 스킬이 없을 때의 기본값.",
        "rules": [
            "취향은 훈련되는 것 — 보이지 않는 디테일이 쌓인다",
            "결정 프레임: 빈도 → 목적 → 이징 → 시간",
            "내장 CSS 이징은 약하다. 커스텀 cubic-bezier를 쓴다",
            "스프링: { duration: 0.5, bounce: 0.2 }, bounce는 0.1~0.3",
        ],
        "chips": ["frequency gate", "custom easing", "spring 0.5/0.2"],
        "prompt": "Apply Emil Kowalski's design-engineering philosophy to this UI component.\n\nCore: taste is trained; unseen details compound; beauty is leverage.\nAnimation decision framework, in order:\n1. Should it animate at all? 100+/day or keyboard-initiated = never; tens/day = remove or drastically reduce; occasional = standard; rare/first-time = delight.\n2. What is the purpose? spatial consistency, state indication, explanation, feedback, preventing jarring changes.\n3. Easing: enter/exit ease-out; moving on screen ease-in-out; hover/color ease; constant motion linear. Custom curves: --ease-out cubic-bezier(0.23, 1, 0.32, 1); --ease-in-out cubic-bezier(0.77, 0, 0.175, 1); --ease-drawer cubic-bezier(0.32, 0.72, 0, 1). Never ease-in on UI.\n4. Duration: press 100-160ms; tooltips/small popovers 125-200ms; dropdowns/selects 150-250ms; modals/drawers 200-500ms. UI stays under 300ms.\n5. Springs for drag/gesture/interruptible motion: { type: 'spring', duration: 0.5, bounce: 0.2 }; bounce 0.1-0.3, avoid bounce in most UI.\n\nPolish details: press and hover states, popover transform-origin, tooltip timing, transitions vs keyframes, clip-path reveals, drag details.\n\nTask: <describe the component>",
    },
    {
        "id": "apple-design", "group": "ref", "ko": "Apple 인터페이스 원칙", "en": "Apple Design Principles",
        "desc": "즉시 반응, 1:1 직접 조작, 인터럽트 가능성, 스프링, 속도 이어받기, 모멘텀 예측, 공간 일관성, 러버밴딩 등 Apple의 유동적 인터랙션 원칙을 웹으로 번역.",
        "rules": [
            "포인터다운 즉시 반응 — 클릭·터치업 대기 금지",
            "직접 조작 1:1 추적, 잡은 위치 오프셋 유지",
            "인터럽트 가능성이 가장 중요한 원칙 — 현재 값에서 재시작",
            "고정 시간 대신 스프링, 속도 이어받기와 모멘텀 예측",
        ],
        "chips": ["response", "1:1 tracking", "interruptibility", "momentum"],
        "prompt": "Build this interaction with Apple's fluid-interface principles, translated for the web.\n\n1. Response: kill latency - respond on pointer-down, not on release; feedback is continuous during the interaction, not only at the end.\n2. Direct manipulation: 1:1 tracking with Pointer Events + setPointerCapture, respect the grab offset, track a short velocity history.\n3. Interruptibility (the most important principle): never lock out input during a transition; always animate from the current presentation value; springs retarget from the current velocity; decompose 2D motion into independent X and Y springs.\n4. Behaviour over animation: use springs for anything a user can touch ({ type: 'spring', duration: 0.5, bounce: 0.2 }).\n5. Velocity handoff and momentum projection: release continues at the finger's speed and animates to where the gesture is going.\n6. Spatial consistency: symmetric paths, anchored origins. Rubber-banding at boundaries (soft resistance).\n7. Translucent materials and depth only where they convey hierarchy; reduced motion supported.\n\nTask: <describe the gesture or interaction>",
    },
    {
        "id": "animation-vocabulary", "group": "ref", "ko": "모션 용어 사전", "en": "Animation Vocabulary",
        "desc": "'팝오버 열 때 통통 튀는 거' → Pop in, 'iOS 러버밴드 스크롤' → Rubber-banding. 모호한 모션 설명을 정확한 용어로 바꾸는 역검색 용어집.",
        "rules": [
            "설명 → 정확한 용어 → AI·디자이너에게 줄 단어",
            "Entrance/Exit, Sequencing, Movement, Scroll, Feedback, Easing, Spring, Loop",
            "용어를 알면 프롬프트가 짧고 정확해진다",
        ],
        "chips": ["reverse glossary", "prompt-ready terms"],
        "prompt": "Turn my vague description of a motion effect into its exact animation term, then use that term in a short prompt.\n\nMy description: <e.g. 'the bouncy thing when a popover opens'>\n\n1. Name the exact term (entrances/exits, sequencing and timing, movement and transforms, transitions between states, scroll, feedback and interaction, easing, spring animations, looping and ambient motion) and the closest alternative.\n2. Explain in one line what distinguishes it.\n3. Give a one-line AI prompt that uses the right term plus typical duration/easing.",
    },
    # ── Standalone ────────────────────────────────────────────
    {
        "id": "write-swift", "group": "extra", "ko": "모던 Swift", "en": "Write Modern Swift",
        "desc": "값 타입 모델링, Swift 6 데이터 레이스 안전성, 동시성, 제네릭, API 설계, 성능·ARC, Swift Testing까지 모던 Swift 작성법. 웹 흐름 밖의 별도 스킬.",
        "rules": [
            "값 타입으로 모델링하고 실패 경로를 보이게 한다",
            "프로파일링 전엔 단일 스레드 — main-actor 기본, 액터 재진입 주의",
            "some vs any를 구분하고, 측정한 뒤 최적화한다",
        ],
        "chips": ["Swift 6 concurrency", "value types", "Swift Testing"],
        "prompt": "Write modern Swift following Swift 6 best practices.\n\n- Model data with value types; make failure paths visible with errors and optionals.\n- Concurrency: stay single-threaded until profiling says otherwise; main-actor by default; watch actor reentrancy; use @concurrent, actors and task groups deliberately; Sendable and sharing data rules; structured concurrency; SwiftUI concurrency.\n- Protocols and generics: some vs any.\n- API design: clarity at the point of use.\n- Performance: measure, then choose; ARC and object lifetime.\n- Tests with Swift Testing; use modern macros and language features.\n\nTask: <describe the Swift code to write or review>",
    },
    {
        "id": "ask-emil", "group": "extra", "ko": "스킬 라우터", "en": "Skill Router",
        "desc": "지금 상황에 어떤 스킬·흐름이 맞는지 하나를 골라 준다. 23개 스킬 위의 안내자.",
        "rules": [
            "상황에 맞는 스킬 하나(또는 짧은 순서)와 이유를 말한다",
            "전체 지도를 늘어놓지 않는다",
            "다음에 이어질 스킬을 알려 준다",
        ],
        "chips": ["router", "one recommendation"],
        "prompt": "Which motion skill fits my situation? Recommend ONE skill (or one short sequence), say why in a sentence, and name the skill I would reach for next. Do not list the whole map.\n\nMap: /ui-research, /prototype, /pick-ui-library, /animate, /choreograph, /gestures, /animate-expo, /ask-sonner, /break-ui, /review-animations, /mobile-native, /animation-performance, /fix-layout-shift, /interrupt-ui, /learn-taste, /improve-animations, /find-animation-opportunities, /remove-animations, /emil-design-eng, /apple-design, /animation-vocabulary, /write-swift.\n\nMy situation: <describe it>",
    },
]

GROUPS = [
    ("flow", "제작 흐름", "Build flow", "制作フロー", "制作流程"),
    ("upkeep", "상시 점검", "Upkeep", "保守", "日常维护"),
    ("ref", "참고", "Reference", "リファレンス", "参考"),
    ("extra", "별도", "Standalone", "単独", "独立"),
]

# Quick-reference specs shown at the top of /motion/principles/
SPECS = [
    {
        "id": "ease", "ko": "이징 (Easing)", "en": "Easing", "ja": "イージング", "zh": "缓动",
        "rows": [
            "Entering / exiting → <code>ease-out</code>",
            "Moving / morphing on screen → <code>ease-in-out</code>",
            "Hover / color change → <code>ease</code>",
            "Constant motion (marquee, progress) → <code>linear</code>",
            "Never <code>ease-in</code> on UI",
        ],
        "code": ":root {\n  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);\n  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);\n  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);\n}",
    },
    {
        "id": "duration", "ko": "지속시간 (Duration)", "en": "Duration", "ja": "時間 (Duration)", "zh": "时长 (Duration)",
        "rows": [
            "Button press feedback → <code>100–160ms</code>",
            "Tooltips, small popovers → <code>125–200ms</code>",
            "Dropdowns, selects → <code>150–250ms</code>",
            "Modals, drawers → <code>200–500ms</code>",
            "UI stays under <code>300ms</code> — modals, drawers, sheets, toasts are the documented exceptions",
        ],
        "code": "UI <= 300ms\npress 100-160ms · tooltip 125-200ms\ndropdown 150-250ms · modal/drawer 200-500ms",
    },
    {
        "id": "spring", "ko": "스프링 (Spring)", "en": "Spring", "ja": "スプリング", "zh": "弹簧",
        "rows": [
            "Apple-style → <code>{ type: \"spring\", duration: 0.5, bounce: 0.2 }</code>",
            "Traditional → <code>{ type: \"spring\", mass: 1, stiffness: 100, damping: 10 }</code>",
            "Keep bounce <code>0.1–0.3</code>; reserve bounce for drag-to-dismiss and playful interactions",
            "Springs for gestures — they carry velocity through an interruption",
        ],
        "code": "{ type: \"spring\", duration: 0.5, bounce: 0.2 }\n{ type: \"spring\", mass: 1, stiffness: 100, damping: 10 }",
    },
    {
        "id": "interrupt", "ko": "인터럽트 (Interrupt)", "en": "Interrupt", "ja": "割り込み (Interrupt)", "zh": "打断 (Interrupt)",
        "rows": [
            "Rapidly triggered → transitions, not keyframes (retarget from the current value)",
            "Gestures → springs seeded with release velocity",
            "Exit the way it entered — symmetric paths",
            "State changes on click; never block or queue input while animating",
            "Hold / press: slow deliberate phase, snappy system response (asymmetric)",
        ],
        "code": "transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1);\n/* keyframes restart from zero; transitions retarget from where it is */",
    },
    {
        "id": "frequency", "ko": "빈도 게이트 (Frequency)", "en": "Frequency Gate", "ja": "頻度ゲート", "zh": "频率门槛",
        "rows": [
            "<code>100+/day</code> · keyboard shortcuts, command palette → <strong>no animation</strong> (Raycast has none)",
            "<code>Tens/day</code> · hover, list navigation → near-imperceptible only",
            "<code>Occasional</code> · modals, drawers, toasts → standard animation",
            "<code>Rare / first-time</code> · onboarding, success, celebration → the delight budget lives here",
        ],
        "code": "100+/day  -> none\n tens/day -> near-imperceptible\n occasional -> standard\n rare       -> delight",
    },
]
