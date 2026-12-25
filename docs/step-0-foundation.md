# Spec: Step 0, Foundation

Status: **awaiting owner approval**. No application code until approved.

## Goal
A new developer can clone the repo, run it locally and get a green CI build.

## In scope
- pnpm monorepo with the layout in AGENTS.md, TypeScript strict, lint and format.
- Docker Compose: PostgreSQL, Redis (cache), Redis (queue), S3-compatible storage.
- Config validated at startup with Zod; `.env.example`.
- NestJS API skeleton: `/health/live`, `/health/ready`, request ID, structured logs, error format.
- Worker skeleton connected to the queue.
- Three React app shells.
- Prisma 7 schema (`schema.prisma`), with the database URL in `prisma.config.ts`, first migration, seed with one demo tea shop.
- CI: lint, typecheck, test, build, secret and dependency scan.

## Out of scope
Login, menu, ordering, payments, deployment to staging or production.

## Database rules to add as SQL in the first migration
Prisma does not express these fully in the schema.
```sql
CREATE UNIQUE INDEX one_open_session_per_table
  ON "TableSession" ("tableId") WHERE status = 'OPEN';
ALTER TABLE "OrderItem" ADD CONSTRAINT qty_positive CHECK (qty > 0);
ALTER TABLE "MenuItem" ADD CONSTRAINT price_not_negative CHECK ("pricePaise" >= 0);
```

## Changes from the ER diagram (need approval)
1. `OrderCounter` added, for a safe daily order number per hotel.
2. `Order.businessDate` added, so numbers restart each day.
3. `User.organizationId` added, for an owner with several branches; role `ORG_ADMIN`.
4. `createdAt` added to every table.

## Tenant safety
Foreign keys do not stop a row from pointing to another hotel's record.
Services must check that related rows share the same `hotelId`, with tests.

## Acceptance criteria
- [ ] `pnpm install && docker compose up -d && pnpm db:migrate && pnpm db:seed && pnpm dev` works on a clean machine.
- [ ] `/health/ready` returns 503 when PostgreSQL or either Redis is down.
- [ ] Startup fails with a clear message when a required variable is missing.
- [ ] A second open session for one table is rejected by the database.
- [ ] CI passes on a pull request and fails on a type error.

## Questions for the owner
1. Approve the four schema changes?
2. Which hosting provider and region? (Suggested: an India region.)
3. GitHub for code and CI?
