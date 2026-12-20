# Stripe — DESIGN.md

> Indigo-ink ledger on frosted glass

**Theme:** light
**Reference:** https://stripe.com

## Overview
An indigo-ink ledger on frosted glass: white canvas, deep navy #061b31 type, hairline #e5edf5 rules and a single indigo #533afd for actions. sohne-var weight 300 headlines with size-tightening tracking; 4px radius everywhere, no shadows.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Pure White | `#ffffff` | Page canvas and elevated card surfaces |
| Mist | `#f8fafd` | Footer background and section banding |
| Frost | `#e5edf5` | Primary border color, subtle surface tint |
| Lavender Border | `#b9b9f9` | Hairline outline button border |
| Periwinkle Wash | `#e8e9ff` | Lightest violet surface for highlighted cards |
| Slate | `#64748d` | Gray text accent for links and tags |
| Steel | `#50617a` | Tertiary body text and helper copy |
| Midnight Ink | `#061b31` | Primary heading and body text |
| Indigo Ink | `#533afd` | Primary actions, active links, icon strokes |
| Indigo Hover | `#7389ff` | Link and tag emphasis accent |

## Typography
- **Display:** sohne-var (fallback: Inter Tight, Inter, system-ui, sans-serif) — 56px / 300 / 1.03, tracking -0.025em
- **Body:** sohne-var (fallback: Inter, system-ui, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 56px | 300 | 1.03 | -0.025em |
| heading-lg | 48px | 300 | 1.03 | -0.02em |
| heading | 32px | 300 | 1.1 | -0.02em |
| subheading | 22px | 300 | 1.1 | -0.01em |
| body | 16px | 400 | 1.2 | -0.01em |
| small | 14px | 400 | 1.45 | -0.01em |

## Spacing & Shape
- Base unit: 8px
- Density: comfortable
- Max width: 1320px
- Section gap: 96px
- Card padding: 32px
- Element gap: 8px

| Element | Border radius |
|---------|---------------|
| cards | 4px |
| buttons | 4px |
| inputs | 4px |

## Do
- Use #533afd exclusively for primary actions, active links, and icon strokes.
- Set all headings and body text to sohne-var weight 300 — do not use 600 or 700 anywhere except the wordmark.
- Tighten letter-spacing as type size grows: -0.0100em up to 26px, -0.0200em at 32-48px, -0.0250em at 56px, -0.0300em above 56px.
- Apply font-feature-settings 'ss01' on, 'tnum' on to all text.
- Use 4px border-radius on all buttons, inputs, and cards.
- Separate sections with 1px #e5edf5 horizontal rules and 96px vertical gaps.
- Pair each filled primary button with a ghost outline button (lavender #b9b9f9 border).

## Don't
- Do not use shadows, blurs, or any form of CSS elevation on cards, buttons, or images.
- Do not introduce additional accent colors.
- Do not use semibold or bold weights for headings.
- Do not use rounded corners beyond 4px.
- Do not fill large areas with #533afd.
- Do not center body copy or headings.
- Do not use #64748d or #50617a for anything longer than a sentence.

## CSS Variables
```css
:root {
  --color-bg: #ffffff;
  --color-surface: #f8fafd;
  --color-text: #061b31;
  --color-muted: #50617a;
  --color-accent: #533afd;
  --color-action: #533afd;
  --color-action-text: #ffffff;
  --radius-card: 4px;
  --font-display: "sohne-var", Inter Tight, Inter, system-ui, sans-serif;
  --font-body: "sohne-var", Inter, system-ui, sans-serif;
}
```
