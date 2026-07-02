import { ApiPropertyOptional } from "@nestjs/swagger";
import { LessonCategory } from "@prisma/client";
import { IsEnum, IsIn, IsOptional } from "class-validator";
import { PaginationQueryDto } from "../../common/dto/pagination.dto";

export class ListLessonsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: LessonCategory })
  @IsOptional()
  @IsEnum(LessonCategory)
  category?: LessonCategory;

  @ApiPropertyOptional({ enum: ["order", "-order", "title", "-title"], default: "order" })
  @IsOptional()
  @IsIn(["order", "-order", "title", "-title"])
  sort: string = "order";
}
