import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";

interface LessonSummary {
  slug: string;
  title: string;
  titleKm: string;
  category: string;
  order: number;
  published: boolean;
}

interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

describe("Lessons (e2e)", () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("lists published lessons with pagination meta, publicly", async () => {
    const res = await request(app.getHttpServer()).get("/lessons").expect(200);
    const body = res.body as Paginated<LessonSummary>;
    expect(body.meta.page).toBe(1);
    expect(body.meta.total).toBeGreaterThanOrEqual(8);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.every((lesson) => lesson.published)).toBe(true);
    // default sort: ascending order
    const orders = body.data.map((lesson) => lesson.order);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
  });

  it("filters by category", async () => {
    const res = await request(app.getHttpServer()).get("/lessons?category=HOME_ROW").expect(200);
    const body = res.body as Paginated<LessonSummary>;
    expect(body.data.length).toBeGreaterThanOrEqual(2);
    expect(body.data.every((lesson) => lesson.category === "HOME_ROW")).toBe(true);
  });

  it("rejects an invalid category with 400", async () => {
    await request(app.getHttpServer()).get("/lessons?category=NOT_A_CATEGORY").expect(400);
  });

  it("paginates with page and limit", async () => {
    const res = await request(app.getHttpServer()).get("/lessons?page=2&limit=3").expect(200);
    const body = res.body as Paginated<LessonSummary>;
    expect(body.meta.page).toBe(2);
    expect(body.meta.limit).toBe(3);
    expect(body.data.length).toBeLessThanOrEqual(3);
  });

  it("returns full lesson content by slug", async () => {
    const res = await request(app.getHttpServer()).get("/lessons/home-row-consonants").expect(200);
    const body = res.body as { slug: string; content: { exercises: { text: string }[] } };
    expect(body.slug).toBe("home-row-consonants");
    expect(body.content.exercises.length).toBeGreaterThan(0);
    expect(typeof body.content.exercises[0]?.text).toBe("string");
  });

  it("404s for unknown slug", async () => {
    await request(app.getHttpServer()).get("/lessons/no-such-lesson").expect(404);
  });
});
