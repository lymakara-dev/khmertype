# Monetization Foundation (Milestone 2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Subscription plans, feature entitlements, and a feature-flag guard in the API — the layer every future premium feature (AI coach, document import, advanced analytics…) sits behind — plus a first real premium endpoint and minimal web integration.

**Architecture:** Plans and features are database rows (seeded, extendable without code changes); a user's entitlements = features of their active subscription's plan, falling back to the seeded `free` plan. A global `EntitlementsGuard` enforces `@RequiresFeature("key")` on any route. Admins grant subscriptions directly for now; payment providers (Stripe, ABA PayWay, KHQR…) plug into `SubscriptionsService.grant` later without schema changes.

**Tech Stack:** NestJS 11, Prisma 6, PostgreSQL, Jest (API unit + e2e), Next.js 15 + TanStack Query + Vitest (web).

## Global Constraints

- Strict TypeScript everywhere; `pnpm -r typecheck` must pass.
- ESLint flat config; `pnpm -r lint` must pass.
- Prettier formatting (`pnpm format:check`).
- Node ≥ 22, pnpm 10 workspace. Prisma pinned to v6 — do not upgrade.
- Local Postgres runs on host port **5433** (docker compose); e2e tests need it up.
- API conventions to follow: double-quoted strings, guards read metadata via `reflector.getAllAndOverride`, controllers use `@ApiTags`/`@ApiBearerAuth`, DB tables snake_case via `@@map`.
- Commit message style: `feat(api): …`, `feat(web): …`, `docs: …` with the Claude co-author trailer.
- Never leave TODOs or placeholder implementations.

---

### Task 1: Prisma schema — plans, features, subscriptions

**Files:**

- Modify: `apps/api/prisma/schema.prisma`

**Interfaces:**

- Consumes: existing `User` model.
- Produces: Prisma models `Plan`, `Feature`, `PlanFeature`, `Subscription`; enums `PlanTier { FREE PREMIUM }`, `PlanInterval { MONTH YEAR LIFETIME }`, `SubscriptionStatus { ACTIVE CANCELED EXPIRED }`. `User.subscriptions: Subscription[]`.

- [ ] **Step 1: Add enums and models to the schema**

Append after the `SessionMode` enum:

```prisma
enum PlanTier {
  FREE
  PREMIUM
}

enum PlanInterval {
  MONTH
  YEAR
  LIFETIME
}

enum SubscriptionStatus {
  ACTIVE
  CANCELED
  EXPIRED
}
```

Append after the `TypingSession` model:

```prisma
model Plan {
  id            String         @id @default(cuid())
  code          String         @unique
  name          String
  tier          PlanTier
  interval      PlanInterval?
  priceCents    Int            @default(0)
  currency      String         @default("USD")
  isActive      Boolean        @default(true)
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  features      PlanFeature[]
  subscriptions Subscription[]

  @@map("plans")
}

model Feature {
  id          String        @id @default(cuid())
  key         String        @unique
  name        String
  description String
  plans       PlanFeature[]

  @@map("features")
}

model PlanFeature {
  planId    String
  featureId String
  plan      Plan    @relation(fields: [planId], references: [id], onDelete: Cascade)
  feature   Feature @relation(fields: [featureId], references: [id], onDelete: Cascade)

  @@id([planId, featureId])
  @@map("plan_features")
}

model Subscription {
  id               String             @id @default(cuid())
  userId           String
  user             User               @relation(fields: [userId], references: [id], onDelete: Cascade)
  planId           String
  plan             Plan               @relation(fields: [planId], references: [id], onDelete: Restrict)
  status           SubscriptionStatus @default(ACTIVE)
  startedAt        DateTime           @default(now())
  currentPeriodEnd DateTime?
  canceledAt       DateTime?
  createdAt        DateTime           @default(now())
  updatedAt        DateTime           @updatedAt

  @@index([userId, status])
  @@map("subscriptions")
}
```

Add to the `User` model body: `subscriptions Subscription[]`.

- [ ] **Step 2: Create the migration** (needs docker compose up)

Run from `apps/api/`: `pnpm exec prisma migrate dev --name monetization_foundation`
Expected: new folder under `prisma/migrations/`, client regenerated, exit 0.

- [ ] **Step 3: Typecheck**

Run: `pnpm --filter @khmertype/api typecheck` — Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add apps/api/prisma
git commit -m "feat(api): plans, features and subscriptions schema"
```

---

### Task 2: Feature catalog and seed data

**Files:**

- Create: `apps/api/src/billing/feature-keys.ts`
- Modify: `apps/api/prisma/seed.ts`

**Interfaces:**

- Produces: `FEATURES` const map, `FeatureKey` type, `FEATURE_CATALOG: FeatureDefinition[]`, `FREE_PLAN_CODE = "free"`. Seeded plan codes: `free`, `premium-monthly`, `premium-yearly`, `premium-student-monthly`, `premium-family-monthly`, `premium-lifetime`.

- [ ] **Step 1: Create `apps/api/src/billing/feature-keys.ts`**

```ts
/**
 * Premium feature keys. The free tier is everything NOT gated by a key;
 * only premium capabilities appear here. Keys are stable API identifiers —
 * never rename one that has shipped.
 */
export const FEATURES = {
  AI_COACH: "ai-coach",
  AI_LESSON_GENERATOR: "ai-lesson-generator",
  UNLIMITED_HISTORY: "unlimited-history",
  ADVANCED_ANALYTICS: "advanced-analytics",
  KEYBOARD_HEATMAP: "keyboard-heatmap",
  TYPING_REPLAY: "typing-replay",
  DOCUMENT_IMPORT: "document-import",
  PREMIUM_THEMES: "premium-themes",
  CLOUD_SYNC: "cloud-sync",
  PRIORITY_SUPPORT: "priority-support",
} as const;

export type FeatureKey = (typeof FEATURES)[keyof typeof FEATURES];

export const FREE_PLAN_CODE = "free";

export interface FeatureDefinition {
  key: FeatureKey;
  name: string;
  description: string;
}

