# SaaS Booking Starter — Frontend

Next.js 16 (App Router) + React 19 + TypeScript web app for the multi-tenant booking API. Localized (English / French / Arabic with RTL) and styled after the Stitch design system.

## Prerequisites

- The **backend running** at `http://localhost/api` (see [`../backend/README.md`](../backend/README.md)).
- **Node.js**. On this machine Node is installed via **nvm** inside WSL. Load it before anything else, or `node`/`npm` will resolve to the Windows install and fail with `UNC paths are not supported`:

```bash
. ~/.nvm/nvm.sh
node -v   # should print v26.x
```

## Environment

The app reads these from `frontend/.env.local` (already created; recreate it if missing):

```bash
LARAVEL_API_URL=http://localhost/api
SESSION_SECRET=<base64 key>   # generate with: openssl rand -base64 32
```

## Getting started

```bash
cd frontend
. ~/.nvm/nvm.sh   # WSL only — load nvm first
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will be redirected to your locale (e.g. `/en`) — log in with any demo account (password `password`):

| Agency            | Admin             | Manager             | Staff             |
| ----------------- | ----------------- | ------------------- | ----------------- |
| Atlas Car Rental  | admin@atlas.test  | manager@atlas.test  | staff@atlas.test  |
| Sahara Bike Tours | admin@sahara.test | manager@sahara.test | staff@sahara.test |

## Scripts

| Command            | Description                       |
| ------------------ | --------------------------------- |
| `npm run dev`      | Start the dev server on port 3000 |
| `npm run build`    | Production build                  |
| `npm run start`    | Serve the production build        |
| `npm run lint`     | ESLint                            |
| `npm run format`   | Format with Prettier              |
| `npx tsc --noEmit` | Type-check                        |

## Notes

- Run `npm install` **inside WSL**. Installing over the Windows 9p mount (`/mnt/c/...`) can produce `EPERM` errors, and an interrupted install can leave `node_modules` incomplete (a missing `next` binary shows up as `sh: next: not found`). Re-run `npm install` in WSL to fix it.
- The Sanctum token is stored in an encrypted, HttpOnly cookie and used only inside a `server-only` client — it is never exposed to browser JavaScript.
- Pages live under `src/app/[locale]/` (`en`, `fr`, `ar`) and are available at locale-prefixed URLs.

## Design

The UI follows the Stitch design system: forest-emerald + porcelain palette, Manrope/Geist typography, tonal surfaces and hairline borders. The design tokens live in [`src/app/globals.css`](./src/app/globals.css) and the spec is in [`../saas_booking_starter_design_system.md`](../saas_booking_starter_design_system.md). Current design-alignment progress is tracked in [`../CHANGELOG.md`](../CHANGELOG.md).
