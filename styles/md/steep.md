# Steep — DESIGN.md

> Serif analytics on warm paper

**Theme:** light
**Reference:** https://steep.app

## Overview
Serif analytics on warm paper: white canvas, Signifier 400 headline serif, Sohne half-step weights, a single blush-peach #fbe1d1 accent card and pill buttons. 24px cards, hairline borders, flat shadows.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Paper White | `#ffffff` | Page canvas, elevated card surfaces |
| Mist Gray | `#f2f2f3` | Card surfaces, secondary backgrounds, input fills |
| Smoke Gray | `#a3a6af` | Placeholder text, disabled labels |
| Ash Gray | `#979799` | Tertiary labels, category tags |
| Slate Gray | `#777b86` | Link color, muted helper text, footer copy |
| Ink Black | `#17191c` | Primary text, filled buttons, nav logo |
| Blush Peach | `#fbe1d1` | Accent card background, warm highlight |
| Sienna Brown | `#5d2a1a` | Text and strokes on peach surfaces |

## Typography
- **Display:** Signifier (fallback: GT Sectra, Source Serif 4, Georgia, serif) — 90px / 400 / 1.3, tracking -0.025em
- **Body:** Sohne (fallback: Inter, system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 90px | 400 | 1.3 | -0.025em |
| heading-lg | 64px | 400 | 1.3 | -0.015em |
| heading | 44px | 400 | 1.3 | -0.015em |
| subheading | 22px | 400 | 1.5 | 0 |
| body | 18px | 400 | 1.5 | -0.009em |
| small | 14px | 450 | 1.5 | 0 |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1200px
- Section gap: 80px
- Card padding: 20px
- Element gap: 8px

| Element | Border radius |
|---------|---------------|
| cards | 24px |
| elevated cards | 20px |
| small cards | 16px |
| inputs | 16px |
| images | 12px |
| buttons | 9999px |

## Do
- Use Signifier weight 400 at 44/64/90px for all display and heading copy.
- Use the peach #fbe1d1 card surface at most once per page and only for editorial emphasis.
- Set border-radius to 9999px on all buttons and 24px on all content cards.
- Pair every filled pill button (#17191c) with a ghost pill button as secondary action.
- Use Sohne half-step weights (430, 450, 480) for body hierarchy before reaching weight 500.
- Set letter-spacing to -0.025em on 90px display, -0.015em on 64/44px headings.
- Keep the 4px base unit and 80px section gaps.

## Don't
- Do not use chromatic colors beyond the peach/brown pair.
- Do not use bold (600+) or semibold (500) weights in Signifier.
- Do not apply drop shadows to content cards.
- Do not use border-radius below 16px on cards or below 9999px on buttons.
- Do not underline inline text links at rest — the arrow suffix carries the affordance.
- Do not place the peach card on a non-white section background.
- Do not use #5d2a1a Sienna Brown outside peach surfaces.

## CSS Variables
```css
:root {
  --color-bg: #ffffff;
  --color-surface: #f2f2f3;
  --color-text: #17191c;
  --color-muted: #777b86;
  --color-accent: #fbe1d1;
  --color-action: #17191c;
  --color-action-text: #ffffff;
  --radius-card: 24px;
  --font-display: "Signifier", GT Sectra, Source Serif 4, Georgia, serif;
  --font-body: "Sohne", Inter, system-ui, sans-serif;
}
```
