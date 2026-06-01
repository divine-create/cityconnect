# CitiEats — Restaurant & Food Ordering Vertical

> Restaurants, food vendors, cafes, fast food, bukka joints, ghost kitchens.
> Every food business in a city, in one place — with a full management stack
> built for the operator, not just an order router bolted on.

---

## The Gap We Fill

Most food delivery apps are order routers. They take an order, pass it to the
restaurant, and hope for the best. The restaurant still manages its kitchen on
paper, its inventory in spreadsheets, its reservations on WhatsApp, and its
finances across 4 different payout dashboards.

CitiEats is both a consumer ordering app and a complete restaurant operating system.
One product that replaces the POS, KDS, reservation system, inventory tracker,
staff scheduler, and multi-channel payout dashboard — all on a smartphone,
zero hardware required.

---

## Competitors Studied

| Type | Platforms |
|---|---|
| Consumer ordering | Uber Eats, DoorDash, Glovo, Chowdeck, Bolt Food |
| Restaurant management | Toast POS, Square for Restaurants, Lightspeed, Otter, OpenTable, SevenRooms |

### Key Findings
- **Chowdeck** is the most direct competitor in West Africa — profitable, 1.5M users,
  20K+ riders, expanding to quick commerce. Weakness: minimal merchant tools, no
  loyalty subscriptions, no super-app cross-vertical advantage.
- **Uber Eats** has global reach but poor local fit for informal African markets.
  No merchant management beyond order routing.
- **Toast POS** is the gold standard for restaurant management but US-only, hardware-
  dependent, and priced in dollars. Completely inaccessible to small Lagos operators.
- **OpenTable / SevenRooms** do not operate in West Africa. Reservations in Lagos
  are managed entirely via WhatsApp — a completely undigitised layer.
- **No platform** combines delivery ordering + full restaurant management + cross-
  vertical super-app benefits. That is CitiEats' unique position.

---

## Consumer Features

### Discovery
- AI-personalised home feed — reranked by time of day, weather, past order history,
  trending in district
- Contextual suggestions — "It's lunchtime in your area, trending: jollof rice"
- Local food creator content — short video reviews embedded in discovery feed,
  shareable to WhatsApp
- "Open now" / "Fastest delivery" / "Top rated" / "New on CitiEats" quick filters
- Cuisine filters — Nigerian, Chinese, Continental, Fast Food, Street Food, etc.
- Dietary and attribute filters — halal certified, vegetarian, vegan, spice level
  (mild / medium / pepper soup hot), street food vs restaurant
- Price range filter and minimum order threshold filter
- Map-based restaurant discovery — browse by neighbourhood
- Collections curated by city operator — "Best Pepper Soup in Yaba",
  "Lunch Under ₦2,000", "Late Night Spots", "Top Rated This Week"
- "People in your area also order" neighbourhood-level social signals
- Follow a restaurant — get notified of new menu items and promotions
- Search by restaurant name, dish name, or cuisine type
- Zero-results smart suggestions — "Did you mean suya?"

### Menu Browsing
- High-quality photo per menu item 
- Short video preview per item (optional)
- Items grouped by category with drag-to-reorder for operators
- Real-time stock — item disappears or shows "unavailable" instantly
  when restaurant 86s it from their dashboard
- Popular items and "People also order" suggestions per restaurant
- Nutritional info and allergen labels per item
- Global dietary profile — set "I'm halal" or "No nuts" once,
  warnings auto-surface across all menus
- Combo and bundle suggestions at add-to-cart moment
- "Staff Pick" and "Most Ordered" badges per item

### Ordering
- Cart persists across sessions and devices
- Customisation per item — extras, remove ingredients, spice level,
  cooking preference (multi-level modifier tree)
- Special instructions per item and per order
- Group ordering — share a cart link, friends add their own items
  from any device, one person pays or costs split
