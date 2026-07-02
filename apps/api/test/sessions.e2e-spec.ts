import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

const sessionPayload = {
  mode: "PRACTICE",
  targetText: "កម្ពុជា",
  grossWpm: 24.5,
  netWpm: 22.1,
  cpm: 110.4,
  accuracy: 0.94,
  consistency: 71.2,
  durationMs: 45_000,
  keystrokes: 180,
  backspaces: 6,
  errorsCommitted: 9,
};

describe("Sessions (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let accessToken: string;
  const email = "e2e-sessions-user@example.com";
  const password = "Str0ngPass!123";

  const cleanup = async (): Promise<void> => {
    await prisma.user.deleteMany({ where: { email: { startsWith: "e2e-sessions-" } } });
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
    await cleanup();
    const res = await request(app.getHttpServer())
      .post("/auth/register")
      .send({ email, password, displayName: "E2E Sessions User" });
    accessToken = (res.body as { accessToken: string }).accessToken;
  });

  afterAll(async () => {
    await cleanup();
    await app.close();
  });

  it("rejects unauthenticated session submission", async () => {
    await request(app.getHttpServer()).post("/sessions").send(sessionPayload).expect(401);
  });

  it("stores a session and awards XP", async () => {
    const res = await request(app.getHttpServer())
      .post("/sessions")
      .set("Authorization", `Bearer ${accessToken}`)
      .send(sessionPayload)
      .expect(201);
    const body = res.body as { id: string; xpAwarded: number };
    expect(typeof body.id).toBe("string");
    // XP = round(netWpm × accuracy) = round(22.1 × 0.94) = 21
    expect(body.xpAwarded).toBe(21);

    const me = await request(app.getHttpServer())
      .get("/users/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    expect((me.body as { xp: number }).xp).toBe(21);
  });

  it("rejects out-of-range metrics with 400", async () => {
    await request(app.getHttpServer())
      .post("/sessions")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ ...sessionPayload, accuracy: 1.5 })
      .expect(400);
    await request(app.getHttpServer())
      .post("/sessions")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ ...sessionPayload, netWpm: 900 })
      .expect(400);
  });

  it("rejects an unknown lessonId with 404", async () => {
    await request(app.getHttpServer())
      .post("/sessions")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ ...sessionPayload, mode: "LESSON", lessonId: "nonexistent" })
      .expect(404);
  });

  it("links a session to a lesson", async () => {
    const lessons = await request(app.getHttpServer()).get("/lessons?limit=1").expect(200);
    const lessonId = (lessons.body as { data: { id: string }[] }).data[0]?.id;
    const res = await request(app.getHttpServer())
      .post("/sessions")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ ...sessionPayload, mode: "LESSON", lessonId })
      .expect(201);
    expect((res.body as { lessonId: string }).lessonId).toBe(lessonId);
  });

  it("returns the user's history, newest first", async () => {
    const res = await request(app.getHttpServer())
      .get("/sessions/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    const body = res.body as {
      data: { createdAt: string }[];
      meta: { total: number };
    };
    expect(body.meta.total).toBe(2);
    const timestamps = body.data.map((s) => new Date(s.createdAt).getTime());
    expect([...timestamps].sort((a, b) => b - a)).toEqual(timestamps);
  });
});
