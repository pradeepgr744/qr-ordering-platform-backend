# Dine Backend Monorepo

Multi-hotel QR ordering platform backend, worker, database, and web app shells.

## Prerequisites

- **Node.js** `>= 22`
- **pnpm** `>= 10`
- **Docker** (PostgreSQL 16, Redis cache, Redis queue, Adobe S3Mock)

## First-Run Setup

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Start local infrastructure:
   ```bash
   docker compose up -d
   ```
4. Apply database migrations and seed the demo tea shop:
   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```
5. Start all apps (API, worker, and web shells):
   ```bash
   pnpm dev
   ```

## Useful Scripts

- `pnpm typecheck` — Generate Prisma client, build workspace packages, and typecheck all workspaces
- `pnpm lint` — Run ESLint
- `pnpm format:check` — Check Prettier formatting
- `pnpm test` — Run Vitest tests
- `pnpm build` — Build all packages and apps
- `pnpm db:generate` — Regenerate Prisma client
