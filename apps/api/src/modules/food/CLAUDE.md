# Food Vertical — Boundary Rules

## What this module owns
Restaurants, menus, food orders, ratings.

## Allowed core imports
- core/auth — for guards and user context
- core/payments — to charge for food orders
- core/notifications — order status updates
- core/location — restaurant proximity search
- core/feed — emit FeedEvent on order placed/delivered

## Hard boundaries
- NEVER import from modules/commerce, modules/health, modules/housing, modules/events, modules/delivery
- Cross-vertical communication only via EventBus (e.g. triggering delivery)

## Prisma schema
prisma/schema/food.prisma (not yet created)

## Test command
pnpm test:api --testPathPattern=modules/food
