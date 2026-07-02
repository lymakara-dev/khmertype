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
    return subscription;
  }

  private periodEnd(interval: PlanInterval | null): Date | null {
    if (interval === null || interval === PlanInterval.LIFETIME) return null;
    const end = new Date();
    if (interval === PlanInterval.MONTH) end.setMonth(end.getMonth() + 1);
    else end.setFullYear(end.getFullYear() + 1);
    return end;
  }
}