export const FEATURE_CATALOG: FeatureDefinition[] = [
  {
    key: FEATURES.AI_COACH,
    name: "AI Coach",
    description: "Personalized coaching from your typing habits",
  },
  {
    key: FEATURES.AI_LESSON_GENERATOR,
    name: "AI Lesson Generator",
    description: "Generate lessons from your own documents and topics",
  },
  {
    key: FEATURES.UNLIMITED_HISTORY,
    name: "Unlimited History",
    description: "Keep your full typing history forever",
  },
  {
    key: FEATURES.ADVANCED_ANALYTICS,
    name: "Advanced Analytics",
    description: "Trends, daily breakdowns and deep statistics",
  },
  {
    key: FEATURES.KEYBOARD_HEATMAP,
    name: "Keyboard Heatmap",
    description: "Per-key speed and error heatmaps",
  },
  {
    key: FEATURES.TYPING_REPLAY,
    name: "Typing Replay",
    description: "Replay past sessions keystroke by keystroke",
  },
  {
    key: FEATURES.DOCUMENT_IMPORT,
    name: "Document Import",
    description: "Practice from PDF, DOCX, TXT and Markdown uploads",
  },
  {
    key: FEATURES.PREMIUM_THEMES,
    name: "Premium Themes",
    description: "Exclusive keyboard and app themes",
  },
  {
    key: FEATURES.CLOUD_SYNC,
    name: "Cloud Sync",
    description: "Synchronize settings and progress across devices",
  },
  {
    key: FEATURES.PRIORITY_SUPPORT,
    name: "Priority Support",
    description: "Fast-track help from the KhmerType team",
  },
];
```

- [ ] **Step 2: Extend `apps/api/prisma/seed.ts`**

Add imports at the top (`PlanInterval`, `PlanTier` from `@prisma/client`; catalog from src):

```ts
import { LessonCategory, PlanInterval, PlanTier, PrismaClient } from "@prisma/client";
import { FEATURE_CATALOG, FREE_PLAN_CODE } from "../src/billing/feature-keys";
```

Add before the existing `main()`/run block:

```ts
interface SeedPlan {
  code: string;
  name: string;
  tier: PlanTier;
  interval: PlanInterval | null;
  priceCents: number;
  premium: boolean; // premium plans get every feature in the catalog
}

const plans: SeedPlan[] = [
  {
    code: FREE_PLAN_CODE,
    name: "Free",
    tier: PlanTier.FREE,
    interval: null,
    priceCents: 0,
    premium: false,
  },
  {
    code: "premium-monthly",
    name: "Premium Monthly",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.MONTH,
    priceCents: 499,
    premium: true,
  },
  {
    code: "premium-yearly",
    name: "Premium Yearly",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.YEAR,
    priceCents: 3999,
    premium: true,
  },
  {
    code: "premium-student-monthly",
    name: "Premium Student",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.MONTH,
    priceCents: 299,
    premium: true,
  },
  {
    code: "premium-family-monthly",
    name: "Premium Family",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.MONTH,
    priceCents: 999,
    premium: true,
  },
  {
    code: "premium-lifetime",
    name: "Premium Lifetime",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.LIFETIME,
    priceCents: 9900,
    premium: true,
  },
];