- Pre-schedule — "Order now, deliver at 12:30 PM tomorrow"
- Reorder in one tap from history
- Minimum order progress bar — "Add ₦500 more for free delivery"
- Suggested add-ons to meet minimum
- Tip the rider — configurable fixed or percentage amount
- Table QR ordering — scan QR at restaurant table, order and pay
  without calling a waiter (dine-in mode)

### Checkout
- CityPay wallet (instant, no OTP)
- Card payment
- Bank transfer
- USSD payment
- Cash on delivery (operationally managed — not just a policy)
- Saved delivery addresses with nicknames (Home, Work, Other)
  and per-address notes ("Gate code: 1234, ring left bell")
- GPS auto-detect address
- Transparent fee breakdown before confirming — delivery fee,
  service fee, any surge — no hidden fees at the last step
- Promo code and referral credit application
- Cross-vertical CityConnect loyalty points applied at checkout

### Delivery & Tracking
- Real-time rider GPS on interactive map
- Live order status timeline:
  Order placed → Confirmed by restaurant → Preparing → Ready →
  Rider picking up → On the way → Arriving → Delivered
- ETA recalculated in real time based on traffic
- Kitchen status — "Your order is being prepared, ready in ~12 min"
- Push notification at every status change
- "Your order arrives in 5 minutes" heads-up notification
- In-app masked call or chat with rider (no phone number shared)
- In-app message to restaurant (modifier change, access instructions)
- Delivery options — Meet at door / Leave at door / Call on arrival
- Contactless delivery — photo taken at door as proof
- Shareable live tracking link — recipient tracks without the app

### Post-Order
- Two-tap rating prompt within 30 seconds of delivery
  (food quality + delivery experience rated separately)
- Photo review submission per dish
- One-tap issue report — wrong item / missing item / cold food /
  late delivery — each with its own automated resolution path
  (refund to wallet / voucher / re-delivery)
- Issues resolved in under 60 seconds via automated decisioning
  without requiring a human agent
- Digital receipt with itemised breakdown
- Reorder from history (full order including modifiers restored)
- Add restaurant to favourites
- WhatsApp share — "I just ordered from X, you should try it" with link

### Loyalty & Retention
- CityConnect-wide loyalty points — earned on CitiEats orders,
  redeemable across all verticals (CitiMarket, CitiLive, CitiHomes, etc.)
- Tiered membership — Silver → Gold → Platinum based on cumulative spend
  across the super-app. Benefits: free delivery, priority support,
  exclusive restaurant access, free items
- CitiEats subscription — flat monthly fee for ₦0 delivery across
  all partner restaurants above a minimum order
- Restaurant-specific loyalty stamps — 10 orders = 1 free item,
  managed by CitiEats on the restaurant's behalf
- Streak rewards — order 3 days in a row, unlock a bonus
- Birthday reward — free item or discount from a favourite restaurant
- Milestone rewards — "You've ordered 50 meals on CitiEats"
- Push / SMS re-engagement campaigns — personalised, time-triggered
  ("You haven't ordered in 14 days — here's 15% off your next order")

---

## Restaurant Management Features

### Onboarding
- Register via smartphone — no hardware purchase required
- Menu builder in app — create categories, add items, upload photos
  — fully operational in under 30 minutes
- 
- City operator review and approval (or auto-approve for low-risk categories)
- Multi-branch support — one account, multiple locations, unified dashboard

### Order Management (the POS replacement)
- Real-time order dashboard — tablet-optimised, mobile-capable
- Audio and visual alert on every new order
- Accept or reject incoming order with one tap (rejection requires reason)
- Prep time setting — adjust dynamically when busy ("currently 35 min")
- Pause new orders when overwhelmed — pause button with auto-resume timer
- Order source tagging — CitiEats app / table QR / manual entry /
  WhatsApp (for orders taken via WhatsApp, manually keyed in)
- Multi-channel order aggregation — orders from CitiEats app, table QR,
  and manually entered WhatsApp orders all in one queue
