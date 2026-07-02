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
