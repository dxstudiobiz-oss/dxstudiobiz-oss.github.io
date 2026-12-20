# OpenAI — DESIGN.md

> Research lab notebook at noon

**Theme:** light
**Reference:** https://openai.com

## Overview
A typographic editorial canvas: pure white, near-black type and almost no color. The single black filled button is the only punctuation; hairline rgba borders, 6px cards, pill controls and 17px/1.65 body copy.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Paper | `#ffffff` | Page canvas, card surfaces, input fills |
| Ash | `#f1f1f1` | Subtle surface elevation, hover states |
| Hairline | `#0000001f` | All borders, dividers, card outlines |
| Smoke | `#8f8f8f` | Tertiary text, disabled states, placeholders |
| Graphite | `#666666` | Muted captions, helper text |
| Obsidian | `#000000` | Primary text, filled action button |

## Typography
- **Display:** OpenAI Sans (fallback: Inter, Söhne, system-ui, sans-serif) — 48px / 500 / 1.16, tracking -0.03em
- **Body:** OpenAI Sans (fallback: Inter, system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 48px | 500 | 1.16 | -0.03em |
| heading | 28px | 600 | 1.21 | 0.011em |
| subheading | 22px | 500 | 1.26 | -0.01em |
| body | 17px | 400 | 1.65 | -0.01em |
| small | 14px | 500 | 1.4 | -0.01em |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1200px
- Section gap: 32-64px
- Card padding: 12px
- Element gap: 12-16px

| Element | Border radius |
|---------|---------------|
| cards | 6px |
| images | 6px |
| buttons | 9999px |
| inputs | 9999px |
| links | 4px |

## Do
- Use #000000 as the sole filled button color.
- Set all borders to rgba(0,0,0,0.12) rather than a gray hex.
- Apply 9999px radius to all buttons, tags, and inputs.
- Use 6px radius for cards and images.
- Set body text at 17px with 1.65 line-height and -0.01em tracking.
- Use weight 500 for navigation, labels, and subheads; 600 only for the 28px heading tier.
- Trust whitespace over dividers — separate sections with 32-64px gaps.

## Don't
- Do not introduce accent colors, gradients, or brand hues.
- Do not use box-shadows on cards or content surfaces.
- Do not use 8px or 12px radius on buttons — the pill is a signature.
- Do not use weight 700 or 800 anywhere.
- Do not set body text below 16px.
- Do not use colored backgrounds for section breaks.
- Do not add icons inside buttons or text links.

## CSS Variables
```css
:root {
  --color-bg: #ffffff;
  --color-surface: #f1f1f1;
  --color-text: #000000;
  --color-muted: #8f8f8f;
  --color-accent: #000000;
  --color-action: #000000;
  --color-action-text: #ffffff;
  --radius-card: 6px;
  --font-display: "OpenAI Sans", Inter, Söhne, system-ui, sans-serif;
  --font-body: "OpenAI Sans", Inter, system-ui, sans-serif;
}
```
