# KhmerType AI

The world's most advanced Khmer typing platform — a grapheme-cluster-correct typing engine,
structured NiDA-layout lessons, live keyboard guidance, and real metrics.

## Workspace

| Path                    | What it is                                                         |
| ----------------------- | ------------------------------------------------------------------ |
| `packages/khmer-engine` | Pure-TypeScript Khmer Unicode typing engine (segmentation, scoring) |
| `apps/api`              | NestJS REST API — PostgreSQL/Prisma, JWT auth, Swagger at `/docs`   |
| `apps/web`              | Next.js 15 web app — practice UI, on-screen NiDA keyboard           |

See [docs/architecture.md](docs/architecture.md) for design details and
[docs/superpowers/plans/](docs/superpowers/plans/) for implementation plans.

## Getting started

Prerequisites: Node ≥ 22, pnpm 10, Docker.

```bash
cp .env.example .env          # defaults work for local dev
docker compose up -d          # PostgreSQL 17 (host port 5433) + Redis 7 (6380)
pnpm install

# Database
cd apps/api
pnpm exec prisma migrate dev  # apply migrations
pnpm exec prisma db seed      # seed the Khmer lessons
cd ../..

pnpm -r build
```

## Running

```bash
# API on :4000 (Swagger at http://localhost:4000/docs)
pnpm --filter @khmertype/api start:dev

# Web on :3000
pnpm --filter @khmertype/web dev
```

## Quality gates

```bash
pnpm -r test        # engine (Vitest) + web (Vitest/RTL); API unit tests
pnpm --filter @khmertype/api test:e2e   # API e2e (needs the database up)
pnpm -r lint
pnpm -r typecheck
```

CI (GitHub Actions) runs build, lint, typecheck, and all test suites against a
PostgreSQL service container on every push and pull request.

## Environment

All variables are documented in [.env.example](.env.example). The API fails
fast at boot if required configuration (database URL, JWT secrets) is missing.
