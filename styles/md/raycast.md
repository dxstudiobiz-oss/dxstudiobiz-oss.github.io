# Raycast — DESIGN.md

> Midnight command center, coral neon

**Theme:** dark
**Reference:** https://raycast.com

## Overview
A dark power-tool cockpit: almost-black #040506 canvas, barely visible elevation steps and one warm coral (#ff6363) carrying brand identity. Keyboard-key inset shadows and hairline borders make cards feel pressed and tactile.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Void Black | `#040506` | Page canvas, dominant background |
| Ink | `#07080a` | Card surfaces, elevated panels |
| Obsidian | `#111214` | Subtle surface tint, input wells |
| Slate | `#2f3031` | Dark button borders and labels |
| Smoke | `#6a6b6c` | Secondary body text, muted labels |
| Ash | `#9c9c9d` | Light text on dark surfaces, captions |
| Mist | `#e6e6e6` | Primary button fill on dark surfaces |
| Pure White | `#ffffff` | Headings, high-emphasis text |
| Coral Pulse | `#ff6363` | Brand accent, logo, hero artwork, AI badge |
| Electric Sky | `#63a1ff` | Hero illustration mid-tone |

## Typography
- **Display:** Inter (fallback: system-ui, sans-serif) — 64px / 600 / 1.1, tracking 0.004em
- **Body:** Inter (fallback: system-ui, sans-serif)
- **Mono:** Geist Mono

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 64px | 600 | 1.1 | 0.004em |
| heading | 56px | 400 | 1.15 | 0.004em |
| subheading | 20px | 500 | 1.2 | 0.004em |
| body | 16px | 400 | 1.5 | 0.004em |
| label | 13px | 500 | 1.2 | 0.01em |

## Spacing & Shape
- Base unit: 8px
- Density: comfortable
- Max width: 1200px
- Section gap: 80-120px
- Card padding: 24px
- Element gap: 8-16px

| Element | Border radius |
|---------|---------------|
| cards | 16px |
| large cards | 20px |
| buttons | 8px |
| inputs | 8px |
| badges | 6px |
| pills | 9999px |

## Do
- Use #040506 as the only page background — never introduce lighter or grayer canvas colors.
- Reserve #ff6363 for the logo, hero artwork, AI badge, and warm-tinted card surfaces.
- Use the keyboard-key inner shadow stack (rgba(255,255,255,0.05) inset top + rgba(255,255,255,0.25) outer ring + rgba(0,0,0,0.2) inset bottom) on elevated cards.
- Set hero headlines at 56px/400 in Inter with +0.22px letter-spacing.
- Use Mist (#e6e6e6) filled buttons with Iron (#454647) text for primary actions — no chromatic CTA.
- Use 8px radius for buttons, inputs, and badges; 16-20px for cards; 9999px for pills.
- Separate footer metadata with vertical pipes and render in Geist Mono 12px.

## Don't
- Do not use chromatic action buttons — the CTA system is deliberately neutral.
- Do not add drop-shadows to cards or panels — elevation comes from the inset key shadow stack.
- Do not use negative letter-spacing on large display text — tracking is slightly positive.
- Do not introduce light theme sections or alternating light/dark bands.
- Do not use #ff6363 for body text, link colors, or general icon accents.
- Do not use multiple accent colors in the same surface.
- Do not use SF Pro Text for body copy; keep the 8px spacing grid.

## CSS Variables
```css
:root {
  --color-bg: #040506;
  --color-surface: #07080a;
  --color-text: #ffffff;
  --color-muted: #6a6b6c;
  --color-accent: #ff6363;
  --color-action: #e6e6e6;
  --color-action-text: #454647;
  --radius-card: 16px;
  --font-display: "Inter", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
}
```
