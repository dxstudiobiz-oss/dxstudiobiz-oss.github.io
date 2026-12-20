# Vercel — DESIGN.md

> Typeset terminal on white paper

**Theme:** light
**Reference:** https://vercel.com

## Overview
Disciplined monochrome: near-white #fafafa canvas, #171717 headings, hairline borders and zero decorative color. Geist Sans whispers at hero scale (weight 400-450, -0.06em tracking) while Geist Mono stamps labels in uppercase.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Paper White | `#fafafa` | Page canvas, card surfaces, light button fills |
| Pure White | `#ffffff` | Elevated card surfaces, input fields |
| Hairline | `#ebebeb` | 1px borders on buttons, links and cards |
| Ash | `#c9c9c9` | Disabled text, muted labels |
| Smoke | `#a8a8a8` | Tertiary text, placeholder copy |
| Stone | `#666666` | Muted captions, helper text |
| Charcoal | `#4d4d4d` | Body paragraph text, card descriptions |
| Obsidian | `#171717` | Primary headings, filled buttons, nav borders |
| Terminal Green | `#297a3a` | Success indicator and terminal accents |

## Typography
- **Display:** Geist Sans (fallback: Inter, system-ui, sans-serif) — 64px / 400 / 1.0, tracking -0.06em
- **Body:** Geist Sans (fallback: Inter, system-ui, sans-serif)
- **Mono:** Geist Mono

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 64px | 400 | 1.0 | -0.06em |
| heading-lg | 56px | 450 | 1.0 | -0.06em |
| heading | 30px | 500 | 1.1 | -0.05em |
| body | 16px | 400 | 1.5 | 0 |
| small | 14px | 400 | 1.43 | 0 |
| label | 12px | 500 | 1.0 | 0.071em |

## Spacing & Shape
- Base unit: 4px
- Density: compact
- Max width: 1280px
- Section gap: 96-128px
- Card padding: 16px
- Element gap: 12px

| Element | Border radius |
|---------|---------------|
| cards | 6px |
| buttons | 6px |
| bordered containers | 6px |
| nav | 2px |
| pills | 9999px |

## Do
- Use #171717 for all primary text and filled buttons — never pure #000000 for text.
- Apply 6px radius to all cards, buttons, and bordered containers; 9999px only for pill-shaped nav actions.
- Set headlines at weight 400-450 with -0.06em letter-spacing at 56-64px.
- Use Geist Mono 11-12px uppercase with 0.071em tracking for eyebrows, labels, and metadata.
- Build depth with hairline borders (0 0 0 1px rgba(0,0,0,0.08)) — never with drop-shadow.
- Space sections at 96-128px vertical gaps with no background shifts or dividers.
- Prefix CLI commands with ▲ and confirmations with ✓ in #297a3a.

## Don't
- Never introduce a chromatic color outside Terminal Green (#297a3a) and the spectrum gradient.
- Never use border-radius larger than 6px on cards or rectangular buttons.
- Never set body or heading type in any color other than the #171717 / #4d4d4d / #666666 scale.
- Never use drop-shadows for elevation — hairline rings only.
- Never use light or semibold (300 or 600-700) weights for headlines.
- Never set line-height above 1.0 for display sizes (56-64px).
- Never use Geist Sans for labels, metadata, or code — Geist Mono owns that space.

## CSS Variables
```css
:root {
  --color-bg: #fafafa;
  --color-surface: #ffffff;
  --color-text: #171717;
  --color-muted: #a8a8a8;
  --color-accent: #297a3a;
  --color-action: #171717;
  --color-action-text: #ffffff;
  --radius-card: 6px;
  --font-display: "Geist Sans", Inter, system-ui, sans-serif;
  --font-body: "Geist Sans", Inter, system-ui, sans-serif;
}
```
