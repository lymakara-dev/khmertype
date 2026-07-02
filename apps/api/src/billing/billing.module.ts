import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { EntitlementsController } from "./entitlements.controller";
import { EntitlementsGuard } from "./entitlements.guard";
import { EntitlementsService } from "./entitlements.service";

@Module({
  controllers: [EntitlementsController],
  providers: [EntitlementsService, { provide: APP_GUARD, useClass: EntitlementsGuard }],
  exports: [EntitlementsService],
})
export class BillingModule {}
