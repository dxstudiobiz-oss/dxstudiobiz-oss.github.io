# shadcn/ui — DESIGN.md

> Clinical blueprint on frosted paper

**Theme:** light
**Reference:** https://ui.shadcn.com

## Overview
A monochromatic design-system workshop: #f5f5f5 canvas, #ffffff cards with hairline #e5e5e5 borders, 24px card radius and 18px pill controls, Geist 600 display type with -0.05em tracking, and red #e7000b reserved for destructive states.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Canvas | `#f5f5f5` | Page background, muted surface fills |
| Paper | `#ffffff` | Card surfaces, popover backgrounds |
| Surface Alt | `#fafafa` | Sidebar background, subtle card variant |
| Hairline | `#e5e5e5` | Borders, input outlines, card edges |
| Mid Gray | `#737373` | Muted body text, placeholders, helper labels |
| Ink Soft | `#171717` | Filled button backgrounds, secondary text |
| Ink | `#0a0a0a` | Primary text, headings, button labels |
| Ember | `#e7000b` | Destructive states only |

## Typography
- **Display:** Geist (fallback: Inter, system-ui, sans-serif) — 48px / 600 / 1.1, tracking -0.05em
- **Body:** Geist (fallback: Inter, system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 48px | 600 | 1.1 | -0.05em |
| heading | 30px | 600 | 1.2 | -0.025em |
| subheading | 18px | 500 | 1.56 | -0.01em |
| body | 14px | 400 | 1.43 | 0 |
| label | 12px | 500 | 1.33 | 0.05em |

## Spacing & Shape
- Base unit: 4px
- Density: compact
- Max width: 1280px
- Section gap: 48-80px
- Card padding: 20px
- Element gap: 8px

| Element | Border radius |
|---------|---------------|
| cards | 24px |
| buttons | 18px |
| inputs | 18px |
| badges | 18px |
| nested | 10px |
| small | 6px |

## Do
- Use #0a0a0a on #ffffff for filled buttons — the dark inversion is the only primary action treatment.
- Maintain 18px radius on all buttons, inputs, and badges; use 24px radius only on cards.
- Set display headlines at 48px/600 with -0.0500em tracking.
- Reserve #e7000b exclusively for destructive states.
- Stack card shadows as 1px hairline + 1px + 2px offset.
- Use #f5f5f5 for secondary surfaces and inputs; #fafafa for sidebar and subtle card variants.
- Use the three-tone surface stack (canvas → soft → paper) for layering without borders.

## Don't
- Do not introduce chromatic brand colors beyond #e7000b.
- Do not use border-radius values other than 18px (interactive) or 24px (containers).
- Do not skip the 1px hairline border on cards.
- Do not set body text below 14px or above #737373 lightness.
- Do not apply gradients, colored shadows, or accent fills.
- Do not use letter-spacing wider than 0.05em or tighter than -0.05em.
- Do not mix filled and outline buttons of the same size in a single row without rhythm.

## CSS Variables
```css
:root {
  --color-bg: #f5f5f5;
  --color-surface: #ffffff;
  --color-text: #0a0a0a;
  --color-muted: #737373;
  --color-accent: #e7000b;
  --color-action: #0a0a0a;
  --color-action-text: #ffffff;
  --radius-card: 24px;
  --font-display: "Geist", Inter, system-ui, sans-serif;
  --font-body: "Geist", Inter, system-ui, sans-serif;
}
```
