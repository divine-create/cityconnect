# CitiMove — Delivery and Mobility Orchestration

**CityConnect Super-App Vertical #9**
**Scope:** CitiMove owns ZERO vehicles. It is the delivery and mobility orchestration layer used by every other CityConnect vertical — and by external merchants via open API. It coordinates existing couriers, dispatch riders, and logistics providers.

---

## 1. MARKET CONTEXT

| Metric | Data |
|---|---|
| Nigeria logistics market | $2B–3B (growing 25%+ annually) |
| Lagos last-mile motorcycle dispatch base rate (2024) | ₦3,075 base (intra-zone, <5kg) — up 23% from Sept 2024 fuel subsidy removal |
| % of e-commerce customers who abandoned checkout due to delivery uncertainty | 56% (Statista/Paystack, 2024) |
| % of Nigerian e-commerce complaints involving delayed/failed deliveries | 70% (NCC, 2024) |
| % of Nigerian homes that cannot receive door delivery due to address issues | 79% (What3Words estimate) |
| Estimated cost of inaccurate addresses to Nigerian last-mile industry (2022) | ₦3 billion in 2022 (17% revenue plunge, NIPOST) |
| Chowdeck average delivery time (2024) | 31.9 minutes (best-in-class in Nigeria) |
| Chowdeck best-earning riders (monthly) | ₦400,000–₦600,000 (~12x minimum wage) |
| Gokada Chapter 11 bankruptcy filing | October 2024 — fatal cause: naira devaluation on USD-denominated costs |
| Detty December food delivery volume spike | 3–5x normal monthly volume |

**The core problem:** Lagos's delivery market is fragmented, unreliable, and cash-dominated. 70% of deliveries are accompanied by some form of complaint. Riders receive weekly bank transfers creating cash flow gaps that push them to private jobs. There is no single orchestration layer connecting food, parcels, pharmaceuticals, and mobility in one platform — CitiMove fills that gap.

---

## 2. COMPETITOR LANDSCAPE

### 2.1 Global Orchestration Models

#### Grab (Southeast Asia) — The Blueprint
- 670+ million people served; 1M+ driver-partners; GrabFood, GrabExpress, GrabCar, GrabBike, GrabMart, GrabHealth all on a single unified fleet
- **How the unified fleet works:** Every driver operates from one app that surfaces all service types. A GrabBike rider idle between rides automatically receives a GrabFood pickup nearby. Backend: independent microservice per product (rides/food/delivery) all sharing the same driver-matching and routing layer.
- **Key learning:** Grab's profitability came from cross-selling financial services (GrabPay) to its driver and merchant network — not from delivery margins. The delivery platform is the distribution channel for the broader ecosystem.
- **Surge anti-strategy:** Grab reduced surged rides by 622 basis points YoY in Q1 2024 by *improving driver supply* — meaning their anti-surge strategy is supply growth, not price suppression. CitiMove should adopt this framing.
- Q1 2024: average driver earnings per transit hour increased 9% YoY and 4% QoQ.

#### Gojek (Indonesia)
- 1M+ driver-partners; GoRide + GoFood + GoSend + GoMart dispatched through the same matching engine
- **Critical launch lesson:** Gojek launched GoFood *only after* GoRide had sufficient driver density in a city. **Fleet density is a prerequisite for delivery.** CitiMove must not launch delivery before achieving minimum viable rider density per zone.
- Indonesian motorcycle culture and traffic patterns closely mirror Lagos pre-ban conditions. Gojek's playbook of starting with motorcycles and diversifying vehicle types over time is highly applicable.

#### DoorDash / Dasher
- Dasher fleet serves restaurants, grocery stores, retail shops, and convenience stores simultaneously — the direct model for CitiMove serving multiple CityConnect verticals
- **Dispatch algorithm (published by DoorDash engineering):** Mixed-integer program optimising: which orders to batch, which Dasher to assign, whether batching is possible within promised delivery window, food prep times, driving distance. **Batch for efficiency, never at the cost of the SLA promise.**
- **DashPass:** $9.99/month subscription giving free delivery + reduced fees. Drives loyalty, increases order frequency, smooths demand volatility.

#### Stuart (UK/Europe) — Pure Orchestration Model
- Owns no vehicles, employs no riders; acquired by GeoPost (DPD parent) in 2017; 150+ cities
- Connects businesses to independent couriers; handles dispatch, routing, ETA, proof of delivery
- Partners: Just Eat, DPD, major retailers using the API for same-day fulfilment
- **Relevance:** Stuart proves pure-orchestration is viable at scale. Its API-first approach is the direct template for CitiMove's external merchant integration.

### 2.2 Nigerian / African Delivery Landscape

#### Gokada — The Cautionary Tale
- Launched 2017 as motorcycle ride-hailing; raised $12.5M; pivoted to delivery after Lagos motorcycle ban (Jan 2020); by 2021 processed $100M+ annualised transaction value serving 30,000+ merchants
- **Chapter 11 bankruptcy filed October 2024.** YTD revenues: $118,988. Cause: naira devaluation from ₦460/USD to ₦1,500/USD + failure to close funding round
- **Critical lesson for CitiMove:** Gokada's failure was not a product failure — their delivery model worked. It was a capital structure failure with FX exposure on USD-denominated costs against naira revenues. **CitiMove must maintain a naira-only cost structure.**

