import { PrismaService } from "../prisma/prisma.service";
import { SessionsService } from "./sessions.service";

describe("SessionsService.analyticsForUser", () => {
  const aggregate = jest.fn();
  const findMany = jest.fn();
  const transaction = jest.fn((ops: unknown[]) => Promise.all(ops));
  const prisma = {
    typingSession: { aggregate, findMany },
    $transaction: transaction,
  } as unknown as PrismaService;
  const service = new SessionsService(prisma);

  beforeEach(() => jest.clearAllMocks());

  it("summarizes totals and buckets the last 30 days by UTC date", async () => {
    aggregate.mockResolvedValue({
      _count: { _all: 3 },
      _sum: { durationMs: 90_000 },
      _max: { netWpm: 31.5 },
      _avg: { netWpm: 25.4, accuracy: 0.912 },
    });
    findMany.mockResolvedValue([
      { completedAt: new Date("2026-07-01T10:00:00Z"), netWpm: 20, accuracy: 0.9 },
      { completedAt: new Date("2026-07-01T22:00:00Z"), netWpm: 30, accuracy: 0.8 },
      { completedAt: new Date("2026-07-02T05:00:00Z"), netWpm: 31.5, accuracy: 0.95 },
    ]);

    const result = await service.analyticsForUser("u1");

    expect(result.totalSessions).toBe(3);
    expect(result.totalDurationMs).toBe(90_000);
    expect(result.bestNetWpm).toBe(31.5);
    expect(result.avgNetWpm).toBe(25.4);
    expect(result.avgAccuracy).toBe(0.91);
    expect(result.last30Days).toEqual([
      { date: "2026-07-01", sessions: 2, avgNetWpm: 25, avgAccuracy: 0.85 },
      { date: "2026-07-02", sessions: 1, avgNetWpm: 31.5, avgAccuracy: 0.95 },
    ]);
  });

  it("handles a user with no sessions", async () => {
    aggregate.mockResolvedValue({
      _count: { _all: 0 },
      _sum: { durationMs: null },
      _max: { netWpm: null },
      _avg: { netWpm: null, accuracy: null },
    });
    findMany.mockResolvedValue([]);
    const result = await service.analyticsForUser("u1");
    expect(result).toEqual({
      totalSessions: 0,
      totalDurationMs: 0,
      bestNetWpm: 0,
      avgNetWpm: 0,
      avgAccuracy: 0,
      last30Days: [],
    });
  });
});
