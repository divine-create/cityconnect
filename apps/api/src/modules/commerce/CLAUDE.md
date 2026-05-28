# Commerce Vertical — Boundary Rules

## What this module owns
Shops, product listings, inventory, shop orders.

## Allowed core imports
- core/auth — for guards and user context
- core/payments — to initiate payment for shop orders
- core/notifications — to notify buyer/merchant on order status
- core/location — for shop geo-queries
- core/feed — to emit FeedEvents on listing creation and order completion

## Hard boundaries
- NEVER import from modules/food, modules/health, modules/housing, modules/events, modules/delivery
- Cross-vertical communication only via EventBus

## Prisma schema
prisma/schema/commerce.prisma (not yet created)

## Test command
pnpm test:api --testPathPattern=modules/commerce
