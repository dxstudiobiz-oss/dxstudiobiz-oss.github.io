# Cursor — DESIGN.md

> Warm parchment atelier lit by embers

**Theme:** light
**Reference:** https://cursor.com

## Overview
Warm parchment editorial language: #f7f7f4 cream canvas, #26251e ink text and a single ember orange (#f54e00) for links and emphasis. Weight-400 headlines with progressively tighter tracking, 4px corners and EB Garamond editorial accents.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Parchment | `#f7f7f4` | Page background, primary canvas |
| Bone | `#f2f1ed` | Card surfaces and elevated containers |
| Linen | `#e6e5e0` | Light neutral action fill |
| Stone | `#cdcdc9` | Hairline borders, dividers |
| Mist | `#a1a19f` | Tertiary helper text, captions |
| Driftwood | `#84847e` | Secondary body text |
| Ash | `#7a7974` | Icon fills, subdued labels |
| Ink | `#26251e` | Primary text, primary button background |
| Ember | `#f54e00` | Text accent for links, tags, emphasis |
| Amber | `#c08532` | Warm action button fill, icon strokes |
| Forest | `#34785c` | Green action color for filled buttons |

## Typography
- **Display:** CursorGothic (fallback: Inter, system-ui, sans-serif) — 72px / 400 / 1.1, tracking -0.03em
- **Body:** CursorGothic (fallback: Inter, system-ui, sans-serif)
- **Editorial serif:** EB Garamond
- **Mono:** berkeleyMono

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 72px | 400 | 1.1 | -0.03em |
| heading | 36px | 400 | 1.2 | -0.02em |
| heading-sm | 26px | 400 | 1.25 | -0.012em |
| subheading | 22px | 400 | 1.3 | -0.005em |
| body | 16px | 400 | 1.5 | 0 |
| label | 14px | 400 | 1.4 | 0.01em |

## Spacing & Shape
- Base unit: 4px
- Density: compact
- Max width: 1300px
- Section gap: 64-96px
- Card padding: 24px
- Element gap: 8px

| Element | Border radius |
|---------|---------------|
| cards | 4px |
| tiles | 4px |
| inputs | 4px |
| buttons | 4px |
| modals | 8px |

## Do
- Use 4px border-radius on every button, card, input, and tile.
- Set all headlines at weight 400 in CursorGothic; never use 600+ for display sizes.
- Apply progressively tighter letter-spacing as type grows: 0.01em at 14px → -0.005em at 22px → -0.02em at 36px → -0.03em at 72px.
- Use #f7f7f4 Parchment as canvas and #f2f1ed Bone as card surface; layer with 1px borders before reaching for shadows.
- Use #f54e00 Ember only on inline text links and emphasis — never as a button background.
- Reach for EB Garamond serif on editorial subheadings and prose blocks; keep it away from UI labels.
- Use berkeleyMono 12px for all code, file paths, CLI commands, and developer-facing metadata.
- Pair the dark filled button (#26251e) with a light secondary (#e6e5e0) in the same action group.

## Don't
- Do not use pure white (#ffffff) or pure black (#000000) — the system is built on warm cream and warm ink.
- Do not apply weight 600 or 700 to headings.
- Do not use pill shapes (radius ≥ 999px) on buttons or cards.
- Do not introduce gradients, glows, or color washes.
- Do not tint shadows blue or cool — shadows stay warm rgba(0,0,0,0.14) over cream.
- Do not apply Ember orange (#f54e00) to backgrounds or large fills.
- Do not stack more than two button styles in a single action group.

## CSS Variables
```css
:root {
  --color-bg: #f7f7f4;
  --color-surface: #f2f1ed;
  --color-text: #26251e;
  --color-muted: #a1a19f;
  --color-accent: #f54e00;
  --color-action: #26251e;
  --color-action-text: #f7f7f4;
  --radius-card: 4px;
  --font-display: "CursorGothic", Inter, system-ui, sans-serif;
  --font-body: "CursorGothic", Inter, system-ui, sans-serif;
}
```
