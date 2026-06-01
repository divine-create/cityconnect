# CLAUDE.md — CityConnect MVP

## What this project is
CityConnect MVP — a city super-app for Lagos, Nigeria.
Monorepo: NestJS API + Expo mobile apps + Next.js admin.
6 verticals: Commerce, Food, Health, Housing, Events, Delivery.
All share: Identity (auth), CityPay (payments), Notifications, Location, Feed.

## Repo structure
apps/api/          → NestJS modular monolith (main backend, port 3000)
apps/resident/     → Expo app (iOS + Android, residents)
apps/merchant/     → Expo app (merchants, clinics, landlords, organisers)
apps/rider/        → Expo app (delivery riders)
apps/admin/        → Next.js 14 (internal ops, port 3100)
packages/types/    → Shared TypeScript interfaces (no runtime deps)
packages/ui/       → Shared React Native components
packages/config/   → Env validation, feature flags, constants

## Commands
pnpm infra:up       → start Docker (Postgres, Redis, MinIO, Mailhog)
pnpm dev:api        → NestJS API on :3000
pnpm dev:resident   → Expo resident app
pnpm db:migrate     → run Prisma migrations
pnpm db:studio      → Prisma Studio on :5555
pnpm test:api       → run API tests
pnpm check          → lint + typecheck + test (run before every commit)
pnpm infra:down     → stop Docker

## Architecture rules — NEVER break these
1. Verticals never import from each other directly.
   Cross-vertical communication goes through the EventBus only.
2. All payments go through apps/api/src/core/payments/ only.
   No vertical calls Paystack directly.
3. Every state-changing endpoint MUST emit a FeedEvent via EventBus.
4. All API routes are versioned: /api/v1/... — never /api/...
5. Feature flags in packages/config/feature-flags.ts control vertical activation.
6. Never write cross-schema database joins. Use events or API calls between verticals.

## Testing rules
- Every service method needs a unit test
- Every controller endpoint needs an integration test
- pnpm check must pass before every commit

## Environment variables
DATABASE_URL, REDIS_URL, JWT_SECRET, JWT_ACCESS_EXPIRY, JWT_REFRESH_EXPIRY,
PAYSTACK_SECRET_KEY, PAYSTACK_PUBLIC_KEY, PAYSTACK_WEBHOOK_SECRET,
TERMII_API_KEY, TERMII_SENDER_ID, TERMII_BASE_URL,
STORAGE_ENDPOINT, STORAGE_ACCESS_KEY, STORAGE_SECRET_KEY, STORAGE_BUCKET,
GOOGLE_MAPS_KEY, GOOGLE_CLIENT_ID, SMTP_HOST, SMTP_PORT, NODE_ENV, API_PORT, LAUNCH_DISTRICT_ID

## Do NOT touch without senior review
- apps/api/src/core/payments/   (financial code)
- apps/api/src/core/auth/       (security code)
- Any Prisma migration already applied to production

## Sub-CLAUDE.md files
Each apps/api/src/modules/[vertical]/CLAUDE.md describes:
- Which core services this vertical may import
- Never imports from other modules/
- Its Prisma schema location
- Its test command
