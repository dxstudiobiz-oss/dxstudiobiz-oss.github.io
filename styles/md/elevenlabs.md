# ElevenLabs — DESIGN.md

> Warm cream editorial with whispered headlines

**Theme:** light
**Reference:** https://elevenlabs.io

## Overview
Warm-white minimalism on an eggshell canvas (#fdfcfc) with black type and a taupe secondary surface (#f5f3f1). Whisper-weight 300 display type with -0.02em tracking; violet #0447ff and orange #ff4704 stay inside product visuals only. Fully pilled buttons, 20px card radii.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Eggshell | `#fdfcfc` | Page canvas, button and card surfaces |
| Warm Taupe | `#f5f3f1` | Section bands, feature cards |
| Stone | `#ebe8e4` | Hairline borders, dividers |
| Ash | `#a59f97` | Faintest helper text |
| Smoke | `#777169` | Body text, muted descriptions |
| Graphite | `#44403b` | Strong secondary text, labels |
| Ink | `#000000` | Primary text, filled buttons, nav |
| Violet Spark | `#0447ff` | Product visual accent only |
| Ember Orange | `#ff4704` | Second product visual accent |

## Typography
- **Display:** Waldenburg (fallback: Inter, system-ui, sans-serif) — 48px / 300 / 1.08, tracking -0.02em
- **Body:** Inter (fallback: system-ui, sans-serif)
- **Mono:** Geist Mono

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 48px | 300 | 1.08 | -0.02em |
| heading | 36px | 300 | 1.17 | -0.02em |
| subheading | 18px | 400 | 1.6 | 0.01em |
| body | 16px | 400 | 1.5 | 0.01em |
| small | 14px | 400 | 1.47 | 0.01em |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1280px
- Section gap: 96-125px
- Card padding: 32px
- Element gap: 8-16px

| Element | Border radius |
|---------|---------------|
| cards | 20px |
| large cards | 24px |
| buttons | 9999px |
| tags | 9999px |
| inputs | 4px |

## Do
- Use Waldenburg at weight 300 for all display headlines 32px+; never bold it.
- Set all buttons, tags, and tab pills to 9999px radius.
- Use #000000 filled buttons paired with #fdfcfc outline buttons as the only button hierarchy.
- Reserve #0447ff violet and #ff4704 orange exclusively for product visuals.
- Use 1px solid #ebe8e4 hairline borders for section separation.
- Apply -0.02em letter-spacing on display headlines and +0.01em on body at 14-16px.
- Stack surfaces as eggshell → taupe → stone; never use pure white or pure gray.

## Don't
- Do not bold or semibold Waldenburg — the weight-300 whisper is the brand.
- Do not use violet #0447ff or orange #ff4704 for buttons, links, badges, or interactive UI.
- Do not add heavy drop shadows; near-invisible 1px shadows only.
- Do not introduce new accent colors beyond the two product-visual sparks.
- Do not use sharp corners (<8px) on cards or feature panels.
- Do not use pure white #ffffff for backgrounds.
- Do not use display fonts for body copy; Inter 400/500 owns everything below 24px.

## CSS Variables
```css
:root {
  --color-bg: #fdfcfc;
  --color-surface: #f5f3f1;
  --color-text: #000000;
  --color-muted: #a59f97;
  --color-accent: #0447ff;
  --color-action: #000000;
  --color-action-text: #fdfcfc;
  --radius-card: 20px;
  --font-display: "Waldenburg", Inter, system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
}
```