#### Chowdeck — The Benchmark for Nigeria
- Nigeria's most consumer-focused food delivery platform; profitable (as reported)
- Average delivery time: 31.9 minutes (best in Nigeria)
- Best riders earn ₦400,000–₦600,000/month
- Insures 20,000 riders in partnership with MyCoverGenius
- Sunday bonus structure, food allowance for high-volume riders
- **The benchmark CitiMove must match or beat on rider earnings and consumer experience**

#### Kwik Delivery
- Founded 2018; total funding $4.7M; pure marketplace (owns zero vehicles)
- Aggregates third-party bikes/trucks/vans; promises 2-hour delivery throughout Lagos for B2B merchants
- Added embedded financial services in 2022 (Gokada model: logistics as fintech distribution)
- Weakness: quality control challenges on crowdsourced model; no CitiPay equivalent

#### MAX.ng (Metro Africa Xpress)
- Founded 2015; raised $39M+ (Series B $31M; $8M debt May 2026)
- Current focus: EV motorcycle infrastructure + battery-swap + PAYGO financing for riders
- M3 electric motorcycle deployed in Nigeria/Ghana; testing EV tricycles with Jumia
- Riders on MAX EVs save ~40% on monthly operating costs vs. petrol
- **Strategic partner opportunity:** CitiMove riders who switch to MAX EVs get lower operating costs + higher net earnings. CitiMove should pursue an MOU with MAX for preferential EV access for CitiMove riders.

#### Kobo360
- Nigeria's leading digital freight marketplace; raised $43.3M; operates Nigeria, Ghana, Kenya, Burkina Faso, Ivory Coast
- Connects cargo owners to truck owners; real-time freight tracking
- **CitiMove integration:** CitiMove's van/truck layer for CitiMarket B2B and CitiHomes moving could white-label Kobo360's truck marketplace for large-freight jobs exceeding CitiMove's own fleet capacity

#### Traditional Couriers

| Provider | Lagos Delivery Time | Approx. Pricing | Model |
|---|---|---|---|
| GIG Logistics | Same-day (select), 2-3 days national | ₦4,500 terminal; +₦700 home delivery | Hub-and-spoke, 350+ stations |
| DHL | Same-day express to 2-3 days | ₦12,000–₦21,000 (phones/laptops) | International + domestic |
| Redstar Express | 1-3 days | Comparable to GIG | Hub-and-spoke |

GIG Logistics has the deepest Nigerian footprint (350+ pickup stations). CitiMove's intra-city same-day delivery should undercut GIG on speed and price for the sub-5kg parcel segment.

#### The Informal Stack — CitiMove's Largest Acquisition Target
- 67% of online purchases in Nigeria begin with a WhatsApp chat (vs. 22% globally)
- 51M+ WhatsApp users in Nigeria; 95% of Nigeria's digital population
- 39M+ MSMEs in Nigeria, the majority using WhatsApp as their primary sales and logistics coordination tool
- **How informal delivery works today:** Merchant receives order via WhatsApp → calls a personal dispatch rider contact → agrees price via voice call → rider navigates using landmarks + customer callbacks. No tracking, no proof of delivery, no insurance, no dispute resolution.
- **The opportunity:** CitiMove's WhatsApp Business API integration (merchants request pickups by WhatsApp message) is the highest-leverage acquisition channel for Nigeria's SME market.

---

## 3. PAIN POINTS — NIGERIAN MARKET REALITY

### 3.1 Last-Mile Delivery Costs in Lagos

| Vehicle Type | Intra-zone (same LGA) | Cross-zone | Notes |
|---|---|---|---|
| Motorcycle dispatch | ₦1,500–₦3,075 | ₦3,000–₦6,000 | Base rose 23% Sept 2024 (fuel subsidy removal) |
| Car (sedan) | ₦4,000–₦8,000 | ₦6,000–₦12,000 | Premium tier |
| Van | ₦15,000–₦40,000 | ₦30,000–₦70,000 | Volume/weight-dependent |
| Keke NAPEP | ₦1,000–₦2,500 | Limited | Mainland outskirts only |

**Fuel cost impact:** May 2023 fuel subsidy removal pushed petrol from ₦190 to ₦610/litre, driving delivery prices from ₦2,000–₦3,000 base to ₦3,500–₦6,000 per trip. 56% of customers abandoned checkout when delivery looked expensive.

### 3.2 Delivery Reliability
- 70% of e-commerce complaints involve delayed or failed deliveries (NCC, 2024)
- Traffic adds minimum 3 hours to daily operations; a 15-minute delivery can extend to 7 hours in gridlock
- Seasonal flooding makes entire road networks impassable with no rerouting alternative

**Causes of delay (ranked):**
1. Traffic congestion and road conditions
2. Customer unreachable / wrong phone number
3. Address inaccuracy — rider reaches a landmark and calls customer for further instructions
4. Rain (reduces rider supply by 40–60% while increasing demand)
5. Rider detours to avoid enforcement zones

### 3.3 Rider Income and Pain Points

