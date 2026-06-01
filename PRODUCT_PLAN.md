# CityConnect — Product Plan (MVP)

> **What it is:** A white-label city super-app. One operator deploys it for a city.
> Residents get one app for food, shopping, housing, and events. Merchants get one
> dashboard to receive orders and payments. All money flows through CitiPay.
> Delivery is orchestrated through registered riders — CityConnect owns nothing.

> **MVP rule:** Build the simplest version of each flow that actually works end-to-end.
> One core loop per vertical. No edge cases, no advanced features, no phase-2 thinking.

---

## MVP Verticals

Only these verticals ship in MVP. Everything else is post-MVP.

| Vertical | Core loop |
|---|---|
| **CitiEats** | Consumer orders food → rider delivers → merchant gets paid |
| **CitiMarket** | Consumer orders product → rider delivers → merchant gets paid |
| **CitiHomes** | Consumer finds property → sends enquiry → landlord responds |
| **CitiLive** | Consumer buys ticket → attends event → organiser scans QR |
| **CitiMove** | Receives order → dispatches nearest rider → delivery confirmed |
| **CitiPay** | Consumer tops up wallet → pays for things → merchant settles |
| **CitiFeed** | Real-time district feed driven by platform activity |

**Post-MVP (build later):** CitiStay, CitiPharm, CitiServices, CitiSchools.

---

## CitiEats — MVP Scope

**Consumer**
- Browse restaurants in their district
- View restaurant menu with item photos and prices
- Add items to cart, checkout with CitiPay
- Track order in real time (map + status)
- Rate the order (1–5 stars) after delivery

**Merchant (restaurant dashboard)**
- Register restaurant: name, photo, address, operating hours
- Add menu items: name, price, photo, available/unavailable toggle
- Receive incoming orders with audio alert, accept or reject
- Mark order as ready for pickup (triggers CitiMove dispatch)

**Cut from MVP:** Table QR ordering, group orders, scheduled delivery, dietary filters, wishlists, promo codes, loyalty stamps, multi-branch, analytics dashboard.

---

## CitiMarket — MVP Scope

**Consumer**
- Browse stores filtered by category (grocery, electronics, fashion, hardware)
- View store products with price and stock status
- Add to cart, checkout with CitiPay
- Track delivery in real time

**Merchant (store dashboard)**
- Register store: name, category, photo, address, operating hours
- Add products: name, price, photo, stock toggle
- Receive and manage incoming orders

**Cut from MVP:** Variant matrix, barcode scan, price history, B2B accounts, bulk ordering, product comparisons, CSV import.

---

## CitiHomes — MVP Scope

**Consumer**
- Browse property listings in their district
- View property detail: photos, price, bedrooms, description, landlord info
- Send an enquiry message to the landlord
- Message thread between tenant and landlord

**Landlord (dashboard)**
- List a property: photos, rent price, bedrooms, description
- Receive and reply to enquiries
- Mark property as taken / available

**Cut from MVP:** Rent collection, lease signing, maintenance requests, rent-to-own, escrow, deposit management, CitiRentScore, virtual tours, map search.

---

## CitiLive — MVP Scope

**Consumer**
- Browse events in their district
- View event detail: description, date, venue, ticket price
- Buy a General Admission ticket via CitiPay
- View QR-coded ticket in CitiLive wallet (works offline)

**Organiser (dashboard)**
- Create an event: title, date, venue, description, cover photo
- Set one ticket type with price and capacity
- View ticket sales count and revenue
- Scan attendee QR codes at the door (CitiScan — mobile web or app)

**Cut from MVP:** Multiple ticket tiers, seat maps, promo codes, waitlists, ticket transfer, resale, table management, pre-event advances, dynamic pricing.

---

## CitiMove — MVP Scope

**How it works**
1. Merchant marks order ready for pickup
2. CitiMove auto-assigns the nearest available rider
3. Rider gets a notification: pickup address, dropoff address, fee
4. Rider accepts, navigates, picks up, delivers
5. Rider marks delivered + takes a photo
6. Consumer sees "Delivered" status
7. Rider earnings credited to CitiPay wallet instantly

**Rider app**
- See incoming job: pickup, dropoff, earnings
- Accept or decline
- Navigate to pickup and dropoff (link to Google Maps)
- Mark delivered, capture photo proof
- View earnings (today, this week)
- Toggle online / offline

**Cut from MVP:** Batching multiple orders, surge pricing, B2B API, van/moving services, RFID wristbands, demand heatmap, CitiMove agent banking.

---

## CitiPay — MVP Scope

**Consumer wallet**
- Top up via card or bank transfer
- Pay for CitiEats, CitiMarket, CitiLive orders at checkout (one tap)
- View transaction history
- Receive refunds back to wallet

**Merchant wallet**
- Receive settlement after each completed order (T+0 — instant in closed loop)
- Withdraw to bank account
- View payout history

**Platform money flow**
```
Consumer pays (CitiPay wallet)
  → Order completes
  → Merchant receives: order total minus platform commission
  → Rider receives: delivery fee
  → Platform retains: commission
  → Refund: credited back to consumer CitiPay wallet
```

**Cut from MVP:** P2P transfers ("Pay Chidi"), bill payments, savings pockets, BNPL, CitiPoints loyalty, agent network, CitiRentScore, T-bill float investment, USSD access.

