# SaaS Booking Starter — Backend

Laravel 13 REST API with PostgreSQL and Sanctum token auth for the multi-tenant booking platform. Multi-tenancy is enforced with a global `TenantScope`, so every query is filtered by the authenticated user's `tenant_id`.

## Prerequisites

- **Docker** (the API and database run through [Laravel Sail](https://laravel.com/docs/sail)).

> On Windows, run these commands inside **WSL (Ubuntu)**.

## First-time setup

```bash
cd backend
cp .env.example .env

# Install PHP dependencies without a local PHP
docker run --rm -v "$(pwd):/app" -w /app composer:latest composer install --ignore-platform-reqs

./vendor/bin/sail up -d
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate:fresh --seed
```

The API is now available at `http://localhost`.

## Everyday start / stop

```bash
./vendor/bin/sail up -d     # start (containers keep running in the background)
./vendor/bin/sail down      # stop
./vendor/bin/sail ps        # show running services
```

Sail runs two services: `laravel.test` (PHP 8.6, exposed on port **80**) and `pgsql` (PostgreSQL 18, port **5432**).

## Common commands

| Command                                        | Description                          |
| ---------------------------------------------- | ------------------------------------ |
| `./vendor/bin/sail artisan migrate`            | Run pending migrations               |
| `./vendor/bin/sail artisan migrate:fresh --seed` | Rebuild the schema and reseed      |
| `./vendor/bin/sail artisan test`               | Run the test suite (on PostgreSQL)   |
| `./vendor/bin/sail artisan route:list --path=api` | List API routes                   |
| `./vendor/bin/sail shell`                      | Open a shell in the app container    |

## Demo accounts

Password for all accounts: `password`

| Agency            | Admin            | Manager            | Staff            |
| ----------------- | ---------------- | ------------------ | ---------------- |
| Atlas Car Rental  | admin@atlas.test | manager@atlas.test | staff@atlas.test |
| Sahara Bike Tours | admin@sahara.test | manager@sahara.test | staff@sahara.test |

## API

See the endpoint table and a ready-to-paste `curl` example in the [root README](../README.md#api).

## Roles

| Action                                 | Admin | Manager | Staff |
| -------------------------------------- | ----- | ------- | ----- |
| View resources, clients, bookings      | yes   | yes     | yes   |
| Create clients and bookings            | yes   | yes     | yes   |
| Create, edit, delete resources         | yes   | yes     | no    |
| Edit or delete clients                 | yes   | yes     | no    |
| Change booking status, delete bookings | yes   | yes     | no    |