| Vehicle Type | Gross Daily Revenue | Running Costs | Net Daily Earnings |
|---|---|---|---|
| Delivery motorcycle | ₦10,000–₦20,000 | ₦2,000–₦4,000 | ₦6,000–₦16,000 |
| Chowdeck top earners | ₦13,000–₦20,000 (implied) | Varies | ₦400,000–₦600,000/month |
| Car (ride-hailing) | ₦18,000–₦35,000 | ₦8,000–₦15,000 | ₦10,000–₦20,000 |

**Rider pain points:**
- Weekly/biweekly bank transfer creates cash flow gaps; riders take private jobs earning "3–5x more" to access immediate cash
- High and unpredictable fuel costs erode margins
- No accident insurance (before Chowdeck introduced it in 2024)
- Road maintenance costs can consume an entire day's earnings

### 3.4 Cash on Delivery — The Market Reality
- 70–78% of Nigerian e-commerce customers prefer COD (Oxford Business Group; multiple consumer surveys)
- **Why COD dominates:** Trust deficit (counterfeit products, disappearing vendors), cultural preference for inspection before payment, financial exclusion
- **Problems COD creates for logistics:** Failed delivery rate multiplier; rider cash theft; merchant payment float; false "not at home" reports; capital immobilisation

**CitiMove COD solution:** COD payment collected by rider flows directly into CitiPay escrow. Released to merchant's CitiPay wallet upon confirmed delivery (GPS location + photo proof). Rider earnings simultaneously credited to CitiPay wallet. This eliminates the cash float problem and materially reduces fraud.

### 3.5 Nigeria's Broken Address System
- 79% of Nigerian homes cannot receive deliveries to the door
- Only 5% of mail was correctly addressed with proper postcodes (NIPOST, 2017)
- Inaccurate addresses cost the Nigerian last-mile industry ₦3 billion in 2022 alone
- 70% of customers experienced delivery delays from inaccurate addresses (Jumia survey, 2021)
- **Current workaround:** Rider reaches a landmark (Shoprite Lekki, Falomo Bridge, Total petrol station) → calls customer → customer directs from there. Standard for every delivery.

### 3.6 Fragmentation Problem
A multi-vertical Lagos business (e.g. a ghost kitchen + pharmacy + general goods) currently uses: Gokada/Kwik for food delivery + GIG Logistics for inter-state parcels + a personal WhatsApp network for same-day + DHL/Topship for heavy/international + a separate hired driver for bulky items. Each requires separate onboarding, pricing, dashboard, invoicing, and dispute resolution. CitiMove's unified API collapses this into one integration point.

---

## 4. THE LAGOS MOTORCYCLE BAN

### 4.1 Timeline and Current Status
- **February 1, 2020:** Ban on commercial motorcycles in 6 LGAs: Ikeja, Surulere, Eti-Osa, Lagos Island, Lagos Mainland, Apapa — plus 10 major highways
- **June 2022:** Extended to 10 LGAs and 15 LCDAs
- **September 2022:** Further extension adding Kosofe, Oshodi-Isolo, Shomolu, Mushin
- **March 2023:** Lagos government confirmed ban still in force
- **Enforcement:** Intermittent — crackdowns occur, but riders return. Enforcement is not systematic.

### 4.2 Delivery vs. Passenger Distinction
**The ban's language targets commercial passenger transport. Delivery (goods transport) bikes have continued operating throughout Lagos.** Gokada, Kwik, and Chowdeck all run motorcycle delivery fleets in Lagos today. CitiMove's motorcycles will always be goods-delivery vehicles — legally distinct from banned passenger okadas.

### 4.3 Fleet Composition Required for Lagos

| Vehicle | Status Post-Ban | Permitted Zones | Primary Use Cases |
|---|---|---|---|
| Delivery motorcycle | Goods delivery permitted citywide | All zones (goods mode) | Food, parcels, pharmaceuticals |
| Bicycle / e-bicycle | Unrestricted (no fuel regulations) | Inner city corridors, gated estates | Hyperlocal, low-volume |
| Tricycle / Keke NAPEP | Banned in same LGAs as okada; operating on mainland outskirts | Mainland periphery, Ikorodu, Epe | Heavier loads |
| Car (sedan/hatchback) | Unrestricted | All zones | Premium delivery, CitiHomes viewings |
| Van / minivan | Unrestricted | All zones | Furniture, moving, bulk grocery |
| Pickup truck | Unrestricted | All zones | CitiMarket B2B |

**Multi-vehicle dispatch is not a feature — it is a regulatory compliance requirement.** CitiLive ride requests (passenger transport) in banned zones must dispatch only cars, not motorcycles. The dispatch engine enforces this automatically via geofencing.

---

## 5. CITIMOVE CORE PRODUCT

### 5.1 Multi-Vertical Dispatch Engine

**Vertical-to-vehicle-to-SLA mapping:**

| Vertical | Order Type | Vehicle | SLA Class |
|---|---|---|---|
| CitiEats | Hot food | Motorcycle (thermal bag) | Express (< 45 min) |
| CitiEats | Grocery | Motorcycle or car | Standard (< 90 min) |
| CitiMarket | Small parcel < 5kg | Motorcycle | Standard (2 hr) |
| CitiMarket | Large parcel 5–30kg | Car or van | Standard (4 hr) |
| CitiMarket | Furniture / appliance | Van or truck | Scheduled (booked slot) |
| CitiPharm | Prescription medication | Motorcycle | Priority (< 30 min) |
| CitiPharm | OTC items | Motorcycle | Express (< 60 min) |
| CitiHomes | Property viewing escort | Car | Scheduled (fixed appointment) |
| CitiHomes | Moving day | Van or truck | Scheduled (full day) |
| CitiLive | Ride to event | Car (banned zones) or motorcycle | On-demand |
| CitiLive | Event merchandise delivery | Motorcycle | Express (< 60 min) |

