<div align="center">
  <img src="docs/assets/logo.png" alt="KhmerType AI logo" width="96" height="96" />
  <h1>KhmerType AI</h1>
  <p><strong>The world's most advanced Khmer typing platform</strong></p>
  <p>
    A grapheme-cluster-correct typing engine, structured NiDA-layout lessons,<br />
    live on-screen keyboard guidance, and honest typing metrics — built as a TypeScript monorepo.
  </p>
</div>

Typing tutors built for Latin scripts break on Khmer: they count UTF-16 code units,
split coeng stacks in half, and flag in-progress IME composition as mistakes. KhmerType
treats the **user-perceived character (grapheme cluster)** as the unit of truth from the
engine all the way to the UI.

---

## Table of contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Architecture](#architecture)
- [Monorepo layout](#monorepo-layout)
- [Tech stack](#tech-stack)
- [The Khmer engine](#the-khmer-engine)
- [API overview](#api-overview)
- [Getting started](#getting-started)
- [Development](#development)
- [Testing & quality gates](#testing--quality-gates)
- [Environment variables](#environment-variables)
- [Project status & roadmap](#project-status--roadmap)

---

## Screenshots

**Practice screen** — live per-cluster feedback (green = correct, red = error), on-screen
NiDA keyboard with next-key highlighting and finger guidance, real-time WPM/accuracy:

![Practice screen with the interactive NiDA Khmer keyboard](docs/assets/screenshot-practice.png)

|                         Landing page                          |                                  Dashboard                                   |
| :-----------------------------------------------------------: | :--------------------------------------------------------------------------: |
| ![KhmerType AI landing page](docs/assets/screenshot-home.png) | ![Dashboard with stats and plan badge](docs/assets/screenshot-dashboard.png) |

## Features

- **Grapheme-cluster-correct scoring** — Khmer coeng stacks (e.g. ស្ត្រី) are treated as
  the clusters a reader perceives, never split mid-stack.
- **IME-aware session engine** — consumes full input snapshots instead of key events, so
  multi-keystroke cluster composition is never punished as an error mid-way.
- **Structured lessons** — seeded Khmer lessons organized by category, served as
  paginated JSON from the API.
- **Interactive NiDA keyboard** — on-screen keyboard with next-key and finger
  highlighting, shift awareness, driven by a single layout table that is also
  test-verified against every character in the seed lessons.
- **Real metrics** — gross/net WPM, CPM, accuracy, and consistency, adapted for a script
  with no inter-word spaces.
- **Progress & XP** — completed sessions are validated server-side and award
  `XP = round(netWpm × accuracy)` atomically.
- **Production-grade auth** — argon2 password hashing, short-lived JWT access tokens,
  rotated refresh tokens stored only as SHA-256 hashes with reuse detection.

## Architecture

```mermaid
flowchart LR
  subgraph Monorepo [pnpm workspace]
    engine["packages/khmer-engine\npure TS, zero deps"]
    api["apps/api\nNestJS + Prisma"]
    web["apps/web\nNext.js 15 + React 19"]
  end
  web -->|imports| engine
  web -->|REST + JWT| api
  api --> pg[(PostgreSQL 17)]
  api -.->|later milestones| redis[(Redis 7)]
```

The engine is a pure, dependency-free TypeScript package so the exact same
segmentation and scoring logic can run in the browser, in Node, and in tests. The web
app talks to the API over REST with JWT auth; the API owns all persistence through
Prisma. See [docs/architecture.md](docs/architecture.md) for the full design rationale
and [docs/superpowers/plans/](docs/superpowers/plans/) for implementation plans.

## Monorepo layout

| Path                    | Package                   | What it is                                                                            |
| ----------------------- | ------------------------- | ------------------------------------------------------------------------------------- |
| `packages/khmer-engine` | `@khmertype/khmer-engine` | Khmer Unicode typing engine: segmentation, comparison, session state machine, metrics |
| `apps/api`              | `@khmertype/api`          | NestJS 11 REST API — PostgreSQL/Prisma, JWT auth, Swagger at `/docs`                  |
| `apps/web`              | `@khmertype/web`          | Next.js 15 (App Router) web app — practice UI, on-screen NiDA keyboard                |
| `docs/`                 | —                         | Architecture notes and implementation plans                                           |

## Tech stack

| Layer   | Technologies                                                                                                                                   |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Engine  | TypeScript (strict, ESM, zero runtime dependencies), Vitest                                                                                    |
| API     | NestJS 11, Prisma 6, PostgreSQL 17, argon2, Passport JWT, Swagger, Throttler, class-validator, helmet                                          |
| Web     | Next.js 15 (App Router, Turbopack), React 19, Tailwind CSS 4, shadcn/ui (Radix), Zustand, TanStack Query, React Hook Form + Zod, Framer Motion |
| Tooling | pnpm 10 workspaces, ESLint 9 (flat config), Prettier, GitHub Actions, Docker Compose                                                           |
| Runtime | Node.js ≥ 22                                                                                                                                   |

## The Khmer engine

The core requirement: score typing per **user-perceived character**, never per UTF-16
code unit.

**The catch:** UAX #29 default grapheme clustering splits Khmer coeng stacks. U+17D2
(coeng) has `Grapheme_Cluster_Break=Extend`, but the consonant _after_ it starts a new
default cluster — Khmer is not in the `InCB=Linker` tailoring set that fixes this for
Devanagari. Naive `Intl.Segmenter` splits ស្ត្រី into ស្ + ត្ + រី.

The engine (`packages/khmer-engine/src/`) therefore:

1. **`segment.ts`** — segments with `Intl.Segmenter("km", { granularity: "grapheme" })`
   when available (a manual Khmer state machine otherwise), then merges any segment
   ending in coeng, ZWJ, or ZWNJ into its successor.
2. **`compare.ts`** — NFC-normalizes both sides and walks clusters, producing
   `correct | incorrect | pending | extra` per position.
3. **`session.ts`** — `TypingSessionEngine` consumes **full input snapshots**, not key
   events: Khmer IMEs compose one cluster over several keystrokes, so diffing snapshots
   is the only reliable observation point. It tracks keystrokes, backspaces, and
   _committed_ errors — the in-progress final cluster is exempt while it is still a
   prefix of its target.
4. **`metrics.ts`** — Khmer has no inter-word spaces, so the usual 5-chars-per-word rule
   is applied to clusters:

   | Metric        | Definition                                                   |
   | ------------- | ------------------------------------------------------------ |
   | `grossWpm`    | typed clusters ÷ 5, per minute                               |
   | `netWpm`      | correct clusters ÷ 5, per minute                             |
   | `cpm`         | correct clusters per minute                                  |
   | `accuracy`    | 1 − committedErrors ÷ keystrokes, clamped to [0, 1]          |
   | `consistency` | 100 × (1 − CV of inter-input intervals), clamped to [0, 100] |

## API overview

Interactive Swagger documentation is served at `http://localhost:4000/docs` when the API
is running.

| Method | Route                    | Auth    | Description                                                                         |
| ------ | ------------------------ | ------- | ----------------------------------------------------------------------------------- |
| GET    | `/health`                | Public  | Liveness check                                                                      |
| POST   | `/auth/register`         | Public  | Create an account (argon2-hashed password)                                          |
| POST   | `/auth/login`            | Public  | Issue access (15 min) + refresh (30 d) token pair                                   |
| POST   | `/auth/refresh`          | Public  | Rotate the refresh token; reuse of an old one is rejected                           |
| POST   | `/auth/logout`           | Bearer  | Revoke the refresh token                                                            |
| GET    | `/users/me`              | Bearer  | Current user profile                                                                |
| GET    | `/lessons`               | Bearer  | Paginated lesson list (`{ data, meta }`)                                            |
| GET    | `/lessons/:slug`         | Bearer  | Single lesson with exercise content                                                 |
| POST   | `/sessions`              | Bearer  | Record a completed typing session; validates metric ranges and awards XP atomically |
| GET    | `/sessions/me`           | Bearer  | Paginated session history for the current user                                      |
| GET    | `/sessions/me/analytics` | Premium | Advanced analytics: totals, bests, 30-day daily breakdown (`advanced-analytics`)    |
| GET    | `/entitlements/me`       | Bearer  | Current plan and unlocked premium feature keys                                      |
| POST   | `/admin/subscriptions`   | Admin   | Grant a subscription plan to a user                                                 |

Security posture:

- `JwtAuthGuard` is global; routes opt out explicitly with `@Public()`. Role-based
  access via `@Roles(...)` + `RolesGuard` over the Prisma `Role` enum.
- Refresh tokens are stored server-side **only as SHA-256 hashes** and rotated on every
  use.
- Global `ValidationPipe` (whitelist + `forbidNonWhitelisted`), helmet, CORS
  allow-listed to `WEB_ORIGIN`, global throttling (100 req/min) with tighter limits on
  `/auth/*`.
- The API **fails fast at boot** if required configuration (database URL, JWT secrets)
  is missing.
- **Feature flags:** premium routes are gated with `@RequiresFeature("key")`; a global
  `EntitlementsGuard` resolves the user's plan (active subscription, else the free
  plan) and rejects unentitled requests with `403 FEATURE_NOT_AVAILABLE`. Plans and
  features are seeded database rows — see
  [docs/architecture.md](docs/architecture.md).

## Getting started

### Prerequisites

- **Node.js ≥ 22**
- **pnpm 10** (`corepack enable` or `npm i -g pnpm`)
- **Docker** with Compose (for PostgreSQL and Redis)

### Setup

```bash
# 1. Configure the environment — the defaults work for local development
cp .env.example .env

# 2. Start infrastructure: PostgreSQL 17 (host port 5433) + Redis 7 (host port 6380)
#    Non-default host ports are used deliberately to avoid clashing with other local stacks.
docker compose up -d

# 3. Install workspace dependencies
pnpm install

# 4. Apply database migrations and seed the Khmer lessons
cd apps/api
pnpm exec prisma migrate dev
pnpm exec prisma db seed
cd ../..

# 5. Build every package
pnpm -r build
```

### Run

```bash
# API on http://localhost:4000 (Swagger UI at /docs)
pnpm --filter @khmertype/api start:dev

# Web on http://localhost:3000
pnpm --filter @khmertype/web dev
```

Open <http://localhost:3000>, register an account, and start practicing.

## Development

Common workspace commands (run from the repository root):

| Command                                            | What it does                        |
| -------------------------------------------------- | ----------------------------------- |
| `pnpm -r build`                                    | Build all packages                  |
| `pnpm -r test`                                     | Run all test suites                 |
| `pnpm -r lint` / `pnpm -r typecheck`               | Lint / type-check every package     |
| `pnpm format`                                      | Format the whole repo with Prettier |
| `pnpm --filter @khmertype/api prisma:migrate`      | Create/apply a Prisma migration     |
| `pnpm --filter @khmertype/api prisma:seed`         | Re-seed the lesson content          |
| `pnpm --filter @khmertype/khmer-engine test:watch` | Engine tests in watch mode          |

Conventions:

- The engine stays **dependency-free** — it must run identically in browser and Node.
- Lessons are JSON content (`{ exercises: [...] }`) owned by the Prisma seed.
- The NiDA layout table (`apps/web/src/components/keyboard/layout-nida.ts`) is the
  single source of truth for the on-screen keyboard; a test asserts every character in
  the seed lessons is typeable with it.

## Testing & quality gates

```bash
pnpm -r test                              # engine (Vitest) + web (Vitest/RTL) + API unit (Jest)
pnpm --filter @khmertype/api test:e2e     # API e2e (Jest + supertest — needs the database up)
pnpm -r lint
pnpm -r typecheck
```

CI (GitHub Actions, [.github/workflows/ci.yml](.github/workflows/ci.yml)) runs on every
push and pull request: install → migrate a PostgreSQL service container → build → lint →
typecheck → engine tests → web tests → API e2e tests.

## Environment variables

All variables are documented in [.env.example](.env.example); the defaults work
out-of-the-box for local development.

| Variable                                        | Default (dev)                                        | Purpose                                                      |
| ----------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------ |
| `DATABASE_URL`                                  | `postgresql://…@localhost:5433/khmertype`            | Prisma connection string                                     |
| `POSTGRES_DB` / `_USER` / `_PASSWORD` / `_PORT` | `khmertype` / `khmertype` / `khmertype_dev` / `5433` | Docker Compose Postgres config                               |
| `REDIS_URL` / `REDIS_PORT`                      | `redis://localhost:6380` / `6380`                    | Redis (reserved for later milestones)                        |
| `API_PORT`                                      | `4000`                                               | API listen port                                              |
| `WEB_ORIGIN`                                    | `http://localhost:3000`                              | CORS allow-list origin                                       |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`      | _(change me)_                                        | Token signing secrets — generate with `openssl rand -hex 64` |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL`            | `15m` / `30d`                                        | Token lifetimes                                              |
| `NEXT_PUBLIC_API_URL`                           | `http://localhost:4000`                              | API base URL used by the web app                             |

> **Never** deploy with the placeholder JWT secrets. The API refuses to boot without
> them, but it cannot tell a weak secret from a strong one.

## Project status & roadmap

**Milestone 1 (complete):** engine, API, and web foundation — auth, lessons, practice
screen with live keyboard guidance, session recording with XP.

Known milestone-1 tradeoff: the web app keeps the access token in memory and the refresh
token in `localStorage`, with a transparent one-shot refresh-and-retry on 401. Moving to
an httpOnly-cookie/BFF flow is the planned hardening step.

**Milestone 2 (complete):** monetization foundation — subscription plans (monthly,
yearly, student, family, lifetime), a database-driven feature catalog, a global
feature-flag guard (`@RequiresFeature`), admin subscription granting, the first premium
endpoint (advanced session analytics), and the plan badge in the web dashboard.

Planned for future milestones:

- Payment integrations: Stripe, ABA PayWay, ACLEDA, Wing Bank, KHQR
- Coupons, referrals, affiliate program; organization/school licensing
- Redis-backed rate limiting and caching
- Refresh-token cookies (BFF flow)
- Teacher / parent portals
- Gamification beyond XP; multiplayer races
- AI coach and AI lesson generator
- PWA and offline support
- Ops: MinIO, Prometheus/Grafana, Nginx, deployment images

---

Built with ❤️ for the Khmer language community.
