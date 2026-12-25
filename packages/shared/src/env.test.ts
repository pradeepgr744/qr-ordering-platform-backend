import { describe, expect, it } from "vitest";
import { validateEnv } from "./env.js";

describe("validateEnv", () => {
  it("fails with a clear message when required variables are missing", () => {
    expect(() => validateEnv({})).toThrow(/Invalid environment configuration:.*DATABASE_URL/);
  });

  it("parses valid environment configuration", () => {
    const env = validateEnv({
      DATABASE_URL: "postgresql://dine:dine@localhost:5432/dine",
      REDIS_CACHE_URL: "redis://localhost:6379",
      REDIS_QUEUE_URL: "redis://localhost:6380",
      SESSION_SECRET: "1234567890abcdef",
      GATEWAY_KEY_ENCRYPTION_SECRET: "0123456789abcdef0123456789abcdef",
    });

    expect(env.PORT).toBe(3000);
    expect(env.MOCK_OTP_ENABLED).toBe(false);
  });
});
