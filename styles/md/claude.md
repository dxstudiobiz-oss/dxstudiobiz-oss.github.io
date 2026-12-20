# Claude — DESIGN.md

> Warm parchment printed artifact

**Theme:** light
**Reference:** https://claude.ai

## Overview
A warm parchment printed artifact: #f8f8f6 canvas, #121212 ink, Anthropic Serif headlines at weight 400, Anthropic Sans UI capped at 580, clay orange #d97757 as a small decorative mark only. 16-24px cards, 8px controls, flat surfaces.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Bone Parchment | `#f8f8f6` | Page canvas, large background areas, nav bar |
| Paper White | `#ffffff` | Elevated card surfaces |
| Soft Stone | `#efeeeb` | Nested card surfaces, alternate bands |
| Mist | `#b7b7b5` | Hairline dividers, subtle borders |
| Pebble | `#9c9a92` | Tertiary text, copyright |
| Ashen | `#7b7974` | Muted helper text, captions, fine print |
| Graphite | `#373734` | Secondary headings, button text, nav |
| Carbon Ink | `#121212` | Primary text, headings, icon fills |
| Obsidian | `#000000` | Footer background |
| Clay | `#d97757` | Decorative accent for marks and illustration details |

## Typography
- **Display:** Anthropic Serif (fallback: Source Serif 4, Charter, Georgia, serif) — 30px / 400 / 1.2, tracking 0
- **Body:** Anthropic Sans (fallback: Inter, IBM Plex Sans, system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| heading | 30px | 400 | 1.2 | 0 |
| subheading | 24px | 580 | 1.33 | 0 |
| body | 16px | 400 | 1.63 | 0 |
| small | 14px | 400 | 1.5 | 0 |
| caption | 11px | 500 | 1.5 | 0 |

## Spacing & Shape
- Base unit: 8px
- Density: compact
- Max width: 1200px
- Section gap: 64-80px
- Card padding: 32px
- Element gap: 8-12px

| Element | Border radius |
|---------|---------------|
| cards | 16px |
| elevated cards | 24px |
| buttons | 8px |
| inputs | 8px |
| nav | 8px |

## Do
- Use Bone Parchment (#f8f8f6) as the default page canvas — never pure white for large backgrounds.
- Set display headlines in Anthropic Serif weight 400 at 30px with line-height 1.2.
- Keep the palette monochrome — the only chromatic color is Clay (#d97757), reserved for decorative marks.
- Use 24px radius for elevated cards and 16px for nested cards; 8px for all buttons, inputs, and nav controls.
- Maintain generous section spacing: 64-80px between major sections, 32px card padding.
- Pair Carbon Ink (#121212) text with Paper White (#ffffff) cards on Bone Parchment (#f8f8f6).
- Reference warm grays (Graphite, Ashen, Pebble) for text hierarchy.

## Don't
- Do not introduce button fills in Clay orange or any chromatic color.
- Do not use pure black (#000000) for body text — Carbon Ink (#121212) is warmer.
- Do not set headlines at weight 700+ — the system speaks at weight 580 max for sans and 400 for serif.
- Do not apply heavy shadows to cards.
- Do not use cool blues or greens for accent or brand.
- Do not set large display headlines in Anthropic Sans.
- Do not add decorative gradients.

## CSS Variables
```css
:root {
  --color-bg: #f8f8f6;
  --color-surface: #ffffff;
  --color-text: #121212;
  --color-muted: #7b7974;
  --color-accent: #d97757;
  --color-action: #121212;
  --color-action-text: #ffffff;
  --radius-card: 16px;
  --font-display: "Anthropic Serif", Source Serif 4, Charter, Georgia, serif;
  --font-body: "Anthropic Sans", Inter, IBM Plex Sans, system-ui, sans-serif;
}
```
