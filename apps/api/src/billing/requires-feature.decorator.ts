import { SetMetadata } from "@nestjs/common";
import { FeatureKey } from "./feature-keys";

export const REQUIRES_FEATURE_KEY = "requiresFeature";

/** Gate a route behind a premium feature entitlement (checked after JWT auth). */
export const RequiresFeature = (feature: FeatureKey): MethodDecorator & ClassDecorator =>
  SetMetadata(REQUIRES_FEATURE_KEY, feature);
