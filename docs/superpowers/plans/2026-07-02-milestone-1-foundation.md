# KhmerType AI — Milestone 1: Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Working monorepo with a fully tested Khmer Unicode typing engine, a NestJS API (auth + lessons + typing sessions on PostgreSQL/Prisma/Redis), and a Next.js web app with an interactive Khmer keyboard and practice screen.

**Architecture:** pnpm-workspaces monorepo: `packages/khmer-engine` (pure TypeScript, zero runtime deps, grapheme-cluster-correct typing logic), `apps/api` (NestJS + Prisma + PostgreSQL + Redis, JWT auth with RBAC), `apps/web` (Next.js 15 App Router + React 19 + Tailwind + shadcn/ui + Zustand + TanStack Query). Docker Compose provides Postgres and Redis for development.

**Tech Stack:** TypeScript (strict), Next.js 15, React 19, Tailwind CSS, shadcn/ui, Zustand, TanStack Query, React Hook Form, Framer Motion, NestJS 11, Prisma, PostgreSQL 17, Redis 7, argon2, JWT, Swagger, Vitest, Jest, Docker Compose, GitHub Actions.

## Global Constraints

- Strict TypeScript everywhere (`"strict": true`); no `any` unless unavoidable and justified.
- Compare grapheme clusters, not UTF-16 code units. Use `Intl.Segmenter` when available; never split Khmer clusters incorrectly.
- Unicode normalization (NFC) applied to all compared text.
- Never leave TODOs or placeholder implementations.
- REST APIs must have validation, authentication, authorization, and rate limiting.
- OWASP: argon2id password hashing, helmet, CORS allowlist, input validation, no secrets in code.
- Every task ends green: build passes, tests pass, lint passes. Commit at end of every task.
- Conventional commit messages (`feat:`, `fix:`, `test:`, `chore:`).

---

### Task 1: Monorepo scaffold + infrastructure

**Files:**

- Create: `pnpm-workspace.yaml`, `package.json`, `.gitignore`, `.editorconfig`, `.prettierrc`, `tsconfig.base.json`, `docker-compose.yml`, `.env.example`, `README.md`

**Interfaces:**

- Produces: workspace layout `apps/*`, `packages/*`; root scripts `pnpm build|test|lint` fan out via `pnpm -r`; Postgres on `localhost:5432` (db `khmertype`, user `khmertype`, password from `.env`), Redis on `localhost:6379`.

- [ ] Step 1: `pnpm-workspace.yaml` with `packages: ["apps/*", "packages/*"]`.
- [ ] Step 2: Root `package.json` (private, `"type": "module"`, scripts `build`/`test`/`lint`/`typecheck` = `pnpm -r <script>`, prettier devDep).
- [ ] Step 3: `tsconfig.base.json`: `strict`, `ES2023` lib, `moduleResolution: bundler` (overridable per app), `skipLibCheck`, `forceConsistentCasingInFileNames`.
- [ ] Step 4: `docker-compose.yml` with `postgres:17-alpine` (healthcheck `pg_isready`) and `redis:7-alpine` (healthcheck `redis-cli ping`), volumes, env from `.env`.
- [ ] Step 5: `.env.example` documenting `DATABASE_URL`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `API_PORT`, `WEB_ORIGIN`.
- [ ] Step 6: `docker compose up -d` and verify both containers healthy.
- [ ] Step 7: Commit `chore: scaffold monorepo and dev infrastructure`.

### Task 2: khmer-engine — grapheme segmentation

**Files:**

- Create: `packages/khmer-engine/package.json`, `tsconfig.json`, `vitest.config.ts`, `src/unicode.ts`, `src/segment.ts`, `src/index.ts`
- Test: `packages/khmer-engine/test/segment.test.ts`

**Interfaces:**

- Produces:
  - `segmentGraphemes(text: string): string[]` — splits into user-perceived characters; Khmer clusters (base + coeng subscripts + dependent vowels + signs + ZWJ/ZWNJ) stay intact.
  - `src/unicode.ts` exports Khmer range predicates: `isKhmerConsonant`, `isKhmerDependentVowel`, `isKhmerSign`, `COENG` (U+17D2), `ZWJ`, `ZWNJ`, `isKhmer(codePoint: number): boolean`.

- [ ] Step 1: Write failing tests with real Khmer fixtures:

```ts
import { describe, expect, it } from "vitest";
import { segmentGraphemes } from "../src/segment";

describe("segmentGraphemes", () => {
  it("keeps a consonant + dependent vowel together", () => {
    expect(segmentGraphemes("កា")).toEqual(["កា"]);
  });
  it("keeps coeng subscript stacks together", () => {
    // ស្ត្រី = ស + ្ត + ្រ + ី (one cluster)
    expect(segmentGraphemes("ស្ត្រី")).toEqual(["ស្ត្រី"]);
  });
  it("segments a word into clusters", () => {
    expect(segmentGraphemes("កម្ពុជា")).toEqual(["ក", "ម្ពុ", "ជា"]);
  });
  it("handles shifters and nikahit", () => {
    expect(segmentGraphemes("ខ្ញុំ")).toEqual(["ខ្ញុំ"]);
  });
  it("handles ZWJ/ZWNJ inside clusters", () => {
    expect(segmentGraphemes("អ្នក")).toEqual(["អ្ន", "ក"]);
  });
  it("handles mixed Khmer and Latin", () => {
    expect(segmentGraphemes("Khmer ភាសា")).toEqual(["K", "h", "m", "e", "r", " ", "ភា", "សា"]);
  });
  it("returns [] for empty string", () => {
    expect(segmentGraphemes("")).toEqual([]);
  });
});
```

- [ ] Step 2: Run, verify FAIL (module missing).
- [ ] Step 3: Implement `segment.ts` using `Intl.Segmenter("km", { granularity: "grapheme" })` when available, plus a manual Khmer state-machine fallback (base char, then absorb: coeng+consonant pairs, dependent vowels, signs/shifters, ZWJ/ZWNJ) for environments without `Intl.Segmenter`. Export both; test both paths (force fallback via internal function `segmentGraphemesFallback`).
- [ ] Step 4: Run tests, verify PASS. Step 5: Commit `feat(engine): grapheme cluster segmentation`.

### Task 3: khmer-engine — normalization + comparison

**Files:**

- Create: `src/normalize.ts`, `src/compare.ts`
- Test: `test/normalize.test.ts`, `test/compare.test.ts`

**Interfaces:**

- Produces:
  - `normalizeText(text: string): string` — NFC normalization; strips BOM; preserves ZWJ/ZWNJ (meaningful in Khmer).
  - `type ClusterStatus = "correct" | "incorrect" | "pending" | "extra"`
  - `compareText(target: string, typed: string): { clusters: { target: string | null; typed: string | null; status: ClusterStatus }[]; correct: number; incorrect: number; extra: number; remaining: number; complete: boolean }` — cluster-by-cluster comparison of normalized inputs.

- [ ] Step 1: Failing tests: NFC equivalence (e.g. `" né"` composed vs decomposed compare equal; Khmer text with identical NFC forms match), pending clusters when typed is shorter, `extra` when typed overruns target, `incorrect` per mismatched cluster, `complete` true only when all clusters correct and lengths match.
- [ ] Step 2: Verify FAIL. Step 3: Implement. Step 4: Verify PASS. Step 5: Commit `feat(engine): normalization and cluster comparison`.

### Task 4: khmer-engine — session + metrics

**Files:**

- Create: `src/session.ts`, `src/metrics.ts`
- Test: `test/session.test.ts`, `test/metrics.test.ts`

**Interfaces:**

- Produces:
  - `class TypingSessionEngine { constructor(target: string); input(typed: string, timestampMs: number): SessionState; get state(): SessionState }` — feed the full current input value (IME-safe: Khmer IMEs compose clusters over multiple keystrokes, so we diff snapshots rather than trusting keydown events).
  - `interface SessionState { clusters: ClusterComparison[]; startedAt: number | null; endedAt: number | null; complete: boolean; keystrokes: number; backspaces: number; errorsCommitted: number }`
  - `computeMetrics(state: SessionState): { grossWpm: number; netWpm: number; cpm: number; accuracy: number; consistency: number; durationMs: number }` — WPM = grapheme clusters / 5 per minute (documented convention); accuracy = 1 − errorsCommitted / max(keystrokes, 1); consistency = 100 × (1 − coefficient of variation of inter-input intervals), clamped to [0, 100].

- [ ] Step 1: Failing tests, including: session start timestamp set on first input; backspace detected when input shrinks; error committed when a cluster first becomes incorrect (not re-counted while it stays wrong); deterministic metrics for a scripted event sequence.
- [ ] Step 2: FAIL. Step 3: Implement. Step 4: PASS (run full engine suite + `tsc --noEmit`). Step 5: Commit `feat(engine): typing session state machine and metrics`.

### Task 5: NestJS API scaffold

**Files:**

- Create: `apps/api/` (NestJS 11 app): `src/main.ts`, `src/app.module.ts`, `src/config/env.validation.ts`, `src/health/health.controller.ts`, Jest config, `.eslintrc`

**Interfaces:**

