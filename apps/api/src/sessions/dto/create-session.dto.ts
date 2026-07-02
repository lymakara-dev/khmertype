import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { SessionMode } from "@prisma/client";
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export class CreateSessionDto {
  @ApiPropertyOptional({ description: "Lesson this session belongs to" })
  @IsOptional()
  @IsString()
  lessonId?: string;

  @ApiProperty({ enum: SessionMode })
  @IsEnum(SessionMode)
  mode!: SessionMode;

  @ApiProperty({ maxLength: 10_000 })
  @IsString()
  @MaxLength(10_000)
  targetText!: string;

  @ApiProperty({ minimum: 0, maximum: 500 })
  @IsNumber()
  @Min(0)
  @Max(500)
  grossWpm!: number;

  @ApiProperty({ minimum: 0, maximum: 500 })
  @IsNumber()
  @Min(0)
  @Max(500)
  netWpm!: number;

  @ApiProperty({ minimum: 0, maximum: 2500 })
  @IsNumber()
  @Min(0)
  @Max(2500)
  cpm!: number;

  @ApiProperty({ minimum: 0, maximum: 1 })
  @IsNumber()
  @Min(0)
  @Max(1)
  accuracy!: number;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  consistency!: number;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  durationMs!: number;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  keystrokes!: number;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  backspaces!: number;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  errorsCommitted!: number;
}