- Order handoff to CitiMove — auto-dispatch or manual trigger
- Returns and refund handling with reason tracking

### Kitchen Display System (KDS)
- Station routing — one order split across multiple kitchen screens:
  Grill, Bar, Cold Prep, each sees only its items
- Course timing and fire sequencing — starters fired on seating,
  mains auto-fired 15 minutes later
- Colour-coded urgency — yellow at 8 min, red at 12 min
- Allergen auto-highlight — modifier "no peanuts" displayed as
  a red banner, not buried in text
- Batch cooking consolidation — identical items across multiple
  tickets grouped into a single batch list
- 86 from KDS — mark item unavailable, propagates to consumer
  app and all active menus instantly
- Works on any Android tablet — no proprietary hardware required

### Table Management & Reservations
- Digital floor plan — interactive layout of every table
- Table status colour codes: available / reserved / seated /
  needs clearing / closed
- Multi-area view — indoor, outdoor terrace, private dining, bar
  all in a single view
- Table turn time tracking — automatic timing from seated to cleared,
  alert when table exceeds expected dwell time
- Walk-in digital waitlist — add walk-ins to queue,
  WhatsApp notification when table is ready ("Reply Y to confirm")
- Reservations — in-app booking from consumer side,
  confirmed by restaurant or auto-confirmed within a time window
- WhatsApp confirmation integration — reservation confirmation
  and reminder sent via WhatsApp (primary channel in West Africa)
- USSD booking fallback — book a table via USSD for customers
  without smartphones (feature-phone compatible)
- Covers-based capacity — set capacity by covers, not just tables
- Reservation links embeddable in restaurant's Instagram bio

### Menu Management
- Single source of truth — one menu synced to CitiEats ordering app,
  table QR ordering, and the restaurant's own website (if connected)
- Item availability scheduling — items enabled/disabled automatically
  by time of day (breakfast items, lunch specials, late-night menu)
- Modifier group management — edit a modifier group once,
  applies to all linked items automatically
- Seasonal items with auto-removal date
- Menu photo management — quality enforcement on upload
- Bundle and combo builder
- Happy hour pricing — time-based price rules per item
- Menu A/B testing — test item names, descriptions, photo angles
  with a subset of users; see which converts better
- Virtual brand support — one kitchen, multiple menu brands
  on CitiEats (ghost kitchen model)

### Inventory & Recipe Costing
- Recipe builder — link each menu item to its ingredient quantities
- Plate cost auto-calculated from current ingredient prices
- Auto-update plate cost when supplier prices change
- Food cost percentage dashboard — real-time vs. target (28–35% industry norm)
- Waste logging — staff log spoilage, system tracks trends by item and day
- Low stock alerts per ingredient
- Supplier price tracking — flag unusual price spikes
- Purchase order generation — reorder from supplier when PAR level hit

### Staff Management
- Shift scheduling with projected labour cost alongside projected revenue
- Overtime alerts before schedule is published
- Clock-in / clock-out from the order dashboard — no separate hardware
- Role-based permissions — Server, Bartender, Kitchen, Manager, Owner
- Tip pooling and automatic distribution by role and hours worked
- In-app staff messaging — replaces WhatsApp for operational comms
- Performance metrics — items per cover, upsell rate per server,
  table turn time per section

### Analytics & Business Intelligence
- Revenue by hour, day, week — heatmap and chart views
- Revenue by menu category, by item, by channel (dine-in / delivery / pickup)
- Food cost variance (actual vs. theoretical)
- Labour cost percentage vs. revenue
- Top items by revenue, by profit margin, and by order volume
- Delivery platform comparison — revenue per channel after fees
- Customer retention — repeat vs. new customers per week
- Review sentiment dashboard — all ratings and reviews in one feed,
  reply from within dashboard
