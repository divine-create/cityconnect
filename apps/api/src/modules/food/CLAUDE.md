# Food Vertical — Boundary Rules

## What this module owns
Restaurants, menus, menu categories, food orders, ratings, promo codes, announcements, analytics.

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
prisma/schema.prisma — food schema section

## Architecture rules
1. All payments go through core/payments only
2. Every state-changing endpoint MUST emit a FeedEvent via EventBus
3. Promo codes are validated in PromoService and applied at checkout in FoodOrderService
4. Order status changes are logged to OrderUpdate table for audit trail
5. Menu categories are soft-deleted (unlink items, set is_active = false)

## New services added
- **MenuCategoryService** — CRUD for menu categories with reorder
- **AnalyticsService** — today summary, trends, top items, recent ratings
- **PromoService** — promo code CRUD + validation + discount calculation
- **AnnouncementService** — merchant announcement CRUD with toggle

## Key API endpoints (all /api/v1/food/...)

### Public
- GET /restaurants?district_id= — list by district
- GET /restaurants/:id — get restaurant details (with hours, categories, announcements)
- GET /restaurants/:id/menu — consumer menu view
- GET /restaurants/:id/categories — public categories
- GET /restaurants/:id/announcements — active announcements

### Merchant (/me)
- PATCH /restaurants/me/settings — full settings update with operating hours
- GET/POST /restaurants/me/categories — category management
- PATCH /restaurants/me/categories/reorder
- PATCH /restaurants/me/menu/:itemId/availability — toggle item 86
- PATCH /restaurants/me/menu/bulk-availability — bulk toggle
- GET /restaurants/me/orders/history?page=&from=&to= — paginated order history
- GET /restaurants/me/orders/:orderId — order detail with update timeline
- GET /restaurants/me/analytics/summary — today's metrics
- GET /restaurants/me/analytics/trends?days=7 — daily trends
- GET /restaurants/me/analytics/top-items — top selling items
- GET/POST /restaurants/me/promos — promo code management
- GET/POST /restaurants/me/announcements — announcement management

### Customer
- POST /orders — place order (supports promo_code field)
- GET /orders/:orderId — order detail with timeline

## Test command
pnpm test:api --testPathPattern=modules/food
