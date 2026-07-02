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

  const register = async (
    email: string,
    displayName: string,
  ): Promise<{ token: string; id: string }> => {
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
