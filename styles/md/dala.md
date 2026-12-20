# Dala — DESIGN.md

> Constellation floating on black velvet

**Theme:** dark
**Reference:** https://dala.craftedbygc.com

## Overview
A dark stage: pure black void, giant weight-400 headlines with -0.04em tracking, ultra-light 200 body copy and a single electric iris (#8052ff) pill button, with amber sparks for emphasis.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Void | `#000000` | Page canvas, section backgrounds |
| Bone White | `#ffffff` | Headlines, body text, icon fills |
| Silver Mist | `#bdbdbd` | Tertiary body text, captions |
| Ash Gray | `#9a9a9a` | Muted nav text, ghost links, secondary labels |
| Electric Iris | `#8052ff` | Primary action buttons, logo mark |
| Saffron Spark | `#ffb829` | Highlight emphasis, accent links |
| Deep Verdant | `#15846e` | Secondary surface tint, gradient stop |

## Typography
- **Display:** PPNeueMontreal (fallback: Inter, system-ui, sans-serif) — 113px / 400 / 1.1, tracking -0.04em
- **Body:** PPNeueMontreal (fallback: Inter, system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 113px | 400 | 1.1 | -0.04em |
| heading-lg | 78px | 400 | 0.9 | -0.04em |
| heading | 48px | 400 | 1.1 | -0.04em |
| body | 18px | 200 | 1.5 | 0 |
| nav | 14px | 600 | 1.0 | 0.025em |

## Spacing & Shape
- Base unit: 6px
- Density: comfortable
- Max width: 1280px
- Section gap: 60-120px
- Card padding: 24-38px
- Element gap: 6-18px

| Element | Border radius |
|---------|---------------|
| buttons | 24px |
| cards | 24px |
| nav | 24px |

## Do
- Use #8052ff (Electric Iris) exclusively for filled action buttons.
- Set every headline at weight 400, never bold — hierarchy comes from scale (78-113px) and tracking.
- Use PPNeueMontreal weight 200 for 18px body text — the ultra-light weight is a signature.
- Maintain pure #000000 black as every section background — the void is the design.
- Apply -0.04em letter-spacing on all display sizes 42px and above.
- Use 24px border-radius for buttons, cards, and nav elements.
- Let particle constellations be the only hero imagery.

## Don't
- Do not use filled violet (#8052ff) for large background blocks or full sections.
- Do not set body text at weight 400 — the signature ultra-light (200) body copy sets the reading experience.
- Do not introduce card containers with borders, shadows, or background fills.
- Do not use browser-default link blue (#0000ee); use #ffb829 amber or #ffffff for links.
- Do not add gradients to UI components.
- Do not place multiple filled buttons in proximity — one violet pill per view.

## CSS Variables
```css
:root {
  --color-bg: #000000;
  --color-surface: #000000;
  --color-text: #ffffff;
  --color-muted: #9a9a9a;
  --color-accent: #8052ff;
  --color-action: #8052ff;
  --color-action-text: #ffffff;
  --radius-card: 24px;
  --font-display: "PPNeueMontreal", Inter, system-ui, sans-serif;
  --font-body: "PPNeueMontreal", Inter, system-ui, sans-serif;
}
```