**SLA tier stack (dispatch priority order):**

| Tier | SLA | Examples | Dispatch Logic |
|---|---|---|---|
| Priority | < 30 min | CitiPharm prescription | Auto-assign nearest rider; skip queue; no batching |
| Express | < 45–60 min | CitiEats hot food | First-available nearest; batch with same-pickup only |
| Standard | 2–4 hr | CitiMarket parcels | Optimised route batching allowed |
| Scheduled | Booked slot | CitiHomes moving, viewings | Pre-assigned dedicated rider |
| B2B API | Merchant-defined | External business orders | SLA defined in merchant contract |

**Batching rules:**
- Batch only when: (a) same merchant/pickup point, OR (b) multiple dropoffs within 500m AND both deliverable within respective SLA windows
- Never batch across incompatible SLA classes — a CitiPharm Priority order does not share a ride with a CitiMarket Standard parcel
- Maximum batch: 2 orders for motorcycle; 4 for car; 8 for van
- Hot food never batched with non-food items (smell transfer, thermal contamination)

**Dispatch algorithm:**
```
New order → Classify SLA tier → Query available riders (vehicle type + proximity + rating) →
Run VROOM optimization: best rider + batch opportunity check →
Assign to best-scoring rider → If no acceptance in 30s: expand radius + re-run →
If no acceptance in 90s: escalate to ops team
```

### 5.2 Driver / Rider App

**Core screens:**
- **Home / Status Toggle:** Online/Offline with live earnings counter; zone heat-map showing demand density; "Go to high-demand zone" navigation suggestion
- **Order Acceptance:** Job card: pickup location, dropoff area, estimated time, fare, SLA class, vehicle requirements. 30-second acceptance window.
- **Navigation:** Deep-link to Google Maps or in-app map with saved landmark overlays. Route automatically avoids motorcycle-ban zones for motorcycle riders.
- **Active Delivery:** Status progression (Heading to Pickup → At Pickup → Picked Up → On the Way → Delivered). Photo capture at delivery. In-app customer chat.
- **COD Reconciliation:** Exact amount to collect shown on app. On delivery confirmation, CitiPay escrow captures transaction and releases payment to both merchant and rider in real time.
- **Earnings Dashboard:** Real-time earnings today / this week / this month. Bonus progress counter. CitiPay wallet balance. Instant withdrawal.
- **Shift Management:** Start/end shift timer. Earnings per hour. Break mode.

**Offline resilience (critical for Lagos connectivity gaps):**
- All accepted delivery details (GPS, customer phone, route) cached locally at order acceptance
- Customer phone number always accessible offline — the most critical navigation tool in Lagos
- Status updates queue locally and sync on reconnection
- COD amount recorded locally with fraud-prevention timestamp, syncs to CitiPay on reconnection
- Photo proof captured and cached; uploaded on next connectivity window

### 5.3 Consumer Tracking Experience

- Live map: rider as moving pin, consumer address as pin, route drawn
- ETA countdown: updated every 30 seconds from real-time GPS + traffic data
- Driver card: name, photo, vehicle/licence plate, rating, phone number
- In-app chat: text or voice note with driver (visible to CitiMove ops for dispute resolution)
- Status breadcrumbs: Accepted → Rider picking up → On the way → Arriving in 3 min → Delivered
- Delivery instructions: "Leave at gate," "Call on arrival," "Do not ring bell," or free text
- Proof of delivery: photo taken by rider, viewable in order history
- Post-delivery: one-tap rating + optional tip (optional; no documented tipping culture in Nigeria)

### 5.4 Surge Pricing — Transparent and Capped

**When to activate:**
- Demand/supply ratio > 3:1 in a zone
- Rain (reduces rider supply by 40–60%)
- Detty December peak (Dec 20 – Jan 2)
- Major CitiLive events (sold-out concerts, Felabration)
- Eid and Christmas Day

**Multiplier structure (hard cap at 2x):**

| Demand/Supply Ratio | Multiplier | Consumer Display |
|---|---|---|
| 2:1 | 1.0x | Normal |
| 3:1 | 1.2x | "High demand — small delay possible" |
| 5:1 | 1.5x | "Surge pricing active — ₦X extra due to high demand" |
| 8:1+ | 2.0x (hard cap) | "Very high demand — price capped at 2x" |

**Transparency imperative:** Always show the surge reason explicitly ("Heavy rain in Lekki is reducing available riders"). Always show the exact naira amount before consumer confirms. Always offer "Schedule for later when surge ends." Never exceed 2x — Nigeria's price-sensitive market will not tolerate Uber-style unlimited surge.

**Surge earnings pass-through:** 100% of surge premium goes to the rider. CitiMove earns no additional margin during surge. Surge is a supply incentive mechanism, not a revenue tool. Retaining surge at platform level reduces its effectiveness as a rider incentive and exposes CitiMove to reputational risk.

