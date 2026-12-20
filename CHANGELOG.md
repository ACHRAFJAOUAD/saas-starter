# Changelog

All notable changes to this project, newest first.

This file also acts as a **hand-off log**: it records the state of in-progress work, the decisions made and the exact commands used, so that a different IDE, editor or AI agent can pick up the context without re-discovering it. Keep it updated at the end of every working session.

> Design reference for the UI work: the Stitch project **"Multi-Tenant SaaS Booking Platform"** (60 screens: Login, Dashboard, Bookings, Resources, Clients, Details, Settings, Brand Identity — plus FR, AR-RTL and mobile variants). The exported spec lives in [`saas_booking_starter_design_system.md`](./saas_booking_starter_design_system.md); the runtime tokens live in `frontend/src/app/globals.css`.

---

## [Unreleased]

### Changed — Stitch design alignment (in progress)

Goal: make the running Next.js app match the Stitch design (forest-emerald + porcelain palette, Manrope/Geist typography, tonal surfaces, hairline borders) instead of the generic Tailwind `indigo`/`slate` look.

**Already aligned (done in an earlier session):**

- `frontend/src/app/globals.css` — the full `@theme` token set (`light-*`, status containers, `accent`, `font-headline`, `font-mono`) and the Manrope/Geist imports.
- `frontend/src/components/app-sidebar.tsx` — persistent collapsible sidebar with the Stitch brand mark.
- `frontend/src/app/[locale]/dashboard/` — `page.tsx`, `dashboard-data.tsx`, `dashboard-skeleton.tsx`.

**Completed (2026-12-20):**

- Shared components restyled: `components/status-badge.tsx` (status chips now use the `*-container` tokens), `components/locale-switcher.tsx` and `components/logout-button.tsx` (Stitch surface/primary tokens). `components/toast-provider.tsx` needed no change (colourless container config).
- `frontend/src/app/[locale]/login/page.tsx` rebuilt as the Stitch split-panel sign-in: brand bar with lockup + language selector, sign-in card (`mail`/`lock` field icons, password visibility toggle, primary CTA with `arrow_forward`, 2-up demo-account cards, `verified_user` security note) and a right-hand "Workspace Preview" panel (schedule stack + supported-locales footer). The right panel is hidden below `lg`.
- Modules `bookings/`, `resources/`, `clients/` restyled to Stitch tokens and switched to the `AppSidebar` shell (calendar file is `bookings/booking-calendar.tsx`).
- Deleted the now-unused `components/app-header.tsx` and `components/app-nav.tsx` (only referenced each other).
- Removed an unused `tAuth` binding in `components/app-sidebar.tsx` (pre-existing lint warning).
- Added five `Login` translation keys to `en.json` / `fr.json` / `ar.json`: `heading`, `securityNote`, `previewLabel`, `previewTitle`, `localesLabel`. The preview schedule reuses the existing `Status.*` and `Nav.*` keys.
- Verified: `npx tsc --noEmit` clean, `npm run lint` clean, `npm run build` succeeds (all routes generated).

**Login page re-aligned to the Stitch "Login" screen (2026-12-20, follow-up):**

Compared the running page against the actual Stitch screen `projects/8736725833381220936/screens/node_2515442574524036567` and closed the remaining gaps in `frontend/src/app/[locale]/login/page.tsx`:

- Header: dropped the `h-16` + bottom-border bar; now a borderless `max-w-[1280px] mx-auto px-6 py-4` utility bar (brand lockup at 32px + locale selector).
- Card: removed `shadow-sm` (Stitch uses hairline borders only); left panel now `p-8 sm:p-10` with `justify-center gap-6`; right panel `border-s … lg:col-span-5`.
- Inputs: Stitch surface (`bg-light-surface-container-lowest`), `py-2.5 ps-9 pe-3`, `text-[18px]` field icons, `focus:ring-1` (was `ring-2`); keeps logical `ps-/pe-/start-/end-` for RTL.
- Demo accounts: replaced the two large tenant cards with the Stitch 3-up compact button row (Admin / Manager / Staff) wired to the real seeded accounts `admin|manager|staff@atlas.test`; label is now "Demo account access (Atlas Car Rental)".
- CTA, security note and section spacing now match Stitch (`py-2.5` label-lg CTA with `arrow_forward`; `verified_user` note as a top-bordered row).
- Right preview panel: label in `text-light-primary`, `title-lg` heading + new description line, schedule cards restyled to Stitch (2×32 px status bar, `time · resource` title, `BK-20xx · status` mono line, trailing status icon), footer split label/value row.
- Deliberately omitted (per user): the mock-only "Keep me signed in for 30 days" checkbox and "Forgot password?" link, which have no backing functionality.
- i18n: updated `Login.subtitle`, `email` ("Work email"), `signIn` ("Sign in to workspace"), `demoAccounts`, `securityNote`; added `Login.roleAdmin|roleManager|roleStaff` and `Login.previewDescription`; removed the now-unused `Login.demoPassword` — all three locales (en/fr/ar).
- Verified: `npx tsc --noEmit` clean, `npm run lint` clean.

**Logo, favicon, icon font & login viewport (2026-12-20, follow-up):**

