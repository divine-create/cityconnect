# CitiFeed — Real-Time Hyperlocal Activity Stream

**CityConnect Super-App Vertical #11**
**Scope:** CitiFeed is the home-screen pulse of each city district — a real-time, hyperlocal activity stream driven by events from every CityConnect vertical via EventBus. It is NOT a standalone social network. Every feed item is backed by a real platform transaction or verified event. CitiFeed is what makes CityConnect feel like a living city OS.

---

## 1. MARKET CONTEXT AND REFERENCE LANDSCAPE

### 1.1 Nextdoor — The Hyperlocal Feed Template

- 100M+ verified neighbours globally; 41.8M weekly active users (Q4 2024)
- Revenue: $247.3M (2024, +13% YoY); ARPU ~$5.92/user/year
- **Monetisation:**

| Format | Mechanics | Pricing |
|---|---|---|
| Neighbourhood Sponsorship | Brand "sponsors" a specific zip code — logo in feed | $30–$150/month per neighbourhood |
| Sponsored Post (CPM) | Native in-feed ad | CPM: $20–$400/thousand; CPC: $0.50–$3.50 |
| Deals Platform | Business posts offer; Nextdoor takes 5–15% commission | Setup: $50–$200 |

- **Why it succeeded in the US:** Real-identity verification (postcard/phone) created high-trust environment; maps to suburban homeowner community associations
- **Why it has never launched in Lagos:** Street addresses are informal (postcard verification impossible); renting is more common than homeownership; "lost pets" content doesn't resonate; small businesses lack digital marketing budgets
- **CitiFeed lesson:** Content taxonomy (safety, buy/sell, recommendations, events) is right — but CitiFeed's architecture is fundamentally different: every item comes from a real platform transaction, not user-generated posts. This makes fake/spam content structurally impossible at the generation level.

### 1.2 Facebook Groups (Lagos) — The Current Reality
- ~30M Facebook active users in Nigeria; Lagos neighbourhood groups are the de facto hyperlocal community infrastructure
- Common group types: "Lekki Phase 1 Marketplace," "Chevron Estate Residents," "Lekki Flooding Alert," "VI Security Watch"
- **Limitations:** No algorithmic feed (raw recency); no transaction layer (commerce goes off-platform to WhatsApp); inconsistent moderation; no structured data (freeform photos with price in caption); sold items accumulate indefinitely; no expiry
- **CitiFeed lesson:** Proves demand for hyperlocal community feeds in Lagos. CitiFeed wins by being verified, structured, transactional, and noise-filtered.

### 1.3 WhatsApp Community Groups — The Primary Competitor for Estate Notices
- Every Lagos estate, street association, and market has WhatsApp groups
- **Critical limitations:**
  - No algorithmic feed — critical alerts buried by "good morning" messages
  - No discovery — must be added by admin
  - High noise → most members mute → information stops reaching recipients
  - 1,024 member hard cap on announcement channels
  - No transaction layer; all commerce redirects off-platform
  - No moderation tools
- **CitiFeed lesson:** CitiFeed wins over estate WhatsApp groups by being structured, discoverable, transactional, and noise-filtered — showing only verified, categorised, time-bounded items.

### 1.4 Citizen App — The Safety Alert Reference
- 9M users; 10B+ alerts sent; operating in 60 US cities
- Hybrid alert sourcing: R1 radios monitor 900 emergency channels per city → AI classifies → human analysts verify before alert goes live
- Moderation: all user photos reviewed by humans; AI-flagged content reviewed before publishing
- Revenue: freemium → Citizen Plus ($5.99/mo) → Citizen Protect ($19.99/mo, 24/7 human agents); ~$35M annual revenue
- **CitiFeed lesson:** Real-time trusted safety content drives habitual daily check-ins. Safety items should be URGENT priority with guaranteed delivery even to muted-feed users. AI triage + human verification is the right moderation model.

### 1.5 Super-App Feed Precedents

**Grab home screen:** Time-of-day promotions (breakfast deals at 8am, lunch offers at noon), surge indicators, GrabRewards balance and near-expiry alerts, nearby partner offers, post-trip upsells. Key principle: **context collapse** — every item is tied to a moment (location + time + recent activity). Grab also runs GrabAds for merchant in-feed placement.

**OPay / PalmPay:** Neither has developed a true content/activity feed — both home screens are dominated by payment shortcuts and promotional banners. **This is a significant opportunity gap CitiFeed fills.**

**Swiggy/Zomato (India):** Push notification CTR benchmarks:
- E-commerce/food delivery apps average **3.78% CTR on Android** (Pushwoosh 2025, 600+ apps)
- Hyperlocal geotargeting (district-level) increases CTR by **up to 15×** vs. untargeted blasts
- Time-of-day triggers: lunch push at noon, event push Friday evening — the single largest CTR driver

**Chowdeck (Nigeria):** Nigeria's best-performing food delivery app. Reached 1,000 daily orders in Ghana within 3 months of launch **without paid advertising** — proof that genuine local utility creates organic virality in Lagos. Their quick commerce pivot (40 dark stores → 500 by end of 2026) signals CitiFeed as a future competitor in the food discovery space.