async function seedBilling(): Promise<void> {
  const featureIds = new Map<string, string>();
  for (const def of FEATURE_CATALOG) {
    const feature = await prisma.feature.upsert({
      where: { key: def.key },
      update: { name: def.name, description: def.description },
      create: def,
    });
    featureIds.set(def.key, feature.id);
  }

  for (const seed of plans) {
    const { premium, ...data } = seed;
    const plan = await prisma.plan.upsert({
      where: { code: seed.code },
      update: data,
      create: data,
    });
    // Reset the mapping so re-seeding converges on the catalog.
    await prisma.planFeature.deleteMany({ where: { planId: plan.id } });
    if (premium) {
      await prisma.planFeature.createMany({
        data: FEATURE_CATALOG.map((def) => ({
          planId: plan.id,
          featureId: featureIds.get(def.key) as string,
        })),
      });
    }
  }
  console.log(`Seeded ${FEATURE_CATALOG.length} features and ${plans.length} plans`);
}
```

Call `await seedBilling();` inside the seed's main function alongside the lesson seeding (match however the file invokes lesson upserts — add the call, do not restructure).

- [ ] **Step 3: Run the seed twice (idempotency check)**

Run from `apps/api/`: `pnpm exec prisma db seed && pnpm exec prisma db seed`
Expected: both runs exit 0, second run converges (no unique-constraint errors).

- [ ] **Step 4: Commit**

```bash
git add apps/api/src/billing/feature-keys.ts apps/api/prisma/seed.ts
git commit -m "feat(api): feature catalog and plan seed data"
```

---

### Task 3: EntitlementsService

**Files:**

- Create: `apps/api/src/billing/entitlements.service.ts`
- Test: `apps/api/src/billing/entitlements.service.spec.ts`

**Interfaces:**

- Consumes: `PrismaService`, `FeatureKey`, `FREE_PLAN_CODE`.
- Produces: `UserEntitlements { plan: { code: string; name: string; tier: PlanTier }; features: FeatureKey[] }`; `EntitlementsService.getEntitlements(userId: string): Promise<UserEntitlements>`; `EntitlementsService.hasFeature(userId: string, key: FeatureKey): Promise<boolean>`.

- [ ] **Step 1: Write the failing tests** (`entitlements.service.spec.ts`)

```ts
import { PlanTier, SubscriptionStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { FEATURES } from "./feature-keys";
import { EntitlementsService } from "./entitlements.service";

const freePlan = {
  id: "plan-free",
  code: "free",
  name: "Free",
  tier: PlanTier.FREE,
  features: [],
};

const premiumPlan = {
  id: "plan-premium",
  code: "premium-monthly",
  name: "Premium Monthly",
  tier: PlanTier.PREMIUM,
  features: [
    { feature: { key: FEATURES.ADVANCED_ANALYTICS } },
    { feature: { key: FEATURES.AI_COACH } },
  ],
};

describe("EntitlementsService", () => {
  const findFirst = jest.fn();
  const findUnique = jest.fn();
  const prisma = {
    subscription: { findFirst },
    plan: { findUnique },
  } as unknown as PrismaService;
  const service = new EntitlementsService(prisma);

  beforeEach(() => jest.clearAllMocks());

  it("falls back to the free plan when there is no active subscription", async () => {
    findFirst.mockResolvedValue(null);
    findUnique.mockResolvedValue(freePlan);
    const result = await service.getEntitlements("user-1");
    expect(result.plan.code).toBe("free");
    expect(result.features).toEqual([]);
  });

  it("returns the active subscription's plan features", async () => {
    findFirst.mockResolvedValue({ plan: premiumPlan, status: SubscriptionStatus.ACTIVE });
    const result = await service.getEntitlements("user-1");
    expect(result.plan.tier).toBe(PlanTier.PREMIUM);
    expect(result.features).toContain(FEATURES.ADVANCED_ANALYTICS);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("only considers unexpired active subscriptions", async () => {
    findFirst.mockResolvedValue(null);
    findUnique.mockResolvedValue(freePlan);
    await service.getEntitlements("user-1");
    const where = findFirst.mock.calls[0][0].where;
    expect(where.status).toBe(SubscriptionStatus.ACTIVE);
    expect(where.OR).toEqual([
      { currentPeriodEnd: null },
      { currentPeriodEnd: { gt: expect.any(Date) } },
    ]);
  });

  it("hasFeature answers from the entitlement set", async () => {
    findFirst.mockResolvedValue({ plan: premiumPlan, status: SubscriptionStatus.ACTIVE });
    await expect(service.hasFeature("user-1", FEATURES.AI_COACH)).resolves.toBe(true);
    await expect(service.hasFeature("user-1", FEATURES.TYPING_REPLAY)).resolves.toBe(false);
  });

  it("throws if the free plan is missing from the database", async () => {
    findFirst.mockResolvedValue(null);
    findUnique.mockResolvedValue(null);
    await expect(service.getEntitlements("user-1")).rejects.toThrow("Free plan");
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `pnpm --filter @khmertype/api test -- entitlements.service`
Expected: FAIL — `Cannot find module './entitlements.service'`.

- [ ] **Step 3: Implement `entitlements.service.ts`**

```ts
import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { PlanTier, Prisma, SubscriptionStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { FeatureKey, FREE_PLAN_CODE } from "./feature-keys";

const planWithFeatures = Prisma.validator<Prisma.PlanDefaultArgs>()({
  include: { features: { include: { feature: true } } },
});
type PlanWithFeatures = Prisma.PlanGetPayload<typeof planWithFeatures>;

export interface PlanSummary {
  code: string;
  name: string;
  tier: PlanTier;
}

export interface UserEntitlements {
  plan: PlanSummary;
  features: FeatureKey[];
}

@Injectable()
export class EntitlementsService {
  constructor(private readonly prisma: PrismaService) {}

  /** The user's plan and premium feature keys (active subscription, else the free plan). */
  async getEntitlements(userId: string): Promise<UserEntitlements> {
    const subscription = await this.prisma.subscription.findFirst({
      where: {
        userId,
        status: SubscriptionStatus.ACTIVE,
        OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: new Date() } }],
      },
      orderBy: { startedAt: "desc" },
      include: { plan: planWithFeatures },
    });
    const plan = subscription?.plan ?? (await this.freePlan());
    return {
      plan: { code: plan.code, name: plan.name, tier: plan.tier },
      features: plan.features.map((pf) => pf.feature.key as FeatureKey),
    };
  }

  async hasFeature(userId: string, key: FeatureKey): Promise<boolean> {
    const { features } = await this.getEntitlements(userId);
    return features.includes(key);
  }

  private async freePlan(): Promise<PlanWithFeatures> {
    const plan = await this.prisma.plan.findUnique({
      where: { code: FREE_PLAN_CODE },
      ...planWithFeatures,
    });
    if (!plan) throw new InternalServerErrorException("Free plan is not seeded");
    return plan;
  }
}
```

- [ ] **Step 4: Run tests — expect PASS**

Run: `pnpm --filter @khmertype/api test -- entitlements.service` — Expected: 5 passed.

- [ ] **Step 5: Commit**

```bash
git add apps/api/src/billing/entitlements.service.ts apps/api/src/billing/entitlements.service.spec.ts
git commit -m "feat(api): entitlements service"
```

---

### Task 4: RequiresFeature decorator, EntitlementsGuard, BillingModule, GET /entitlements/me

**Files:**

- Create: `apps/api/src/billing/requires-feature.decorator.ts`
- Create: `apps/api/src/billing/entitlements.guard.ts`
- Create: `apps/api/src/billing/entitlements.controller.ts`
- Create: `apps/api/src/billing/billing.module.ts`
- Modify: `apps/api/src/app.module.ts` (add `BillingModule` to imports, **after** `AuthModule`)
- Test: `apps/api/src/billing/entitlements.guard.spec.ts`

**Interfaces:**

- Consumes: `EntitlementsService`, `FeatureKey`, `SafeUser`.
- Produces: `@RequiresFeature(key)` decorator; `EntitlementsGuard` (registered as `APP_GUARD` in `BillingModule` — runs after `JwtAuthGuard`/`RolesGuard` because `AuthModule` registers its guards first); 403 body includes `error: "FEATURE_NOT_AVAILABLE"` and `feature`. Route `GET /entitlements/me` → `UserEntitlements`. `BillingModule` exports `EntitlementsService`.

- [ ] **Step 1: Write the failing guard tests** (`entitlements.guard.spec.ts`)

```ts
import { ExecutionContext, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { FEATURES, FeatureKey } from "./feature-keys";
import { EntitlementsGuard } from "./entitlements.guard";
import { EntitlementsService } from "./entitlements.service";

function contextWithUser(user?: { id: string }): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe("EntitlementsGuard", () => {
  const hasFeature = jest.fn();
  const service = { hasFeature } as unknown as EntitlementsService;

  function guardFor(feature: FeatureKey | undefined): EntitlementsGuard {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(feature),
    } as unknown as Reflector;
    return new EntitlementsGuard(reflector, service);
  }

  beforeEach(() => jest.clearAllMocks());

  it("allows routes without a feature requirement", async () => {
    await expect(guardFor(undefined).canActivate(contextWithUser())).resolves.toBe(true);
    expect(hasFeature).not.toHaveBeenCalled();
  });

  it("denies when there is no authenticated user", async () => {
    await expect(guardFor(FEATURES.AI_COACH).canActivate(contextWithUser())).resolves.toBe(false);
  });

  it("allows entitled users", async () => {
    hasFeature.mockResolvedValue(true);
    await expect(
      guardFor(FEATURES.AI_COACH).canActivate(contextWithUser({ id: "u1" })),
    ).resolves.toBe(true);
    expect(hasFeature).toHaveBeenCalledWith("u1", FEATURES.AI_COACH);
  });

  it("throws FEATURE_NOT_AVAILABLE for unentitled users", async () => {
    hasFeature.mockResolvedValue(false);
    const attempt = guardFor(FEATURES.AI_COACH).canActivate(contextWithUser({ id: "u1" }));
    await expect(attempt).rejects.toThrow(ForbiddenException);
    await attempt.catch((error: ForbiddenException) => {
      expect(error.getResponse()).toMatchObject({
        error: "FEATURE_NOT_AVAILABLE",
        feature: FEATURES.AI_COACH,
      });
    });
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `pnpm --filter @khmertype/api test -- entitlements.guard`
Expected: FAIL — `Cannot find module './entitlements.guard'`.

- [ ] **Step 3: Implement decorator and guard**

`requires-feature.decorator.ts`:

```ts
import { SetMetadata } from "@nestjs/common";
import { FeatureKey } from "./feature-keys";

export const REQUIRES_FEATURE_KEY = "requiresFeature";

/** Gate a route behind a premium feature entitlement (checked after JWT auth). */
export const RequiresFeature = (feature: FeatureKey): MethodDecorator & ClassDecorator =>
  SetMetadata(REQUIRES_FEATURE_KEY, feature);
```

`entitlements.guard.ts`:

```ts
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { SafeUser } from "../users/users.service";
import { EntitlementsService } from "./entitlements.service";
import { FeatureKey } from "./feature-keys";
import { REQUIRES_FEATURE_KEY } from "./requires-feature.decorator";

@Injectable()
export class EntitlementsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly entitlements: EntitlementsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const feature = this.reflector.getAllAndOverride<FeatureKey | undefined>(REQUIRES_FEATURE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (feature === undefined) return true;
    const { user } = context.switchToHttp().getRequest<{ user?: SafeUser }>();
    if (!user) return false;
    if (await this.entitlements.hasFeature(user.id, feature)) return true;
    throw new ForbiddenException({
      statusCode: 403,
      error: "FEATURE_NOT_AVAILABLE",
      feature,
      message: `Your plan does not include "${feature}". Upgrade to premium to unlock it.`,
    });
  }
}
```

- [ ] **Step 4: Run guard tests — expect PASS**

Run: `pnpm --filter @khmertype/api test -- entitlements.guard` — Expected: 4 passed.

- [ ] **Step 5: Controller and module**

`entitlements.controller.ts`:

```ts
import { Controller, Get } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import type { SafeUser } from "../users/users.service";
import { EntitlementsService } from "./entitlements.service";
import type { UserEntitlements } from "./entitlements.service";

@ApiTags("entitlements")
@ApiBearerAuth()
@Controller("entitlements")
export class EntitlementsController {
  constructor(private readonly entitlementsService: EntitlementsService) {}

  @Get("me")
  @ApiOperation({ summary: "Current user's plan and premium feature entitlements" })
  @ApiOkResponse({ description: "Plan summary plus the list of unlocked feature keys" })
  me(@CurrentUser() user: SafeUser): Promise<UserEntitlements> {
    return this.entitlementsService.getEntitlements(user.id);
  }
}
```

`billing.module.ts`:

```ts
import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EntitlementsController } from "./entitlements.controller";
import { EntitlementsGuard } from "./entitlements.guard";
import { EntitlementsService } from "./entitlements.service";

@Module({
  controllers: [EntitlementsController],
  providers: [EntitlementsService, { provide: APP_GUARD, useClass: EntitlementsGuard }],
  exports: [EntitlementsService],
})
export class BillingModule {}
```

In `app.module.ts` add `import { BillingModule } from "./billing/billing.module";` and put `BillingModule` in `imports` after `AuthModule` (guard registration order: JWT → Roles → Entitlements).

- [ ] **Step 6: Build + typecheck**

Run: `pnpm --filter @khmertype/api build && pnpm --filter @khmertype/api typecheck` — Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add apps/api/src/billing apps/api/src/app.module.ts
git commit -m "feat(api): feature-flag guard and entitlements endpoint"
```

---

### Task 5: Admin subscription granting

**Files:**

- Create: `apps/api/src/billing/dto/grant-subscription.dto.ts`
- Create: `apps/api/src/billing/subscriptions.service.ts`
- Create: `apps/api/src/billing/subscriptions.controller.ts`
- Modify: `apps/api/src/billing/billing.module.ts` (register controller + service)
- Test: `apps/api/src/billing/subscriptions.service.spec.ts`

**Interfaces:**

- Consumes: `PrismaService`, Prisma `PlanTier`, `PlanInterval`, `SubscriptionStatus`.
- Produces: `POST /admin/subscriptions` (ADMIN only) body `{ userId, planCode }` → created `Subscription`. `SubscriptionsService.grant(dto: GrantSubscriptionDto): Promise<Subscription>` — cancels any active subscription, computes `currentPeriodEnd` (`MONTH` → +1 month, `YEAR` → +1 year, `LIFETIME`/null → `null`). Payment webhooks in later milestones call this same method.

- [ ] **Step 1: Write the failing tests** (`subscriptions.service.spec.ts`)

```ts
import { BadRequestException, NotFoundException } from "@nestjs/common";
import { PlanInterval, PlanTier, SubscriptionStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { SubscriptionsService } from "./subscriptions.service";

describe("SubscriptionsService", () => {
  const planFindUnique = jest.fn();
  const userFindUnique = jest.fn();
  const updateMany = jest.fn();
  const create = jest.fn();
  const transaction = jest.fn(async (ops: unknown[]) => Promise.all(ops));
  const prisma = {
    plan: { findUnique: planFindUnique },
    user: { findUnique: userFindUnique },
    subscription: { updateMany, create },
    $transaction: transaction,
  } as unknown as PrismaService;
  const service = new SubscriptionsService(prisma);

  const monthlyPlan = {
    id: "plan-1",
    code: "premium-monthly",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.MONTH,
    isActive: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    userFindUnique.mockResolvedValue({ id: "u1" });
    create.mockImplementation((args: { data: unknown }) => Promise.resolve(args.data));
  });

  it("rejects unknown or inactive plans", async () => {
    planFindUnique.mockResolvedValue(null);
    await expect(service.grant({ userId: "u1", planCode: "nope" })).rejects.toThrow(
      NotFoundException,
    );
    planFindUnique.mockResolvedValue({ ...monthlyPlan, isActive: false });
    await expect(service.grant({ userId: "u1", planCode: "premium-monthly" })).rejects.toThrow(
      NotFoundException,
    );
  });

  it("rejects granting the free tier", async () => {
    planFindUnique.mockResolvedValue({ ...monthlyPlan, tier: PlanTier.FREE });
    await expect(service.grant({ userId: "u1", planCode: "free" })).rejects.toThrow(
      BadRequestException,
    );
  });

  it("rejects unknown users", async () => {
    planFindUnique.mockResolvedValue(monthlyPlan);
    userFindUnique.mockResolvedValue(null);
    await expect(service.grant({ userId: "ghost", planCode: "premium-monthly" })).rejects.toThrow(
      NotFoundException,
    );
  });

  it("cancels previous active subscriptions and sets a monthly period end", async () => {
    planFindUnique.mockResolvedValue(monthlyPlan);
    const before = Date.now();
    const result = (await service.grant({ userId: "u1", planCode: "premium-monthly" })) as {
      currentPeriodEnd: Date | null;
    };
    expect(updateMany).toHaveBeenCalledWith({
      where: { userId: "u1", status: SubscriptionStatus.ACTIVE },
      data: { status: SubscriptionStatus.CANCELED, canceledAt: expect.any(Date) },
    });
    expect(result.currentPeriodEnd).toBeInstanceOf(Date);
    const days = ((result.currentPeriodEnd as Date).getTime() - before) / 86_400_000;
    expect(days).toBeGreaterThan(27);
    expect(days).toBeLessThan(32);
  });

  it("lifetime plans have no period end", async () => {
    planFindUnique.mockResolvedValue({ ...monthlyPlan, interval: PlanInterval.LIFETIME });
    const result = (await service.grant({ userId: "u1", planCode: "premium-monthly" })) as {
      currentPeriodEnd: Date | null;
    };
    expect(result.currentPeriodEnd).toBeNull();
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `pnpm --filter @khmertype/api test -- subscriptions.service`
Expected: FAIL — `Cannot find module './subscriptions.service'`.

- [ ] **Step 3: Implement DTO, service, controller**

`dto/grant-subscription.dto.ts`:

```ts
import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class GrantSubscriptionDto {
  @ApiProperty({ description: "Target user id" })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({ example: "premium-monthly", description: "Plan code to grant" })
  @IsString()
  @IsNotEmpty()
  planCode!: string;
}
```

`subscriptions.service.ts`:

```ts
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PlanInterval, PlanTier, Subscription, SubscriptionStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { GrantSubscriptionDto } from "./dto/grant-subscription.dto";

@Injectable()
export class SubscriptionsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Activate a plan for a user, replacing any current subscription.
   * Payment provider webhooks (Stripe, ABA PayWay, KHQR…) will call this
   * after a successful charge; today only admins invoke it directly.
   */
  async grant(dto: GrantSubscriptionDto): Promise<Subscription> {
    const plan = await this.prisma.plan.findUnique({ where: { code: dto.planCode } });
    if (!plan || !plan.isActive) throw new NotFoundException("Plan not found");
    if (plan.tier === PlanTier.FREE) {
      throw new BadRequestException("The free tier does not require a subscription");
    }
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException("User not found");

    const [, subscription] = await this.prisma.$transaction([
      this.prisma.subscription.updateMany({
        where: { userId: dto.userId, status: SubscriptionStatus.ACTIVE },
        data: { status: SubscriptionStatus.CANCELED, canceledAt: new Date() },
      }),
      this.prisma.subscription.create({
        data: {
          userId: dto.userId,
          planId: plan.id,
          currentPeriodEnd: this.periodEnd(plan.interval),
        },
      }),
    ]);
    return subscription as Subscription;
  }

  private periodEnd(interval: PlanInterval | null): Date | null {
    if (interval === null || interval === PlanInterval.LIFETIME) return null;
    const end = new Date();
    if (interval === PlanInterval.MONTH) end.setMonth(end.getMonth() + 1);
    else end.setFullYear(end.getFullYear() + 1);
    return end;
  }
}
```

Note: with the mocked `$transaction` in the spec, `subscription.create` resolves to its `data` — the cast keeps the real Prisma return type.

`subscriptions.controller.ts`:

```ts
import { Body, Controller, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Role, Subscription } from "@prisma/client";
import { Roles } from "../auth/decorators/roles.decorator";
import { GrantSubscriptionDto } from "./dto/grant-subscription.dto";
import { SubscriptionsService } from "./subscriptions.service";

@ApiTags("admin")
@ApiBearerAuth()
@Controller("admin/subscriptions")
@Roles(Role.ADMIN)
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post()
  @ApiOperation({ summary: "Grant a subscription plan to a user (admin)" })
  @ApiCreatedResponse({ description: "The newly activated subscription" })
  grant(@Body() dto: GrantSubscriptionDto): Promise<Subscription> {
    return this.subscriptionsService.grant(dto);
  }
}
```

Update `billing.module.ts`: add `SubscriptionsController` to `controllers`, `SubscriptionsService` to `providers`.

- [ ] **Step 4: Run tests — expect PASS**

Run: `pnpm --filter @khmertype/api test -- subscriptions.service` — Expected: 5 passed.

- [ ] **Step 5: Commit**

```bash
git add apps/api/src/billing
git commit -m "feat(api): admin subscription granting"
```

---

### Task 6: First premium endpoint — advanced session analytics

**Files:**

- Modify: `apps/api/src/sessions/sessions.service.ts`
- Modify: `apps/api/src/sessions/sessions.controller.ts`
- Modify: `apps/api/src/sessions/sessions.module.ts` (import `BillingModule` — the controller's `@RequiresFeature` metadata is read by the global guard, but keep the dependency explicit for the analytics rollout)
- Test: `apps/api/src/sessions/sessions.service.spec.ts` (create)

**Interfaces:**

- Consumes: `@RequiresFeature`, `FEATURES.ADVANCED_ANALYTICS`.
- Produces: `GET /sessions/me/analytics` → `SessionAnalytics { totalSessions: number; totalDurationMs: number; bestNetWpm: number; avgNetWpm: number; avgAccuracy: number; last30Days: DailyStat[] }` with `DailyStat { date: string; sessions: number; avgNetWpm: number; avgAccuracy: number }` (date = UTC `YYYY-MM-DD`). `SessionsService.analyticsForUser(userId: string): Promise<SessionAnalytics>`.

- [ ] **Step 1: Write the failing test** (`sessions.service.spec.ts`)

```ts
import { PrismaService } from "../prisma/prisma.service";
import { SessionsService } from "./sessions.service";

describe("SessionsService.analyticsForUser", () => {
  const aggregate = jest.fn();
  const findMany = jest.fn();
  const transaction = jest.fn(async (ops: unknown[]) => Promise.all(ops));
  const prisma = {
    typingSession: { aggregate, findMany },
    $transaction: transaction,
  } as unknown as PrismaService;
  const service = new SessionsService(prisma);

  beforeEach(() => jest.clearAllMocks());

  it("summarizes totals and buckets the last 30 days by UTC date", async () => {
    aggregate.mockResolvedValue({
      _count: { _all: 3 },
      _sum: { durationMs: 90_000 },
      _max: { netWpm: 31.5 },
      _avg: { netWpm: 25.4, accuracy: 0.912 },
    });
    findMany.mockResolvedValue([
      { completedAt: new Date("2026-07-01T10:00:00Z"), netWpm: 20, accuracy: 0.9 },
      { completedAt: new Date("2026-07-01T22:00:00Z"), netWpm: 30, accuracy: 0.8 },
      { completedAt: new Date("2026-07-02T05:00:00Z"), netWpm: 31.5, accuracy: 0.95 },
    ]);

    const result = await service.analyticsForUser("u1");

    expect(result.totalSessions).toBe(3);
    expect(result.totalDurationMs).toBe(90_000);
    expect(result.bestNetWpm).toBe(31.5);
    expect(result.avgNetWpm).toBe(25.4);
    expect(result.avgAccuracy).toBe(0.91);
    expect(result.last30Days).toEqual([
      { date: "2026-07-01", sessions: 2, avgNetWpm: 25, avgAccuracy: 0.85 },
      { date: "2026-07-02", sessions: 1, avgNetWpm: 31.5, avgAccuracy: 0.95 },
    ]);
  });

  it("handles a user with no sessions", async () => {
    aggregate.mockResolvedValue({
      _count: { _all: 0 },
      _sum: { durationMs: null },
      _max: { netWpm: null },
      _avg: { netWpm: null, accuracy: null },
    });
    findMany.mockResolvedValue([]);
    const result = await service.analyticsForUser("u1");
    expect(result).toEqual({
      totalSessions: 0,
      totalDurationMs: 0,
      bestNetWpm: 0,
      avgNetWpm: 0,
      avgAccuracy: 0,
      last30Days: [],
    });
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `pnpm --filter @khmertype/api test -- sessions.service`
Expected: FAIL — `analyticsForUser is not a function`.

- [ ] **Step 3: Implement in `sessions.service.ts`**

Add exports above the class:

```ts
export interface DailyStat {
  date: string; // UTC YYYY-MM-DD
  sessions: number;
  avgNetWpm: number;
  avgAccuracy: number;
}

export interface SessionAnalytics {
  totalSessions: number;
  totalDurationMs: number;
  bestNetWpm: number;
  avgNetWpm: number;
  avgAccuracy: number;
  last30Days: DailyStat[];
}

const round2 = (value: number): number => Math.round(value * 100) / 100;
```

Add the method to `SessionsService`:

```ts
  async analyticsForUser(userId: string): Promise<SessionAnalytics> {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [totals, recent] = await this.prisma.$transaction([
      this.prisma.typingSession.aggregate({
        where: { userId },
        _count: { _all: true },
        _sum: { durationMs: true },
        _max: { netWpm: true },
        _avg: { netWpm: true, accuracy: true },
      }),
      this.prisma.typingSession.findMany({
        where: { userId, completedAt: { gte: since } },
        select: { completedAt: true, netWpm: true, accuracy: true },
        orderBy: { completedAt: "asc" },
      }),
    ]);

    const byDay = new Map<string, { sessions: number; netWpm: number; accuracy: number }>();
    for (const session of recent) {
      const date = session.completedAt.toISOString().slice(0, 10);
      const bucket = byDay.get(date) ?? { sessions: 0, netWpm: 0, accuracy: 0 };
      bucket.sessions += 1;
      bucket.netWpm += session.netWpm;
      bucket.accuracy += session.accuracy;
      byDay.set(date, bucket);
    }

    return {
      totalSessions: totals._count._all,
      totalDurationMs: totals._sum.durationMs ?? 0,
      bestNetWpm: totals._max.netWpm ?? 0,
      avgNetWpm: round2(totals._avg.netWpm ?? 0),
      avgAccuracy: round2(totals._avg.accuracy ?? 0),
      last30Days: [...byDay.entries()].map(([date, bucket]) => ({
        date,
        sessions: bucket.sessions,
        avgNetWpm: round2(bucket.netWpm / bucket.sessions),
        avgAccuracy: round2(bucket.accuracy / bucket.sessions),
      })),
    };
  }
```

- [ ] **Step 4: Run tests — expect PASS**

Run: `pnpm --filter @khmertype/api test -- sessions.service` — Expected: 2 passed.

- [ ] **Step 5: Expose the guarded route**

In `sessions.controller.ts` add imports:

```ts
import { RequiresFeature } from "../billing/requires-feature.decorator";
import { FEATURES } from "../billing/feature-keys";
import type { SessionAnalytics } from "./sessions.service";
```

Add the handler (declare **before** any parameterized routes; after `listMine` is fine):

```ts
  @Get("me/analytics")
  @RequiresFeature(FEATURES.ADVANCED_ANALYTICS)
  @ApiOperation({ summary: "Advanced typing analytics (premium)" })
  analytics(@CurrentUser() user: SafeUser): Promise<SessionAnalytics> {
    return this.sessionsService.analyticsForUser(user.id);
  }
```

In `sessions.module.ts` add `BillingModule` to `imports`.

- [ ] **Step 6: Build + typecheck**

Run: `pnpm --filter @khmertype/api build && pnpm --filter @khmertype/api typecheck` — Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add apps/api/src/sessions
git commit -m "feat(api): premium advanced session analytics endpoint"
```

---

### Task 7: Billing e2e tests

**Files:**

- Create: `apps/api/test/billing.e2e-spec.ts`

**Interfaces:**

- Consumes: everything above, running against the real Postgres (docker compose, seeded plans).

- [ ] **Step 1: Write the e2e spec**

```ts
import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { Role } from "@prisma/client";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

describe("Billing (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let userToken: string;
  let userId: string;
  let adminToken: string;
  const userEmail = "e2e-billing-user@example.com";
  const adminEmail = "e2e-billing-admin@example.com";
  const password = "Str0ngPass!123";

  const cleanup = async (): Promise<void> => {
    await prisma.user.deleteMany({ where: { email: { startsWith: "e2e-billing-" } } });
  };

  const register = async (email: string, displayName: string) => {
    const res = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email, password, displayName });
    const body = res.body as { accessToken: string; user: { id: string } };
    return { token: body.accessToken, id: body.user.id };
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
    await cleanup();

    const user = await register(userEmail, "E2E Billing User");
    userToken = user.token;
    userId = user.id;
    const admin = await register(adminEmail, "E2E Billing Admin");
    adminToken = admin.token;
    // JwtStrategy reloads the user per request, so a DB role change is enough.
    await prisma.user.update({ where: { id: admin.id }, data: { role: Role.ADMIN } });
  });

  afterAll(async () => {
    await cleanup();
    await app.close();
  });

  it("new users are on the free plan with no premium features", async () => {
    const res = await request(app.getHttpServer())
      .get("/entitlements/me")
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);
    const body = res.body as { plan: { code: string; tier: string }; features: string[] };
    expect(body.plan.code).toBe("free");
    expect(body.plan.tier).toBe("FREE");
    expect(body.features).toEqual([]);
  });

  it("premium routes reject free users with FEATURE_NOT_AVAILABLE", async () => {
    const res = await request(app.getHttpServer())
      .get("/sessions/me/analytics")
      .set("Authorization", `Bearer ${userToken}`)
      .expect(403);
    expect((res.body as { error: string }).error).toBe("FEATURE_NOT_AVAILABLE");
    expect((res.body as { feature: string }).feature).toBe("advanced-analytics");
  });

  it("non-admins cannot grant subscriptions", async () => {
    await request(app.getHttpServer())
      .post("/admin/subscriptions")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ userId, planCode: "premium-monthly" })
      .expect(403);
  });

  it("an admin grant unlocks premium features immediately", async () => {
    await request(app.getHttpServer())
      .post("/admin/subscriptions")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ userId, planCode: "premium-monthly" })
      .expect(201);

    const entitlements = await request(app.getHttpServer())
      .get("/entitlements/me")
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);
    const body = entitlements.body as { plan: { code: string }; features: string[] };
    expect(body.plan.code).toBe("premium-monthly");
    expect(body.features).toContain("advanced-analytics");

    const analytics = await request(app.getHttpServer())
      .get("/sessions/me/analytics")
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);
    expect((analytics.body as { totalSessions: number }).totalSessions).toBe(0);
    expect((analytics.body as { last30Days: unknown[] }).last30Days).toEqual([]);
  });

  it("granting an unknown plan returns 404", async () => {
    await request(app.getHttpServer())
      .post("/admin/subscriptions")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ userId, planCode: "does-not-exist" })
      .expect(404);
  });
});
```

- [ ] **Step 2: Run the e2e suite** (docker compose + seed must have run)

Run: `pnpm --filter @khmertype/api test:e2e -- billing`
Expected: 5 passed.

- [ ] **Step 3: Commit**

```bash
git add apps/api/test/billing.e2e-spec.ts
git commit -m "test(api): billing and entitlements e2e coverage"
```

---

### Task 8: Web — entitlements hook and plan badge

**Files:**

- Modify: `apps/web/src/lib/types.ts`
- Modify: `apps/web/src/lib/queries.ts`
- Create: `apps/web/src/components/dashboard/plan-badge.tsx`
- Modify: `apps/web/src/components/dashboard/dashboard-view.tsx`
- Test: `apps/web/src/components/dashboard/plan-badge.test.tsx`

**Interfaces:**

- Consumes: `GET /entitlements/me`, existing `apiFetch`, shadcn `Badge` (`@/components/ui/badge`).
- Produces: `UserEntitlements` web type; `useEntitlements()` query hook; `<PlanBadge entitlements={UserEntitlements | undefined} />`.

- [ ] **Step 1: Add the type** (append to `apps/web/src/lib/types.ts`)

```ts
export type PlanTier = "FREE" | "PREMIUM";

