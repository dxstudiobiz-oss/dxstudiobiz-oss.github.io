# Brex — DESIGN.md

> White concrete, single ember

**Theme:** light
**Reference:** https://brex.com

## Overview
White concrete with a single ember: near-white #ffffff canvas, compressed Inter type and one orange #ff5900 for primary actions only. Flat 12px surfaces, hairline borders, dark #000710 footer bookends.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Paper | `#ffffff` | Page background, card surfaces |
| Fog | `#f3f3f7` | Secondary surface, input backgrounds |
| Mist | `#b9bbc6` | Hairline borders, dividers, disabled states |
| Steel | `#8b8d98` | Muted icon strokes, placeholders |
| Pewter | `#6f737b` | Tertiary body text, helper text |
| Graphite | `#60646c` | Secondary body text, subhead descriptions |
| Ink | `#000000` | Primary headings, body text |
| Abyss | `#000710` | Footer background, deepest dark surface |
| Carbon | `#15191e` | Announcement bar, dark headers |
| Ember | `#ff5900` | Primary action, link and tab indicator |

## Typography
- **Display:** Flecha (fallback: Inter, system-ui, sans-serif) — 72px / 500 / 1.0, tracking -0.03em
- **Body:** Inter (fallback: system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 72px | 500 | 1.0 | -0.03em |
| heading-lg | 48px | 500 | 1.0 | -0.025em |
| heading | 36px | 500 | 1.11 | -0.02em |
| subheading | 24px | 500 | 1.21 | -0.01em |
| body | 16px | 400 | 1.5 | -0.01em |
| small | 14px | 400 | 1.5 | -0.01em |

## Spacing & Shape
- Base unit: 8px
- Density: comfortable
- Max width: 1200px
- Section gap: 48-80px
- Card padding: 24-32px
- Element gap: 8-16px

| Element | Border radius |
|---------|---------------|
| cards | 12px |
| buttons | 12px |
| inputs | 12px |
| tags | 6px |

## Do
- Use Ember (#ff5900) for exactly one purpose per region: the primary action.
- Apply Inter's negative tracking to every size: -0.01em at 24px and below, -0.02em at 36px, -0.03em at 72px.
- Use 12px border-radius on all interactive surfaces; 6px only for inline tags and small chips.
- Keep section gaps at 48-80px and card padding at 24-32px.
- Default to Paper (#ffffff) canvas with Fog (#f3f3f7) for section-level contrast.
- Use Graphite (#60646c) for body paragraphs and Pewter (#6f737b) for helper/caption text.
- Set font-feature-settings to disable calt and liga on Inter for a neutral engineered feel.

## Don't
- Do not introduce a second accent color.
- Do not use shadows for card elevation — use Paper/Fog contrast and 1px Mist borders.
- Do not use Flecha for body or sub-headings — it is a display face only.
- Do not center body text paragraphs; headlines can be centered.
- Do not use Ember for text links inside paragraphs — inline body links use Ink with an underline.
- Do not mix border-radius values within a component group.
- Do not use the announcement bar background (#15191e) as a generic dark surface inside the body.

## CSS Variables
```css
:root {
  --color-bg: #ffffff;
  --color-surface: #f3f3f7;
  --color-text: #000000;
  --color-muted: #6f737b;
  --color-accent: #ff5900;
  --color-action: #ff5900;
  --color-action-text: #ffffff;
  --radius-card: 12px;
  --font-display: "Flecha", Inter, system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
}
```
