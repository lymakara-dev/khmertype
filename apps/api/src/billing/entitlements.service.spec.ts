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
    const call = findFirst.mock.calls[0] as [{ where: { status: string; OR: unknown } }];
    const where = call[0].where;
    expect(where.status).toBe(SubscriptionStatus.ACTIVE);
    expect(where.OR).toEqual([
      { currentPeriodEnd: null },
      { currentPeriodEnd: { gt: expect.any(Date) as Date } },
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