**Jiji.ng:** 12M monthly active users; 900,000 live listings. Proves Lagos users accept and respond to promoted placements when contextually relevant. CPC model for power sellers transfers directly to CitiFeed. Jiji's weakness: not real-time — a 6-hour-old listing looks identical to a 6-minute-old listing. CitiFeed's real-time priority is a genuine differentiator.

---

## 2. FEED ITEM TAXONOMY

### CitiEats Feed Items

| Item | Example (Lekki Phase 1 user) | Trigger Event |
|---|---|---|
| New restaurant opened | "Smoke & Fire BBQ just opened on Admiralty Way — wood-fire grills and suya platters. First order 20% off." | `RESTAURANT_CREATED` + district = Lekki-Phase-1 |
| Flash deal | "Buka Buka Kitchen: Jollof + Plantain + Protein for ₦3,200 — today only until 3pm. 47 orders placed." | `MERCHANT_PROMOTION_CREATED` |
| Trending dish | "Peppered Snail Bowl at Ocean Basket: 89 orders today in your area." | `DISH_ORDER_COUNT > threshold` in 24h window |
| New menu item | "Chicken Republic Lekki just added Smokehouse Burger. You've ordered there 4 times." | `MENU_ITEM_CREATED` + user has prior order |
| Friend activity | "Chidi and 2 others ordered from Yellow Chilli this week." | Social graph: `FRIEND_ORDER_PLACED` |

### CitiMarket Feed Items

| Item | Example | Trigger |
|---|---|---|
| New store opened | "TechGadgets NG just opened — electronics, repairs, accessories. Lekki Phase 1 pickup available." | `SHOP_CREATED` |
| Price drop | "Hisense 43″ Smart TV at ElectroPlus dropped from ₦195,000 to ₦159,000. You viewed this last week." | `PRODUCT_PRICE_UPDATED` (>10% drop) |
| Back in stock | "Generator Oil 25L at FuelMart is back in stock. 12 people were waiting." | `INVENTORY_RESTOCKED` |
| Weekly special | "Jakande Market vendors: fresh tomatoes at ₦1,800/basket. Valid until Saturday." | Merchant-initiated promotion |

### CitiHomes Feed Items

| Item | Example | Trigger |
|---|---|---|
| New listing in saved area | "3-bedroom flat just listed on Admiralty Way, Lekki Phase 1. ₦5.2M/year. First listing on this street in 3 months." | `PROPERTY_LISTED` + matches user saved search |
| Price drop on saved property | "The 2-bed you saved in Chevron dropped ₦800K. Now ₦3.4M/year." | `PROPERTY_PRICE_UPDATED` + in user watchlist |
| Neighbourhood rent report | "Lekki Phase 1 rent report: average 2-bed is ₦4.1M/year, up 12% YoY. 23 new listings this month." | Monthly scheduled digest |
| Short-let surge alert | "Detty December is 6 weeks away. 340 short-lets in VI/Lekki already booked. 42 still available." | `SHORT_LET_AVAILABILITY < threshold` in December window |

### CitiLive Feed Items

| Item | Example | Trigger |
|---|---|---|
| Event just announced | "Burna Boy Live at Eko Hotel — December 21st. Early bird tickets from ₦35,000." | `EVENT_CREATED` + district proximity |
| Selling fast | "Afrobeats Brunch (VI, Dec 14) — only 23 GA tickets left." | `TICKET_AVAILABILITY < 30%` |
| Social context | "Emeka, Titi, and 4 others bought tickets to Echoes Rooftop Party this Saturday." | Social graph: `FRIEND_TICKET_PURCHASED` |
| Trending event | "The Compound (Lekki): 1,200 tickets sold this week. Biggest event in your district." | Aggregate ticket sales threshold |

### CitiMove Feed Items

| Item | Example | Trigger |
|---|---|---|
| Your delivery on the way | "Your order from Chicken Republic is with Kolawole — 8 minutes away." | Personal only: `JOB_ASSIGNED` for user's order |
| Surge alert | "High demand in Lekki Phase 1 tonight. Estimated wait: 12 minutes. Book now." | `DEMAND_SUPPLY_RATIO > 1.5` in district |
| New district launch | "CitiMove is now live in Surulere. Deliveries from 200+ merchants in your area." | `DISTRICT_ACTIVATED` |

### CitiPharm Feed Items

| Item | Example | Trigger |
|---|---|---|
| Seasonal health alert | "Malaria season is here. HealthPlus Pharmacy (Lekki Phase 1) has ACTs in stock. Prevention packages from ₦4,500." | Seasonal trigger (May–October) + nearby pharmacy stock |
| Refill reminder | Personal only: "Your Metformin is due for refill in 5 days. Reorder from HealthPlus in one tap." | `PRESCRIPTION_REFILL_DUE` for specific user |
| New pharmacy joined | "Lifemed Pharmacy just joined on Admiralty Way. 24-hour service." | `PHARMACY_CREATED` in district |