- Promotions performance — which promo drove best ROI
- Peak hours forecast — demand prediction by day and hour
- Competitor benchmarking (phase 2) — compare average order value
  to similar restaurants in the same district

### Financial Reconciliation
- Unified payout dashboard — CitiEats delivery, table QR, manually
  entered WhatsApp orders all reconciled in one view
- Platform fee breakdown — gross sales, CitiEats commission, net payout
- CityPay instant settlement (T+0 within ecosystem)
  vs. standard bank settlement (T+2)
- Refund and chargeback tracking
- Promo subsidy accounting — when CitiEats funds a promotion,
  the restaurant sees both the gross and the platform subsidy
- Payout schedule — daily or weekly, configurable
- Statement download (PDF / CSV)
- VAT-compliant reporting — FIRS-ready tax breakdown per period

### Marketing Tools
- Self-serve promotions — percentage off, fixed discount, BOGO,
  free item with minimum order — created and managed by restaurant
- Happy hour deal scheduling
- Loyalty stamp card — restaurant configures rewards,
  CitiEats manages the tracking and redemption
- Virtual brand creation — launch a second brand from the same kitchen
  with a distinct name, logo, and menu on CitiEats
- Automated push and SMS campaigns — re-engage lapsed customers,
  birthday rewards, milestone messages
- Review management — respond to reviews from within dashboard
- Restaurant spotlight — pay for featured placement in city feed,
  discovery collections, and search results

---

## CitiEats Unique Advantages (Super-App Edge)

| Advantage | Why no standalone app can replicate it |
|---|---|
| Cross-vertical loyalty | Points earned on food redeemable on events, housing, retail — no food-only app can offer this |
| CityPay instant settlement | T+0 settlement within ecosystem vs. T+2 via Paystack for standalone operators |
| Shared CitiMove rider pool | Riders not idle between food orders — fill gaps with general delivery, reducing cost per delivery |
| Cross-vertical context | "You have a CitiLive event at 8pm — book a dinner nearby?" Not possible for a standalone food app |
| Unified city data | District-level demand data from all verticals informs restaurant demand forecasting |
| Zero-hardware POS | Onboards informal vendors (bukka, suya spot, mama-put) who cannot afford or justify hardware |
| WhatsApp-native UX | Reservations confirmed, tracking shared, and driver contact done via WhatsApp — primary channel in West Africa |
| Multi-channel reconciliation | Chowdeck + CitiEats + WhatsApp orders reconciled in one dashboard — completely unsolved for small operators today |

---

## What CitiEats Replaces (for a restaurant)

| Tool currently used | CitiEats replacement |
|---|---|
| Paper tickets / verbal kitchen comms | KDS on Android tablet |
| WhatsApp for reservations | Table management + WhatsApp confirmation integration |
| Spreadsheet for inventory | Recipe costing + stock tracking |
| WhatsApp for staff scheduling | Shift scheduler with labour cost forecast |
| Manual bank statement reconciliation | Unified payout dashboard with instant settlement |
| Chowdeck / Uber Eats only | CitiEats ordering + delivery via CitiMove |
| Instagram DMs for promotions | Built-in marketing and push campaign tools |

---

## Revenue Model

| Source | Structure |
|---|---|
| Delivery commission | % of order value (configurable per city, typically 15–25%) |
| Table QR service fee | Flat % per dine-in transaction |
| Featured placement | CPM or flat monthly fee for promoted positions |
| Subscription (CitiPro) | Monthly fee for premium merchant features (advanced analytics, virtual brands, unlimited promos) |
| Virtual brand fee | % commission or flat monthly fee per virtual brand |

---

*Research sources: Uber Eats, DoorDash, Glovo, Chowdeck, Bolt Food (consumer),
Toast POS, Square, Lightspeed, Otter, OpenTable, SevenRooms (management).
Market data: Moniepoint Informal Economy Report 2025, TechCabal, Nairametrics.*

*Last updated: 2026-05-29*
