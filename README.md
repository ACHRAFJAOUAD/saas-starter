# SaaS Booking Starter

![CI](https://github.com/ACHRAFJAOUAD/saas-starter/actions/workflows/ci.yml/badge.svg)

A multi-tenant SaaS booking platform for small businesses (car rental, bike tours, meeting rooms). Each agency gets a private workspace with its own users, resources, clients and bookings, all in one shared database — while the SaaS owner runs a separate **platform console** to manage every workspace and the platform's own team.

Built with **Laravel 13**, **PostgreSQL**, **Sanctum** and **Docker (Sail)** on the backend, and **Next.js 16** (App Router) with **TypeScript** on the frontend.

> Live demo: _coming soon_

## Features

- **Multi-tenancy** with a single database: a global scope filters every query by the logged-in user's `tenant_id`, so one agency can never read or change another agency's data
- **Role-based access**: `admin`, `manager` and `staff`, enforced by middleware
- **Booking engine** with overlap detection, row locking against race conditions, and server-side price calculation
- **Token authentication** with Laravel Sanctum
- **Business web app**: a Next.js (App Router) dashboard and bookings UI. The Sanctum token is kept in an encrypted, HttpOnly session cookie and used only inside a `server-only` client, so it is never exposed to browser JavaScript
- **Bookings UI**: create a booking with clear overlap feedback, change its status, and delete it — with role-gated controls and toast notifications
- **Booking calendar**: a month grid with status-colored chips, today highlight, prev/next/Today navigation, and a List/Calendar toggle that is remembered in the URL
- **Resources & clients UI**: full CRUD with inline row editing. Resources are managed by admin/manager only; clients can be created by everyone and edited or deleted by admin/manager
- **Platform console**: a separate `/platform` area for the SaaS provider's own team. They see every workspace with its live counts, create a client company (optionally with its first administrator), add an administrator later to a workspace created without one, suspend or activate a workspace (which blocks its members from signing in), delete a workspace, and manage the platform's own staff. Admin autocomplete menus never expose another workspace's data
- **Created dates in every table**: workspace, platform-team, member, client and booking tables show when each record was created (`DD/MM/YYYY`)
- **Localization**: English, French and Arabic (with full RTL support) via `next-intl` and locale-prefixed URLs (`/en`, `/fr`, `/ar`), including a language switcher and locale-aware dates and numbers
- **Tested**: 46 automated tests on PostgreSQL, run by GitHub Actions on every push

## Architecture

```mermaid
flowchart LR
    Client[Client app] -->|Bearer token| API[Laravel API]
    API --> MW{Middleware}
    MW -->|auth:sanctum| Auth[Identify user and tenant]
    MW -->|role check| Roles[admin / manager / staff]
    Auth --> Ctrl[Controllers]
    Roles --> Ctrl
    Ctrl --> Model[Eloquent models + TenantScope]
    Model --> DB[(PostgreSQL)]
```

**How tenant isolation works**

1. The user logs in and receives a token.
2. Each request is authenticated, and the user carries a `tenant_id`.
3. The `BelongsToTenant` trait adds `WHERE tenant_id = ?` to every query on tenant models and fills `tenant_id` on create.
4. Validation rules (`exists`) are tenant-limited too, so a user can't attach a booking to another agency's resource.

## Data model

```mermaid
erDiagram
    TENANT ||--o{ USER : has
    TENANT ||--o{ RESOURCE : owns
    TENANT ||--o{ CLIENT : owns
    TENANT ||--o{ BOOKING : owns
    RESOURCE ||--o{ BOOKING : booked_in
    CLIENT ||--o{ BOOKING : makes
```

## Roles

There are two separate audiences: **workspace members** (a tenant's own team, who use `/dashboard`) and the **platform team** (the SaaS provider, who use `/platform`). A platform member cannot reach the workspace modules and a workspace member cannot reach the console.

### Workspace roles

| Action                                 | Admin | Manager | Staff |
| -------------------------------------- | ----- | ------- | ----- |
| View resources, clients, bookings      | yes   | yes     | yes   |
| Create clients and bookings            | yes   | yes     | yes   |
| Create, edit, delete resources         | yes   | yes     | no    |
| Edit or delete clients                 | yes   | yes     | no    |
| Change booking status, delete bookings | yes   | yes     | no    |
| Manage the workspace team              | yes   | no      | no    |

### Platform roles

| Capability                                | Admin | Manager | Staff |
| ----------------------------------------- | ----- | ------- | ----- |
| View workspaces                           | yes   | yes     | yes   |
| Create a workspace                        | yes   | yes     | no    |
| Edit a workspace and add its administrator| yes   | yes     | no    |
| Delete a workspace                        | yes   | no      | no    |
| View the platform team                    | yes   | yes     | no    |
| Manage the platform team                  | yes   | no      | no    |

## API

### Auth & profile

| Method   | Endpoint                  | Access        |
| -------- | ------------------------- | ------------- |
| POST     | `/api/login`              | public        |
| POST     | `/api/logout`             | authenticated |
| GET      | `/api/me`                 | authenticated |
| GET, PUT | `/api/profile`            | authenticated |
| PUT      | `/api/profile/password`   | authenticated |

### Workspace modules

| Method            | Endpoint                      | Access           |
| ----------------- | ----------------------------- | ---------------- |
| GET               | `/api/dashboard`              | authenticated    |
| GET               | `/api/resources`              | authenticated    |
| POST, PUT, DELETE | `/api/resources`              | admin, manager   |
| GET, POST         | `/api/clients`                | authenticated    |
| PUT, DELETE       | `/api/clients/{id}`           | admin, manager   |
| GET, POST         | `/api/bookings`               | authenticated    |
| PATCH             | `/api/bookings/{id}/status`   | admin, manager   |
| DELETE            | `/api/bookings/{id}`          | admin, manager   |
| GET, POST, PUT, DELETE | `/api/users`             | workspace admin  |

### Platform console

| Method            | Endpoint                                     | Capability           |
| ----------------- | -------------------------------------------- | -------------------- |
| GET               | `/api/platform/overview`                     | `tenants.read`       |
| GET               | `/api/platform/tenants`                      | `tenants.read`       |
| GET               | `/api/platform/tenants/{id}`                 | `tenants.read`       |
| POST              | `/api/platform/tenants`                      | `tenants.create`     |
| PUT               | `/api/platform/tenants/{id}`                 | `tenants.update`     |
| DELETE            | `/api/platform/tenants/{id}`                 | `tenants.delete`     |
| POST              | `/api/platform/tenants/{id}/administrators`  | `tenants.update`     |
| GET               | `/api/platform/team`                         | `platform_team.read` |
| POST, PUT, DELETE | `/api/platform/team`                         | `platform_team.manage` |

## Run locally

Prerequisites:

- **Docker** (for the API + database).
- **Node.js** for the frontend. On this machine Node is installed via **nvm** inside WSL — see the frontend note below.

> On Windows, run all commands inside **WSL (Ubuntu)**, not PowerShell/cmd.

### Backend — Laravel API + PostgreSQL (Sail)

```bash
git clone https://github.com/ACHRAFJAOUAD/saas-starter.git
cd saas-starter/backend
cp .env.example .env

# Install PHP dependencies without a local PHP
docker run --rm -v "$(pwd):/app" -w /app composer:latest composer install --ignore-platform-reqs

./vendor/bin/sail up -d
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate:fresh --seed
```

The API runs at `http://localhost`. To start it again later, just run `./vendor/bin/sail up -d` from `backend/` (`./vendor/bin/sail down` to stop).

### Demo accounts

Password for all accounts: `password`

Workspace members (sign in at `/dashboard`):

| Agency            | Admin             | Manager             | Staff             |
| ----------------- | ----------------- | ------------------- | ----------------- |
| Atlas Car Rental  | admin@atlas.test  | manager@atlas.test  | staff@atlas.test  |
| Sahara Bike Tours | admin@sahara.test | manager@sahara.test | staff@sahara.test |

Platform team (sign in at `/platform`):

| Admin                | Manager                | Staff                |
| -------------------- | ---------------------- | -------------------- |
| admin@platform.test  | manager@platform.test  | staff@platform.test  |

### Try it

```bash
TOKEN=$(curl -s -X POST http://localhost/api/login \
  -H "Accept: application/json" -H "Content-Type: application/json" \
  -d '{"email":"admin@atlas.test","password":"password"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

curl -s http://localhost/api/resources \
  -H "Accept: application/json" -H "Authorization: Bearer $TOKEN"
```

Log in as `admin@sahara.test` and you will see a completely different set of resources.

### Frontend — Next.js (App Router)

Requires **Node.js** and the backend above running. On this machine Node comes from **nvm**, so load it first — otherwise `node`/`npm` resolve to the Windows install and fail with a UNC-path error:

```bash
cd frontend
. ~/.nvm/nvm.sh      # WSL only: load nvm so node/npm run inside WSL
npm install
npm run dev
```

The app runs at `http://localhost:3000` — log in with any demo account above.

It reads two variables from `frontend/.env.local` (already created; recreate it if missing):

```bash
LARAVEL_API_URL=http://localhost/api
SESSION_SECRET=<base64 key>   # generate with: openssl rand -base64 32
```

Pages shipped so far (each available under `/en`, `/fr` and `/ar`):

- `/login` — email/password sign-in with one-click demo accounts and a language switcher
- `/dashboard` — tenant-scoped statistics plus recent and upcoming bookings, with shimmer skeletons and an error boundary
- `/bookings` — create a booking (overlap errors shown inline), change a status, and delete a row (admin/manager only), with a List/Calendar toggle
- `/resources` — resource CRUD with inline row editing (admin/manager)
- `/clients` — client CRUD with inline row editing (editing/deleting gated to admin/manager)
- `/staff` — the workspace team: admins manage members and their permissions
- `/profile` — each user can update their own name and password (email is read-only)
- `/platform` — the SaaS owner's console: an overview of every workspace
- `/platform/tenants` — create and manage workspaces; `/platform/tenants/[id]` shows one workspace's members, clients and bookings and lets you add an administrator
- `/platform/team` — manage the platform's own staff (admin/manager/staff)

User feedback uses `react-toastify`, mounted once in the root layout; success toasts auto-dismiss and clicking anywhere on the screen dismisses them.

## Tests

```bash
# Backend
./vendor/bin/sail artisan test

# Frontend
cd frontend
npx tsc --noEmit
npm run build
```

Covered: tenant isolation (read, delete, forced `tenant_id`), role permissions, booking overlap, adjacent bookings, cancelled bookings, cross-tenant booking attempts, the tenant-scoped dashboard statistics, and the platform console (platform access rules, workspace creation with an admin account, suspension blocking sign-in, and self-account protection).

## Roadmap

### Done

- [X] Laravel API: multi-tenancy, roles, booking engine and dashboard statistics
- [X] Next.js frontend with authentication and a tenant-scoped dashboard
- [X] Bookings module on the frontend: create (with clear overlap errors), change status and delete, role-gated with toast feedback
- [X] Resources and clients modules: full CRUD with inline row editing and role gating
- [X] Booking calendar view: month grid with status-colored chips and a URL-persisted List/Calendar toggle
- [X] Secure session handling: the Sanctum token lives in an encrypted, HttpOnly cookie behind a `server-only` API client
- [X] FR / AR (RTL) / EN localization with locale-prefixed URLs and a language switcher
- [X] Workspace profile and team pages (self-service profile, admin-managed members and permissions)
- [X] Platform console: workspaces CRUD, workspace detail with client/booking tables, and platform team management
- [X] Create a workspace with or without its administrator, and add an administrator later from the workspace edit dialog
- [X] Created-date columns across the console and workspace tables

### Next

- [ ] Live deployment (Render, Neon, Vercel)
- [ ] OpenAPI docs

## Author

Jawad Achraf - [Portfolio](https://jawad-achraf.vercel.app/en)
