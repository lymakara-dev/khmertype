import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

interface AuthBody {
  user: {
    email: string;
    displayName: string;
    role: string;
    passwordHash?: string;
  };
  accessToken: string;
  refreshToken: string;
}

const authBody = (res: request.Response): AuthBody => res.body as AuthBody;

describe("Auth (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const email = "e2e-auth-user@example.com";
  const password = "Str0ngPass!123";
  const displayName = "E2E Auth User";

  const cleanup = async (): Promise<void> => {
    await prisma.user.deleteMany({ where: { email: { startsWith: "e2e-auth-" } } });
  };

  const login = (): request.Test =>
    request(app.getHttpServer()).post("/auth/login").send({ email, password });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
    await cleanup();
  });

  afterAll(async () => {
    await cleanup();
    await app.close();
  });

  it("registers a new user and returns tokens", async () => {
    const res = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email, password, displayName })
      .expect(201);
    const body = authBody(res);
    expect(body.user.email).toBe(email);
    expect(body.user.displayName).toBe(displayName);
    expect(body.user.role).toBe("STUDENT");
    expect(body.user.passwordHash).toBeUndefined();
    expect(typeof body.accessToken).toBe("string");
    expect(typeof body.refreshToken).toBe("string");
  });

  it("rejects duplicate email with 409", async () => {
    await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email, password, displayName })
      .expect(409);
  });

  it("rejects weak passwords with 400", async () => {
    await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email: "e2e-auth-weak@example.com", password: "short", displayName })
      .expect(400);
  });

  it("logs in with correct credentials", async () => {
    const res = await login().expect(200);
    const body = authBody(res);
    expect(body.user.email).toBe(email);
    expect(typeof body.accessToken).toBe("string");
  });

  it("rejects wrong password with 401", async () => {
    await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email, password: "WrongPass!123" })
      .expect(401);
  });

  it("rejects /users/me without a token", async () => {
    await request(app.getHttpServer()).get("/users/me").expect(401);
  });

  it("returns the profile on /users/me with a valid token", async () => {
    const { accessToken } = authBody(await login());
    const res = await request(app.getHttpServer())
      .get("/users/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    const profile = res.body as { email: string; passwordHash?: string };
    expect(profile.email).toBe(email);
    expect(profile.passwordHash).toBeUndefined();
  });

  it("rotates refresh tokens and rejects reuse", async () => {
    const { refreshToken: firstRefreshToken } = authBody(await login());

    const refreshed = await request(app.getHttpServer())
      .post("/auth/refresh")
      .send({ refreshToken: firstRefreshToken })
      .expect(200);
    const refreshedBody = authBody(refreshed);
    expect(typeof refreshedBody.accessToken).toBe("string");
    expect(refreshedBody.refreshToken).not.toBe(firstRefreshToken);

    // Reusing the rotated-out token must fail
    await request(app.getHttpServer())
      .post("/auth/refresh")
      .send({ refreshToken: firstRefreshToken })
      .expect(401);
  });

  it("rejects garbage refresh tokens", async () => {
    await request(app.getHttpServer())
      .post("/auth/refresh")
      .send({ refreshToken: "not-a-real-token" })
      .expect(401);
  });

  it("logout revokes the refresh token", async () => {
    const { accessToken, refreshToken } = authBody(await login());
    await request(app.getHttpServer())
      .post("/auth/logout")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ refreshToken })
      .expect(200);
    await request(app.getHttpServer()).post("/auth/refresh").send({ refreshToken }).expect(401);
  });
});
