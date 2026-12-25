import { Injectable } from "@nestjs/common";
import { Redis } from "ioredis";
import { Pool } from "pg";

export interface ReadinessChecks {
  postgres: boolean;
  redisCache: boolean;
  redisQueue: boolean;
}

export interface ReadinessChecker {
  check(): Promise<ReadinessChecks>;
}

const CHECK_TIMEOUT_MS = 2000;

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Health check timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error: unknown) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

@Injectable()
export class HealthService implements ReadinessChecker {
  async check(): Promise<ReadinessChecks> {
    const [postgres, redisCache, redisQueue] = await Promise.all([
      this.checkPostgres(process.env["DATABASE_URL"]),
      this.checkRedis(process.env["REDIS_CACHE_URL"]),
      this.checkRedis(process.env["REDIS_QUEUE_URL"]),
    ]);

    return { postgres, redisCache, redisQueue };
  }

  private async checkPostgres(databaseUrl?: string): Promise<boolean> {
    if (!databaseUrl) return false;
    const pool = new Pool({ connectionString: databaseUrl });
    try {
      await withTimeout(pool.query("SELECT 1"), CHECK_TIMEOUT_MS);
      return true;
    } catch {
      return false;
    } finally {
      await pool.end().catch(() => undefined);
    }
  }

  private async checkRedis(redisUrl?: string): Promise<boolean> {
    if (!redisUrl) return false;
    const client = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableReadyCheck: false,
    });
    try {
      await withTimeout(client.connect(), CHECK_TIMEOUT_MS);
      const pong = await withTimeout(client.ping(), CHECK_TIMEOUT_MS);
      return pong === "PONG";
    } catch {
      return false;
    } finally {
      client.disconnect();
    }
  }
}
