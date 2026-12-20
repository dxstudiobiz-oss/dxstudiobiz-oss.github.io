# Perplexity AI — DESIGN.md

> Scholar's parchment behind clean glass

**Theme:** light
**Reference:** https://perplexity.ai

## Overview
A warm-paper research desk: #faf8f5 parchment canvas, ink #27251e text, hairline #d1d1cd borders and one restrained deep teal (#016a71) for selected states. Compact 16px cards and quiet weights capped at 500.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Parchment | `#faf8f5` | Page canvas, card surfaces, nav backgrounds |
| Soft Paper | `#fdfbfa` | Slightly elevated card surface |
| Warm Mist | `#d1d1cd` | Hairline card and input borders |
| Ash | `#92918b` | Muted helper text, secondary labels |
| Graphite | `#72706b` | Nav icons, secondary button text |
| Ink | `#27251e` | Primary text, button backgrounds |
| Pure Black | `#000000` | High-contrast text accents |
| Deep Teal | `#016a71` | Active nav background, selected fills, brand accent |

## Typography
- **Display:** pplxSans (fallback: Inter, system-ui, sans-serif) — 16px / 400 / 1.5, tracking 0
- **Body:** pplxSans (fallback: Inter, system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| subheading | 16px | 400 | 1.5 | 0 |
| body | 14px | 400 | 1.43 | 0 |
| label | 14px | 500 | 1.43 | 0 |
| caption | 12px | 400 | 1.33 | 0 |
| micro | 11px | 500 | 1.5 | 0 |

## Spacing & Shape
- Base unit: 4px
- Density: compact
- Max width: 900px
- Section gap: 32px
- Card padding: 16px
- Element gap: 8px

| Element | Border radius |
|---------|---------------|
| cards | 16px |
| inputs | 12px |
| filled buttons | 12px |
| ghost buttons | 6px |
| chips | 9999px |

## Do
- Use Parchment (#faf8f5) as the base canvas for all full-page backgrounds.
- Set primary text to Ink (#27251e); use Pure Black (#000000) only for maximum-weight UI elements.
- Reserve Deep Teal (#016a71) exclusively for active nav states, badge fills, and search highlights.
- Use 16px radius for cards, 12px for inputs and filled buttons, 6px for ghost buttons, 9999px for chips.
- Keep type weights between 400 and 500 only.
- Apply 1px Warm Mist (#d1d1cd) borders for hairline card/button outlines.
- Use the pplxSans scale: 16px/1.5 body, 14px/1.43 labels, 12px/1.33 micro, 11px/1.5 badges.

## Don't
- Do not introduce new accent colors — the system is monochrome with one teal.
- Do not use bold (600+) weights.
- Do not add drop shadows beyond the single 1px subtle shadow on cards.
- Do not use pure white (#ffffff) as a surface color.
- Do not apply teal to text or iconography in body content.
- Do not exceed the 900px max-width for the main content column.
- Do not add gradients, blurs, or decorative imagery to component surfaces.

## CSS Variables
```css
:root {
  --color-bg: #faf8f5;
  --color-surface: #fdfbfa;
  --color-text: #27251e;
  --color-muted: #72706b;
  --color-accent: #016a71;
  --color-action: #016a71;
  --color-action-text: #ffffff;
  --radius-card: 16px;
  --font-display: "pplxSans", Inter, system-ui, sans-serif;
  --font-body: "pplxSans", Inter, system-ui, sans-serif;
}
```
