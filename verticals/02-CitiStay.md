# CitiStay — Hotels & Hospitality Vertical

> Hotels, guesthouses, lodges, short-stay apartments, serviced apartments,
> boutique properties. Every place to stay in a city — with a full property
> management stack built for the operator, not just a booking router bolted on.

---

## The Gap We Fill

Africa's hotel and guesthouse sector is growing fast — the continent's branded
pipeline hit 123,846 rooms in 2026, with Nigeria placing third (57 hotels /
8,480 rooms) and Kenya fourth (35 hotels / 6,190 rooms). Yet beneath the
branded surface, the overwhelming majority of inventory is unbranded:
guesthouses, lodges, serviced apartments, and short-stay properties run by
operators who manage reservations on a whiteboard, collect payments via mobile
money, and respond to Booking.com messages on a shared Android phone borrowed
from the front desk.

These operators face compounding problems:

**No affordable, mobile-first PMS.** Oracle OPERA starts at thousands of dollars
per month and requires Windows desktops. Cloudbeds and Mews are priced and
designed for Western independent hotels — not a 12-room guesthouse in Nairobi
running on intermittent power and 4G.

**OTA dependency with no negotiating power.** Booking.com charges 15–25%
commission, Expedia 10–15%. For small properties with slim margins, this is
existential. Payment is often held for days or weeks. There is no mechanism
to reconcile what was owed versus what was paid.

**Fragmented guest communication.** Guests message on WhatsApp, call the front
desk, email the Gmail address on the door, and sometimes just show up. Staff
have no unified view.

**No loyalty infrastructure.** Independent properties cannot afford loyalty
programs. Repeat guests get nothing. Every booking competes fresh against
Booking.com's recommendation algorithm.

**No cross-service intelligence.** When a guest books a room, there is no way
for the property to suggest a dinner reservation at a nearby restaurant, an
airport pickup, or tickets to a local event — even though all of those services
exist in the city.

CitiStay fills this gap: a full-featured PMS, channel manager, revenue
management toolkit, guest communication suite, and loyalty engine — built into
the CityConnect super-app. A hotel stay bundles with food, transport, events,
and services in a single booking flow, and the property settles instantly via
CitiPay rather than waiting on OTA payment cycles.

---

## Competitors Studied

### Consumer Booking Platforms

| Platform | Strengths | Weaknesses for Our Market |
|---|---|---|
| **Booking.com** | World's largest inventory (28M+ listings), AI Smart Filter, GenAI Review Summaries, strong mobile app, 43 languages | 15–25% commission, payment held until after check-in, no cross-service bundling, no mobile money support, complex property extranet |
| **Airbnb** | Trust via reviews, Host Guarantee, experience bundles, strong UI/UX | Skewed to vacation rental; limited hotel/lodge inventory in Africa; no PMS for operators; guest fees reach 14%; no city-level service integration |
| **Expedia** | Large corporate travel network, One Key rewards, hotel + flight packages | 10–15% commission, complex multi-brand loyalty, poor support for small African properties, no mobile money |
| **Hotels.ng** | Nigeria-specific inventory, local payment options, local currency | Thin feature set, no digital check-in, no in-stay services, no property management tools, stagnant mobile experience |
| **Jumia Travel** | Pan-African coverage, WhatsApp support, local language content, pay-at-hotel option | Merged with Travelstart and largely dormant, no PMS offering, no cross-service integration |

### Hotel Management / PMS Platforms

| Platform | Strengths | Weaknesses for Our Market |
|---|---|---|
| **Oracle OPERA Cloud** | Industry standard for large hotels, 200-country compliance, enterprise reporting | Enterprise pricing, complex implementation, requires IT team, designed for 100+ rooms, no mobile money |
| **Cloudbeds** | #1 for small hotels, unified PMS + channel manager + booking engine, 157 countries, digital check-in | Priced for Western SMB hotels, English primary, no mobile money, no super-app hooks |
| **Mews** | #1 HotelTechAwards 2026, cloud-native, 1,000+ integrations, agentic AI, digital room key | Enterprise-leaning pricing, European/US focus, limited Africa distribution, no mobile money |
| **Little Hotelier** | Purpose-built for sub-30-room properties, simple onboarding, built-in channel manager | Feature-light by design, no revenue management, no guest messaging automation, no loyalty, no mobile money |
| **Apaleo** | API-first open platform, real-time analytics, strong integration marketplace | Requires developer resources, not appropriate for non-technical operators |
| **Hostaway / Guesty** | Strong channel manager, AI inbox, dynamic pricing | Vacation rental DNA, not hotel-grade operations (no housekeeping board, no night audit), weak Africa support |