export interface UserEntitlements {
  plan: { code: string; name: string; tier: PlanTier };
  features: string[];
}
```

- [ ] **Step 2: Add the hook** (append to `apps/web/src/lib/queries.ts`; extend the type import)

```ts
export function useEntitlements() {
  return useQuery({
    queryKey: ["entitlements", "me"],
    queryFn: () => apiFetch<UserEntitlements>("/entitlements/me"),
  });
}
```

- [ ] **Step 3: Write the failing component test** (`plan-badge.test.tsx`)

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { UserEntitlements } from "@/lib/types";
import { PlanBadge } from "./plan-badge";

const free: UserEntitlements = { plan: { code: "free", name: "Free", tier: "FREE" }, features: [] };
const premium: UserEntitlements = {
  plan: { code: "premium-monthly", name: "Premium Monthly", tier: "PREMIUM" },
  features: ["advanced-analytics"],
};

describe("PlanBadge", () => {
  it("renders nothing while entitlements are loading", () => {
    const { container } = render(<PlanBadge entitlements={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the free plan with an upgrade hint", () => {
    render(<PlanBadge entitlements={free} />);
    expect(screen.getByText("Free")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /upgrade/i })).toHaveAttribute("href", "/practice");
  });

  it("shows the premium plan name without an upgrade hint", () => {
    render(<PlanBadge entitlements={premium} />);
    expect(screen.getByText("Premium Monthly")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /upgrade/i })).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 4: Run to verify failure**

Run: `pnpm --filter @khmertype/web test -- plan-badge`
Expected: FAIL — cannot resolve `./plan-badge`.

- [ ] **Step 5: Implement `plan-badge.tsx`**

```tsx
"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { UserEntitlements } from "@/lib/types";

