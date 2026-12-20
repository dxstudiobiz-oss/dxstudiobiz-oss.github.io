# Origin Financial — DESIGN.md

> Midnight gallery of quiet wealth

**Theme:** dark
**Reference:** https://www.useorigin.com

## Overview
A midnight gallery of quiet wealth: obsidian #0f1011 canvas, Lyon Display weight-300 serif headlines at 80-96px, Suisse Int'l UI, Roboto Mono labels, full-bleed chromatic category tiles and white-on-black actions. Flat surfaces, 16-30px cards.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Obsidian | `#0f1011` | Page canvas, dominant dark surface |
| Abyss | `#090a0b` | Stacked sections, shadow tone |
| Graphite | `#2e2e2e` | Mid-dark card surface for elevated modules |
| Steel | `#3f4041` | Hover/pressed surface for interactive elements |
| Fog | `#6a6b6b` | Muted text and disabled links |
| Ash | `#9f9fa0` | Body text, descriptions, secondary links |
| Pure White | `#ffffff` | Primary text, primary action fill, nav icons |
| Iris Gleam | `#847dff` | Primary chromatic accent for category tiles |
| Cyan Signal | `#00b3dd` | Data accent — chart lines, sparklines |
| Orchid Bloom | `#dd90d8` | Pink category card for lifestyle modules |
| Periwinkle | `#90b8f0` | Soft blue category card |
| Pale Iris | `#d1c9ff` | Light violet panels and washes |

## Typography
- **Display:** Lyon Display (fallback: DM Serif Display, Playfair Display, Georgia, serif) — 96px / 300 / 0.9, tracking 0
- **Body:** Suisse Int'l (fallback: Inter, system-ui, sans-serif)
- **Mono:** Roboto Mono

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 96px | 300 | 0.9 | 0 |
| heading-lg | 80px | 300 | 1.0 | 0 |
| heading | 38px | 300 | 0.9 | 0 |
| subheading | 18px | 300 | 1.5 | 0 |
| body | 16px | 400 | 1.5 | 0 |
| label | 12px | 400 | 1.2 | 0.05em |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1200px
- Section gap: 80px
- Card padding: 32px
- Element gap: 12px

| Element | Border radius |
|---------|---------------|
| cards | 16px |
| feature cards | 30px |
| category tiles | 30px |
| buttons | 8px |
| inputs | 8px |
| nav items | 8px |
| pills | 9999px |

## Do
- Set all display headlines in Lyon Display (or DM Serif Display substitute) at weight 300.
- Use 8px radius for buttons, inputs, and nav items; 16-30px for cards; 9999px only for true pill chips.
- Reserve chromatic colors (Iris Gleam, Cyan Signal, Orchid Bloom, etc.) exclusively for full-bleed category tiles.
- Use white-on-black (#ffffff fill, #000000 text) as the only primary action.
- Apply Roboto Mono uppercase at 10-12px with tracking 0.016-0.182em for labels and data annotations.
- Maintain line-height 0.9 on Lyon Display 96px headlines.
- Differentiate surfaces by color step (#0f1011 → #2e2e2e → #cacaca), not by shadow.

## Don't
- Do not bold Lyon Display — weight 300 is the defining tension.
- Do not apply drop shadows to cards.
- Do not use chromatic accent colors on text smaller than 18px.
- Do not set body text at full #ffffff white — use #9f9fa0 (Ash) for descriptions.
- Do not break the three-voice typography system: serif display, sans UI, mono data.
- Do not add decorative gradients to UI surfaces.
- Do not use #00b3dd (Cyan Signal) for body color or large fills.

## CSS Variables
```css
:root {
  --color-bg: #0f1011;
  --color-surface: #2e2e2e;
  --color-text: #ffffff;
  --color-muted: #9f9fa0;
  --color-accent: #847dff;
  --color-action: #ffffff;
  --color-action-text: #000000;
  --radius-card: 16px;
  --font-display: "Lyon Display", DM Serif Display, Playfair Display, Georgia, serif;
  --font-body: "Suisse Int'l", Inter, system-ui, sans-serif;
}
```
