# KhmerType AI — Architecture

## Workspace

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

| Piece                   | Stack                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| `packages/khmer-engine` | TypeScript, Vitest. Segmentation, comparison, session state machine, metrics.                   |
| `apps/api`              | NestJS 11, Prisma 6, PostgreSQL, argon2, JWT, Swagger (`/docs`), Throttler, class-validator     |
| `apps/web`              | Next.js 15 (App Router), Tailwind 4, shadcn/ui, Zustand, TanStack Query, RHF+zod, Framer Motion |

Dev infrastructure: Docker Compose runs PostgreSQL on host port **5433** and Redis on
**6380** (non-default ports to avoid clashing with other local stacks).

## The Khmer engine

The core requirement is that typing is scored per **user-perceived character**
(grapheme cluster), never per UTF-16 code unit.

Key insight: **UAX #29 default grapheme clustering splits Khmer coeng stacks.**
U+17D2 (coeng) is `Grapheme_Cluster_Break=Extend`, but the consonant that
follows it starts a new default cluster — Khmer is not in the `InCB=Linker`
tailoring set that fixes this for Devanagari and friends. So `Intl.Segmenter`
alone would split ស្ត្រី into ស្ + ត្ + រី.

The engine therefore:

1. Segments with `Intl.Segmenter("km", { granularity: "grapheme" })` when
   available (manual Khmer state machine otherwise), then
2. **merges any segment ending in coeng, ZWJ, or ZWNJ into its successor.**

Comparison (`compareText`) NFC-normalizes both sides and walks clusters,
producing `correct | incorrect | pending | extra` per position.

`TypingSessionEngine` consumes **full input snapshots**, not key events: Khmer
IMEs compose a cluster over several keystrokes, so diffing snapshots is the
only reliable observation point. It tracks keystrokes, backspaces, and
_committed_ errors — the in-progress final cluster is exempt while it is still
a prefix of its target (mid-composition is not a mistake).

Metric conventions (Khmer has no inter-word spaces, so the usual 5-chars-per-
word rule is applied to clusters):

- `grossWpm` — typed clusters / 5 per minute
- `netWpm` — correct clusters / 5 per minute
- `cpm` — correct clusters per minute
- `accuracy` — 1 − committedErrors / keystrokes, clamped to [0, 1]
- `consistency` — 100 × (1 − CV of inter-input intervals), clamped to [0, 100]

## API

- JWT access tokens (15 min) + refresh tokens (30 d, rotated on every use,
  stored server-side only as SHA-256 hashes, reuse rejected).
- `JwtAuthGuard` is global; routes opt out with `@Public()`. RBAC via
  `@Roles(...)` + `RolesGuard` over the Prisma `Role` enum.
- Global `ValidationPipe` (whitelist + forbidNonWhitelisted), helmet, CORS
  allow-listed to `WEB_ORIGIN`, global throttling (100 req/min) with tighter
  limits on `/auth/*`.
- Lessons are JSON content (`{ exercises: [...] }`) seeded via
  `prisma db seed`; list endpoints paginate with `{ data, meta }`.
- `POST /sessions` validates metric ranges and awards `XP = round(netWpm ×
accuracy)` atomically with the session insert.

## Web

- Access token in memory, refresh token in `localStorage`, transparent
  one-shot refresh-and-retry on 401 in `apiFetch`. This is a deliberate
  milestone-1 tradeoff; a cookie/BFF flow is the follow-up hardening step.
- The NiDA layout table (`layout-nida.ts`) drives both the on-screen keyboard
  (next-key + finger highlighting, shift awareness) and a test asserting every
  character in the seed lessons is typeable.
- `TypingArea` renders one span per cluster with status coloring; the hidden
  input works with IME composition rather than intercepting keys.

## Billing & entitlements (Milestone 2)

The monetization foundation the business model builds on. Plans, features, and
their mapping are **database rows** (`plans`, `features`, `plan_features`),
seeded by `prisma db seed` — new premium features or plans need no schema
change. A user's entitlements are the features of their active subscription's
plan; users without a subscription fall back to the seeded `free` plan
(freemium by default). Premium plan codes: `premium-monthly`, `premium-yearly`,
`premium-student-monthly`, `premium-family-monthly`, `premium-lifetime`.

- Feature keys live in `src/billing/feature-keys.ts` (`FEATURES.*`) — stable
  API identifiers, never renamed once shipped.
- Any route gains gating with `@RequiresFeature(FEATURES.X)`; the global
  `EntitlementsGuard` rejects unentitled users with
  `403 { error: "FEATURE_NOT_AVAILABLE", feature }`. Guard order is
  JWT → Roles → Entitlements (AuthModule registers its guards before
  BillingModule).
- `GET /entitlements/me` returns `{ plan, features }` for the web app.
- `POST /admin/subscriptions` (ADMIN) activates a plan for a user via
  `SubscriptionsService.grant`, which cancels the previous subscription and
  computes `currentPeriodEnd` (month/year; lifetime = null). Payment provider
  webhooks (Stripe, ABA PayWay, ACLEDA, Wing, KHQR) will call this same method
  in a later milestone.
- First premium feature: `GET /sessions/me/analytics`
  (`advanced-analytics`) — totals, bests, averages, and a 30-day daily
  breakdown.

## Known deferrals (future milestones)

Payment provider integrations (Stripe, ABA PayWay, ACLEDA, Wing, KHQR),
coupons/referrals/affiliates, organization & school licensing, usage limits,
Redis-backed rate limiting/caching, refresh-token cookies, teacher/parent
portals, gamification beyond XP, multiplayer, AI coach/lesson generator, PWA
and offline, MinIO/Prometheus/Grafana/Nginx, deployment images.
