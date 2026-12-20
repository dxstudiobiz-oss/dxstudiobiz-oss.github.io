# Linear — DESIGN.md

> Midnight precision instrument

**Theme:** dark
**Reference:** https://linear.app

## Overview
A midnight command center built on near-black surfaces (#08090a) with paper-white type and one acid-lime accent (#e4f222) used sparingly for primary actions. Hairline borders, tight tracking and 6-12px radii make the interface feel precision-machined.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Void | `#08090a` | Page canvas, full-bleed backgrounds |
| Carbon | `#0f1011` | Card surfaces, nav bars |
| Obsidian | `#161718` | Elevated surfaces, deeper card panels |
| Graphite | `#23252a` | Subtle borders, dividers, ghost button outlines |
| Mist | `#d0d6e0` | Secondary headings, button text on dark surfaces |
| Fog | `#8a8f98` | Tertiary text, placeholder copy |
| Paper | `#ffffff` | Primary headings, hero type, max-contrast text |
| Acid Lime | `#e4f222` | Primary action buttons, active nav indicators |
| Iris Violet | `#6366f1` | Tag and badge fills |
| Signal Teal | `#02b8cc` | Decorative accent, informational icon fills |

## Typography
- **Display:** Inter Variable (fallback: Inter, system-ui, sans-serif) — 72px / 510 / 1.0, tracking -0.022em
- **Body:** Inter Variable (fallback: Inter, system-ui, sans-serif)
- **Mono:** Berkeley Mono

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 72px | 510 | 1.0 | -0.022em |
| heading | 48px | 510 | 1.0 | -0.022em |
| subheading | 24px | 400 | 1.33 | -0.012em |
| body | 16px | 400 | 1.5 | -0.010em |
| caption | 13px | 400 | 1.4 | -0.010em |

## Spacing & Shape
- Base unit: 4px
- Density: compact
- Max width: 1200px
- Section gap: 96px
- Card padding: 24px
- Element gap: 8px

| Element | Border radius |
|---------|---------------|
| cards | 12px |
| buttons | 6px |
| inputs | 6px |
| badges | 4px |
| pills | 9999px |

## Do
- Use Inter Variable with font-feature-settings 'cv01' on, 'ss03' on, 'zero' on.
- Use #e4f222 exclusively for the single primary action per view — never for decoration or secondary buttons.
- Set body text at 16px weight 400 with line-height 1.5.
- Use letter-spacing -0.022em at 48px and above — tight tracking is non-negotiable for display type.
- Set card radius to 12px, button radius to 6px, pill radius to 9999px.
- Use 0.5px hairline borders (#23252a or #383b3f) instead of shadows for surface separation.
- Keep section gaps at 96px and element gaps at 8px — the 8/12/24/96 spacing ladder is the rhythm.

## Don't
- Do not use bold weights (700+) — the type scale caps at weight 590.
- Do not use decorative gradients on buttons, cards, or text.
- Do not introduce additional chromatic accent colors as actions.
- Do not use large radii (16px+) on cards or panels — 12px is the max card radius.
- Do not use shadows to separate cards from the canvas — use hairline borders.
- Do not use chromatic text colors for body copy.
- Do not use Berkeley Mono for headings or marketing copy — it is reserved for technical metadata.

## CSS Variables
```css
:root {
  --color-bg: #08090a;
  --color-surface: #0f1011;
  --color-text: #ffffff;
  --color-muted: #8a8f98;
  --color-accent: #e4f222;
  --color-action: #e4f222;
  --color-action-text: #08090a;
  --radius-card: 12px;
  --font-display: "Inter Variable", Inter, system-ui, sans-serif;
  --font-body: "Inter Variable", Inter, system-ui, sans-serif;
}
```