### CitiSchools Feed Items

| Item | Example | Trigger |
|---|---|---|
| New school launched | "Rainbow Academy is now enrolling for 2025/2026 — Nursery through JSS3. Lekki Phase 2." | `SCHOOL_CREATED` |
| Exam deadline | "JAMB 2026 registration closes in 14 days. Study packs available from 3 tutors in your area." | Scheduled national calendar event |
| New training cohort | "TechLagos: Full-Stack Web Dev bootcamp starts March 10. 12 spots left. Lekki campus." | `COHORT_CREATED` |

### CitiServices Feed Items

| Item | Example | Trigger |
|---|---|---|
| New verified provider | "AcePro Plumbing just joined CitiServices — verified, insured, 4.8★. Available in Lekki Phase 1." | `PROVIDER_VERIFIED` in district |
| Popular category | "Home Generator servicing: 47 bookings in VI this week. 3 CitiServices providers available." | Aggregate booking count threshold |

### CitiPay / Platform Feed Items

| Item | Example | Trigger |
|---|---|---|
| Points balance | "You have 1,850 CitiPoints — worth ₦1,850. Redeem before December 31st." | `POINTS_BALANCE > threshold` + expiry approaching |
| New CitiPay partner | "CitiPay now accepted at FoodCo Supermarkets across Lekki. Earn 3x points on groceries this weekend." | Partnership launch event |
| District spending digest | "Your district spent 31% more on dining in October vs September. Top restaurant: Yellow Chilli." | Monthly aggregate digest (anonymised) |

### Safety and Infrastructure Feed Items (Lagos-Specific)

| Item Type | Example | Source |
|---|---|---|
| LASTMA traffic alert | "Major holdup at Ozumba Mbadiwe/Water Corp Junction — LASTMA incident in progress. Avoid Lekki-Epe inbound." | @Ekolastma social feeds (monitored + NLP-classified) |
| EKEDC/IKEDC power outage | "EKEDC planned outage: Lekki Phase 1 zones A-C from 8am–5pm tomorrow for TCN line maintenance." | Official distribution company announcements |
| Flooding alert | "NiMet: heavy rainfall expected in Lagos tonight. Prone areas: Ajah, Lekki Phase 2, VI waterfront. Avoid low-lying streets." | NiMet API + NEMA alerts + DTM Lagos flood tracker |
| BRT disruption | "BRT Blue Line: service suspended between Oshodi and CMS due to signal fault. Est. 2 hours." | LAMATA feeds |
| Naira FX alert | "The naira moved 4.2% against the USD today (CBN rate: ₦1,580/$1). This may affect pricing on imported goods." | CBN exchange rate feed |
| Health alert | "LUTH advisory: reported uptick in typhoid fever cases in Lagos Mainland. Water safety advisory in effect." | Lagos State Ministry of Health |

---

## 3. FEED ARCHITECTURE

### 3.1 Feed Item Data Schema

```typescript
interface CitiFeedItem {
  id: string;                            // UUID
  item_type: FeedItemType;               // enum
  source_vertical: SourceVertical;       // enum
  source_entity_id: string;             // restaurant ID, event ID, property ID, etc.

  // Audience targeting
  district_ids: string[];                // which districts see this item
  user_ids?: string[];                   // personal items only (delivery update, refill reminder)

  // Content
  title: string;                         // max 60 chars
  body: string;                          // max 120 chars
  image_url?: string;
  cta_label: string;                     // "Order Now", "View Listing", "Buy Ticket"
  cta_deeplink: string;                  // deep-link into relevant vertical screen

  // Delivery
  priority: "NORMAL" | "HIGH" | "URGENT";
  push_eligible: boolean;
  created_at: string;                    // ISO 8601
  expires_at: string;                    // ISO 8601

  // Personalisation
  social_context?: string;              // "Emeka and 2 others ordered here"
  personalization_weight: number;        // 0.0–1.0, used in Redis sorted set score

  // Merchant metadata
  merchant_id?: string;
  is_promoted: boolean;

  // Moderation
  status: "ACTIVE" | "EXPIRED" | "MODERATED_REMOVED";
}

enum FeedItemType {
  NEW_LISTING, PRICE_DROP, BACK_IN_STOCK,
  EVENT_ANNOUNCED, SELLING_FAST,
  FRIEND_ACTIVITY, TRENDING,
  SAFETY_ALERT, PLATFORM_UPDATE,
  PROMOTIONAL, PERSONAL_UPDATE,
  DISTRICT_DIGEST
}

enum SourceVertical {
  CITIEATS, CITIMARKET, CITIHOMES, CITILIVE,
  CITIMOVE, CITIPHARM, CITISCHOOLS,
  CITISERVICES, CITIPAY, PLATFORM, SAFETY
}
```

**Expiry TTL by item type:**

