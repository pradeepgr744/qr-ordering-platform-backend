import { z } from "zod";

const booleanStringSchema = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "staging", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),

  API_BASE_URL: z.string().url().default("http://localhost:3000"),
  WEB_CUSTOMER_URL: z.string().url().default("http://localhost:5173"),
  WEB_STAFF_URL: z.string().url().default("http://localhost:5174"),
  WEB_ADMIN_URL: z.string().url().default("http://localhost:5175"),

  DATABASE_URL: z.string().min(1),
  REDIS_CACHE_URL: z.string().min(1),
  REDIS_QUEUE_URL: z.string().min(1),

  S3_ENDPOINT: z.string().url().optional(),
  S3_REGION: z.string().min(1).default("ap-south-1"),
  S3_BUCKET: z.string().min(1).default("dine-dev"),
  S3_ACCESS_KEY: z.string().min(1).optional(),
  S3_SECRET_KEY: z.string().min(1).optional(),

  SESSION_SECRET: z.string().min(16),
  GATEWAY_KEY_ENCRYPTION_SECRET: z.string().min(32),

  MOCK_OTP_ENABLED: booleanStringSchema,
  MOCK_SMS_ENABLED: booleanStringSchema,
  MOCK_EMAIL_ENABLED: booleanStringSchema,
  MOCK_PAYMENTS_ENABLED: booleanStringSchema,
});

export type AppEnv = z.infer<typeof envSchema>;

export function validateEnv(rawEnv: Record<string, string | undefined>): AppEnv {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  return parsed.data;
}