**CitiLive event surge (pre-negotiated pricing):** For concerts ending at midnight, CitiMove pre-positions 200 cars/motorcycles near the venue 30 minutes before end time. CitiLive ticket holders get pre-agreed fixed ride prices — no surge. This is a consumer delight feature only possible inside a super-app.

### 5.5 Address Intelligence (Five-Layer System)

**Layer 1 — GPS Pin Drop (mandatory):** Every order requires a GPS pin on a map. No typed street address required. The pin IS the address.

**Layer 2 — Landmark Annotation:** After pin drop, consumer types: "Yellow gate after BRT stop" / "Opposite Shoprite Lekki Level 1 entrance" / "Call me, I'll come out." Displayed prominently in rider app; accessible offline.

**Layer 3 — Saved Addresses:** Consumer saves "Home," "Office," "Mum's house" with GPS pin + landmark note. Repeat delivery consumers save time.

**Layer 4 — What3Words / Plus Codes:** For tech-comfortable users, CitiMove resolves What3Words or Google Plus Codes to GPS coordinates automatically.

**Layer 5 — Community Landmark Database (CitiMove moat):** When a rider completes a delivery to a GPS pin, they can tag it: "This pin = behind Domino's Pizza Admiralty Way." Subsequent riders see this community annotation. After 100,000 deliveries, CitiMove has a proprietary Lagos last-mile map layer that Google Maps and OpenStreetMap do not have.

---

## 6. FLEET COMPOSITION

### Lagos Vehicle Data

| Vehicle | Payload | Same-Zone Delivery | Net Daily Earnings | Notes |
|---|---|---|---|---|
| Delivery motorcycle | 5–15kg | 15–45 min | ₦6,000–₦16,000 | Goods delivery permitted citywide |
| Bicycle / e-bicycle | 3–30kg | 10–40 min | ₦3,000–₦10,000 | Unrestricted; lower operating cost |
| Car (sedan) | 30–100kg | 20–90 min | ₦10,000–₦20,000 | All zones; required for banned-zone rides |
| Van / minivan | 200–800kg | 30–120 min | ₦20,000–₦50,000 | All zones; CitiHomes moving |
| Pickup truck | 500–1,500kg | 40–180 min | ₦30,000–₦80,000 | B2B CitiMarket |

**E-bicycle opportunity:** Unrestricted, navigates gated communities that reject motorcycles, near-zero fuel cost. Lagos inner-city corridor (Lekki/VI) is ideal territory. The electricity cost advantage (even with grid unreliability — charge at home or CitiMove hubs) is compelling.

**Phase 1 (0–6 months):** Delivery motorcycles + cars. Maximum coverage, lowest complexity.
**Phase 2 (6–18 months):** Van fleet for CitiMarket large parcels and CitiHomes basic moving.
**Phase 3 (18+ months):** E-bicycles for inner-island hyperlocal; truck partnerships for B2B; EV motorcycle program with MAX.

---

## 7. RIDER SUPPLY SIDE

### 7.1 Onboarding Requirements

| Document / Permit | Issuing Authority | Notes |
|---|---|---|
| NIN | NIMC | Mandatory; verified via NIMC API |
| BVN | CBN | For CitiPay wallet onboarding |
| Lagos State Riders Card | MVAA | Lagos-specific commercial motorcycle permit |
| Vehicle Registration | State/Local Govt | Per vehicle |
| Commercial Motor Insurance | NAICOM-licensed insurer | Legal requirement |
| Federal Road Worthiness Certificate | FRSC | Annual |
| Driver's Licence | FRSC | Standard licence |
| Guarantor Documents | CitiMove internal | 1–2 guarantors (landlord, civil servant, professional) |

**NIPOST Courier License (for CitiMove as platform operator):**

| License Type | Initial Fee | Annual Renewal |
|---|---|---|
| Municipal Courier | ₦1,000,000 | ₦400,000 |
| State Courier | ₦2,000,000 | ₦800,000 |
| National Courier | ₦10,000,000 | ₦4,000,000 |

**Recommendation:** Launch with National Courier license to avoid re-licensing as CitiMove expands to other Nigerian cities. Budget ₦10M+ pre-launch.

**Onboarding timeline:** With digital onboarding (NIN via NIMC API, BVN via bank API, licence scan, guarantor contact), CitiMove targets 3–5 days vs. traditional 2–4 weeks. Speed of onboarding is a supply-side competitive advantage.

**Equipment:** Rider-owned: vehicle, helmet, phone. CitiMove-provided: branded thermal delivery bag (food orders), reflective safety vest, CitiPay-enabled payment scanner for COD.

### 7.2 Earnings Structure

**Base delivery rate:**
- Same-zone: ₦800/delivery
- Cross-zone: ₦1,200/delivery
- Cross-island/mainland: ₦1,500+/delivery

**Bonuses:**
- Hot food delivery: +₦200/delivery (thermal bag, faster SLA)
- CitiPharm Priority: +₦500/delivery
- Weekly: 50+ deliveries = ₦3,000; 100+ = ₦8,000; 200+ = ₦20,000
- Monthly quality bonus: 4.5+ stars + 200 deliveries = ₦10,000
- Sunday bonus: ₦5,000 for 15+ deliveries on Sunday
- Food allowance: ₦10,000/month for riders completing 300+ deliveries

