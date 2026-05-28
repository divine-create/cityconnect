# Events Vertical — Boundary Rules

## What this module owns
City events, ticket sales, RSVP, event discovery.

## Allowed core imports
- core/auth — for guards and organiser context
- core/payments — ticket purchases
- core/notifications — event reminders
- core/location — event geo-queries
- core/feed — emit FeedEvent on event published

## Hard boundaries
- NEVER import from modules/commerce, modules/food, modules/health, modules/housing, modules/delivery

## Prisma schema
prisma/schema/events.prisma (not yet created)

## Test command
pnpm test:api --testPathPattern=modules/events
