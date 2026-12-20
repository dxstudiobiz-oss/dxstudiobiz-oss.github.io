# Spotify — DESIGN.md

> Darkened record store at midnight

**Theme:** dark
**Reference:** https://www.spotify.com

## Overview
A darkened record store at midnight: #000000 canvas, #121212 cards, #1f1f1f controls, one vivid green #1ed760 for primary actions, pill buttons and compact 11-24px SpotifyMixUI type. Artwork carries all the color.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Void Black | `#000000` | Primary canvas, page background |
| Obsidian | `#121212` | Card surfaces, raised panels |
| Graphite | `#1f1f1f` | Elevated controls, hover surfaces |
| Ash Gray | `#333333` | Input borders, subtle dividers |
| Steel Mist | `#767676` | Muted text, disabled labels |
| Cloud Gray | `#b3b3b3` | Secondary body text, metadata |
| Pure White | `#ffffff` | Primary text, headings, light icon fills |
| Spotify Green | `#1ed760` | Primary actions, play states, brand identity |
| Premium Magenta | `#af2896` | Premium banner gradient anchor |
| Premium Cobalt | `#509bf5` | Premium banner gradient terminus |

## Typography
- **Display:** SpotifyMixUITitle (fallback: Inter, sans-serif) — 24px / 700 / 1.2, tracking 0
- **Body:** SpotifyMixUI (fallback: Inter, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| heading | 24px | 700 | 1.2 | 0 |
| subheading | 16px | 700 | 1.2 | 0 |
| body | 16px | 400 | 1.5 | 0 |
| small | 14px | 400 | 1.2 | 0 |
| caption | 12px | 700 | 1.2 | 0 |

## Spacing & Shape
- Base unit: 4px
- Density: compact
- Max width: 1400px
- Section gap: 32px
- Card padding: 12px
- Element gap: 12px

| Element | Border radius |
|---------|---------------|
| cards | 6px |
| buttons | 9999px |
| inputs | 4px |
| pills | 9999px |

## Do
- Use 9999px border-radius for every button, tag, and search field.
- Apply 6px radius to all square content cards and 9999px for circular artist portraits.
- Reserve #1ed760 for the single most important action per screen.
- Keep all text between 11px and 24px.
- Use #000000 for the page canvas, #121212 for content cards, and #1f1f1f for interactive controls.
- Apply the 0px 8px 24px rgba(0,0,0,0.5) shadow only to content cards lifted off the canvas.
- Let album artwork and artist photography supply all chromatic color.

## Don't
- Do not introduce a new chromatic accent color.
- Do not use sharp corners (<4px radius) on any interactive element.
- Do not set body text below 11px or above 16px.
- Do not use #1ed760 for hover states on white or dark buttons.
- Do not apply the premium magenta-to-cobalt gradient outside subscription contexts.
- Do not use white or light backgrounds for any surface.
- Do not add multi-layer shadow stacks, colored glows, or neumorphic effects.

## CSS Variables
```css
:root {
  --color-bg: #000000;
  --color-surface: #121212;
  --color-text: #ffffff;
  --color-muted: #b3b3b3;
  --color-accent: #1ed760;
  --color-action: #1ed760;
  --color-action-text: #000000;
  --radius-card: 6px;
  --font-display: "SpotifyMixUITitle", Inter, sans-serif;
  --font-body: "SpotifyMixUI", Inter, sans-serif;
}
```