---

## CitiFeed — MVP Scope

**What appears in the feed**
- New restaurant or store opened in the district
- New event announced near the user
- Price drop on a property the user saved
- "Your delivery is on the way" (personal, for the user only)
- Safety alerts: power outage, road closure (manually posted by ops)

**How it works**
- FeedProcessor consumes EventBus events from all verticals
- Items are scoped to the user's district
- Feed refreshes in real time via WebSocket
- Push notification for URGENT items (safety alerts)

**Cut from MVP:** Promoted feed items (merchant advertising), complex personalisation ML, friend activity ("Chidi also ordered here"), Detty December mode, district intelligence reports, LASTMA/EKEDC API integrations (manual ops posting only at start).

---

## What Is NOT in MVP

These features are explicitly excluded. Build them later.

| Feature | Why it's cut |
|---|---|
| CitiStay (hotels) | Complex PMS + OTA channel sync — build after core verticals proven |
| CitiPharm (pharmacies) | NAFDAC regulatory compliance, prescription gate — post-MVP |
| CitiServices (professional services) | Trust/escrow complexity — post-MVP |
| CitiSchools (education) | Long sales cycle, complex SIS — post-MVP |
| Multi-city expansion | Prove one city first |
| White-label deployment | Prove the product, then license it |
| Group ordering | Nice to have, not critical |
| Telemedicine video | Complex infrastructure |
| Virtual property tours | Nice to have |
| Ticket resale marketplace | Nice to have |
| BNPL (buy now pay later) | Requires lending licence |
| CitiPoints loyalty | Add after retention is proven |
| Agent network (cash-in/cash-out) | Phase 2 financial inclusion |
| Analytics dashboards (merchant) | Basic order history is enough at start |
| Seat maps (CitiLive) | Flat GA tickets only at start |
| Variant matrix (CitiMarket) | Simple single-price products only |
| Referral programme | Add when there's something to refer |
| Universal search | Use vertical-specific search first |

---

## Build Sequence

### Phase 0 — Foundation (done ✅)
- Monorepo, NestJS API, Next.js web app
- Auth: phone + OTP + JWT + Redis sessions
- CitiPay: wallet schema, Paystack integration, basic top-up
- CitiFeed: EventBus (BullMQ), FeedProcessor, WebSocket gateway
- All vertical API modules: basic CRUD scaffolded
- Web app: listing pages with SSR (food, shops, housing, events)

### Phase 1 — CitiEats end-to-end
*Goal: a real person orders food and it gets delivered.*
- Merchant dashboard: register restaurant, add menu, receive orders
- Consumer: browse → menu → cart → CitiPay checkout → order confirmation
- CitiMove: dispatch rider, rider app (accept/navigate/deliver/photo)
- Consumer: live order tracking
- CitiPay: settlement to merchant + rider on delivery

### Phase 2 — CitiMarket end-to-end
*Goal: extend the same loop to retail (grocery, electronics, fashion).*
- Merchant dashboard: register store, add products, manage orders
- Consumer: browse by category → product → cart → checkout → track
- Reuses CitiMove and CitiPay from Phase 1 with zero changes

### Phase 3 — CitiHomes MVP
*Goal: a landlord lists a property and a tenant sends an enquiry.*
- Landlord: list property with photos and price
- Consumer: browse listings → property detail → send enquiry → message thread
- No payments, no lease — just listings and messaging

### Phase 4 — CitiLive MVP
*Goal: a consumer buys a ticket and gets scanned at the door.*
- Organiser: create event, set ticket price + capacity
- Consumer: browse events → event detail → buy ticket → QR wallet
- Organiser: CitiScan — scan QR codes at door (mobile web)
- CitiPay: ticket proceeds held, released to organiser after event

### Phase 5 — CitiFeed and notifications
*Goal: the home feed feels alive and drives cross-vertical discovery.*
- Connect all vertical EventBus events to FeedProcessor
- District-scoped feed items per vertical (new restaurant, new event, etc.)
- Push notifications for URGENT items
- Manual ops tool to post safety alerts

### Phase 6 — Platform polish
*Goal: the product feels complete enough to retain users.*
- Star ratings on orders and events (simple, no review text yet)
- Basic merchant payout history and withdrawal flow
- Rider earnings history
- Consumer order history across all verticals
- Basic profile (name, photo, saved address)

---

## Tech Stack (unchanged)

| Layer | Technology |
|---|---|
| API | NestJS 10, TypeScript, Prisma, PostgreSQL, Redis, BullMQ |
| Web | Next.js 14 App Router, Tailwind CSS, Radix UI, TanStack Query |
| Mobile (rider) | Expo SDK 51, Expo Router v3, NativeWind |
| Payments | Paystack (abstracted behind CitiPay service) |
| Storage | MinIO / S3-compatible |
| Realtime | NestJS WebSocket gateway + Redis pub/sub |
| SMS | Termii |
| Maps | Google Maps |
| Queue | BullMQ on Redis |
| Monorepo | Turborepo + pnpm workspaces |
| Multi-tenancy | Row-level scoping by city_id + district_id |

---

## The One Rule

> Before adding any feature, ask: **does this make the core loop work better,
> or is it just nice to have?** If it's nice to have, it goes in the backlog.

*Last updated: 2026-05-29*
