import { Module } from "@nestjs/common";
import { BillingModule } from "../billing/billing.module";
import { SessionsController } from "./sessions.controller";
import { SessionsService } from "./sessions.service";

@Module({
  imports: [BillingModule],
  controllers: [SessionsController],
  providers: [SessionsService],
})
export class SessionsModule {}
