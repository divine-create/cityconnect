# Housing Vertical — Boundary Rules

## What this module owns
Property listings, rental applications, lease management.

## Allowed core imports
- core/auth — for guards and landlord/tenant context
- core/payments — for rent payments
- core/notifications — lease and payment reminders
- core/location — property geo-queries
- core/feed — emit FeedEvent on new listing

## Hard boundaries
- NEVER import from modules/commerce, modules/food, modules/health, modules/events, modules/delivery

## Prisma schema
prisma/schema/housing.prisma (not yet created)

## Test command
pnpm test:api --testPathPattern=modules/housing
