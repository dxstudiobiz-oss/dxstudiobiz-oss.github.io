# Wise — DESIGN.md

> Deep moss with lime voltage

**Theme:** light
**Reference:** https://wise.com

## Overview
Deep forest ink (#163300) and one electric lime (#9fe870) on a white canvas. Wise Sans 900 shouts oversized headlines; the rest is Inter on #e8ebe6 soft gray surfaces. Pills are the default shape, cards sit at 10px.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Paper | `#ffffff` | Page canvas, inverted card surfaces |
| Fog | `#e8ebe6` | Card surfaces, section dividers |
| Pebble | `#868685` | Muted secondary text, placeholders |
| Slate | `#6a6c6a` | Supporting body text, helper labels |
| Charcoal | `#454745` | Primary body copy, dense UI |
| Forest Ink | `#163300` | Brand dark — text, dark sections, nav |
| Obsidian | `#0e0f0c` | Display headlines, high-contrast headings |
| Lime Voltage | `#9fe870` | Primary action fills, active states |
| Spruce | `#054d28` | Secondary dark green for surfaces |
| Linen Mist | `#e2f6d5` | Pale green highlight surface |

## Typography
- **Display:** Wise Sans (fallback: Inter, system-ui, sans-serif) — 105px / 900 / 0.9, tracking -0.03em
- **Body:** Inter (fallback: system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 105px | 900 | 0.9 | -0.03em |
| heading | 52px | 400 | 1.5 | -0.01em |
| subheading | 22px | 600 | 1.0 | -0.008em |
| body | 18px | 400 | 1.44 | -0.003em |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1200px
- Section gap: 64-80px
- Card padding: 24px
- Element gap: 8-12px

| Element | Border radius |
|---------|---------------|
| cards | 10px |
| inputs | 10px |
| large cards | 28px |
| buttons | 9999px |
| tags | 9999px |

## Do
- Set display headlines in Wise Sans weight 900 with tight -0.03em tracking; do not soften to 700.
- Use Lime Voltage (#9fe870) exclusively for primary action fills and active states.
- Default to 9999px radius for all buttons, tags, and nav segments.
- Use Forest Ink (#163300) for text and dark surfaces, not pure black.
- Apply tight negative letter-spacing at large sizes (-0.030em at 100px+ down to -0.003em at 12px).
- Pair a filled primary CTA with an underlined text link as the secondary action.
- Invert section backgrounds from white to Forest Ink to create rhythm.

## Don't
- Do not use Charcoal (#454745) for display headlines — use Obsidian or Forest Ink.
- Do not introduce gradients, drop shadows beyond hairline borders, or decorative blurs.
- Do not use Lime Voltage as text color on light backgrounds.
- Do not use sharp corners (0-4px radius) on buttons, tags, or nav elements.
- Do not set display headlines in Inter — Wise Sans 900 is the only voice for 60px+ type.
- Do not stack multiple lime elements close together.
- Do not use #000000 for body text; Charcoal (#454745) at 18px is the baseline.

## CSS Variables
```css
:root {
  --color-bg: #ffffff;
  --color-surface: #e8ebe6;
  --color-text: #163300;
  --color-muted: #868685;
  --color-accent: #9fe870;
  --color-action: #9fe870;
  --color-action-text: #163300;
  --radius-card: 10px;
  --font-display: "Wise Sans", Inter, system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
}
```
