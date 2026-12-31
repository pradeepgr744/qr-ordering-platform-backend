import dotenv from "dotenv";
import { defineConfig } from "prisma/config";

if (!process.env["DATABASE_URL"]) {
  dotenv.config({ path: "../../.env" });
}

export default defineConfig({
  schema: "schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"] ?? "",
  },
});
