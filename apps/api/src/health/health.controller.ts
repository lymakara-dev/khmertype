import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Public } from "../auth/decorators/public.decorator";

@ApiTags("health")
@Controller("health")
export class HealthController {
  @Public()
  @Get()
  @ApiOperation({ summary: "Liveness probe" })
  @ApiOkResponse({ schema: { example: { status: "ok" } } })
  check(): { status: "ok" } {
    return { status: "ok" };
  }
}
