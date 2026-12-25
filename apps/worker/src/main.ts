import { validateEnv } from "@dine/shared";
import { Queue } from "bullmq";
import { Redis } from "ioredis";

export const WORKER_QUEUES = [
  "outbox",
  "messages",
  "renewals",
  "timeouts",
] as const;

async function bootstrap(): Promise<void> {
  const env = validateEnv(process.env);
  const connection = new Redis(env.REDIS_QUEUE_URL, {
    maxRetriesPerRequest: null,
  });

  const queues = WORKER_QUEUES.map(
    (name) => new Queue(name, { connection }),
  );

  await Promise.all(queues.map((q) => q.waitUntilReady()));

  console.info(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: "info",
      msg: "Worker connected to BullMQ queues",
      queues: WORKER_QUEUES,
    }),
  );

  const shutdown = async (signal: string): Promise<void> => {
    console.info(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: "info",
        msg: "Shutting down worker",
        signal,
      }),
    );
    await Promise.all(queues.map((q) => q.close()));
    await connection.quit();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrap().catch((error) => {
  console.error("Failed to start worker:", error);
  process.exit(1);
});
