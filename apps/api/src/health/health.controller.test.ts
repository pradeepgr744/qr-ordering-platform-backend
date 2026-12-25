import { ServiceUnavailableException } from "@nestjs/common";
import { describe, expect, it } from "vitest";
import { HealthController } from "./health.controller.js";
import type { ReadinessChecker, ReadinessChecks } from "./health.service.js";

function createController(checks: ReadinessChecks): HealthController {
  const checker: ReadinessChecker = {
    async check() {
      return checks;
    },
  };
  return new HealthController(checker);
}

describe("HealthController", () => {
  it("returns ok for liveness", () => {
    const controller = createController({ postgres: true, redisCache: true, redisQueue: true });
    expect(controller.getLive()).toEqual({ status: "ok" });
  });

  it("returns ready when postgres and both redis instances are up", async () => {
    const controller = createController({ postgres: true, redisCache: true, redisQueue: true });
    await expect(controller.getReady()).resolves.toEqual({
      status: "ready",
      checks: { postgres: true, redisCache: true, redisQueue: true },
    });
  });

  it("throws 503 ServiceUnavailableException when postgres is down", async () => {
    const controller = createController({ postgres: false, redisCache: true, redisQueue: true });
    await expect(controller.getReady()).rejects.toThrow(ServiceUnavailableException);
  });

  it("throws 503 ServiceUnavailableException when redis cache is down", async () => {
    const controller = createController({ postgres: true, redisCache: false, redisQueue: true });
    await expect(controller.getReady()).rejects.toThrow(ServiceUnavailableException);
  });

  it("throws 503 ServiceUnavailableException when redis queue is down", async () => {
    const controller = createController({ postgres: true, redisCache: true, redisQueue: false });
    await expect(controller.getReady()).rejects.toThrow(ServiceUnavailableException);
  });
});
