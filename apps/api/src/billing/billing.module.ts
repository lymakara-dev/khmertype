import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EntitlementsController } from "./entitlements.controller";
import { EntitlementsGuard } from "./entitlements.guard";
import { EntitlementsService } from "./entitlements.service";
import { SubscriptionsController } from "./subscriptions.controller";
import { SubscriptionsService } from "./subscriptions.service";

@Module({
  controllers: [EntitlementsController, SubscriptionsController],
  providers: [
    EntitlementsService,
    SubscriptionsService,
    { provide: APP_GUARD, useClass: EntitlementsGuard },
  ],
  exports: [EntitlementsService],
})
export class BillingModule {}