| Item Type | Default TTL |
|---|---|
| SAFETY_ALERT (URGENT) | 2–6 hours (or until resolved) |
| SELLING_FAST | Until sold out or event date |
| FLASH_DEAL | Offer end time |
| PRICE_DROP | Until price changes again |
| NEW_LISTING (property) | 30 days |
| NEW_LISTING (restaurant) | 7 days |
| FRIEND_ACTIVITY | 48 hours |
| TRENDING | 24 hours (recomputed daily) |
| PERSONAL_UPDATE (delivery) | Until delivered + 1 hour |
| DISTRICT_DIGEST | 7 days |

### 3.2 EventBus → FeedProcessor Pipeline

**Events emitted per vertical to BullMQ:**

```
CitiEats:
  restaurant.created        → NEW_LISTING (district)
  order.completed           → FRIEND_ACTIVITY (if social graph exists)
  dish.trending             → TRENDING (if order_count > threshold in 24h)
  promotion.created         → PROMOTIONAL (district)
  menu_item.created         → PERSONAL_UPDATE (users who ordered from this restaurant)

CitiMarket:
  shop.created              → NEW_LISTING (district)
  product.price_updated     → PRICE_DROP (if > 10% drop)
  product.restocked         → BACK_IN_STOCK (district + waitlist users)

CitiHomes:
  property.listed           → NEW_LISTING (district + saved-search users)
  property.price_updated    → PRICE_DROP (district + watchlist users)

CitiLive:
  event.created             → EVENT_ANNOUNCED (district)
  ticket.availability_low   → SELLING_FAST (when < 30% remaining)
  ticket.purchased          → FRIEND_ACTIVITY (social graph)

CitiMove:
  job.assigned              → PERSONAL_UPDATE (user only)
  district.demand_surge     → PLATFORM (district)
  district.activated        → PLATFORM_UPDATE (district)

CitiPharm:
  clinic.created            → NEW_LISTING (district)
  prescription.refill_due   → PERSONAL_UPDATE (user only)
  health_alert.issued       → SAFETY_ALERT (district or city-wide)

Safety (external ingestion):
  lastma.incident           → SAFETY_ALERT (URGENT, affected districts)
  ekedc.outage              → SAFETY_ALERT (HIGH, affected zones)
  nimet.flood_warning       → SAFETY_ALERT (URGENT, flood-prone districts)
```

**FeedProcessor decision logic:**

```
For each EventBus event received:
1. SHOULD_BE_FEED_ITEM?
   - Source entity active and verified (merchant must have approved status)
   - Crosses significance threshold (price drop > 10%; trending > 30 orders/24h in district)
   - Not a duplicate (check merchant cooldown key in Redis)
   - Merchant within daily rate limit (3 items/day Basic; 8/day Standard; unlimited Premium)

2. WHICH DISTRICTS?
   - Reverse-geocode source entity location (lat/lng) against district polygon layer
   - Hyperlocal items: 1 district; city-wide items: ALL districts
   - SAFETY_ALERT: affected_zone polygon intersected with all district polygons

3. EXPIRY TIME?
   - Assign TTL per table above; for promotions: min(merchant end time, default TTL)

4. PRIORITY?
   - URGENT: SAFETY_ALERT with active risk
   - HIGH: SELLING_FAST, PRICE_DROP (> 20%), PERSONAL_UPDATE (delivery)
   - NORMAL: everything else

5. FAN-OUT:
   - District-scoped items → write to district feed key in Redis (fan-out-on-write)
   - Personal items → write directly to user feed key in Redis
   - URGENT items → also enqueue push notification job immediately
```

**Anti-spam rate limiting:**

| Rule | Detail |
|---|---|
| Merchant daily limit | 3 (Basic), 8 (Standard), unlimited (Premium) organic items/day |
| Cooldown | Same merchant × same item_type: 4-hour cooldown minimum |
| System-generated events | No limit (price_drop, trending are not merchant-controlled) |
| Promoted item limit | Max 1 active promoted item per merchant per district at a time |
| Moderation trigger | ≥3 user "spam" reports → auto-remove + merchant flagged for review |

### 3.3 Real-Time Delivery Architecture

