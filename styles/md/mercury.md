# Mercury — DESIGN.md

> Alpine banking at blue hour

**Theme:** dark
**Reference:** https://mercury.com

## Overview
Alpine banking at blue hour: onyx canvas #171721, graphite cards #1e1e2a and a single cobalt #5266eb reserved for the primary action. Display type sits at intermediate weight 480 with positive tracking; controls are 32-40px pills.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Onyx Canvas | `#171721` | Dominant page background, footer canvases |
| Graphite Card | `#1e1e2a` | Elevated card and section surfaces |
| Obsidian Button | `#272735` | Secondary button fills, inline form backgrounds |
| Slate Border | `#70707d` | Medium-weight dividers and borders |
| Ash Text | `#c3c3cc` | Muted body copy, helper text |
| Ivory Text | `#ededf3` | Primary text, icons, nav items |
| Cobalt | `#5266eb` | Single primary action per page |

## Typography
- **Display:** arcadiaDisplay (fallback: Söhne Breit, Inter, system-ui, sans-serif) — 65px / 480 / 1.1, tracking 0.01em
- **Body:** arcadia (fallback: Inter, system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 65px | 480 | 1.1 | 0.01em |
| heading | 42px | 480 | 1.15 | 0.01em |
| heading-sm | 32px | 480 | 1.15 | 0.015em |
| subheading | 28px | 480 | 1.2 | 0.02em |
| body | 16px | 400 | 1.5 | 0 |

## Spacing & Shape
- Base unit: 4px
- Density: spacious
- Max width: 1200px
- Section gap: 72px
- Card padding: 32px
- Element gap: 12px

| Element | Border radius |
|---------|---------------|
| cards | 12px |
| buttons | 32px |
| inputs | 32px |
| nav | 40px |
| tags | 40px |
| default | 4px |

## Do
- Use Cobalt #5266eb exclusively for the single primary action per page.
- Set all cards to #1e1e2a with 12px radius and 32px padding — rely on the one-step value lift, not shadows.
- Apply arcadiaDisplay weight 480 (not 600/700) for all headings.
- Use 32px or 40px pill radius for all interactive controls.
- Set body text at 16px weight 400 with 1.5 line-height.
- Maintain 72px vertical rhythm between major sections.
- Use ivory #ededf3 on ghost/outline buttons for both border and text.

## Don't
- Do not use multiple bright accent colors — Cobalt is the only chromatic note.
- Do not add drop shadows to cards or components.
- Do not use bold weights (700+) for headings — 480 is the ceiling.
- Do not use sharp corners (0-4px) on buttons, inputs, or nav items.
- Do not use #ffffff for body text — always #ededf3 Ivory.
- Do not place Cobalt-filled elements next to each other without at least 32px gap.
- Do not use bright or saturated backgrounds for sections — only #171721 or #1e1e2a.

## CSS Variables
```css
:root {
  --color-bg: #171721;
  --color-surface: #1e1e2a;
  --color-text: #ededf3;
  --color-muted: #c3c3cc;
  --color-accent: #5266eb;
  --color-action: #5266eb;
  --color-action-text: #ffffff;
  --radius-card: 12px;
  --font-display: "arcadiaDisplay", Söhne Breit, Inter, system-ui, sans-serif;
  --font-body: "arcadia", Inter, system-ui, sans-serif;
}
```