### Channel / Revenue / Guest Tools

| Tool | Strengths | Gap |
|---|---|---|
| **SiteMinder** | Market leader, 450+ channels, from $80/month | Added cost on top of OTA commissions, no African OTA coverage, no mobile money |
| **Duetto / IDeaS** | Gold standard revenue management, AI forecasting | Enterprise-only pricing, requires dedicated revenue manager, not viable for sub-50-room properties |
| **Lighthouse (OTA Insight)** | 1.7B data points/day, competitor rate shopping, 65,000 clients | Monthly subscription adds cost, limited Africa-specific data for smaller cities |
| **Akia / Duve** | Full guest journey messaging, digital registration, upsell automation | US-centric, no WhatsApp-native flow, cost prohibitive for African SMB properties |
| **Oaky (now Plusgrade)** | Pre-stay, front-desk, in-stay upsell workflows, 6x–215x ROI | Requires PMS integration, hotel-internal only (no cross-city bundling), integration roadmap uncertain post-acquisition |

### Key Findings
- **No single platform** combines affordable PMS + channel manager + revenue
  management + guest messaging + loyalty for small African properties.
- **OTA dependency** is the biggest pain point: 15–25% commission plus delayed
  payment creates a working capital crisis for small operators.
- **WhatsApp is the primary channel** for guest communication in Africa. No
  Western platform treats it as a first-class interface.
- **Mobile money** (M-Pesa, Opay, Palmpay, MTN MoMo) is the primary payment
  rail for guests and property settlements — completely unsupported by every
  Western competitor.
- **CitiStay's moat** is the super-app layer: instant settlement via CitiPay,
  cross-vertical bundles, and demand signals from CitiLive — none replicable by
  any standalone hospitality platform.

---

## Consumer Features

### Discovery

