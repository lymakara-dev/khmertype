import { Injectable, NotFoundException } from "@nestjs/common";
import { TypingSession } from "@prisma/client";
import { Paginated, PaginationQueryDto, paginate } from "../common/dto/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSessionDto } from "./dto/create-session.dto";

export type SessionWithXp = TypingSession & { xpAwarded: number };

export interface DailyStat {
  date: string; // UTC YYYY-MM-DD
  sessions: number;
  avgNetWpm: number;
  avgAccuracy: number;
}

export interface SessionAnalytics {
  totalSessions: number;
  totalDurationMs: number;
  bestNetWpm: number;
  avgNetWpm: number;
  avgAccuracy: number;
  last30Days: DailyStat[];
}

const round2 = (value: number): number => Math.round(value * 100) / 100;

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateSessionDto): Promise<SessionWithXp> {
    if (dto.lessonId) {
      const lesson = await this.prisma.lesson.findUnique({ where: { id: dto.lessonId } });
      if (!lesson) throw new NotFoundException("Lesson not found");
    }

    const xpAwarded = Math.round(dto.netWpm * dto.accuracy);
    const [session] = await this.prisma.$transaction([
      this.prisma.typingSession.create({
        data: { ...dto, userId, completedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { xp: { increment: xpAwarded } },
      }),
    ]);
    return { ...session, xpAwarded };
  }

  async listForUser(userId: string, query: PaginationQueryDto): Promise<Paginated<TypingSession>> {
    const where = { userId };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.typingSession.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.typingSession.count({ where }),
    ]);
    return paginate(data, total, query);
  }

  async analyticsForUser(userId: string): Promise<SessionAnalytics> {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [totals, recent] = await this.prisma.$transaction([
      this.prisma.typingSession.aggregate({
        where: { userId },
        _count: { _all: true },
        _sum: { durationMs: true },
        _max: { netWpm: true },
        _avg: { netWpm: true, accuracy: true },
      }),
      this.prisma.typingSession.findMany({
        where: { userId, completedAt: { gte: since } },
        select: { completedAt: true, netWpm: true, accuracy: true },
        orderBy: { completedAt: "asc" },
      }),
    ]);

    const byDay = new Map<string, { sessions: number; netWpm: number; accuracy: number }>();
    for (const session of recent) {
      const date = session.completedAt.toISOString().slice(0, 10);
      const bucket = byDay.get(date) ?? { sessions: 0, netWpm: 0, accuracy: 0 };
      bucket.sessions += 1;
      bucket.netWpm += session.netWpm;
      bucket.accuracy += session.accuracy;
      byDay.set(date, bucket);
    }

    return {
      totalSessions: totals._count._all,
      totalDurationMs: totals._sum.durationMs ?? 0,
      bestNetWpm: totals._max.netWpm ?? 0,
      avgNetWpm: round2(totals._avg.netWpm ?? 0),
      avgAccuracy: round2(totals._avg.accuracy ?? 0),
      last30Days: [...byDay.entries()].map(([date, bucket]) => ({
        date,
        sessions: bucket.sessions,
        avgNetWpm: round2(bucket.netWpm / bucket.sessions),
        avgAccuracy: round2(bucket.accuracy / bucket.sessions),
      })),
    };
  }
}
