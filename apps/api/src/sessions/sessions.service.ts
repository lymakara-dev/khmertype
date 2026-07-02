import { Injectable, NotFoundException } from "@nestjs/common";
import { TypingSession } from "@prisma/client";
import { Paginated, PaginationQueryDto, paginate } from "../common/dto/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSessionDto } from "./dto/create-session.dto";

export type SessionWithXp = TypingSession & { xpAwarded: number };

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
}
