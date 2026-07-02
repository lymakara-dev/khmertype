# KhmerType AI

The world's most advanced Khmer typing platform — grapheme-cluster-correct typing engine,
adaptive lessons, classroom tools, and analytics.

## Workspace

| Path                    | What it is                                          |
| ----------------------- | --------------------------------------------------- |
| `packages/khmer-engine` | Pure-TypeScript Khmer Unicode typing engine         |
| `apps/api`              | NestJS REST API (PostgreSQL + Prisma + Redis + JWT) |
| `apps/web`              | Next.js 15 web app (React 19, Tailwind, shadcn/ui)  |

## Getting started

```bash
cp .env.example .env
docker compose up -d          # PostgreSQL 17 + Redis 7
pnpm install
pnpm -r build
pnpm -r test
```

See `docs/` for architecture and implementation plans.