**Minimum earnings guarantee (first 60 days):** ₦3,000/day guaranteed for riders who complete full shift and accept ≥80% of offered jobs. Protects new riders during ramp-up.

**Fuel/energy subsidy:** Petrol riders: ₦2,000/week. MAX EV riders: ₦500/week electricity credit.

### 7.3 Retention — CitiMove's Structural Advantages Over Competitors

| Retention Driver | CitiMove Advantage | Competitor Status |
|---|---|---|
| Instant earnings settlement | CitiPay wallet credited after every single delivery; withdraw anytime | All competitors: weekly/biweekly bank transfer |
| CitiPay agent banking | During idle periods, riders earn as CitiPay POS agents — income fills every hour | Not available on any competitor |
| Accident insurance from day 1 | MyCoverGenius group policy; no sign-up required | Chowdeck introduced 2024; most competitors none |
| CitiPoints | Redeemable for fuel, data, MAX EV payments | Not available on any competitor |
| Career progression | Senior Rider → Zone Captain → Operations Associate | No structured path at competitors |
| Referral bonus | ₦5,000 per successful rider recruited and onboarded | Varies |

**The single largest retention lever:** CitiPay instant earnings. Every competing platform pays weekly or fortnightly via bank transfer. This forces riders to manage a cash flow gap — they deliver Monday, get paid next Friday. Riders take private jobs ("3–5x more") specifically to access immediate cash. CitiMove eliminates this entirely. A rider sees ₦1,200 appear in their CitiPay wallet 90 seconds after completing a delivery.

### 7.4 Classification and Tax
- **Classification:** Independent contractor (consistent with all Nigerian/African platform norms)
- **Nigeria Tax Bill 2024:** Gig income is within the tax net; first ₦800,000 annual income is tax-free
- CitiMove provides riders with annual CitiPay earnings statements to support tax filing — a welfare differentiator not currently offered by competitors
- CitiMove genuinely invests in rider welfare (insurance, guaranteed minimums) to reduce reputational and future regulatory risk of exploitative gig classification

---

## 8. B2B LOGISTICS

### 8.1 Three Access Modes for Businesses

**Mode 1 — CityConnect Merchant (CitiEats / CitiMarket / CitiPharm):**
Delivery automatically requested when a consumer order is placed. No merchant action required. Dashboard shows real-time delivery status. Commissions deducted from merchant's CitiPay wallet per delivery.

**Mode 2 — CitiMove Merchant Dashboard (standalone):**
Any business creates a CitiMove merchant account. Web dashboard for: create delivery request, view active deliveries in real time, view delivery history with proof-of-delivery photos, download invoices (PDF/CSV), set up scheduled recurring pickups, manage multiple pickup addresses.

**Mode 3 — CitiMove API:**
REST API with webhook support. Any e-commerce platform, ERP, or custom application integrates CitiMove for same-day local delivery.

```
POST /api/v1/deliveries
→ Returns: deliveryId, estimatedPickup, estimatedDelivery, quoteNaira

GET /api/v1/deliveries/{deliveryId}
→ Returns: status, riderLocation (GeoJSON), ETA

POST /webhooks/delivery.completed
→ Triggers: proof-of-delivery photo URL, completedAt timestamp, riderName
```

**SLA tiers for B2B:**

| Tier | SLA | Price Multiplier | Use Case |
|---|---|---|---|
| Express | 30–60 min | 2x | Prescription meds, urgent documents |
| Standard | 2–4 hours | 1x | E-commerce parcels, food ingredients |
| Scheduled | Exact window | 1.2x | Business supply chains, recurring orders |
| Bulk | Next-day | 0.8x | Non-urgent, consolidation opportunity |

**WhatsApp Business API integration:** Merchants who manage their business via WhatsApp request CitiMove pickups by messaging a CitiMove WhatsApp Business number. The bot confirms details, returns a quote, creates a delivery record. Eliminates the app download barrier for small merchants — the highest-leverage acquisition channel for Nigeria's informal SME market.

### 8.2 Moving and Bulky Goods

**CitiHomes integration (highest-value trigger):**
When a tenant signs a lease in CitiHomes, the confirmation screen includes: "Book your moving day with CitiMove — address pre-filled from your new lease." One-click booking, CitiPay payment. Zero CAC conversion.

**Revenue potential estimate:** If CitiHomes processes 500 lease signings per month and 30% convert to CitiMove moving jobs at average ₦30,000 per move = **₦4.5M/month in incremental moving revenue from zero-CAC conversion.**

**Moving job pricing:**

| Job Type | Vehicle | Base Price | Per-km Rate | Optional Helper |
|---|---|---|---|---|
| Small move (1–2 rooms) | Minivan | ₦15,000 | ₦500/km | ₦3,000/helper/hr |
| Medium move (3–4 rooms) | Van | ₦25,000 | ₦700/km | ₦3,000/helper/hr |
| Large move (5+ rooms) | Truck | ₦50,000 | ₦1,000/km | ₦3,000/helper/hr |
| Furniture delivery | Van | ₦12,000 | ₦400/km | ₦2,500/helper/hr |
| Appliance delivery | Car/Van | ₦8,000 flat | — | N/A |

