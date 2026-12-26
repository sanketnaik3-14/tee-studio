---
version: "alpha"
name: "Studio Press Apparel"
description: "Neutral editorial gallery design system for an independent graphic tee studio."
colors:
  primary: "#18181B"
  on-primary: "#FAF9F6"
  secondary: "#52525B"
  on-secondary: "#FAF9F6"
  tertiary: "#8C3B2B"
  on-tertiary: "#FFFFFF"
  surface: "#FAF9F6"
  surface-alt: "#F2EFE9"
  surface-card: "#FFFFFF"
  on-surface: "#18181B"
  on-surface-muted: "#52525B"
  border: "#E4E0D8"
  error: "#B91C1C"
  on-error: "#FFFFFF"
  success: "#166534"
  on-success: "#FFFFFF"
typography:
  headline-display:
    fontFamily: "Fraunces"
    fontSize: "44px"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline-display-mobile:
    fontFamily: "Fraunces"
    fontSize: "32px"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline-lg:
    fontFamily: "Fraunces"
    fontSize: "32px"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  headline-md:
    fontFamily: "Inter"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body-lg:
    fontFamily: "Inter"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  body-md:
    fontFamily: "Inter"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "Inter"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label-md:
    fontFamily: "Space Grotesk"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.06em"
  label-sm:
    fontFamily: "Space Grotesk"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.08em"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  xxl: "64px"
  gutter: "24px"
rounded:
  none: "0px"
  sm: "4px"
  md: "6px"
  lg: "10px"
  full: "9999px"
motion:
  state-change:
    duration: "150ms"
    timingFunction: "ease-out"
  surface-enter:
    duration: "220ms"
    timingFunction: "cubic-bezier(0.2, 0, 0, 1)"
  surface-exit:
    duration: "160ms"
    timingFunction: "cubic-bezier(0.3, 0, 1, 1)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: "14px"
  button-primary-hover:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
  button-secondary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.on-surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.sm}"
    padding: "12px"
  size-chip:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.on-surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.sm}"
    padding: "10px"
  size-chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    borderColor: "{colors.primary}"
  filter-pill:
    backgroundColor: "{colors.surface-alt}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
    padding: "6px"
  product-card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.sm}"
---

# Studio Press Apparel — Design System

## Overview
An editorial, museum-shop storefront for an independent graphic tee studio covering unrelated niches (Bookish, Western Americana, Cryptids & Folklore, Outdoors, Food & Drink). The interface stays quiet, warm, and structurally restrained so diverse shirt artwork and lifestyle photography carry 100% of the visual mood without ever clashing with the site chrome.

## Colors
High-contrast neutral gallery surfaces paired with one muted terracotta press-ink accent (`tertiary`):
- **Surface (`#FAF9F6`) & Surface Alt (`#F2EFE9`):** Warm archival paper canvas used across page backgrounds, filter sidebars, and photography mats.
- **Primary (`#18181B`):** Deep charcoal ink for primary headlines, active size buttons, and primary Add-to-Cart CTAs.
- **Secondary / Muted (`#52525B`):** Metadata, product counts, garment specs, and breadcrumb navigation.
- **Tertiary (`#8C3B2B`):** Reserved strictly for hover states, editorial collection labels, and subtle active indicators—never loud flash-sale red.
- **Success (`#166534`) & Error (`#B91C1C`):** Free-shipping threshold confirmations, in-stock signals, and form validation errors.

## Typography
Pair an understated editorial serif (`Fraunces`) for collection titles and hero statements with clean geometric/neo-grotesque sans-serifs (`Inter` for UI/body, `Space Grotesk` uppercase for micro-labels, fabric weights, and filter counts). Keep product prices in tabular numerals (`font-variant-numeric: tabular-nums`).

## Layout
- Max container width `1360px` with `24px` desktop gutters and `16px` mobile padding.
- Sticky top header (`68px` height) containing only 6–7 broad Subject Hubs, instant Search trigger, and Cart drawer trigger.
- Collection pages use a `260px` collapsible desktop filter sidebar alongside a 3-column (or 4-column when filters collapse) product grid (`4:5` portrait aspect ratio for all apparel photography).
- Product pages use a `60% / 40%` split on desktop: stacked editorial gallery on the left, sticky buy-box on the right.

## Elevation & Depth
Depth comes from warm tonal layering (`surface` vs. `surface-alt` vs. `surface-card`) and crisp `1px solid` hairline borders (`#E4E0D8`). Avoid heavy drop shadows; reserve a subtle soft shadow only for open mega-menus, mobile filter drawers, and the Size Guide dialog.

## Shapes
Use sharp, press-print radii (`4px` for buttons, inputs, size chips, and product frames; `6px` for modals/drawers; `9999px` strictly for active filter chips and color swatches).

## Components
- **Size Selector:** Always render all sizes (`S`, `M`, `L`, `XL`, `2XL`) as visible, clickable button chips (`min-height: 44px`). Never hide sizes inside a `<select>` dropdown. Place the `Size Guide` button directly across from the "Select Size" label.
- **Color Swatches:** Circular `20px`–`24px` fabric swatches with visible border rings and accessible text labels on hover/filter lists.
- **Product Cards:** `4:5` photo frame with subtle hover swap (on-model fit ↔ flat artwork close-up), muted micro-tag (`Graphic Only` / `Graphic + Text`), product title, price, and clickable shirt-color dots. Zero promo stickers or countdown badges.
- **Filter Sidebar:** Collapsible accordions with live item counts, multi-select checkboxes, visual shirt-color swatches, and disabled/greyed-out states when count equals `0`. Always display active dismissible filter pills directly above the product grid.
- **Trust & Delivery Strip:** Directly below Add to Cart, show exact shipping cost, free-shipping threshold, real estimated delivery date range (e.g., *Est. delivery Jan 4–Jan 8*), and 30-day return summary—never vague "5–7 business days."

### Component Kit files

Styled HTML sticker sheets in `components/`, with `<!-- COMPONENT: name -->`
comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Do's and Don'ts
- **Do** keep navigation chrome neutral across all collections; let hero banners and model photography express each niche.
- **Do** show real estimated delivery dates, flat garment measurements (in & cm), and on-model height/size notes.
- **Do** preserve `LCP` speed by making Product Gallery Slot #1 a static verified photograph and lazy-loading any 5-second Omni lifestyle loop in Slot #2.
- **Don't** use fake urgency countdown timers, aggressive email pop-ups on entry, or site-wide crossed-out "50% off" compare-at prices.
- **Don't** hardcode raw hex codes in React components; always consume semantic tokens exported from `DESIGN.md`.
- **Don't** render empty or 1-product collections in public navigation.