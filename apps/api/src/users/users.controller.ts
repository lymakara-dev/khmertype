import { Controller, Get } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import type { SafeUser } from "./users.service";

@ApiTags("users")
@ApiBearerAuth()
@Controller("users")
export class UsersController {
  @Get("me")
  @ApiOperation({ summary: "Current user profile" })
  @ApiOkResponse({ description: "The authenticated user's profile" })
  me(@CurrentUser() user: SafeUser): SafeUser {
    return user;
  }
}
