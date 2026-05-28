# Health Vertical — Boundary Rules

## What this module owns
Clinics, doctors, appointments, prescriptions, health records.

## Allowed core imports
- core/auth — for guards and patient/doctor context
- core/payments — to charge for consultations
- core/notifications — appointment reminders
- core/feed — emit FeedEvent on appointment booked

## Hard boundaries
- NEVER import from modules/commerce, modules/food, modules/housing, modules/events, modules/delivery
- Health records are sensitive — never expose raw records via feed events

## Prisma schema
prisma/schema/health.prisma (not yet created)

## Test command
pnpm test:api --testPathPattern=modules/health
