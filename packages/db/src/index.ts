import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../generated/prisma/client.js";

export * from "../generated/prisma/client.js";

export function createPrismaClient(connectionString = process.env["DATABASE_URL"]): {
  prisma: PrismaClient;
  pool: Pool;
} {
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to create PrismaClient");
  }
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });
  return { prisma, pool };
}