/**
 * Shows the user's current plan. There is no pricing page yet, so the
 * upgrade hint points at practice; it becomes /pricing in a later milestone.
 */
export function PlanBadge({ entitlements }: { entitlements: UserEntitlements | undefined }) {
  if (entitlements === undefined) return null;
  const premium = entitlements.plan.tier === "PREMIUM";
  return (
    <div className="flex items-center gap-2">
      <Badge variant={premium ? "default" : "secondary"}>{entitlements.plan.name}</Badge>
      {!premium && (
        <Link href="/practice" className="text-xs text-muted-foreground underline">
          Upgrade for AI coaching &amp; advanced analytics
        </Link>
      )}
    </div>
  );
}
```

- [ ] **Step 6: Run — expect PASS**

Run: `pnpm --filter @khmertype/web test -- plan-badge` — Expected: 3 passed.

- [ ] **Step 7: Wire into the dashboard** (`dashboard-view.tsx`)

Add imports:

```tsx
import { useEntitlements } from "@/lib/queries";
import { PlanBadge } from "./plan-badge";
```

Inside `DashboardView`, next to the other hooks: `const entitlements = useEntitlements();`
At the top of the returned `<div className="flex flex-col gap-6">`, insert as the first child:

```tsx
<PlanBadge entitlements={entitlements.data} />
```

- [ ] **Step 8: Web build + tests**

Run: `pnpm --filter @khmertype/web test && pnpm --filter @khmertype/web build` — Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add apps/web/src/lib/types.ts apps/web/src/lib/queries.ts apps/web/src/components/dashboard
git commit -m "feat(web): entitlements hook and plan badge on dashboard"
```