- Full-text natural language search ("quiet guesthouse with pool near
  Victoria Island")
- Map view with real-time availability overlay, clustered pins, price labels
- AI-personalised recommendations based on past stays, browsing behaviour,
  CitiEats order history, CitiLive event bookings
- Collections curated by city editorial team: "Best for Business Travellers,"
  "Romantic Escapes," "Budget Gems," "Boutique Finds," "Extended Stay," "Pet-
  Friendly," "Event Headquarters" (near major CitiLive events)
- Filters: price range, star rating, property type (hotel / guesthouse / lodge /
  serviced apartment / boutique), amenities (pool, gym, workspace, airport
  shuttle, breakfast included), neighbourhood, instant-book only, CitiConnect
  loyalty properties, distance from a specific event
- Local event integration: when a CitiLive event is trending, CitiStay surfaces
  nearby accommodation with a "2 km from [Event Name]" callout
- Trending listings: properties with high recent booking velocity surfaced with
  a "Popular this week" badge

**Property Detail Page**
- Verified photo gallery (minimum 15 photos required; AI quality check rejects
  blurry images)
- Video walkthrough (optional; prominent placement when uploaded)
- 360-degree virtual tour (premium tier)
- AI-generated property summary synthesising review themes ("Guests consistently
  mention the helpful staff and clean rooms but note the Wi-Fi can be slow")
- Verified amenity checklist (confirmed on onboarding; verified badge displayed)
- Neighbourhood guide: nearby CitiEats restaurants, CitiMove pickup points,
  CitiLive venues pulled from live platform data — not static editorial content
- Availability calendar with real-time availability (direct OTA sync)
- All-in price shown upfront (no surprise fees at checkout)

### Booking

- Multi-room-type display: Standard, Deluxe, Suite, Apartment — each with
  photos, description, max occupancy, bed configuration, cancellation policy
- Rate plan selection: Flexible (free cancellation), Semi-flexible, Non-
  refundable (lowest rate), Long Stay, Corporate
- Length-of-stay pricing: rates automatically adjust for 7-night, 14-night,
  28-night stays
- Instant Book vs. Request to Book (operator chooses per listing; Instant Book
  gets priority placement)
- Real-time availability: two-way channel sync prevents overbooking
- Price comparison widget: "This is 12% below the average for this neighbourhood
  this week"
- Last-minute deal badge for check-in within 48 hours

**Bundle Booking (CitiStay Unique)**
- At booking confirmation, one-tap add-ons:
  - CitiMove airport pickup (date/time/flight number, integrated into ride module)
  - CitiEats dinner reservation at a nearby partner restaurant
  - CitiLive event tickets for events happening during the stay
  - "City Weekend" curated packages: hotel + dinner + event pre-bundled by city
    editorial team
- All items settled in a single CitiPay transaction; one booking reference covers
  all components

**Payment**
- CitiPay wallet (instant, no OTA hold period)
- Card (Visa / Mastercard)
- Mobile money (M-Pesa, Opay, Palmpay, MTN MoMo — first-class, not a bolted-on
  integration)
- Pay Later: reserve now, pay at check-in (for verified properties with strong
  track record)
- Split payment: two guests each pay their share
- Corporate billing: company CitiConnect Business account charged directly

### Pre-Stay

**Digital Check-In**
- Available from 48 hours before arrival
- Guest submits: ID/passport photo (OCR-verified), arrival time, special
  requests (high floor, extra pillow, late check-in)
- Digitally signed registration card (legally valid in most jurisdictions)
- All data flows directly into property's CitiStay PMS — front desk sees
  completed check-in before guest arrives

**Automated Pre-Arrival Sequence (WhatsApp-native)**
- T-7 days: booking confirmation recap + local recommendations
- T-2 days: digital check-in invite + upsell offers
- T-1 day: directions, parking instructions, check-in time reminder
- Day of arrival: "We're ready for you" + digital room key (if smart locks
  installed)

**Upsell and Upgrades**
- Room upgrades (Standard → Deluxe for ₦8,000 extra)
- Breakfast add-on, early check-in, late checkout, airport transfer, spa booking,
  welcome amenity
- Dynamic upgrade pricing: discount increases as occupancy exceeds 85% on unsold
  premium rooms

### During Stay

**Digital Room Key**
- BLE/NFC key delivered via CitiConnect app after digital check-in approval
- Works on Android and iOS; storable in Apple Wallet / Google Wallet
- Compatible with elevator access, gym, co-working space within property

**In-Stay Requests**
- Chat with front desk inside CitiConnect app (no separate download)
- Request categories: Housekeeping, F&B / Room Service, Maintenance, Concierge
- Status tracking: Received → Assigned → In Progress → Completed
- Guest notified via in-app push and WhatsApp on completion

**In-Stay Upsell**
- QR code in room or in-app menu shows current offers
- Late checkout (30-minute increments), dinner reservation, in-room dining,
  spa, minibar restock
- One-tap purchase charged to CitiPay — no front desk queue

**Super-App Intelligence ("What's Near You Right Now")**
- CitiEats partner restaurants within 2 km with current wait times and table
  booking
- CitiLive events happening today and tomorrow with direct ticket purchase
- CitiMove: call a ride from current property location
- City guide content curated to the property's neighbourhood, kept live by
  platform data (not static copy)

**Business Traveller Features**
- Digital itemised VAT-compliant invoice available immediately
- Expense capture: one-tap add to corporate account
- Quiet workspace badge: properties meeting workspace standards (desk, fast
  Wi-Fi, power points) surfaced in business traveller filter
- Company account: all team stays on a single profile with consolidated
  monthly reporting

### Post-Stay

**Express Checkout**
- Guest confirms departure via app; room status auto-updates to Departing
- Digital invoice sent immediately
- Incidental charges (minibar, late checkout) billed to stored payment method —
  no queue at front desk

**Review**
- Review request sent via WhatsApp 3 hours after checkout
- Structured categories: Cleanliness, Location, Value, Staff, WiFi, Comfort
- Verified reviews only (tied to actual booking)
- Property can respond publicly; response prompts appear for reviews under 4 stars

**Loyalty**
- CitiConnect Points: 5 points per ₦1,000 spent on stays
- Bonus points: first stay at a new property, writing a review, direct booking,
  bundle purchase, returning guest
- Points redeemable across all CitiConnect verticals: food, rides, events, retail
- Returning guests flagged to property 24 hours before arrival ("Ahmed has stayed
  with you 3 times — prefers high floor and early check-in")
- VIP tier (Gold/Platinum) unlocked after spend thresholds: priority check-in,
  complimentary room upgrade when available, dedicated support line

### Special Segments

**Group Bookings**
- Block booking flow: date range + number of rooms + configuration
- Shareable group booking page (weddings, corporate retreats): attendees book
  directly into the block at the negotiated rate
- Organiser dashboard: who has booked, pending, cancelled
- Attrition management: automated reminders to attendees who haven't booked

**Event Venue Enquiry**
- Properties with meeting/event space enable a "Venue" listing type
- Structured enquiry: date, expected attendees, event type, catering requirements
- Property responds with a proposal; booking confirmed and paid via CitiPay

**Extended Stay / Serviced Apartments**
- Monthly rate display (28+ nights)
- Weekly vs. daily housekeeping toggle
- Kitchen facilities flag and utility inclusion badge

---

## Property Management Features (Full PMS Replacement)

### Front Desk Operations

**Reservation Calendar**
- Visual timeline / grid: rooms on Y-axis, dates on X-axis; drag-and-drop to
  move or extend reservations
- Colour-coded status: Confirmed (blue), Checked In (green), Checked Out (grey),
  No-Show (red), Maintenance Block (yellow)
- One-click booking detail: guest name, channel, rate plan, payment status,
  special requests
- Walk-in booking created in under 60 seconds: room type → dates → guest phone →
  payment → confirm
- Offline booking queue: connectivity drops queue locally, syncs on restore

**Check-In / Check-Out**
- Digital registration card auto-populated from guest's CitiStay profile
  (returning guests: zero re-entry)
- ID scan: front desk photographs guest ID on phone; OCR extracts name/DOB/ID
  number; stored securely against booking
- Room assignment: manual or auto-assign (system suggests best available room
  matching guest preferences)
- Key issuance: digital key (BLE/NFC) or print key card code via integrated
  lock system
- Express checkout: one-click; charges settled, invoice emailed, room status
  updated
- No-show handling: one-tap mark; auto-charges no-show fee per cancellation
  policy; room released back to inventory

**Guest Profiles**
- Auto-created on first booking; enriched on each stay
- Stored: contact details, ID, language preference, room preferences, previous
  stays, lifetime spend, loyalty tier, special occasions
- Returning guest alert: "3rd stay — Gold member — prefers high floor" shown
  at check-in
- GDPR/privacy compliant; guest can request deletion

**Overbooking Management**
- System prevents overbooking by default (real-time inventory lock across all
  channels)
- Manual override allowed with manager-level permission
- Relocation assistant: lists comparable nearby CitiStay properties; initiates
  transfer offer to guest

### Reservation Management

**OTA Aggregation**
- Two-way sync: Booking.com, Airbnb, Expedia, Hotels.ng, Agoda, Google Hotel
  Ads, and local African OTAs
- New OTA bookings land in CitiStay inbox within 60 seconds
- Cancellation and modification sync: OTA changes reflected immediately in
  CitiStay calendar

**Direct Booking Engine**
- Embeddable widget for the property's own website (one line of JavaScript)
- Direct bookings: zero CitiStay commission (SaaS tier only)
- Property retains 100% of payment immediately via CitiPay

**Manual Bookings**
- Phone / walk-in / WhatsApp orders entered directly by staff
- Source tracking per booking (Phone, Walk-in, WhatsApp, Agent, OTA) for channel
  analytics

### Channel Manager

- Push rate and availability changes to all connected OTAs simultaneously in
  under 2 minutes
- Stop-sell: close a room type or all rooms with one tap (maintenance, event
  blocks)
- Yield rules: auto-close cheap rates when occupancy exceeds a threshold ("Close
  promotional rate when occupancy > 80%")
- Per-channel rate adjustments: set Booking.com rate 5% higher than direct rate
  to offset commission
- Rate plans per room type: Standard Flexible, Non-Refundable, Advance Purchase,
  Long Stay, Corporate, Loyalty Rate

### Rate and Revenue Management

**Dynamic Pricing Engine**
- Occupancy-based rules: "Base rate + 20% when occupancy > 70%; +40% when >
  85%"
- Demand signals: CitiLive event calendar integrated — rate increase suggestions
  when a major event is in the city (first-party data, not scraped)
- Length-of-stay controls: minimum / maximum stay restrictions
- Day-of-week pricing: different base rates for weekdays vs. weekends
- Seasonal rate plans: annual schedule by season (high / shoulder / low)
- Last-minute deals: auto-activate a discount X hours before check-in for unsold
  rooms

**Competitor Rate Intelligence**
- Neighbourhood rate benchmark: your ADR vs. neighbourhood median ADR, by room
  type and date range (aggregated, anonymised, consent-based data)
- Plain-language alerts: "You are priced 18% above comparable properties this
  Saturday — consider adjusting"

**Forecasting**
- 90-day demand forecast: projected occupancy by day (current pace + historical +
  local event data)
- Pick-up report: rooms sold in the last 7 days for each future date
- "Rooms likely to go unsold" alert: flags dates tracking 30%+ below historical
  average
- Revenue forecast: projected room revenue for 30 / 60 / 90 days

### Housekeeping Management

**Room Status Board**
- Real-time grid: Occupied / Departing Today / Vacant Dirty / Vacant Clean /
  Inspected / Out of Order / Maintenance
- Status updated by: housekeeping staff (mobile app), maintenance staff, front
  desk (check-in/out), automatic (checkout auto-triggers Vacant Dirty)
- Floor filter for multi-floor properties

**Task Assignment**
- Supervisor assigns rooms via mobile app; staff receive push notification with
  room list and priority order
- Auto-assign option: distributes rooms by floor/wing to balance workload and
  minimise travel time
- Digital checklist per room (customisable)
- Photo documentation: staff photograph room on completion; stored against
  housekeeping record
- Inspection workflow: supervisor marks "Inspected" after spot-check; room shows
  as "Clean" to front desk only after inspection

**Maintenance Requests**
- Guest-initiated (in-app) or staff-initiated (logged during room clean)
- Fields: room number, category (Electrical / Plumbing / Furniture / HVAC /
  Pest / Other), description, photo
- Status: Logged → Assigned → In Progress → Resolved
- Out-of-order flag: room blocked from assignment until resolved
- Resolution time tracked in operations analytics

### Guest Communication (Property Side)

**Unified Inbox**
- All messages from all channels: CitiStay in-app chat, WhatsApp, SMS, email
- Conversations tied to booking record — front desk sees reservation details
  alongside the message
- Response time tracking (SLA: under 10 minutes; violations flagged)
- Canned responses library

**Automated Message Workflows (No-Code Visual Editor)**
- On booking confirmed → send confirmation (WhatsApp + email)
- T-2 days → pre-arrival message with digital check-in link and upsell offers
- Day of arrival (10:00 AM) → directions and check-in instructions
- On digital check-in approved → send digital room key
- Day 2 of stay (9:00 AM) → mid-stay satisfaction check
- On checkout → invoice + review request
- T+3 days → loyalty points summary and next-visit discount
- Templates in English, French, Hausa, Yoruba, Swahili, Arabic
- WhatsApp Business API managed by CitiStay on behalf of properties — no
  property needs to set up their own account

### Financial Management

**Night Audit**
- Auto-run at configurable time (default 23:59): posts all nightly room charges,
  taxes, fees
- Night audit report: occupancy %, ADR, RevPAR, total revenue, no-shows, early
  departures, arrivals tomorrow
- PDF + WhatsApp delivery to GM's phone every morning at 07:00

**CitiPay Integration (Core Advantage)**
- All direct bookings processed through CitiPay
- Instant settlement: property receives funds within minutes of guest check-in
  (vs. Booking.com: days to weeks; Airbnb: 24 hours after check-in, and only
  for established hosts)
- Transaction history: every payment, refund, payout logged with booking
  reference
- One-tap bank transfer from CitiPay wallet (same-day for tier-verified
  properties)

**OTA Commission Reconciliation**
- Every OTA booking imported with commission rate automatically mapped
- Commission liability report: total commissions accrued per OTA per month
- Reconciliation assistant: enter OTA settlement amount; system flags shortfall
  or overcharge vs. expected net
- Commission dispute log exportable for dispute correspondence

**Invoicing**
- VAT-compliant invoice generated for every booking (taxes calculated per
  country/state)
- Corporate invoice: pre-populated with company name, tax ID, PO reference
- Group invoice: single invoice covering all rooms in a block
- Proforma invoice for pre-authorisation (corporate clients)
- Sequential invoice numbering (configurable prefix)
- PDF + email + WhatsApp delivery

**Financial Reports**
- Daily Revenue Report: rooms, F&B, ancillary, total
- Monthly P&L snapshot by channel (direct, Booking.com, Airbnb, walk-in,
  corporate)
- Debtors report: outstanding balances
- Tax report: VAT + tourism levy collected, exportable for submission

### Analytics and Business Intelligence

**GM Home Screen (Phone-First)**
- Today: rooms occupied / total = occupancy %
- Tonight: projected occupancy
- MTD: ADR, RevPAR, total revenue vs. last month same period
- YTD: total room revenue vs. same period last year

**Occupancy Analytics**
- Occupancy % by day of week (12-month historical)
- Occupancy by room type (identifies underselling room types)
- Booking lead time distribution
- Cancellation rate by channel

**Channel Performance**
- Revenue by source channel
- ADR by channel (direct consistently higher — no OTA commission discount)
- Effective net revenue by channel (after commission)
- Booking volume trend by channel (12-month)

**Guest Segmentation**
- New vs. repeat guest split
- Nationality / origin city
- Purpose of travel (Business / Leisure / Medical / Family — from digital
  check-in)
- Length-of-stay distribution
- Average spend per guest (room + ancillary)
- CitiConnect loyalty tier breakdown

**Operational Reports**
- Housekeeping efficiency: average clean time per staff member
- Maintenance response time by category
- Upsell conversion rate and revenue per upsell type
- Review score trend (12-month; CitiStay + Google)

---

## CitiStay Unique Advantages

| Advantage | Why No Standalone Platform Can Replicate It |
|---|---|
| **Cross-vertical bundle booking** | At booking, guests add CitiMove airport transfer, CitiEats dinner, CitiLive event tickets in one checkout. No OTA or PMS has live inventory across food, transport, and events in the same city simultaneously |
| **CitiPay instant settlement** | Property receives funds within minutes of check-in. Booking.com and Expedia hold payment for days to weeks; Airbnb pays 24 hours after check-in. CitiPay eliminates working capital stress |
| **Mobile money native** | CitiPay integrates M-Pesa, Opay, Palmpay, MTN MoMo for both guest payment and property settlement as a first-class rail — no competitor PMS does this |
| **Live city intelligence** | "What to do nearby" is powered by live CitiEats data (restaurants open now), CitiLive (events tonight), CitiMove (ride ETA). Booking.com and Airbnb show static neighbourhood info |
| **Cross-vertical loyalty** | CitiConnect Points earned on hotel stays redeemable on food, rides, events — and vice versa. No standalone hotel loyalty program spans this; small independents cannot replicate Marriott Bonvoy breadth |
| **Corporate account cross-vertical** | One CitiConnect Business account consolidates hotel stays, food orders, rides, event registrations — single monthly invoice. No platform does this today |
| **Demand signals from CitiLive** | When a concert or conference is added to CitiLive, CitiStay's revenue engine automatically suggests a rate increase for nearby properties — first-party data, not scraped external calendars |
| **Discovery flywheel** | A user browsing CitiEats restaurants discovers a great guesthouse 100m away; a user booking CitiStay discovers a CitiLive event. Cross-vertical discovery is impossible in closed vertical apps |
| **Zero-commission direct booking** | Direct booking via CitiStay's embeddable engine: zero per-booking commission. OTAs charge 10–25% even on the property's own digital bookings |
| **Unified guest profile** | A guest's CitiConnect profile includes CitiEats order history, CitiLive tickets, CitiMove usage. CitiStay personalises upsell offers accordingly — a jazz fan gets a "Jazz Night at [venue]" pre-arrival message |
| **WhatsApp-native operator workflow** | New booking alerts, housekeeping status, guest messages, daily revenue digest — all delivered via WhatsApp. Western PMS tools assume email + browser; in Lagos and Nairobi the GM's work tool is WhatsApp |
| **Offline-resilient mobile app** | Queues bookings and status changes locally on connectivity drop; syncs on restore. Cloud-native Western PMS tools fail in areas with frequent 4G dropout |

---

## What CitiStay Replaces

For the general manager of a 20-room guesthouse currently operating without
formal systems:

| Tool Currently Used | CitiStay Replacement |
|---|---|
| Whiteboard / paper reservation log | CitiStay visual calendar (PMS) — eliminates overbooking incidents costing ₦50,000–₦200,000 each |
| Shared Android phone for Booking.com messages | Unified inbox (all channels in one view) |
| Manual WhatsApp messages to guests | Automated pre-arrival workflow with digital check-in |
| Handwritten registration cards | Digital guest profiles with ID scan and OCR |
| Cash / mobile money received at desk, logged in exercise book | CitiPay integrated payments + automatic folio posting |
| Physical key cards (lost, copied, not deactivated) | Digital keys via CitiConnect app / smart lock |
| SiteMinder or manual OTA extranet management | CitiStay built-in channel manager (included in SaaS tier) — saves $80–$110/month |
| Excel spreadsheet for financial tracking | Night audit + revenue dashboard + CitiPay transaction log |
| No upsell capability | Pre-arrival, in-stay, and front-desk upsell workflow — conservatively ₦500–₦2,000 incremental per guest |
| No loyalty programme | CitiConnect Points (cross-vertical) — access to loyalty infrastructure previously only available to Marriott/Hilton |
| Manual rate check on Booking.com | CitiStay neighbourhood rate benchmark dashboard — saves $30–$100/month |
| Google Forms or no review system | Automated post-stay review solicitation — saves $50–$100/month |
| No OTA commission reconciliation | CitiStay commission reconciliation assistant — recovers average 3–8% OTA revenue leakage |
| Housekeeping by shout / phone call | Digital housekeeping board with mobile task assignment |
| Paper maintenance log | Digital maintenance request tracker with status |
| No business intelligence | CitiStay analytics (ADR, RevPAR, channel mix, guest segments) — replaces $500–$2,000/month consultancy |

---

## Revenue Model

### Booking Commission

| Booking Type | CitiStay Commission |
|---|---|
| Standard booking via CitiStay consumer app | 10% of booking value (vs. Booking.com 15–25%; Expedia 10–15%) |
| Direct booking via property's embedded CitiStay booking engine | 0% — SaaS tier only |
| Bundle booking (hotel + CitiEats + CitiMove + CitiLive) | 10% on hotel; standard margins on each other vertical |
| Corporate account booking | 8% (volume discount) |
| Group booking (10+ rooms) | 8% (negotiated per block) |

### SaaS Tiers (PMS Features)

| Tier | Price | Included | Target |
|---|---|---|---|
| **Starter** | $19/month | PMS (up to 10 rooms), channel manager (3 OTAs), direct booking engine, WhatsApp automation, basic reporting, CitiPay | Guesthouses 1–10 rooms, B&Bs |
| **Growth** | $49/month | PMS (up to 30 rooms), unlimited OTA channel manager, full automation, housekeeping app, maintenance tracker, upsell workflows, full analytics, commission reconciliation | Boutique hotels 11–30 rooms |
| **Pro** | $99/month | PMS (up to 100 rooms), multi-user roles, dynamic pricing engine, competitor rate benchmarking, group booking tools, corporate billing, night audit automation, API access | Hotels 31–100 rooms |
| **Enterprise** | Custom | Multi-property, white-label booking engine, custom integrations, dedicated onboarding, SLA support | Hotel groups, serviced apartment operators |

### Ancillary Revenue

| Source | Mechanism |
|---|---|
| CitiPay processing fee | 1.5% on all payments processed (guest + payout) |
| Featured placement | Fixed monthly fee per slot in collections or search ($20–$100/month by city/neighbourhood) |
| Upsell commission | 15% of revenue from upsells facilitated through the platform |
| CitiMove bundle commission | Standard CitiMove ride commission (~20% of ride fare) |
| CitiEats bundle commission | Standard CitiEats commission (~12–15% of order value) |
| CitiLive bundle commission | Standard CitiLive ticket fee (~5–10% of ticket value) |
| Data and insights (future) | Anonymised market intelligence reports to developers, investors, tourism boards |
| Insurance add-on (future) | Travel insurance at checkout (revenue share with insurance underwriter) |

### Unit Economics (Illustrative: 20-Room Guesthouse, Growth Tier)

| Item | Monthly (₦) |
|---|---|
| SaaS fee (Growth tier) | ₦80,000 |
| Platform commission (60% of bookings via CitiStay app × 10%) | ~₦120,000 (on ₦1.2M sourced revenue) |
| CitiPay processing fee (1.5% of ₦2M total revenue) | ~₦30,000 |
| **Total CitiStay revenue from one property** | **~₦230,000/month** |
| **Property's OTA commission saved vs. Booking.com** | ~₦180,000–₦300,000/month (15–25% vs. 10%) |
| **Net benefit to property** | Saves more than it pays — strong retention |

---

## Design Principles for Emerging Market Operators

These are non-negotiable for CitiStay to succeed with the 20-room guesthouse GM
who currently manages reservations on a whiteboard:

1. **Mobile-first, not mobile-adapted.** Entire operator workflow on a low-end
   Android phone. Daily management screen readable at a glance in 5 seconds.

2. **Offline resilience.** Power cuts and 4G dropout are operational realities.
   Queue actions locally, sync on restore. Walk-in bookings must work with no
   internet.

3. **WhatsApp as first-class operator channel.** Morning revenue digest, booking
   alerts, housekeeping completions, urgent guest messages — all deliverable
   via WhatsApp.

4. **Onboarding in under 10 minutes.** Setup wizard: property details → photos →
   room types + rates → Booking.com OAuth → first test booking. No IT skills
   required.

5. **Local currency and local rails.** All prices in local currency. CitiPay
   supports mobile money for guest payment and property settlement from day one.

6. **Multilingual.** Operator interface in English, French, Hausa, Yoruba,
   Swahili at launch. Guest-facing communications auto-detected from device
   locale.

7. **Graceful feature gating.** Starter-tier operators should never see broken
   or empty dashboards. Gate cleanly with clear upgrade paths.

---

*Research sources: Booking.com, Airbnb, Expedia, Hotels.ng, Jumia Travel
(consumer); Oracle OPERA, Cloudbeds, Mews, Little Hotelier, Apaleo, Hostaway,
Guesty (PMS); SiteMinder, Lodgify, Beds24 (channel manager); Duetto, IDeaS,
Lighthouse/OTA Insight (revenue management); Akia, Duve, Asksuite (guest
messaging); Oaky/Plusgrade, Revinate (upsell/CRM); Africa Hotel Pipeline 2026
report; HotelTechReport awards data.*

*Last updated: 2026-05-29*
