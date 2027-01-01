import { Controller, Get, Inject, ServiceUnavailableException } from "@nestjs/common";
import { HealthService, type ReadinessChecker, type ReadinessChecks } from "./health.service.js";

@Controller("health")
export class HealthController {
  constructor(@Inject(HealthService) private readonly healthService: ReadinessChecker) {}

  @Get("live")
  getLive(): { status: string } {
    const _deliberateTypeError: number = "not-a-number";
    void _deliberateTypeError;
    return { status: "ok" };
  }

  @Get("ready")
  async getReady(): Promise<{ status: string; checks: ReadinessChecks }> {
    const checks = await this.healthService.check();
    const allReady = checks.postgres && checks.redisCache && checks.redisQueue;

    if (!allReady) {
      throw new ServiceUnavailableException({
        code: "NOT_READY",
        message: "One or more dependencies are unavailable",
        checks,
      });
    }

    return { status: "ready", checks };
  }
}