**Fan-out strategy:** **Fan-out-on-write (push model)** for normal district-scoped items. For a Lagos district like Lekki Phase 1 (~40,000–60,000 residents), fan-out-on-write provides near-instant feed freshness and a simple read path (just read the user's Redis sorted set). For URGENT SAFETY_ALERTs affecting a city-wide audience (500,000+), use fan-out-on-read: write once to a `safety:active` key; merge into user feed at read time.

**WebSocket delivery:**
1. FeedProcessor writes item to district BullMQ notification queue
2. WebSocket gateway (NestJS, using existing CityConnect WebSocket infrastructure) receives the job
3. Gateway publishes via Redis pub/sub to all WebSocket server instances handling that district's connections
4. Each server instance relays the item to connected clients in that district

Supports ~100,000 concurrent WebSocket connections on a Redis pub/sub cluster. For 500K+ concurrent connections, transition to Redis Cluster or managed service (Ably/Pusher) for the pub/sub layer.

**Push notifications (for users not in-app):**
- URGENT → immediate push within 30 seconds
- HIGH → push within 5 minutes, batched if multiple HIGH items pending
- NORMAL → digested into a scheduled daily push ("5 new things in your district today")
- Personal items (delivery tracking) → always immediate push regardless of priority

**Background refresh (user opens app after being offline):**
1. Client sends `last_seen_timestamp` to feed API
2. Feed API queries user's Redis sorted set for items with score > last_seen_timestamp
3. Returns paginated "catch-up" items sorted by (priority × timestamp), with expired items filtered

**Feed caching — Redis Sorted Set architecture:**

```
Key pattern:
  feed:user:{user_id}           → personal + personalised district items (fan-out-on-write)
  feed:district:{district_id}   → shared district feed (fan-out-on-read merge)
  feed:safety:active            → active safety alerts (city-wide, fan-out-on-read merge)

Score formula:
  score = base_timestamp + priority_boost + (personalization_weight × freshness_decay)

  priority_boost:  URGENT = +86400s, HIGH = +43200s, NORMAL = 0
  freshness_decay: score × e^(-λt) where λ = 0.1/hour (reduces older items' rank)

Feed read:
  ZUNIONSTORE user_merged_feed user_feed district_feed safety_feed
  → ZREVRANGE user_merged_feed 0 49 (top 50 items)
```

### 3.4 District Model

**What is a "district" in CitiFeed?** A named neighbourhood area, roughly equivalent to a ward or planning zone — smaller than an LGA. Lekki Phase 1 and Ajah are different districts even though both are in Eti-Osa LGA. Defined by a **GeoJSON polygon** stored in PostGIS, named by the locally-recognised neighbourhood name.

**Example Lagos districts:**

| District ID | Name | Approx. Residents | Profile |
|---|---|---|---|
| `lag-lk1` | Lekki Phase 1 | 40,000–60,000 | High-income, gated estates, Admiralty Way commercial spine |
| `lag-lk2` | Lekki Phase 2 | 30,000–50,000 | Mid-high income, Chevron adjacent |
| `lag-ajh` | Ajah/Sangotedo | 80,000–120,000 | Fast-growing, diverse income, young families |
| `lag-chv` | Chevron/Agungi | 25,000–40,000 | Oil workers, expats, dense estates |
| `lag-vi` | Victoria Island | 20,000 residents + 150,000 day workers | Business district |
| `lag-iko` | Ikoyi | 30,000–50,000 | Ultra-high income, diplomatic zones |
| `lag-yba` | Yaba | 150,000–200,000 | Tech hub, student population |
| `lag-sur` | Surulere | 250,000–300,000 | Dense, lower-middle income, market culture |
| `lag-ike` | Ikeja | 200,000+ | Commercial hub, GRA estates, airport corridor |

**District assignment:** Source entities (restaurants, properties, events) geocoded to their nearest district polygon at creation time.

**Multi-district users:** A user with home = Lekki Phase 1 and work = Victoria Island is subscribed to both district feeds. Merged feed computed by `ZUNIONSTORE` across both district keys + personal + safety keys. Users can also manually follow additional districts ("I'm looking for property in Ajah").

---

## 4. PERSONALISATION

### 4.1 Ranking Signals

| Signal | Weight | Implementation |
|---|---|---|
| District match (home/work) | High baseline | Subscription at district level |
| Active vertical history | High | 5+ CitiEats orders → upweight CitiEats items |
| Specific merchant history | High | Ordered from Restaurant X → menu updates always shown |
| Social graph | Medium-High | Friend activity shown if ≥2 friends share the action |
| Time of day | Medium | 11am–2pm: food items upweighted; Friday evening: events upweighted |
| Stated preferences | Medium | Onboarding interest selection persists as segment membership |
| Item recency | Medium | Freshness decay in Redis sorted set score |
| Engagement history | Medium | User tapped X's items 3× → X's items get personalization_weight boost |
| **Exploration budget** | Low (deliberate) | 10–20% "exploration" slot from user's non-engaged verticals |

### 4.2 Cold Start (New User)
New users receive a **district-default feed**: the most-engaged items in their registered district from the past 48 hours, ranked by aggregate engagement score (view + tap counts from other users).

Progressive personalisation triggers at behavioural milestones:
- First CitiEats order → food items upweighted
- First CitiLive ticket → events upweighted, social graph activated
- First CitiHomes save → property items activated

**Onboarding interest selection:** 3-screen micro-survey at registration ("What matters most in your area?" with vertical icons) seeds initial weights before any transaction.

### 4.3 Avoiding the Engagement Trap

Pure collaborative filtering creates filter bubbles. CitiFeed's structural discovery mechanisms:

1. **10% exploration slot:** 1–2 of every top 20 items drawn from user's non-engaged verticals (zero interaction in 30 days), ranked by overall district popularity
2. **"New in your area" pinned card:** Position 3 in feed always shows the most recent genuinely new entity (new restaurant, store, event venue) in user's district — editorial, not personalisation-filtered
3. **Social serendipity:** Friend activity from an untried vertical is always shown regardless of user's vertical preference weights — "Your friends ordered from a new Vietnamese restaurant" is a powerful cold-start signal

---

## 5. SAFETY AND MODERATION

### 5.1 Who Can Post to CitiFeed

CitiFeed is **platform-generated only at launch**. Content comes exclusively from:
1. Automated FeedProcessor consuming EventBus events from platform verticals
2. Verified safety alerts from official sources (LASTMA, EKEDC, NiMet, NEMA)
3. Promoted feed items from verified merchants via self-serve ads dashboard

No user-generated posts in V1. This is the critical distinction from Nextdoor and Facebook Groups — every CitiFeed item is backed by a platform transaction or verified event, making fake/spam content structurally impossible at generation.

*V2 consideration:* Verified community members (6+ months platform history, verified address) could submit safety/infrastructure alerts subject to human moderation review.

### 5.2 Safety Alert Sourcing and Verification

| Source Tier | Examples | Verification | Priority |
|---|---|---|---|
| Tier 1 (Official) | LASTMA @Ekolastma, EKEDC/IKEDC announcements, NiMet API, NEMA | Auto-ingested from verified channels | URGENT |
| Tier 2 (Institutional) | LUTH health advisories, LAMATA service alerts | Human review before publication | HIGH |
| Tier 3 (Community, V2 only) | Resident-submitted reports | 2-of-3 moderator votes to publish; "UNVERIFIED" badge | HIGH |

**LASTMA data source:** @Ekolastma social media + toll-free short code (in rollout, April 2026). CitiFeed monitors via social media scraper + NLP location classification → geocodes to district polygons.

**EKEDC/IKEDC data source:** Both companies publish planned outages on their websites and social media days in advance. Web scraper + social monitoring → NLP extraction of affected zones + time windows → district polygon matching → CitiFeed SAFETY_ALERT published 24+ hours before planned outage.

**NiMet/NEMA flooding data:** NiMet publishes seasonal rainfall predictions and acute flood alerts at nimet.gov.ng. CitiFeed ingests advisories and maps affected states/LGAs to district polygons. Districts annotated with `flood_risk_level` (HIGH/MEDIUM/LOW) to enable targeted delivery without broadcasting to non-affected areas.

**The generator economy flywheel (uniquely Lagos):** A power outage alert triggers downstream conversion: CitiMarket (generators, fuel, inverters), CitiServices (generator repair), CitiPharm (medication that requires refrigeration). This is a cross-vertical conversion path with no equivalent in Western super-app markets.

### 5.3 NDPR/NDPA Compliance for Personalisation

| Requirement | CitiFeed Implementation |
|---|---|
| Lawful basis | Explicit consent at onboarding + platform services contract |
| Transparency | "Why am I seeing this?" button on each feed item |
| Right to object | In-app "Personalisation Settings" screen; disable each signal category independently |
| Data minimisation | Raw clickstream aggregated and anonymised within 30 days |
| Retention limit | Personalisation signals older than 6 months reset to zero weight |
| Marketing consent | Promoted items require separate consent layer |
| Age filtering | Users under 18: nightlife/alcohol items filtered |
| NDPC registration | CityConnect must register as Data Controller of Major Importance before launch |
| Penalties | Up to ₦10M or 2% annual gross revenue for non-compliance |

---

## 6. MONETISATION

### 6.1 Promoted Feed Items

Merchants pay to boost organic CitiFeed items to a wider audience or achieve priority placement.

| Format | Mechanics | Suggested Pricing |
|---|---|---|
| District Boost | Item boosted to top 5 in district feed for 24 hours | ₦5,000–₦25,000/day (tiered by district size) |
| Priority Placement | Promoted item in position 1-3 of every user's feed, labelled "Sponsored" | ₦15,000–₦75,000/day |
| Extended Reach | Item extended to adjacent districts | ₦3,000/additional district/day |
| CPC (power merchants) | Pay per tap on CTA deeplink | ₦150–₦400 per click |

### 6.2 "Tonight in [District]" Daily Digest Push

Curated push notification sent at 5pm featuring 3–5 "tonight" events and entertainment options. Merchants pay to be included.

| Format | Pricing |
|---|---|
| Inclusion in digest push | ₦10,000–₦40,000/district/day |
| Exclusive headline position (top slot) | ₦75,000–₦200,000/district/day |

### 6.3 Trending Placement

The "Trending in [District] Today" card at the top of the district feed. Premium placement within this unit.

| Format | Pricing |
|---|---|
| Trending Featured Spot (1 item, top of trending card) | ₦20,000–₦100,000/day |
| Trending Category Sponsor | ₦50,000–₦200,000/day |

### 6.4 Verified Merchant Badge

| Tier | Monthly Fee | Badge |
|---|---|---|
| Verified Standard | ₦5,000/month | Blue tick |
| Verified Premium | ₦25,000/month | Gold tick + priority in organic ordering |
| Verified Enterprise | Custom | Gold tick + dedicated account manager + analytics |

### 6.5 District Intelligence Reports

| Report Type | Audience | Pricing |
|---|---|---|
| Monthly District Activity Report | Real estate developers, urban planners, brand researchers | ₦500,000–₦2M per report |
| Detty December Surge Report | Tourism boards, event promoters, hotel chains | ₦1M–₦5M |
| New Entrant Location Intelligence (which districts are underserved in which vertical?) | Franchise expansion teams, investors | ₦2M–₦10M |

---

## 7. CITIFEED AS SUPER-APP GLUE

### 7.1 Cross-Vertical Flywheel Effects

**CitiLive → CitiHomes + CitiMove (example):**
Feed item: "Burna Boy Live at Eko Hotel — December 21st" immediately triggers two additional feed items: (1) "Short-lets near Eko Hotel — only 12 remaining for Dec 21 weekend" (CitiHomes); (2) "CitiMove event rides: book early for December 21 — demand is high" (CitiMove). One CitiLive item drives transaction intent across two other verticals simultaneously.

**CitiHomes → CitiMove:**
New property listing generates: "Moving to Lekki Phase 1? CitiMove has 8 vetted van services for moving day." Deep-link goes to CitiMove moving category, pre-filled with destination address. Cross-vertical conversion in one tap.

**Friend activity → CitiEats repeat orders:**
"Chidi and Titi ordered from Yellow Chilli this week" — social proof-driven discovery for a restaurant the user hasn't tried. Social proof items consistently achieve 2–4× the CTR of non-social items in food delivery apps (Swiggy/Zomato data).

**CitiPharm health alert → purchase:**
"Malaria season begins" alert + "HealthPlus Pharmacy (0.3km) has ACTs in stock — packages from ₦4,500" creates a same-session conversion path from safety information to health commerce.

**CitiPoints → cross-vertical discovery:**
"1,850 CitiPoints expiring December 31 — worth ₦1,850 on any CitiConnect vertical" creates urgency and cross-vertical discovery. A user who earned points in CitiEats is now motivated to explore CitiLive tickets or CitiMarket products. Grab reports multi-vertical users have 3–4× higher LTV than single-vertical users — CitiPoints is the mechanism that creates multi-vertical users.

### 7.2 The Key Metric: Cross-Vertical Discovery Rate

**Cross-Vertical Discovery Rate (CVDR):** % of users who, within 30 days of engaging with a CitiFeed item for Vertical A, complete a first transaction in Vertical B.

A healthy CVDR > 15% confirms CitiFeed is functioning as the discovery engine for the super-app ecosystem. This metric proves the super-app is more than the sum of its parts.

---

## 8. WHAT MAKES CITIFEED SPECIFICALLY LAGOS-FIRST

### 8.1 The Detty December Activation

| Metric | 2024 Data |
|---|---|
| Lagos December visitors | 1.2 million (90% diaspora) |
| Lagos economy injection | $71.6M |
| Lagos State tourism/entertainment revenue | ₦111.5 billion |
| Top 15 nightclubs | ₦4.32 billion in December (₦360M/day average) |
| Short-let revenue | ₦21 billion (~6,000 reservations; avg ₦120,000/night) |
| Airbnb occupancy increase | +200% |
| Ride-hailing increase | +30–50% rides |

**CitiFeed Detty December mode (November 15 – January 5):**
- Dedicated "Detty December in [District]" pinned editorial card, updated daily
- CitiLive event items get elevated priority + "Detty December" badge
- CitiHomes short-let items get urgency framing ("X nights left before Christmas weekend")
- CitiEats surfaces Detty December-exclusive menus and pop-up restaurants
- Platform digest: "Your district this weekend: 12 events, 3 new restaurants, 47 short-lets still available"
- **Diaspora mode:** "New to Lagos?" card for users detected as first-time or returning-from-abroad, surfacing the most popular district items without requiring platform history

### 8.2 Estate and Gated Community Culture

Hundreds of thousands of Lagos's highest-spending residents live in private gated estates (VGC, Chevron Estate, Eleganza Gardens, Lekki County Homes, Crown Estate, etc.). The WhatsApp estate group is their current community channel — with all its noise and limitations.

**CitiFeed as digital estate noticeboard:**
- Estate management companies onboard as verified CitiServices providers
- Estate maintenance notices (planned generator servicing, water supply interruption, security advisory) posted as structured CitiFeed items
- Estate-scoped items targeted to district polygon sub-zones corresponding to specific estates
- Quieter, structured, verified — vs. WhatsApp group noise

### 8.3 District Geography That Maps to Lagos Reality

Lagos residents have extremely strong neighbourhood identity. "Lekki Phase 1" and "Ajah" are not interchangeable — they represent different income levels, commute times, social circles, and lifestyle patterns.

**District-specific CitiFeed content profiles:**

| District | Primary CitiFeed Themes |
|---|---|
| Ikoyi | Luxury property listings, private event invitations, premium CitiPharm |
| Victoria Island | Business lunch deals, co-working events, evening networking, LASTMA alerts |
| Lekki Phase 1 | Restaurant discovery, school enrolment, events, short-let demand |
| Chevron/Agungi | Expatriate-friendly services, international food, generator servicing |
| Ajah/Sangotedo | Affordable deals, new store openings, school alerts, flooding alerts |
| Yaba | Tech events, startup culture, affordable food, WAEC/JAMB alerts |
| Surulere | Market deals, traditional food, transit alerts |
| Ikeja | Business listings, airport proximity services, government district notices |

### 8.4 Naira Exchange Rate Alerts

The Naira declined ~70% against the USD in 2024. When the CBN rate moves > 3% in a single day:
- SAFETY_ALERT (HIGH) published city-wide: "The naira moved X% today. Prices on imported goods across CitiMarket may adjust. Current CBN rate: ₦[X]/$1."
- CitiMarket merchants given 24-hour notice to update prices before this alert goes live — preventing stale-price complaints

---

## 9. SUCCESS METRICS

### 9.1 Primary KPIs

| Metric | Definition | Year 1 Target | Year 2 Target |
|---|---|---|---|
| Feed DAU / Total DAU | % of daily active users who view the feed | 60% | 75% |
| Cross-Vertical Discovery Rate (CVDR) | % of CitiFeed engagers who try a new vertical within 30 days | 10% | 20% |
| Feed-driven transaction rate | % of CitiFeed views → transaction on any vertical within 24h | 2% | 4% |
| DAU/MAU — CitiFeed engagers | Daily/monthly ratio for regular CitiFeed users | 35% | 50% |
| DAU/MAU — non-CitiFeed users | Baseline comparison | ~15% | ~15% |
| Push notification CTR (hyperlocal) | Tap rate on district-segmented pushes | 5% | 8% |
| Safety alert push open rate | % of URGENT push recipients who open | 40% | 50% |
| Promoted item CTR | % of promoted impressions → CTA tap | 2% | 3% |

*Reference benchmarks: Swiggy/Zomato achieve 15–25% push open rates for highly relevant local content. Pushwoosh 2025 (600+ apps): food/e-commerce CTR averages 3.78% on Android; hyperlocal geotargeting achieves up to 15× improvement. Industry social apps achieve DAU/MAU of 50%+; e-commerce apps average 10–20%. CitiFeed's goal is to push CityConnect into the 40–50% range by making the feed a daily habit-forming touchpoint.*

### 9.2 Secondary KPIs

| Metric | Definition |
|---|---|
| District engagement score | (items viewed + taps + transactions) per resident per week; drives monetisation pricing |
| Feed freshness | Average age of top 10 items in a user's feed (target: < 4 hours for active districts) |
| Safety alert latency | Time from external event to CitiFeed item live (target: < 10 minutes for Tier 1 sources) |
| Feed-driven session length | Additional time-in-app for sessions including CitiFeed view (target: +40%) |
| Cold start conversion | % of new users (0–7 days) who complete first transaction via a CitiFeed-initiated flow |
| Detty December spike ratio | CitiFeed engagement and transaction volume December vs. September baseline (target: > 3×) |
| Merchant organic posting rate | % of verified merchants who generated ≥1 organic CitiFeed item in the past 30 days |

---

## 10. BUILD PRIORITIES

### MVP (Phase 1)
- EventBus integration: CitiEats and CitiLive events consumed by FeedProcessor
- Basic feed item types: NEW_LISTING, PRICE_DROP, EVENT_ANNOUNCED, PERSONAL_UPDATE (delivery)
- District polygon layer for Lagos (initial 9–12 districts)
- Redis Sorted Set feed store + WebSocket gateway for real-time delivery
- Push notification delivery for URGENT and HIGH priority items
- SAFETY_ALERT items: manual posting by CitiFeed ops team (LASTMA, EKEDC monitoring)
- Feed tab in consumer app: reverse-chronological with basic filtering
- Fan-out-on-write for district items; fan-out-on-read for SAFETY_ALERTs

### Phase 2
- Full EventBus integration: all verticals emitting feed events
- Personalisation engine: vertical history + social graph + time-of-day signals
- Promoted feed items self-serve dashboard for merchants
- "Tonight in [District]" scheduled digest push (5pm daily)
- Trending item computation (24h rolling window per district)
- FRIEND_ACTIVITY feed items (CitiConnect social graph integration)
- Cold-start onboarding interest selection (3-screen survey)
- Exploration budget (10% non-engaged verticals in feed)

### Phase 3
- Detty December seasonal activation mode
- District Intelligence Reports product (data sales)
- Naira FX alert integration (CBN rate feed monitoring)
- Estate/gated community sub-district targeting
- V2 safety alert community submissions (moderation queue)
- CitiFeed analytics dashboard for merchants (impression, CTR, conversion per item)
- District engagement scoring for monetisation pricing
