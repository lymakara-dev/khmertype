import { Injectable, NotFoundException } from "@nestjs/common";
import { Lesson, Prisma } from "@prisma/client";
import { Paginated, paginate } from "../common/dto/pagination.dto";
import { PrismaService } from "../prisma/prisma.service";
import { ListLessonsQueryDto } from "./dto/list-lessons.dto";

export type LessonSummary = Omit<Lesson, "content">;

const SUMMARY_SELECT = {
  id: true,
  slug: true,
  title: true,
  titleKm: true,
  description: true,
  category: true,
  order: true,
  published: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.LessonSelect;

@Injectable()
export class LessonsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListLessonsQueryDto): Promise<Paginated<LessonSummary>> {
    const where: Prisma.LessonWhereInput = { published: true };
    if (query.category) where.category = query.category;

    const descending = query.sort.startsWith("-");
    const field = descending ? query.sort.slice(1) : query.sort;
    const orderBy = {
      [field]: descending ? "desc" : "asc",
    } as Prisma.LessonOrderByWithRelationInput;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.lesson.findMany({
        where,
        select: SUMMARY_SELECT,
        orderBy,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.lesson.count({ where }),
    ]);
    return paginate(data, total, query);
  }

  async findBySlug(slug: string): Promise<Lesson> {
    const lesson = await this.prisma.lesson.findFirst({ where: { slug, published: true } });
    if (!lesson) throw new NotFoundException("Lesson not found");
    return lesson;
  }
}
