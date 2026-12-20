# Apple iPhone Duo — DESIGN.md

> Foldable device in a white gallery

**Theme:** light
**Reference:** https://www.apple.com/iphone-duo

## Overview
A white gallery for a foldable device: #ffffff canvas, #f5f5f7 feature bands with oversized white cards, SF Pro Display 600 headlines, shadowless 28px media frames and #0071e3 only for compact conversion pills.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Gallery White | `#ffffff` | Primary page canvas, hero background |
| Studio Mist | `#f5f5f7` | Alternate section background, footer surface |
| Paper Frost | `#fafafc` | Opened navigation surface, pale fill |
| Hairline Silver | `#d6d6d6` | 1px dividers, control outlines |
| Steel | `#86868b` | Input outlines, inactive indicators |
| Slate | `#707070` | Secondary copy, legal text |
| Ink | `#1d1d1f` | Headlines, primary body copy, navigation |
| Apple Blue | `#0066cc` | Inline links, section links, text controls |
| Pricing Blue | `#0071e3` | Filled pricing and learn-more controls |
| Launch Orange | `#b64400` | Small launch-status labels |

## Typography
- **Display:** SF Pro Display (fallback: Inter, Helvetica Neue, Arial, sans-serif) — 80px / 600 / 1.05, tracking -0.015em
- **Body:** SF Pro Text (fallback: Inter, Helvetica Neue, Arial, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display | 80px | 600 | 1.05 | -0.015em |
| heading | 40px | 600 | 1.0 | -0.01em |
| subheading | 24px | 600 | 1.17 | -0.01em |
| body | 21px | 400 | 1.38 | -0.01em |
| small | 17px | 400 | 1.47 | -0.02em |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1200px
- Section gap: 90px
- Card padding: 28px
- Element gap: 20px

| Element | Border radius |
|---------|---------------|
| cards | 28px |
| images | 28px |
| links | 10px |
| navigation | 20px |
| pills | 36px |
| inputs | 980px |

## Do
- Use #ffffff as the default product-story canvas and reserve #f5f5f7 for full-width feature bands and footer regions.
- Set display hero statements in SF Pro Display 80px/600, 84px line-height, and -1.2px tracking.
- Use SF Pro Text 17px/400 with -0.374px tracking for feature paragraphs.
- Use 28px radius for feature cards and contained media; keep those cards shadowless.
- Use #0071e3 only for compact filled conversion pills with #ffffff 12px SF Pro Text.
- Use #0066cc for inline links and textual section links.
- Space major storytelling sections by 90px and use 20px gaps between related interface elements.

## Don't
- Do not add gradients; product imagery supplies the page's color and depth.
- Do not use shadows on feature cards, editorial blocks, or floating pricing capsules.
- Do not replace the 28px feature-card radius with 8px, 12px, or square corners.
- Do not use #0071e3 as a large hero background or a universal filled button color.
- Do not set hero headlines in bold 700 or wider tracking than -1.2px at 80px.
- Do not introduce colored status pills for launch labels; use bare #b64400 12px text.
- Do not place dense boxed UI panels over the product renders.

## CSS Variables
```css
:root {
  --color-bg: #ffffff;
  --color-surface: #f5f5f7;
  --color-text: #1d1d1f;
  --color-muted: #707070;
  --color-accent: #0071e3;
  --color-action: #0071e3;
  --color-action-text: #ffffff;
  --radius-card: 28px;
  --font-display: "SF Pro Display", Inter, Helvetica Neue, Arial, sans-serif;
  --font-body: "SF Pro Text", Inter, Helvetica Neue, Arial, sans-serif;
}
```
