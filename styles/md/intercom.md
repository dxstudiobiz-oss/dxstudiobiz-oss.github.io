# Intercom — DESIGN.md

> Warm cream editorial spread

**Theme:** light
**Reference:** https://intercom.com

## Overview
A warm cream editorial spread: #faf9f6 canvas, whisper-weight 300 display type, sharp 4px corners on every control, warm stone #dedbd6 hairlines, black filled buttons and a single vivid violet #0007cb in tiny doses. SaansMono wide-tracked labels.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Canvas Cream | `#faf9f6` | Primary page canvas |
| Pure White | `#ffffff` | Card surfaces, screenshot backgrounds |
| Linen | `#f1eee9` | Secondary surface, elevated cards |
| Hairline | `#dedbd6` | Hairline borders, dividers, input outlines |
| Silver | `#b8b8b8` | Icon strokes at rest, low-emphasis glyphs |
| Smoke | `#888888` | Disabled text, placeholder copy |
| Graphite | `#585858` | Tertiary text, helper copy |
| Iron | `#414141` | Secondary text, supporting copy |
| Ink | `#111111` | Primary text, headings, body copy |
| Electric Violet | `#0007cb` | Brand accent used sparingly for emphasis |

## Typography
- **Display:** Saans (fallback: Inter, Söhne, sans-serif) — 80px / 300 / 0.95, tracking -0.03em
- **Body:** Saans (fallback: Inter, system-ui, sans-serif)
- **Editorial serif:** Serrif
- **Mono:** SaansMono

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 80px | 300 | 0.95 | -0.03em |
| display-sm | 54px | 300 | 1.0 | -0.02em |
| heading | 32px | 300 | 1.0 | -0.01em |
| body | 16px | 400 | 1.5 | 0 |
| label | 12px | 400 | 1.2 | 0.1em |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1200px
- Section gap: 64-96px
- Card padding: 24-32px
- Element gap: 8-16px

| Element | Border radius |
|---------|---------------|
| cards | 4px |
| buttons | 4px |
| inputs | 4px |
| nav | 4px |
| tags | 4px |

## Do
- Set all display headlines at weight 300 — the whisper-weight is the most recognizable choice.
- Use warm cream (#faf9f6) as the default page background.
- Apply SaansMono at 12px with 1.2px letter-spacing for tags, labels, and micro-copy.
- Use black (#000000) for filled primary buttons — never the brand violet.
- Apply 4px border-radius universally.
- Allow display headlines to reach 80px with line-height 0.95 and -2.4px letter-spacing.
- Use the vivid violet (#0007cb) sparingly — maximum once or twice per screen.
- Set section vertical gaps at 64-96px.

## Don't
- Never set display type at weight 700 or above.
- Never use pure white (#ffffff) as the primary page canvas.
- Never apply border-radius above 4px.
- Never use cool grays — all grays must have a warm undertone.
- Never use the brand violet as a button fill.
- Never use shadows or drop-shadows on cards, buttons, or panels.
- Never add a hard divider line between sections; never use a gradient.

## CSS Variables
```css
:root {
  --color-bg: #faf9f6;
  --color-surface: #f1eee9;
  --color-text: #111111;
  --color-muted: #585858;
  --color-accent: #0007cb;
  --color-action: #000000;
  --color-action-text: #ffffff;
  --radius-card: 4px;
  --font-display: "Saans", Inter, Söhne, sans-serif;
  --font-body: "Saans", Inter, system-ui, sans-serif;
}
```
