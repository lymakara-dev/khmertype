import { Body, Controller, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Role, Subscription } from "@prisma/client";
import { Roles } from "../auth/decorators/roles.decorator";
import { GrantSubscriptionDto } from "./dto/grant-subscription.dto";
import { SubscriptionsService } from "./subscriptions.service";

@ApiTags("admin")
@ApiBearerAuth()
@Controller("admin/subscriptions")
@Roles(Role.ADMIN)
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post()
  @ApiOperation({ summary: "Grant a subscription plan to a user (admin)" })
  @ApiCreatedResponse({ description: "The newly activated subscription" })
  grant(@Body() dto: GrantSubscriptionDto): Promise<Subscription> {
    return this.subscriptionsService.grant(dto);
  }
}
