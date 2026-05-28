# Delivery Vertical — Boundary Rules

## What this module owns
Rider management, delivery job assignment, tracking, delivery ratings.

## Allowed core imports
- core/auth — for guards and rider context
- core/payments — rider payouts
- core/notifications — job alerts, delivery updates
- core/location — real-time rider location

## Hard boundaries
- NEVER import from modules/commerce, modules/food, modules/health, modules/housing, modules/events
- Delivery is triggered by other verticals via EventBus — it does not call them back

## Prisma schema
prisma/schema/delivery.prisma (not yet created)

## Test command
pnpm test:api --testPathPattern=modules/delivery
