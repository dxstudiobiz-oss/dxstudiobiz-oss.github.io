# Notion — DESIGN.md

> Warm paper notebook under afternoon sun

**Theme:** light
**Reference:** https://notion.so

## Overview
A warm paper notebook under afternoon sun: #f6f5f4 canvas, #ffffff cards with rgba hairline borders, NotionInter display type with aggressive negative tracking, and rotating accent panels (marigold, coral, sky). One blue #0075de for primary actions.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Paper Warmth | `#f6f5f4` | Page canvas, hero and section backgrounds |
| Pure White | `#ffffff` | Card surfaces, elevated panels |
| Stone | `#757575` | Secondary nav text, muted helper text |
| Slate | `#696969` | Card body text, secondary content |
| Graphite | `#615d59` | Warm-cast body text |
| Ink Black | `#000000` | Primary text, nav links, headings |
| Sky Tint | `#e6f3fe` | Ghost CTA background, soft blue wash |
| Notion Blue | `#0075de` | Primary CTA fill, active nav accent |
| Marigold | `#ffb110` | Hero pill highlights, feature card background |
| Coral | `#f64932` | Decorative card backgrounds, hero pill |
| Sky Wash | `#62aef0` | Decorative backgrounds, heading highlight |
| Midnight Ink | `#02093a` | Deep accent panel background |

## Typography
- **Display:** NotionInter (fallback: Inter, system-ui, sans-serif) — 96px / 600 / 1.04, tracking -0.048em
- **Body:** NotionInter (fallback: Inter, system-ui, sans-serif)
- **Editorial serif:** Lyon Text

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display-lg | 96px | 600 | 1.04 | -0.048em |
| display | 72px | 500 | 1.21 | -0.028em |
| heading | 40px | 400 | 1.5 | -0.01em |
| subheading | 22px | 700 | 1.27 | -0.01em |
| body | 16px | 400 | 1.5 | 0 |
| small | 14px | 400 | 1.5 | 0 |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1440px
- Section gap: 80px
- Card padding: 24px
- Element gap: 8px

| Element | Border radius |
|---------|---------------|
| cards | 12px |
| buttons | 8px |
| small | 4px |
| pills | 9999px |

## Do
- Use #f6f5f4 as the page canvas and #ffffff for card surfaces.
- Reserve #0075de for the single primary action per screen.
- Apply negative letter-spacing to all display sizes: -4.6px at 96px, -2px at 72px, -1.9px at 54px.
- Use 1px solid borders at rgba(0,0,0,0.08) instead of shadows.
- Use 12px border-radius for cards and 8px for buttons; reserve 9999px for pills only.
- Paint feature-block backgrounds with accent hues (#ffb110, #f64932, #62aef0, #02093a).
- Keep motion at 200ms with ease timing for hovers and transitions.

## Don't
- Do not use pure #ffffff as the page background.
- Do not add shadows to content cards.
- Do not use multiple chromatic button colors in the same view.
- Do not use #000000 at 100% for all text — build hierarchy through alpha.
- Do not use Lyon Text for UI labels or navigation.
- Do not apply border-radius larger than 12px to rectangular content.
- Do not use gradients — the system is strictly flat fills.

## CSS Variables
```css
:root {
  --color-bg: #f6f5f4;
  --color-surface: #ffffff;
  --color-text: #000000;
  --color-muted: #757575;
  --color-accent: #0075de;
  --color-action: #0075de;
  --color-action-text: #ffffff;
  --radius-card: 12px;
  --font-display: "NotionInter", Inter, system-ui, sans-serif;
  --font-body: "NotionInter", Inter, system-ui, sans-serif;
}
```
