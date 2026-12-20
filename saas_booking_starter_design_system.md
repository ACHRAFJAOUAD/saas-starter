---
name: "SaaS Booking Starter"
description: "A crisp, architectural light-mode SaaS design system for multi-tenant booking and resource operations, pairing deep forest emerald with warm porcelain surfaces and Geist typography."
---

## Overview

SaaS Booking Starter is a commercial-grade multi-tenant booking and operations platform designed for businesses that manage bookable resources and scheduled appointments—from vehicle fleets and bike tours to meeting rooms. The visual language draws from modern developer and financial tools like Linear and Stripe Dashboard: calm, high-clarity, structured, and free of decorative clutter.

Every tenant workspace feels private, organized, and reliable. Generous breathing room, hairline tonal dividers, crisp tabular numerals, and restrained semantic color coding keep complex schedules and booking tables effortless to scan across English, French, and Arabic (RTL) locales.

## Colors

The palette anchors on a deep forest emerald primary (`#003820` / `#0F5132`) over warm porcelain surfaces (`#F8FAF5` and `#FFFFFF`), accented sparingly with warm amber (`#904D00` / `#D97707`) for pending states and key highlights.

- **Primary:** Deep forest emerald communicates reliability, precision, and operational calm.
- **Secondary / Accent:** Warm amber highlights pending actions, upcoming alerts, and secondary callouts without competing with primary CTAs.
- **Surfaces:** Warm-tinted off-white canvas (`surface: #F8FAF5`) paired with pure white elevated cards (`surface-container-lowest: #FFFFFF`) and subtle neutral containers (`#F2F4EF`, `#ECEFE9`).
- **Semantic Statuses:** Dedicated accessible pairs for booking lifecycle states (`confirmed`, `active`, `pending`, `completed`, `cancelled`).

```yaml
colors:
  accent: "#D97707"
  success: "#0F5132"
  on-success: "#FFFFFF"
  success-container: "#E6F4EC"
  on-success-container: "#003820"
  warning: "#904D00"
  on-warning: "#FFFFFF"
  warning-container: "#FFF3E0"
  on-warning-container: "#4D2600"
  info: "#1E40AF"
  on-info: "#FFFFFF"
  info-container: "#EFF6FF"
  on-info-container: "#1E3A8A"
  neutral-badge: "#404942"
  on-neutral-badge: "#FFFFFF"
  neutral-badge-container: "#ECEFE9"
  on-neutral-badge-container: "#191C1A"
  light:
    primary: "#003820"
    on-primary: "#FFFFFF"
    primary-container: "#0F5132"
    on-primary-container: "#E6F4EC"
    secondary: "#904D00"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFEDE3"
    on-secondary-container: "#4D2600"
    tertiary: "#551E22"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEDEC"
    on-tertiary-container: "#551E22"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8FAF5"
    on-background: "#191C1A"
    surface: "#F8FAF5"
    surface-dim: "#D8DBD6"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F4EF"
    surface-container: "#ECEFE9"
    surface-container-high: "#E7E9E4"
    surface-container-highest: "#E1E3DE"
    on-surface: "#191C1A"
    surface-variant: "#DCE5DB"
    on-surface-variant: "#404942"
    outline: "#707971"
    outline-variant: "#C0C9C0"
    inverse-surface: "#191C1A"
    inverse-on-surface: "#EFF1EC"
    inverse-primary: "#95D4AC"
  dark:
    primary: "#95D4AC"
    on-primary: "#003920"
    primary-container: "#0F5132"
    on-primary-container: "#E6F4EC"
    secondary: "#FFB77D"
    on-secondary: "#4D2600"
    secondary-container: "#6E3900"
    on-secondary-container: "#FFEDE3"
    tertiary: "#FFB3B4"
    on-tertiary: "#551E22"
    tertiary-container: "#713437"
    on-tertiary-container: "#FFDAD9"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111411"
    on-background: "#E1E3DE"
    surface: "#111411"
    surface-dim: "#111411"
    surface-bright: "#373A37"
    surface-container-lowest: "#0C0F0C"
    surface-container-low: "#191C1A"
    surface-container: "#1D201D"
    surface-container-high: "#272B28"
    surface-container-highest: "#323632"
    on-surface: "#E1E3DE"
    surface-variant: "#404942"
    on-surface-variant: "#C0C9C0"
    outline: "#8A938B"
    outline-variant: "#404942"
    inverse-surface: "#E1E3DE"
    inverse-on-surface: "#2E312E"
    inverse-primary: "#2D6A48"
```

## Typography

**Manrope** drives display and section headings with tight geometric precision. **Geist** handles all UI labels, navigation, tables, and body copy for crisp legibility at dense operational sizes. **Geist Mono** renders booking references (`BK-2048`), timestamps, currency figures, and keyboard shortcuts with `tabular-nums`. For Arabic RTL views, load **IBM Plex Sans Arabic** alongside Geist and apply `dir="rtl"` on `<html>`.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Geist"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Geist"
    fontWeight: 500
    fontSize: 12px
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Geist"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Geist Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application shell uses a persistent collapsible left sidebar (`248px` expanded, `68px` collapsed on desktop; slide-over drawer on mobile) and a `56px` sticky top bar, framing a fluid main workspace (`max-w-[1440px]`, `24px`–`32px` page padding). A strict `4px`/`8px` spatial grid governs all internal component padding and gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** (`surface` canvas `#F8FAF5` beneath `surface-container-lowest` `#FFFFFF` cards) paired with **1px hairline borders** (`outline-variant` at subtle opacity). Shadows are reserved strictly for floating popovers, dropdown menus, and modal dialogs—never heavy drop shadows on static cards. No glassmorphism or backdrop blur.

## Shapes

Soft precision: consistent `8px` (`DEFAULT`) corners for buttons, inputs, and table rows; `12px` (`md`) for cards, panels, and modals; `6px` (`sm`) for compact calendar chips and keyboard keycaps; `9999px` (`full`) for status pills and user avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and understated (`100ms`–`150ms` `ease-out` on hover, focus, and state toggles; `200ms` `cubic-bezier(0.2, 0, 0, 1)` for drawers and modal entry). Never animate layout geometry with `transition-all`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Calm, direct, operational. Clear verbs ("Create booking", "Filter by status", "View schedule") without marketing fluff or exclamation marks.
- **Capitalisation:** Sentence case across headings, buttons, table headers, and navigation items.
- **Terminology:** Consistently use *Workspace*, *Booking*, *Resource*, *Client*, and *Team member*.
- **Numbers & Dates:** Tabular numerals (`tabular-nums`) for all prices (`$240.00`), counts, and booking references (`BK-2048`). ISO/concise dates (`Dec 14, 2026 · 09:00`).
- **Do's and Don'ts:**
  - **Do** keep cards flat with 1px hairline borders and generous internal whitespace.
  - **Don't** use gradients, backdrop-blur glassmorphism, decorative illustrations, or generic Bootstrap styling.
  - **Don't** display disabled admin-only controls to Staff roles; omit restricted actions cleanly.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-success`, `badge-info`, `badge-warning`, `badge-neutral`, `badge-error`
- **Button** → `@components/button.html` — `button-primary`, `button-secondary`, `button-tertiary`, `button-primary-disabled`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Toast** → `@components/toast.html` — `toast-success`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-headline`, `typography-body`, `typography-label`, `typography-mono`
