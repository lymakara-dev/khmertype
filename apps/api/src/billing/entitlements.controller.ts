import { Controller, Get } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import type { SafeUser } from "../users/users.service";
import { EntitlementsService } from "./entitlements.service";
import type { UserEntitlements } from "./entitlements.service";

@ApiTags("entitlements")
@ApiBearerAuth()
@Controller("entitlements")
export class EntitlementsController {
  constructor(private readonly entitlementsService: EntitlementsService) {}

  @Get("me")
  @ApiOperation({ summary: "Current user's plan and premium feature entitlements" })
  @ApiOkResponse({ description: "Plan summary plus the list of unlocked feature keys" })
  me(@CurrentUser() user: SafeUser): Promise<UserEntitlements> {
    return this.entitlementsService.getEntitlements(user.id);
  }
}
