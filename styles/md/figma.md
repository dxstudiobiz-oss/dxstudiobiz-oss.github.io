# Figma — DESIGN.md

> White gallery wall with a single indigo spotlight

**Theme:** light
**Reference:** https://www.figma.com

## Overview
A pure white gallery wall with one electric indigo spotlight (#4d49fc). Achromatic chrome, ultra-light 320-340 weight hero headlines, a three-tier radius system (2/8/16/50px) and pastel illustration accents only.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Paper White | `#ffffff` | Page canvas, card surfaces |
| Soft Mist | `#e2e2e2` | Subtle card surface, secondary panels |
| Graphite | `#595959` | Muted helper text, secondary labels |
| Ink Black | `#000000` | Primary text, icon strokes, borders |
| Electric Indigo | `#4d49fc` | Primary CTA buttons, active nav, brand focal points |
| Figma Cyan | `#00b6ff` | Logo accent, decorative highlight |
| Figma Green | `#24cb71` | Logo accent, decorative highlight |
| Figma Orange | `#ff7237` | Logo accent, decorative highlight |
| Lime Wash | `#e4ff97` | Decorative illustration fill |
| Lilac | `#c4baff` | Decorative illustration fill |

## Typography
- **Display:** figmaSans (fallback: Inter, system-ui, sans-serif) — 72px / 320 / 1.0, tracking -0.02em
- **Body:** figmaSans (fallback: Inter, system-ui, sans-serif)
- **Mono:** figmaMono

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 72px | 320 | 1.0 | -0.02em |
| heading-lg | 56px | 330 | 1.1 | -0.02em |
| heading | 24px | 520 | 1.35 | -0.01em |
| body | 18px | 330 | 1.4 | -0.007em |
| small | 16px | 400 | 1.4 | -0.007em |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1200px
- Section gap: 80-120px
- Card padding: 16-24px
- Element gap: 12-16px

| Element | Border radius |
|---------|---------------|
| cards | 16px |
| buttons | 50px |
| inputs | 8px |
| tags | 8px |
| icons | 2px |

## Do
- Use Electric Indigo (#4d49fc) for exactly one CTA per viewport.
- Set hero headlines at 56-72px figmaSans weight 320-340 — the ultra-light weight is the signature.
- Apply the 50px pill radius to primary action buttons and tag chips; 8px for ghost controls and inputs.
- Use 16px radius for cards and 2px for fine UI elements — the 2/8/16/50 radius system is the whole curvature language.
- Pair black (#000000) text on white (#ffffff); introduce graphite (#595959) only for de-emphasized metadata.
- Use figmaMono with positive tracking (+0.03em to +0.05em) for code and technical annotations.
- Let community galleries and product screenshots carry all decorative color.

## Don't
- Do not apply color fills to secondary buttons.
- Do not use weights above 520 for body or heading text in user-facing content; 700 for labels only.
- Do not add drop shadows to cards in grid layouts.
- Do not use 50px radius on cards or inputs — the pill shape is button-exclusive.
- Do not introduce new chromatic colors to the UI palette.
- Do not set body text below 16px (figmaMono 12px is annotation-only).
- Do not use letter-spacing outside the -0.02em to +0.05em range.

## CSS Variables
```css
:root {
  --color-bg: #ffffff;
  --color-surface: #e2e2e2;
  --color-text: #000000;
  --color-muted: #595959;
  --color-accent: #4d49fc;
  --color-action: #4d49fc;
  --color-action-text: #ffffff;
  --radius-card: 16px;
  --font-display: "figmaSans", Inter, system-ui, sans-serif;
  --font-body: "figmaSans", Inter, system-ui, sans-serif;
}
```
