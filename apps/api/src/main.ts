import "reflect-metadata";
import { RequestMethod } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { validateEnv } from "@dine/shared";
import { AppModule } from "./app.module.js";
import { GlobalHttpExceptionFilter } from "./common/http-exception.filter.js";
import { requestIdAndLoggerMiddleware } from "./common/request-id.middleware.js";

async function bootstrap(): Promise<void> {
  const env = validateEnv(process.env);
  const app = await NestFactory.create(AppModule, { logger: false });

  app.use(requestIdAndLoggerMiddleware);
  app.useGlobalFilters(new GlobalHttpExceptionFilter());

  app.setGlobalPrefix("api/v1", {
    exclude: [
      { path: "health/live", method: RequestMethod.GET },
      { path: "health/ready", method: RequestMethod.GET },
    ],
  });

  await app.listen(env.PORT);
  console.info(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: "info",
      msg: "API listening",
      port: env.PORT,
    }),
  );
}

bootstrap().catch((error) => {
  console.error("Failed to start API:", error);
  process.exit(1);
});
