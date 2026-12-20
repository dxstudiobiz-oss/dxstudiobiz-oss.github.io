# Slush — DESIGN.md

> Inflatable sticker universe on pastel paper

**Theme:** light
**Reference:** https://slush.app

## Overview
An inflatable sticker universe on pastel paper: sky-wash #dceeff hero, a six-color sticker palette, black 1px outlines, pill controls and 20-40px cards. Display type is huge and crushed (0.75-0.80 leading); no shadows, no gradients.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Paper White | `#ffffff` | Page canvas, card surfaces |
| Sky Wash | `#dceeff` | Hero section background, light blue pastel ground |
| Concrete Gray | `#cccccc` | Secondary section background |
| Carbon | `#000000` | Primary text, card borders, filled CTA |
| Electric Blue | `#4da2ff` | Dominant brand color, ribbons, card washes |
| Mint Pop | `#55db9c` | Decorative highlight wash |
| Lavender | `#e9ccff` | Soft accent wash for cards and stickers |
| Ember | `#fb4903` | Hot sticker accent, badge fills |
| Sunburst | `#ffd731` | Sticker coin fills, highlight accents |
| Voltage Violet | `#5c4ade` | Deep accent for stickers and secondary CTAs |

## Typography
- **Display:** Lateral (fallback: Druk, Bowlby One, Impact, sans-serif) — 281px / 800 / 0.8, tracking 0
- **Body:** Aeonik Pro (fallback: Inter, system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 281px | 800 | 0.8 | 0 |
| display-sm | 110px | 800 | 0.8 | 0 |
| heading | 64px | 500 | 1.0 | -0.01em |
| subheading | 30px | 500 | 1.1 | 0.03em |
| body | 16px | 500 | 1.25 | -0.01em |
| label | 12px | 500 | 1.0 | 0.032em |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1440px
- Section gap: 48px
- Card padding: 24px
- Element gap: 4-12px

| Element | Border radius |
|---------|---------------|
| cards | 20px |
| elevated cards | 40px |
| body | 30px |
| wallet icons | 16px |
| buttons | 9999px |
| tags | 9999px |

## Do
- Use Lateral 800 at 200-640px with line-height 0.75-0.80 for display headlines.
- Apply the six-color sticker palette as a shared set — use multiple colors per screen.
- Set all interactive elements (nav, buttons, cards) to 1px solid #000000 borders.
- Round nav, buttons, and tags to 9999px and cards to 20-40px.
- Pair every display headline with a 3D blue ribbon or sticker cluster.
- Use Aeonik Pro 700 with 0.030-0.032em letter-spacing for nav, button, and uppercase label text.
- Alternate section backgrounds across #dceeff, #ffffff, and #cccccc.

## Don't
- Do not use any border-radius under 16px for cards or under 9999px for buttons/tags.
- Do not set line-height above 0.85 on Lateral display text.
- Do not use blue (#4da2ff) as a CTA fill or link color.
- Do not add box-shadows to cards, buttons, or surfaces.
- Do not use green (#55db9c) as a success state color.
- Do not constrain the page to a max-width under 1280px.
- Do not use gradients anywhere.

## CSS Variables
```css
:root {
  --color-bg: #ffffff;
  --color-surface: #dceeff;
  --color-text: #000000;
  --color-muted: #cccccc;
  --color-accent: #5c4ade;
  --color-action: #000000;
  --color-action-text: #ffffff;
  --radius-card: 20px;
  --font-display: "Lateral", Druk, Bowlby One, Impact, sans-serif;
  --font-body: "Aeonik Pro", Inter, system-ui, sans-serif;
}
```
