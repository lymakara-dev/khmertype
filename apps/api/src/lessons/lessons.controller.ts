import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Lesson } from "@prisma/client";
import { Public } from "../auth/decorators/public.decorator";
import { ListLessonsQueryDto } from "./dto/list-lessons.dto";
import { LessonsService } from "./lessons.service";
import type { LessonSummary } from "./lessons.service";
import type { Paginated } from "../common/dto/pagination.dto";

@ApiTags("lessons")
@Controller("lessons")
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: "List published lessons (paginated, filterable, sortable)" })
  @ApiOkResponse({ description: "Paginated lesson summaries" })
  list(@Query() query: ListLessonsQueryDto): Promise<Paginated<LessonSummary>> {
    return this.lessonsService.list(query);
  }

  @Public()
  @Get(":slug")
  @ApiOperation({ summary: "Get a lesson with full exercise content" })
  findBySlug(@Param("slug") slug: string): Promise<Lesson> {
    return this.lessonsService.findBySlug(slug);
  }
}