- Produces: API on `:4000`, global `ValidationPipe({ whitelist: true, transform: true })`, helmet, CORS restricted to `WEB_ORIGIN`, `@nestjs/throttler` global guard (100 req/60s default), Swagger UI at `/docs`, `GET /health` → `{ status: "ok" }`. Env validated at boot via class-validator (fail fast on missing secrets).

- [ ] Step 1: Scaffold with Nest CLI into `apps/api`, wire workspace tsconfig. Step 2: Env validation + config module. Step 3: Health controller with e2e test (supertest). Step 4: Swagger + helmet + throttler + CORS in `main.ts`. Step 5: Tests + build pass. Step 6: Commit `feat(api): NestJS scaffold with health, swagger, security baseline`.

### Task 6: Prisma schema + migration

**Files:**

- Create: `apps/api/prisma/schema.prisma`, `src/prisma/prisma.module.ts`, `src/prisma/prisma.service.ts`, `prisma/seed.ts`

**Interfaces:**

- Produces models (all with `id String @id @default(cuid())`, `createdAt`, `updatedAt`):
  - `enum Role { STUDENT TEACHER PARENT ADMIN }`
  - `User { email @unique, passwordHash, displayName, role Role @default(STUDENT), xp Int @default(0), level Int @default(1), refreshTokens RefreshToken[], sessions TypingSession[] }`
  - `RefreshToken { tokenHash @unique, userId → User (onDelete: Cascade), expiresAt, revokedAt? }`
  - `Lesson { slug @unique, title, titleKm, description, category LessonCategory, order Int, content Json /* { exercises: [{ id, type, text, targetWpm?, targetAccuracy? }] } */, published Boolean @default(false) }`
  - `enum LessonCategory { HOME_ROW TOP_ROW BOTTOM_ROW NUMBERS SYMBOLS VOWELS SUBSCRIPTS WORDS SENTENCES PARAGRAPHS DOCUMENTS NEWS LITERATURE MIXED PROFESSIONAL }`
  - `TypingSession { userId → User, lessonId? → Lesson, mode SessionMode (LESSON|PRACTICE|TEST), targetText, grossWpm Float, netWpm Float, cpm Float, accuracy Float, consistency Float, durationMs Int, keystrokes Int, backspaces Int, errorsCommitted Int, completedAt DateTime }`
- `PrismaService` extends `PrismaClient`, `onModuleInit` connect.
- Seed: 8 published lessons covering HOME_ROW → WORDS with real Khmer NiDA-layout content.

- [ ] Step 1: Schema + `prisma migrate dev --name init`. Step 2: PrismaModule (global). Step 3: Seed script + run. Step 4: Commit `feat(api): prisma schema, migration, seed lessons`.

### Task 7: Auth module (JWT + RBAC)

**Files:**

- Create: `apps/api/src/auth/` (module, controller, service, dtos, strategies, guards, decorators), `src/users/` (module, service, controller)
- Test: `apps/api/test/auth.e2e-spec.ts`

**Interfaces:**

- Produces:
  - `POST /auth/register { email, password (min 8), displayName }` → `{ user, accessToken, refreshToken }` (password hashed with argon2id; email lowercased/trimmed).
  - `POST /auth/login { email, password }` → same shape; 401 on bad credentials (uniform message, no user enumeration). Throttled 5/min.
  - `POST /auth/refresh { refreshToken }` → rotates refresh token (old hash revoked), new pair returned; 401 on reuse/expiry.
  - `POST /auth/logout` (authed) → revokes presented refresh token.
  - `GET /users/me` (authed) → profile without passwordHash.
  - `JwtAuthGuard` global with `@Public()` decorator opt-out; `@Roles(...)` + `RolesGuard` for RBAC.
  - Access token 15m (`JWT_ACCESS_SECRET`), refresh 30d, refresh stored as SHA-256 hash.
- Consumes: `PrismaService` from Task 6.

- [ ] Step 1: Failing e2e tests (register happy path, duplicate email 409, weak password 400, login wrong password 401, /users/me with/without token, refresh rotation, refresh reuse rejected). Step 2: FAIL. Step 3: Implement. Step 4: PASS + lint. Step 5: Commit `feat(api): JWT auth with refresh rotation and RBAC`.

### Task 8: Lessons + sessions API

**Files:**

- Create: `apps/api/src/lessons/`, `apps/api/src/sessions/`
- Test: `apps/api/test/lessons.e2e-spec.ts`, `test/sessions.e2e-spec.ts`

**Interfaces:**

