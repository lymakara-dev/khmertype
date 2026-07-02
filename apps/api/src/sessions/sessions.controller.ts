import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { TypingSession } from "@prisma/client";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { FEATURES } from "../billing/feature-keys";
import { RequiresFeature } from "../billing/requires-feature.decorator";
import { PaginationQueryDto } from "../common/dto/pagination.dto";
import type { Paginated } from "../common/dto/pagination.dto";
import type { SafeUser } from "../users/users.service";
import { CreateSessionDto } from "./dto/create-session.dto";
import { SessionsService } from "./sessions.service";
import type { SessionAnalytics, SessionWithXp } from "./sessions.service";

@ApiTags("sessions")
@ApiBearerAuth()
@Controller("sessions")
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post()
  @ApiOperation({ summary: "Record a completed typing session and award XP" })
  create(@CurrentUser() user: SafeUser, @Body() dto: CreateSessionDto): Promise<SessionWithXp> {
    return this.sessionsService.create(user.id, dto);
  }

  @Get("me")
  @ApiOperation({ summary: "The current user's session history, newest first" })
  listMine(
    @CurrentUser() user: SafeUser,
    @Query() query: PaginationQueryDto,
  ): Promise<Paginated<TypingSession>> {
    return this.sessionsService.listForUser(user.id, query);
  }

  @Get("me/analytics")
  @RequiresFeature(FEATURES.ADVANCED_ANALYTICS)
  @ApiOperation({ summary: "Advanced typing analytics (premium)" })
  analytics(@CurrentUser() user: SafeUser): Promise<SessionAnalytics> {
    return this.sessionsService.analyticsForUser(user.id);
  }
}
