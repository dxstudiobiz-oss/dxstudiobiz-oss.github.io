# Ramp — DESIGN.md

> Editorial finance desk with a neon highlighter

**Theme:** light
**Reference:** https://ramp.com

## Overview
Black-and-white editorial finance desk with one neon highlighter yellow (#e4f222). Single-weight lausanne 400 typography, hairline #e5e7eb borders instead of shadows, and a 6/10/12/16px radius system.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Bone | `#f4f2f0` | Page canvas, warm off-white base |
| Paper | `#ffffff` | Card surfaces, modal panels |
| Hairline | `#e5e7eb` | Card borders, dividers, structural outlines |
| Smoke | `#d3d3d3` | Subtle borders, muted backgrounds |
| Ash | `#6d6c6b` | Secondary text, hushed captions |
| Ink | `#0c0a08` | Primary text, headings |
| Obsidian | `#1a1919` | Dark panels, navigation bar, inverted sections |
| Highlighter Yellow | `#e4f222` | Primary action fill, live counters, active states |

## Typography
- **Display:** lausanne (fallback: Inter, IBM Plex Sans, sans-serif) — 64px / 400 / 1.0, tracking 0
- **Body:** lausanne (fallback: Inter, system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 64px | 400 | 1.0 | 0 |
| heading-lg | 40px | 400 | 1.05 | 0 |
| heading | 28px | 400 | 1.14 | 0 |
| subheading | 20px | 400 | 1.3 | 0 |
| body | 16px | 400 | 1.5 | 0 |
| label | 10px | 400 | 1.2 | 0.018em |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1200px
- Section gap: 64-128px
- Card padding: 20-24px
- Element gap: 8px

| Element | Border radius |
|---------|---------------|
| cards | 16px |
| wash cards | 12px |
| buttons | 6px |
| tags | 6px |
| inputs | 10px |

## Do
- Use lausanne at weight 400 exclusively — hierarchy comes from size and tracking.
- Use #e4f222 only for primary action fills, live counters, and active states.
- Express card elevation with 1px #e5e7eb borders on #ffffff fills — avoid box-shadow.
- Set display headlines at 64/48/40px with line-height ≤ 1.05.
- Apply 0.018em positive letter-spacing on 10px uppercase micro-labels.
- Use 6px radius for buttons and tags, 10px for inputs, 12px for wash cards, 16px for content cards.
- Include ss01 in font-feature-settings on every lausanne declaration.

## Don't
- Do not introduce additional chromatic accent colors.
- Do not use bold or semibold font weights.
- Do not apply box-shadow to content cards, modals, or panels.
- Do not use #0c0a08 as a background fill for large sections — use #1a1919 for inverted panels.
- Do not center body text or headlines.
- Do not add decorative gradients, illustrations, or stock photography.
- Do not use radii outside 6/10/12/16px — never 4px or fully pill shapes.

## CSS Variables
```css
:root {
  --color-bg: #f4f2f0;
  --color-surface: #ffffff;
  --color-text: #0c0a08;
  --color-muted: #6d6c6b;
  --color-accent: #e4f222;
  --color-action: #e4f222;
  --color-action-text: #0c0a08;
  --radius-card: 16px;
  --font-display: "lausanne", Inter, IBM Plex Sans, sans-serif;
  --font-body: "lausanne", Inter, system-ui, sans-serif;
}
```
