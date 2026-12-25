import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export interface RequestWithContext extends Request {
  requestId?: string;
  hotelId?: string;
}

export function requestIdAndLoggerMiddleware(
  req: RequestWithContext,
  res: Response,
  next: NextFunction,
): void {
  const incomingId = req.header("x-request-id");
  const requestId = incomingId && incomingId.trim().length > 0 ? incomingId.trim() : randomUUID();

  req.requestId = requestId;
  res.setHeader("x-request-id", requestId);

  const startedAt = Date.now();
  res.on("finish", () => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: res.statusCode >= 500 ? "error" : "info",
      requestId,
      hotelId: req.hotelId ?? null,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    };
    console.info(JSON.stringify(logEntry));
  });

  next();
}
