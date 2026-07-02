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
    const feature = this.reflector.getAllAndOverride<FeatureKey | undefined>(
      REQUIRES_FEATURE_KEY,
      [context.getHandler(), context.getClass()],
    );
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
