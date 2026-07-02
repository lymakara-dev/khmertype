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
