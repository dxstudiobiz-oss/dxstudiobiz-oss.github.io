# Apple iPhone 18 Pro — DESIGN.md

> Midnight hardware gallery

**Theme:** dark
**Reference:** https://www.apple.com/iphone-18-pro

## Overview
A midnight hardware gallery: obsidian #000000 stages, porcelain #f5f5f7 type, SF Pro Display 600 headlines at 80-96px with -1.2px tracking, 28px media corners and Apple Blue #0071e3 only for compact purchase pills.

## Colors
| Token | Value | Role |
|-------|-------|------|
| Obsidian | `#000000` | Hero canvas, full-bleed media stages |
| Graphite | `#0e0e0e` | Raised navigation, near-black control surfaces |
| Carbon | `#1d1d1f` | Charcoal content bands, comparison panels |
| Steel | `#333336` | Hairline card borders, dark chrome |
| Ash | `#86868b` | Muted explanatory copy, inactive labels |
| Porcelain | `#f5f5f7` | Primary text on dark surfaces |
| White | `#ffffff` | High-contrast dark-surface text |
| Apple Blue | `#0071e3` | Filled Buy and Learn More controls |
| Electric Link | `#2997ff` | Links on black and charcoal surfaces |
| Optical Yellow | `#ffd500` | Technical camera-spec emphasis |
| Copper New | `#b64400` | Small New labels and release annotations |

## Typography
- **Display:** SF Pro Display (fallback: Inter, Helvetica Neue, Arial, sans-serif) — 96px / 600 / 1.04, tracking -0.015em
- **Body:** SF Pro Text (fallback: Inter, Helvetica Neue, Arial, sans-serif)

| Role | Size | Weight | Line height | Tracking |
|------|------|--------|-------------|----------|
| display-xl | 96px | 600 | 1.04 | -0.015em |
| display | 80px | 600 | 1.05 | -0.015em |
| heading | 48px | 600 | 1.0 | -0.01em |
| body | 21px | 400 | 1.38 | -0.01em |
| small | 17px | 400 | 1.47 | -0.02em |

## Spacing & Shape
- Base unit: 4px
- Density: comfortable
- Max width: 1200px
- Section gap: 24px
- Card padding: 16px
- Element gap: 4px

| Element | Border radius |
|---------|---------------|
| cards | 28px |
| images | 28px |
| buttons | 170px |
| compact buttons | 36px |
| nav | 20px |
| links | 10px |
| inputs | 980px |

## Do
- Use Obsidian #000000 for full-bleed product reveals and feature-tile backgrounds.
- Set dark-surface headlines in Porcelain #f5f5f7; use Ash #86868b for supporting copy.
- Use SF Pro Display 80px/600 with 84px line-height and -1.2px tracking for hero-scale statements.
- Use 28px corners for media frames, comparison panels, and feature tiles.
- Reserve Apple Blue #0071e3 filled pills for Buy and Learn More controls.
- Use Electric Link #2997ff for links on Carbon or Obsidian surfaces and Cobalt Link #0066cc on White surfaces.
- Keep local product navigation at 20px radius and global utility navigation at 44px height.

## Don't
- Do not use shadows on product media, cards, or comparison tiles.
- Do not use Apple Blue #0071e3 as a general section background or feature-card fill.
- Do not round feature tiles below 28px or replace purchase pills with rectangular buttons.
- Do not use White #ffffff as the default dark-surface headline color when Porcelain #f5f5f7 is available.
- Do not set hero display text in SF Pro Text or above 96px/600.
- Do not use Copper New #b64400 for error messages, purchase controls, or large headings.
- Do not introduce gradients beyond the Carbon-to-Obsidian section fade.

## CSS Variables
```css
:root {
  --color-bg: #000000;
  --color-surface: #1d1d1f;
  --color-text: #f5f5f7;
  --color-muted: #86868b;
  --color-accent: #0071e3;
  --color-action: #0071e3;
  --color-action-text: #ffffff;
  --radius-card: 28px;
  --font-display: "SF Pro Display", Inter, Helvetica Neue, Arial, sans-serif;
  --font-body: "SF Pro Text", Inter, Helvetica Neue, Arial, sans-serif;
}
```