---

## 9. SUPER-APP ADVANTAGES (CitiMove-Specific)

These advantages are structurally impossible for a standalone delivery platform:

### 9.1 Idle Time Monetisation Across Verticals — The Core Economic Case

Every single-vertical delivery platform has the same unsolvable problem: demand is peaky and supply is expensive. A CitiEats-only platform's riders sit idle from 3pm–6pm. They either go offline (reducing supply) or stay online burning earnings doing nothing.

CitiMove eliminates idle time:

| Time of Day | CitiEats | CitiMarket | CitiPharm | CitiLive |
|---|---|---|---|---|
| 7–9am | Low | Low | HIGH (morning meds) | Low |
| 12–2pm | HIGH (lunch) | Medium | Medium | Low |
| 2–6pm | Low (inter-meal) | HIGH (business hours) | Medium | Low |
| 6–9pm | HIGH (dinner) | Medium | Low | Medium |
| 9pm–2am | Low | Low | Low | HIGH (events) |

A CitiMove rider working 7am–11pm touches every demand peak. No single-vertical platform can offer these rider economics. **"With CitiMove, there is no slow period"** — this is the core rider recruitment pitch.

### 9.2 CitiPay Instant Earnings — The Decisive Retention Advantage
Described in section 7.3. Every competing platform pays weekly/fortnightly via bank transfer. CitiPay eliminates this gap. This is not a marginal feature — it is the single largest rider acquisition and retention differentiator in the Nigerian market, where daily cash needs are the primary economic reality.

### 9.3 CitiHomes Moving Day Integration
Lease signing is the highest-intent moment for a moving job booking. No standalone logistics company has access to this moment. CitiMove is the only platform with this data — and the triggered booking flow converts at high rates because the customer already has their new address in the system.

### 9.4 CitiLive Event Rides — Pre-Positioned Fleet
CitiMove knows when a concert is happening (CitiLive manages the event). It pre-positions 200 car/motorcycle riders near the venue 60 minutes before end time. No competing platform has this information advantage. Pre-event negotiated pricing eliminates surge entirely for CitiLive ticket holders.

### 9.5 CitiPharm Priority SLA — Medication Lane
CitiPharm Priority orders auto-assign to the nearest available rider, bypass the normal queue, and guarantee a 30-minute delivery window. No external logistics company will provide a dedicated pharmaceutical SLA — they treat medication the same as any other package.

### 9.6 Cross-Vertical Merchant Intelligence
CitiMove processes delivery data across all CityConnect verticals, creating a proprietary dataset: which neighbourhoods have the highest delivery success rates; which addresses consistently fail first-attempt; what time-of-day has lowest traffic on specific routes; which merchants have the highest COD failure rates. This intelligence improves routing for every delivery on the platform — a virtuous data loop that standalone logistics platforms cannot replicate at CitiMove's breadth.

### 9.7 CitiPay COD Escrow
COD is 70–78% of Nigerian e-commerce. CitiMove's CitiPay integration creates a COD flow that standalone logistics cannot offer: rider collects cash → CitiPay escrow captures payment → merchant wallet credited on delivery confirmation → rider earnings credited simultaneously. This eliminates the cash float problem, reduces rider theft, and gives merchants same-day settlement even on COD orders.

---

## 10. TECHNOLOGY STACK