- **Icons were rendering as clipped ligature text** (`m`, `lo`, `vis`, `ar`, `ch`, `hc`, `sc`): the Material Symbols `@import` in `frontend/src/app/globals.css` is silently **dropped by the Turbopack CSS pipeline** (the Geist/Manrope import survives, this one does not), so the font was never even requested. Fixed by loading the icon font through an explicit `<link rel="stylesheet">` (with `preconnect`) in `frontend/src/app/[locale]/layout.tsx`, removing the dead `@import`, and having `.material-symbols-outlined` set `font-family: "Material Symbols Outlined"` itself instead of relying on Google's own class.
- **Consolidated the brand mark**: the logo SVG was duplicated as `AppLogo` (`components/app-sidebar.tsx`) and `BrandLogo` (`app/[locale]/login/page.tsx`). Both now use one shared component, `frontend/src/components/brand-logo.tsx`.
- **Logo stored in one place**: artwork now lives in a single asset, `frontend/public/brand-logo.svg`, which is *also* wired up as the site favicon via the `icons` metadata in the root layout. The default `frontend/src/app/favicon.ico` was deleted. To change the logo, edit that one SVG.
- **Login no longer scrolls**: the shell is now `h-screen overflow-hidden` with tighter header/main/section padding (`py-3` / `py-6` / `gap-5 p-6 sm:p-8`), so the sign-in card fits the viewport at `lg`.
- Verified: `npx tsc --noEmit` clean, `npm run lint` clean; the running app serves the new `<link>`, the `/brand-logo.svg` favicon (200, `image/svg+xml`) and the logo.

**Favicon still showed the Vercel default + removed unused assets (2026-12-20, follow-up):**

- Root cause of the "Vercel" favicon: the browser had the deleted create-next-app `/favicon.ico` cached, and the page **HTML was stale** (the `metadata.icons` link had not been rebuilt/served). Confirmed with the running server that `/en/login` now emits `<link rel="icon" href="/brand-logo.svg" type="image/svg+xml"/>` and `/brand-logo.svg` returns `200 image/svg+xml`, while `/favicon.ico` is `404`. A **hard refresh** (or DevTools → right-click reload icon → "Empty cache and hard reload") is required once to drop the cached icon.
- Investigated the Next.js file-based `icon.svg` convention as an alternative: with `metadata.icons` present, Next **replaces** the file-based icon (they do not merge) — the file-based route is served but never linked. Chose to keep the **config-based** `metadata.icons` so the artwork stays a **single source of truth** (`public/brand-logo.svg`, also used by `<BrandLogo>`). Any `src/app/icon.svg` / `src/app/[locale]/icon.svg` is therefore redundant and was not kept.
- **Removed unused boilerplate assets** from `frontend/public/`: `file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` (no code referenced them; all now `404`).
- Verified: `npx tsc --noEmit` clean, `npm run lint` clean.

**Still to do:**

- Visual QA against the Stitch screens for the modules and the login split-panel (spacing/tonal nuance).
- Optional: refresh any remaining stray `slate`/`indigo`/`emerald`/`amber` classes if a screen is found to still use them.

**Conventions when restyling** (see `dashboard-data.tsx` and `app-sidebar.tsx` as the canonical examples):

- Surfaces: `bg-light-surface` (canvas), `bg-light-surface-container-lowest` (cards/modals), `bg-light-surface-container-low` (hover/inputs), `bg-light-surface-container-high` (skeleton bones).
- Text: `text-light-on-surface` (primary), `text-light-on-surface-variant` (muted).
- Borders: `border-light-outline-variant` (hairline), `border-light-outline`.
- Primary action: `bg-light-primary text-light-on-primary hover:bg-light-primary-container`.
- Radii: `rounded-sm` (6px chips) / `rounded` (8px controls) / `rounded-md` (12px cards) / `rounded-full` (pills, avatars).
- Icons: Material Symbols — `<span className="material-symbols-outlined">name</span>`.
- RTL: always use logical utilities (`ps-/pe-/ms-/me-/start-/end-`, `text-start/text-end`), never `pl-/pr-/ml-/mr-`.
- Rule: **restyle only** — do not touch data fetching, Server Actions, hooks, props or translation keys.

### Fixed — local development startup (2026-12-20)

- **WSL node/npm:** Node is provided via `nvm` (`v26.15.0`) inside WSL. A non-login shell resolved `npm` to the Windows install at `/mnt/c/Program Files/nodejs`, which fails with `CMD.EXE was started with ... UNC paths are not supported`. Fix: load nvm first, e.g. `wsl -d Ubuntu -- bash -lc '. ~/.nvm/nvm.sh && cd ~/saas-starter/frontend && npm run dev'`.
- **frontend/node_modules incomplete:** the `next` binary was missing from `node_modules/.bin` after an interrupted install on the 9p mount. Fix: re-run `npm install` **inside WSL** (`added 26 packages`).
- No source files were changed by these fixes — only dependencies were reinstalled.

### Docs

- Added this `CHANGELOG.md` as the hand-off log.
- Rewrote the "Run locally" section in `README.md` and the `frontend/README.md` / `backend/README.md` files with accurate start steps (Sail for the API, `nvm` + `npm` for the web app).