---

### Task 9: Documentation and full quality gates

**Files:**

- Modify: `docs/architecture.md` (billing section)
- Modify: `README.md` (API table + roadmap)

- [ ] **Step 1: Document in `docs/architecture.md`**

Add a `## Billing & entitlements (Milestone 2)` section before "Known deferrals" describing: plans/features/subscriptions tables, free-plan fallback, `@RequiresFeature` + global `EntitlementsGuard` (guard order JWT → Roles → Entitlements), admin grant as the placeholder for payment webhooks, and the premium analytics endpoint. Remove "gamification beyond XP"-adjacent items that are now partially covered only if actually covered; keep deferrals honest (payments, coupons, referral, usage limits still deferred).

- [ ] **Step 2: Update `README.md`**

Add rows to the API table: `GET /entitlements/me`, `POST /admin/subscriptions` (Admin), `GET /sessions/me/analytics` (Premium). Update roadmap: mark feature flags/plans/entitlements as done in Milestone 2; keep payment integrations (Stripe, ABA PayWay, ACLEDA, Wing, KHQR), coupons/referrals, and org licensing as upcoming.

- [ ] **Step 3: Full gates**

Run: `pnpm -r build && pnpm -r lint && pnpm -r typecheck && pnpm -r test && pnpm --filter @khmertype/api test:e2e`
Expected: all PASS.

- [ ] **Step 4: Commit**

```bash
git add docs/architecture.md README.md
git commit -m "docs: billing and entitlements architecture"
```

---

## Self-Review

- **Spec coverage:** feature flag system ✔ (Tasks 3–4), subscription plans ✔ (Tasks 1–2, 5), feature entitlements ✔ (Tasks 3–4), premium feature example ✔ (Task 6), freemium default ✔ (free-plan fallback), monthly/yearly/family/student/lifetime ✔ (seed). Deferred intentionally: billing/payment providers, coupons, referrals, org licensing, usage limits — recorded in Task 9 docs.
- **Placeholder scan:** none — every step has full code and exact commands.
- **Type consistency:** `UserEntitlements` shape identical across API (Task 3), e2e (Task 7), and web (Task 8); `FEATURES.ADVANCED_ANALYTICS = "advanced-analytics"` matches e2e assertion; `GrantSubscriptionDto` fields match controller/e2e payloads.