### 10.1 Dispatch Engine Architecture
- **OSRM (Open Source Routing Machine):** Self-hosted on Lagos OpenStreetMap data for routing and ETA calculation
- **VROOM (Vehicle Routing Problem optimizer):** Multi-order batching and dispatch optimisation; runs in milliseconds for complex multi-stop routes; handles time windows, vehicle capacity constraints, multi-depot operations
- **Google Maps API:** Consumer-facing real-time tracking display (better map quality in Lagos for consumer UX)
- **Custom ML model:** Demand prediction and proactive rider positioning (trained on CitiMove's own delivery history over time)

### 10.2 Real-Time Architecture
- Each active delivery requires: 1 WebSocket connection (consumer tracking) + 1 location update stream (rider phone)
- At 10,000 concurrent deliveries: 20,000+ persistent connections
- Use dedicated WebSocket service with Redis pub/sub for horizontal scaling — CityConnect's existing NestJS + BullMQ + Redis infrastructure is appropriate; the WebSocket gateway built for CitiFeed extends to serve CitiMove location events
- Rider location updates: every 5 seconds when moving, every 30 seconds when stationary
- Stale connection handling: if rider's phone goes offline, show "Connection lost — last known location" rather than freezing the pin

### 10.3 Mobile App (Offline-First)
- React Native with Redux Persist + SQLite local cache
- Offline map tiles via Mapbox (supports offline tile packs better than Google Maps for mobile)
- All accepted delivery data cached locally at order acceptance
- Status updates and COD confirmations queue locally and batch-sync on reconnection

### 10.4 Geofencing for Motorcycle Ban Enforcement
- CitiMove maintains a GeoJSON layer of all Lagos LGAs and highway corridors with motorcycle passenger restrictions
- For delivery motorcycles: advisory layer (no passenger transport in these zones)
- For CitiLive ride requests: dispatch engine automatically excludes motorcycles when pickup/dropoff is in a banned zone
- Zone boundary updates within 48 hours of any new government announcement

---

## 11. REVENUE MODEL

### 11.1 Consumer Delivery Fee

| Tier | Description | Consumer Fee |
|---|---|---|
| Express (food) | < 5km, < 45 min | ₦500–₦800 |
| Express (pharma priority) | < 5km, < 30 min | ₦800–₦1,200 |
| Standard (parcel) | < 10km, < 2 hours | ₦1,200–₦2,500 |
| Standard (parcel) | 10–25km, < 4 hours | ₦2,500–₦4,500 |
| Premium (car) | Any distance | ₦3,000–₦6,000 |
| Moving (van) | Within Lagos | ₦15,000–₦50,000 |
| Surge | Variable | Up to 2x; 100% to rider |

**CitiPass Subscription:** ₦2,500/month (or bundled into CityConnect premium tier)
- Free delivery on CitiEats orders
- 30% discount on Standard parcel deliveries
- Priority dispatch during peak hours
- No surge charges during normal peaks (CitiMove absorbs)

### 11.2 Internal Vertical Commission Transfer Prices

| Vertical | Commission Rate |
|---|---|
| CitiEats | 12% of delivery fee |
| CitiMarket | 15% of delivery fee |
| CitiPharm | 10% of delivery fee |
| CitiHomes (property viewing) | ₦2,000 flat fee per viewing |
| CitiHomes (moving day) | 20% of moving job value |
| CitiLive (event rides) | 18% of ride value |

### 11.3 B2B API Access

| Tier | Monthly Fee | Included Deliveries | Per-Delivery Rate (above included) |
|---|---|---|---|
| Starter | Free | 0 | ₦200/delivery + consumer fee |
| Growth | ₦15,000/month | 100 deliveries | ₦150/delivery |
| Business | ₦50,000/month | 500 deliveries | ₦120/delivery |
| Enterprise | Custom | Custom | Custom |

### 11.4 Other Revenue Streams
- **Insurance distribution margin:** Group accident policy from day 1 (MyCoverGenius); enhanced optional tier at ₦3,000/rider/month → CitiMove earns distribution margin
- **MAX EV partnership referral:** CitiMove earns referral commission from MAX for each rider converted to EV; riders save 40% on operating costs
- **CitiPass subscriptions:** ₦2,500/month recurring subscription revenue
- **Moving and bulky jobs:** High-value, low-frequency; ₦15,000–₦80,000 per job

### 11.5 Illustrative Year 1 Revenue (Lagos-Only)

| Revenue Stream | Conservative Estimate |
|---|---|
| Consumer delivery fees | ₦480M–₦960M |
| Internal vertical commissions | ₦72M–₦144M |
| B2B API (external merchants) | ₦24M–₦96M |
| Moving / bulky jobs | ₦30M–₦90M |
| Insurance distribution margin | ₦12M–₦36M |
| CitiPass subscriptions | ₦30M–₦75M |
| **Total Year 1** | **₦648M–₦1.4B (~$400K–$900K USD)** |

---

## 12. KEY RISKS AND MITIGATIONS

| Risk | Severity | Mitigation |
|---|---|---|
| Naira depreciation on USD costs (Gokada's fatal risk) | HIGH | Naira-only cost structure; CitiPay wallet removes FX exposure |
| Rider supply shortfall during peaks | HIGH | Surge earnings pass-through; CitiPay instant settlement; insurance from day 1 |
| Motorcycle ban enforcement escalation | MEDIUM | Multi-vehicle dispatch; never rely on motorcycle-only fleet |
| COD fraud (rider theft) | MEDIUM | CitiPay escrow flow; GPS delivery confirmation; guarantor liability |
| Map data degrading ETA accuracy | MEDIUM | Community landmark layer; OSRM self-hosted with regular OSM updates |
| NIPOST licensing cost | LOW | Budget ₦10M+ pre-launch for National Courier license |
| Competition: Chowdeck / Bolt / Uber expanding to parcels | MEDIUM | Lock in CitiMarket/CitiPharm/CitiHomes exclusive dispatch relationships early |

---

## 13. BUILD PRIORITIES

### MVP (Phase 1)
- Multi-vertical dispatch engine (CitiEats + CitiPharm + CitiMarket parcels)
- Delivery motorcycle + car vehicle types
- GPS pin-drop address system with landmark annotation
- CitiScan-equivalent for delivery confirmation (photo + GPS)
- CitiPay COD escrow flow
- CitiPay instant rider earnings settlement
- Consumer real-time tracking (map + ETA + driver card)
- Offline-first rider app
- Basic surge pricing with transparent naira display
- Rider onboarding flow (NIN/BVN/licence digital verification)

### Post-MVP (Phase 2+)
- Van fleet for CitiHomes moving day integration
- CitiLive event ride pre-positioning
- B2B API (external merchants)
- WhatsApp Business API for merchant pickup requests
- Dynamic demand prediction model + proactive rider positioning
- Community landmark database (builds organically from Phase 1 deliveries)
- E-bicycle program for inner-island hyperlocal
- MAX EV partnership program
- Truck/freight partnerships (Kobo360 integration) for B2B CitiMarket
- CitiPass subscription product
