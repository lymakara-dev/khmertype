import { BadRequestException, NotFoundException } from "@nestjs/common";
import { PlanInterval, PlanTier, SubscriptionStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { SubscriptionsService } from "./subscriptions.service";

describe("SubscriptionsService", () => {
  const planFindUnique = jest.fn();
  const userFindUnique = jest.fn();
  const updateMany = jest.fn();
  const create = jest.fn();
  const transaction = jest.fn((ops: unknown[]) => Promise.all(ops));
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
      data: { status: SubscriptionStatus.CANCELED, canceledAt: expect.any(Date) as Date },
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