- Produces:
  - `GET /lessons?category=&page=&limit=&sort=order` — public, paginated `{ data, meta: { page, limit, total, totalPages } }`, only `published: true` for non-admins.
  - `GET /lessons/:slug` — full lesson content.
  - `POST /sessions` (authed) — body `{ lessonId?, mode, targetText, grossWpm, netWpm, cpm, accuracy, consistency, durationMs, keystrokes, backspaces, errorsCommitted }`, validated ranges (accuracy 0–1, wpm 0–500); awards XP = `round(netWpm × accuracy)` and persists.
  - `GET /sessions/me?page=&limit=` — user's history, newest first.
- Consumes: auth guards from Task 7, Prisma models from Task 6.

- [ ] Step 1: Failing e2e tests. Step 2: FAIL. Step 3: Implement. Step 4: PASS. Step 5: Commit `feat(api): lessons and typing sessions endpoints`.

### Task 9: Next.js web scaffold

**Files:**

- Create: `apps/web/` — Next.js 15 (App Router, TS, Tailwind), shadcn/ui init, base layout with Khmer font (Noto Sans Khmer via `next/font`), dark mode (class strategy), providers (TanStack Query), `src/lib/api.ts` fetch client with token refresh, Zustand auth store.

**Interfaces:**

- Produces: `apiFetch<T>(path, init?): Promise<T>` attaching access token, auto-refresh on 401 once; `useAuthStore` `{ user, accessToken, login(), logout(), hydrate() }` (refresh token in httpOnly-style storage is not possible SPA-side; store refresh in `localStorage`, access in memory — documented tradeoff for milestone 1); route group `(auth)` for login/register; `(app)` for authed pages with redirect.
- Consumes: API endpoints from Tasks 7–8; `khmer-engine` workspace package.

- [ ] Step 1: Scaffold, fonts, theme, providers. Step 2: Login/register pages with React Hook Form + zod validation wired to API. Step 3: Build passes, component smoke tests (vitest + @testing-library/react) for the auth form validation. Step 4: Commit `feat(web): Next.js scaffold, auth pages, api client`.

### Task 10: Khmer keyboard + practice screen

**Files:**

- Create: `apps/web/src/components/keyboard/layout-nida.ts` (full NiDA Khmer layout: per-key `{ code, base, shift, finger, hand }` for all 4 rows + space), `keyboard.tsx` (renders layout, highlights next key + finger, shift state), `apps/web/src/components/practice/typing-area.tsx`, `apps/web/src/app/(app)/practice/page.tsx`, `apps/web/src/app/(app)/dashboard/page.tsx`

**Interfaces:**

- Consumes: `TypingSessionEngine`, `computeMetrics`, `segmentGraphemes` from `@khmertype/khmer-engine`; `POST /sessions` from Task 8.
- Produces: practice page: fetch lesson → render target text as cluster spans (correct=green, incorrect=red, current=underlined caret) → hidden input captures IME-composed Khmer → live WPM/accuracy HUD → on completion, results card (Framer Motion) and session POSTed. Keyboard shows which physical key produces the next needed character (search layout by base/shift value), finger color coding, responsive, hidden on small screens by toggle.

- [ ] Step 1: Layout data + unit test that every Khmer character used in seed lessons is typeable from the layout. Step 2: FAIL→implement→PASS. Step 3: Typing area component with engine integration + tests for cluster rendering states. Step 4: Wire pages, verify `pnpm build`. Step 5: Commit `feat(web): interactive Khmer keyboard and practice screen`.

### Task 11: CI + docs

**Files:**

- Create: `.github/workflows/ci.yml`, update `README.md`, `docs/architecture.md`

**Interfaces:**

- Produces: CI: pnpm install → lint → typecheck → engine tests → api tests (with Postgres service container) → web build. README: setup, env, scripts, architecture diagram (mermaid).

- [ ] Step 1: Workflow file. Step 2: README + architecture doc. Step 3: Full local green run (`pnpm -r build && pnpm -r test && pnpm -r lint`). Step 4: Commit `chore: CI pipeline and documentation`.

---

## Self-Review Notes

- Spec coverage for Milestone 1 scope: Khmer engine requirements (clusters, NFC, coeng, shifters, ZWJ/ZWNJ, Intl.Segmenter) → Tasks 2–4. Auth/DB (Phase 2) → Tasks 6–7. Typing engine (Phase 3) → Tasks 2–4, 10. Lesson system start (Phase 4) → Tasks 6, 8. API quality bar (validation/pagination/auth/rate limiting) → Tasks 5, 7, 8. Security baseline → Tasks 5, 7. Later phases (gamification beyond XP, portals, multiplayer, AI, PWA, observability stack, Nginx/MinIO/Prometheus/Grafana) are explicitly deferred to Milestone 2+ plans.
- Type consistency: `SessionState`/`computeMetrics` shapes match the `POST /sessions` body; `ClusterStatus` used by both engine and web renderer.
