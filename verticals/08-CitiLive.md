# CitiLive — Events, Ticketing & Venue Management

**CityConnect Super-App Vertical #8**
**Scope:** Event discovery, ticket purchasing, event organiser tools, venue management, scanning/access control, full live event experience

---

## 1. MARKET CONTEXT

| Metric | Data |
|---|---|
| Nigeria event tickets market (2024) | $146.9M formal revenue (informal market substantially higher) |
| Music events segment | $21.1M (2024), CAGR 3.07% |
| Sports events segment | $99.97M (2024), CAGR 3.63% |
| Projected 2028 total | $169M |
| Nigeria entertainment & media sector growth | 11.2% in 2024; 7.2% CAGR to 2029 |
| Africa travel + entertainment market | $15B (2025) → $38B (2028) projected |
| Detty December economic injection into Nigeria | $220M+ (2024) |
| Detty December visitors to Lagos | 1.2 million (2024) |
| Lagos Detty December hotel occupancy (VI/Lekki) | Near 100% |
| Afrobeats global annual streams (2024) | 14+ billion (550% decade growth) |
| Sub-Saharan Africa recorded music revenue | $100M+ (first time, 2025) |
| Nigerian artist Spotify royalties | $37.5M (2024, 2x year prior) |
| US Afrobeats live show count growth | 400% YoY (Q1 2024, Live Nation) |

**The core problem:** The Nigerian events market runs on WhatsApp forwards, bank transfer screenshots, and manual door lists. There is no authoritative "what's on in Lagos this weekend" layer. Ticket fraud is rampant, organisers wait 5–7 days for payouts, and buyers have no refund protection when events are cancelled.

---

## 2. COMPETITOR LANDSCAPE

### 2.1 Global Platforms

#### Eventbrite
- 90 million monthly users across 180+ countries
- Fee structure:

| Fee Type | Rate |
|---|---|
| Service fee per ticket | 3.7% + $1.79 |
| Payment processing per order | 2.9% |
| Nigeria-specific (free plan) | 3.5% + ₦1,000 per ticket |
| Free events | No fees |

- Core features: unlimited event pages, multiple ticket types, promo codes, embeddable widget, mobile check-in app, real-time sales dashboard, waitlist, pre-event payout option
- **Gaps for Nigeria:** USD-centric; no USSD or mobile money; no WhatsApp integration; post-event payout is the default

#### Ticketmaster / Live Nation
- Processes 500M+ tickets annually; US DOJ antitrust lawsuit filed May 2024 (trial March 2026) for monopolising live entertainment
- Fees: ~12–14% service charge + £2.50 per-order fee (total ~£8.50–£9.50 on a £50 ticket)
- Key features: dynamic "Demand Surge" pricing, interactive seat maps, mobile-only QR delivery, Verified Fan presale
- **Organiser reality:** Large venues sign exclusive multi-year contracts — organisers have no fee negotiation power; settlement after events, no pre-event advance for independent promoters

#### Dice.fm (acquired by Fever, June 2025)
- Mobile-first, mid-market music venues (200–12,000 capacity)
- **Anti-touting architecture:** Tickets locked to buyer's smartphone; QR codes only appear in-app briefly before event; no PDF downloads; if attendee can't go, ticket returns to face-value waitlist; no secondary marketplace
- Algorithm-driven discovery via Spotify/Apple Music listening history
- Shows "which friends are attending" (social proof feed)
- Acquired by Fever for $122M Series-C; now part of "the largest independent live entertainment tech platform in the world"

#### Fever (post-DICE acquisition)
- Operating in 100+ cities; curated discovery + production of "Fever Originals" (Candlelight Concerts, immersive experiences)
- Co-produces events using proprietary demand data — identifies trending experiences before demand peaks
- Full-stack ticketing + marketing + analytics for partner event creators

#### Resident Advisor (RA)
- 6 million users across 192 countries; 2M+ events listed; electronic music specialist
- "RA Bumps" paid promotion; local scene ambassadors; automatic cross-promotion to SoundCloud/Spotify/Google Events
- Limited to electronic music; no operational presence in Africa

### 2.2 African / Nigerian Platforms

#### Nairabox
- Nigeria's first major digital ticketing platform (founded 2015); acquired by Wakanow (Africa's largest OTA) October 2025
- Breakthrough moment: Davido publicly credited Nairabox after his ₦500M-grossing "30 Billion Concert" (2017)
- Introduced barcode-based entry scanning that became the industry standard across African ticketing
- 13 commercial bank partnerships (USSD + ATM ticket purchases); Visa/Mastercard partnerships
- Features: QR/barcode digital tickets, cinema ticketing, Nairabox Food (300+ restaurants), Nairabox TV (live-stream events)
- Raised only $1.2M in 9 years — capital-efficient but limited distribution; Wakanow acquisition provides physical presence
- **New positioning:** Wakanow + Nairabox building a "lifestyle ecosystem" — flights + hotels + events + food + transport. The direct competitive threat to CitiLive in Nigeria.

#### Tix.Africa
- Founded 2019 (as "Festival Coins"); operates Nigeria, Ghana, South Africa, UK expansion in progress
- Fee structure: 5% standard; 3.5% + monthly sub for Pro plan; 0% for free events
- Features: self-service no-code event pages, QR-coded digital tickets, RFID wristband support (prototype), real-time analytics, multi-currency (Naira/Cedi), mobile check-in app
- Traction: ₦2B+ in ticket sales in Nigeria (2023); 150,000+ tickets H1 2024; 3,000+ organiser users
- Notable clients: NFL, Sterling Bank, Paystack, Afrochella
- **Best-positioned native platform** — but lacks CitiPay, CitiMove, and the super-app ecosystem that creates the real moat

#### Other Nigerian Platforms (2025 Landscape)

| Platform | Fee | Key Differentiator |
|---|---|---|
| Syticks | 3.5% | Events + cinema + bus transport; QR codes |
| Selar Tickets | 4% flat | 15-currency support; USSD payment |
| Show.ng | 4% + ₦85/order | Established organiser relationships |
| Demfati | Varies | WhatsApp chatbot ticket sales |
| Allevents.ng | 0.5–1% | Discovery-focused |

#### The Informal Stack (Still Dominant for Mid-Tier Events)
The typical Lagos event ticketing flow for a mid-tier event:
1. Promoter posts flyer on Instagram / WhatsApp Status
2. Interested buyer DMs: "How much and how do I pay?"
3. Promoter shares their bank account number
4. Buyer transfers and screenshots the debit alert
5. Screenshot sent to promoter via WhatsApp
6. Promoter manually adds name to a spreadsheet
7. At the door: bouncer checks names against the list

**Result:** No QR codes, no real-time tracking, no fraud protection, no guaranteed entry, no refund mechanism, no data. This is the market CitiLive replaces.

### 2.3 Venue Management Software (Global)

| Platform | Best For | Core Features |
|---|---|---|
| Tripleseat | Hotel ballrooms, restaurant private dining | Lead intake → contract → catering BEO → invoicing |
| EventPro | Mid-scale conference centres | Booking calendar, F&B module, equipment tracking |
| Ungerboeck/Momentus | Stadiums, convention centres | Multi-venue booking, space configuration, financial reporting |
| SpotMe | Corporate/conference | Mobile event app, hybrid streaming, networking matchmaking |

No Nigerian-built venue management platform of comparable quality exists.

---

## 3. PAIN POINTS — NIGERIAN MARKET REALITY

### 3.1 Event Discovery
- No central "what's on in Lagos" aggregator with reliable structured data
- Primary discovery: Instagram (18–35 demographic), WhatsApp groups/Status (peer-to-peer), Twitter/X (hype), outdoor advertising (billboards in VI/Lekki)
- Major events are missed by people outside specific social circles
- Diaspora buyers rely entirely on Instagram and WhatsApp forwards from friends

### 3.2 Ticket Fraud
- **Primary vector:** Fake flyers on Instagram → DM to WhatsApp → bank transfer requested → scammer disappears
- **Screenshot sharing:** A valid WhatsApp payment screenshot can be forwarded infinitely; without QR verification, multiple "buyers" use the same screenshot
- **PDF counterfeiting:** Without dynamic QR codes, emailed PDF tickets are duplicated freely
- **No legal recourse:** Nigerian law does not require event organisers to provide refunds; victims of ticket fraud have virtually no consumer protection
- Global benchmark: UK gig-goers lost £1.6M+ to ticket fraud in 2024 (47% YoY increase), with nearly half from social media — same pattern in Nigeria, under-documented

### 3.3 Payout Timing
- **Formal platforms:** Proceeds sit with the platform until settlement terms — a real working capital issue for promoters who have already paid artist fees and venue deposits
- **Paystack standard:** T+1 settlement; Paystack on Demand: same-day 70% payout at 1% fee (only for businesses with 4+ consecutive weeks of payouts)
- **Informal organisers:** Receive money immediately (bank transfer direct to personal account) — this is why informal ticketing persists despite zero consumer protection

### 3.4 Refunds When Events Are Cancelled
- Standard Nigerian events position: "No refunds, no exceptions"
- No escrow mechanism exists; if an organiser collects ₦50M in advance ticket sales and the event collapses, buyers have no guaranteed recourse
- Case reference: Afro Nation's planned 2023 Lagos debut was cancelled weeks after tickets sold; refund handling was left entirely to the promoter's discretion with no platform-level protection

### 3.5 Queue and Entry Chaos
- Standard at large Lagos events: security personnel with paper lists, mobile phones showing screenshots, or (at better-organised events) a single tablet with a scanning app
- "I fueled my car, faced traffic, and got stuck outside despite having a valid ticket" — recurring Lagos event complaint
- Multiple check-in points (GA / VIP / VVIP / tables) are rarely systematised
- Poor connectivity in VI/Lekki venues makes real-time server validation unreliable — offline-capable scanning is essential

### 3.6 Venue Booking Process
- Phone call or WhatsApp to venue events manager → manual availability check → informal quote on WhatsApp → bank transfer deposit
- No structured enquiry management; venues operate via personal relationships
- **The double-booking problem:** Without a booking calendar, venues accidentally double-book dates — a documented issue in Lagos event circles

---

## 4. THE DETTY DECEMBER PHENOMENON

### 4.1 Scale and Economics

| Metric | 2024 Data |
|---|---|
| Lagos December visitors | 1.2 million |
| Lagos economy injection | $71.6M |
| Nigeria total injection | $220M+ |
| % visitors from diaspora | ~90% |
| Top artist December earnings | $2–5M+ per artist |
| Lagos hotel occupancy (premium VI/Lekki) | Near 100% |

### 4.2 Ticket Price Ranges (Detty December 2024–2025)

| Category | Price (₦) | USD Equivalent |
|---|---|---|
| Budget alternatives | ₦5,000 | ~$3.50 |
| Mid-tier artists (Chike, BNXN, Fireboy) | ₦35,000–₦80,000 | $23–$53 |
| A-list standing (Asake, Davido) | ₦200,000–₦300,000 | $130–$200 |
| VIP table (bronze) | ₦2,000,000 | $1,330 |
| VIP table (gold/premium) | ₦5,000,000 | $3,330 |

Standing ticket prices increased 750–1,500% from 2019 to 2025. Nigeria minimum monthly wage is ₦70,000 — a single premium ticket costs 3–4 months minimum wage.

### 4.3 Key Lagos Venues

| Venue | Location | Capacity |
|---|---|---|
| Eko Convention Centre | Victoria Island | 3,000 dinner / 6,000 concert |
| Landmark Event Centre | Landmark Beach, VI | 2,000 theatre |
| Lagos Oriental Hotel | VI | ~1,500 |
| Balmoral Convention Centre (Federal Palace Hotel) | VI | ~2,000 |
| **Gap: No 10,000–20,000-capacity indoor arena** | — | Market opportunity |

### 4.4 Lagos vs. Accra as Entertainment Hub

| Factor | Lagos | Accra |
|---|---|---|
| Afrobeats scene | Global epicentre | Secondary hub |
| Festival brand | Flytime Fest, Livespot, Homecoming | AfroFuture (formerly Afrochella) |
| International access | Direct flights from US/UK/EU | Direct flights from US/UK/EU |
| Safety perception | Lagos friction for first-time international visitors | Perceived as more accessible |
| Outdoor capacity | Tafawa Balewa Square (50,000+) rarely used commercially | El-Wak Stadium (30,000) more accessible |

**Verdict:** Lagos wins on scale, star power, and spending volume. Accra wins on international festival brand. CitiLive can aggregate both.

---

## 5. CONSUMER FEATURES — BEST-IN-CLASS

### 5.1 Event Discovery
- **Personalised feed:** Events curated by past behaviour, music preferences (Spotify/Apple Music integration à la DICE), and genre/artist follows
- **City + neighbourhood filtering:** "Happening in Lagos tonight / this weekend" with precision to VI vs. Lekki vs. Yaba vs. Ikeja
- **Category filters:** Music (Afrobeats, Afro-pop, Afro-house, amapiano, gospel, jazz), Comedy, Club Night, Festival, Lifestyle, Sports, Art, Theatre, Corporate
- **Map view:** Events on a map; filter by distance — critical for Lagos where traffic makes distance highly relevant
- **"Happening Tonight" push notification:** Hyperlocal, time-sensitive — amplified by CitiFeed integration

### 5.2 Social Features
Social proof is the primary driver of event attendance in West African culture — people attend because their people are going.
- **"Who's Going":** See which CitiConnect friends have bought tickets or expressed interest — visible on the event page before purchase decision
- **Going / Interested signals:** Declaration without requiring ticket purchase (Facebook Events-style)
- **Invite friends:** One-tap WhatsApp/SMS share with deep link to event page
- **Group coordination:** "Your squad is going" — aggregate when 3+ connections are attending
- **Artist/organiser follow:** Push notification when followed organisers create new events or release tickets

### 5.3 Group Booking
- Buy tickets for multiple people in one transaction — enter friends' names/phone numbers
- Each friend receives their own QR-coded ticket via SMS/WhatsApp
- Optional group booking discount (configurable by organiser)
- "Notify friends I've booked for them" with CitiConnect social graph tagging

### 5.4 Ticket Wallet
- All purchased tickets stored in CitiLive wallet with **dynamic QR codes** (rotate every 60 seconds — screenshot-proof)
- Works fully offline (cached for poor-connectivity entry queues)
- Ticket transfer: send a ticket to a CitiConnect contact with identity verification trail
- Biometric or PIN authentication required to display ticket

### 5.5 WhatsApp Integration (Non-Negotiable for Nigeria)
- Event invite sharing via WhatsApp (pre-built formatted message + deep link)
- "Send as WhatsApp" for ticket purchase confirmation
- WhatsApp chatbot for ticket purchase — allows buyers without a full app installation to buy via conversation
- Post-purchase WhatsApp reminders 24hrs and 2hrs before event

### 5.6 Pre-Event Experience
- Live countdown on ticket in wallet
- **"Get to venue"** button — opens CitiMove with venue pre-filled as destination
- Dress code reminder (organiser-configured)
- Lineup push notification when confirmed
- Weather alert for outdoor events

### 5.7 During-Event Features
- **On-site ordering:** Order food/drinks to table from CitiEats partner vendor at venue (QR code on table)
- **Cloakroom token:** Digital token linked to CitiID — no paper ticket
- **Meet-up coordination:** Share real-time in-venue location with friends
- **CitiPay bar tab:** Linked to CitiID wristband (RFID) for cashless bar payments
- **Live running order:** Organiser-pushed programme visible in app

### 5.8 Post-Event
- Official event photos tagged to ticket
- Star rating + short review (visible on organiser profile)
- "I was there" branded share card for Instagram/WhatsApp Status
- Next event recommendations (AI-driven from attendance history)
- Downloadable receipt/invoice for corporate attendees

---

## 6. EVENT ORGANISER TOOLS

### 6.1 Ticket Setup

**Ticket Types**
- General Admission (GA), VIP, VVIP, Early Bird, Super Early Bird
- Table (configurable: 4-top, 6-top, 8-top, 10-top with visual floor plan)
- Press Pass, Sponsor Pass, Backstage Pass, Complimentary
- **Timed drops (Sneaker Drop model):** Ticket release at a specific date/time; countdown visible to fans; creates urgency

**Pricing Tools**
- Fixed pricing per tier
- **Dynamic/surge pricing (optional):** Price increases automatically as capacity fills — configurable thresholds (e.g., price rises 20% when 75% sold)
- Early bird with automatic tier sunset at a date or quantity
- Group discount rules (e.g., buy 5 GA, 6th is free)
- Promo codes: percentage or flat discount; single-use or multi-use; trackable
- **Bundling:** VIP ticket + event merchandise + drink package in one SKU

**Capacity Management**
- Per-tier capacity hard limits
- Automatic "Sold Out" badge with optional waitlist activation
- Face-value waitlist (DICE model): cancelled tickets re-released to waitlist queue
- Table inventory with visual floor plan: see booked vs. available tables

### 6.2 Sales and Distribution
- **Embeddable widget:** JavaScript snippet for event website, Instagram link-in-bio, Linktree
- **WhatsApp chatbot integration:** Buyers complete purchase through WhatsApp conversation
- **Box office mode:** Tablet/phone interface for at-door sales; **offline-capable** (syncs when connectivity restored)
- **Affiliate/promoter tracking links:** Unique URLs per promoter; commission per sale configurable (₦X/ticket or Y%); real-time dashboard
- **Comp ticket management:** Issue press, sponsor, artist-guest, upgrade comps with full audit trail
- **Multi-currency + mobile money:** Naira + USD + GBP + EUR + Ghana Cedi; OPay, PalmPay, bank transfer, USSD

### 6.3 Check-In and Access Control (CitiScan App)

**CitiScan App**
- iOS and Android app for event staff
- Scan dynamic QR codes from attendee's phone
- **Works fully offline** — pre-downloads full ticket list; syncs redemption when internet available
- Real-time validation: green (valid), red (already scanned / invalid / duplicate)
- Dynamic QR codes: rotating codes that cannot be screenshot-shared

**Multiple Check-In Zones**
- Assign scanner roles: GA entrance, VIP entrance, Backstage, Press Area
- Each zone sees only its relevant ticket types
- Real-time sync across all check-in stations when connected
- Performance benchmark: QR-powered systems reduce check-in time from 45 seconds to 7 seconds (84% improvement) — directly addresses Lagos queue chaos

**RFID / Wristband Integration**
- Print RFID wristbands pre-event with ticket data encoded
- Tap-to-enter at turnstile (no phone needed at door)
- Same wristband becomes CitiPay cashless wallet at on-site bars/food stalls
- 20–30% increase in per-attendee on-site spend (Tomorrowland benchmark: 30%)
- 2-second cashless transaction vs. 15–30 seconds for card payment

**Table Management (Nightclub Mode)**
- Visual floor plan with clickable table assignments
- Assign booked guests to specific tables
- Table host view: see who is assigned to their section
- Bottle service tracker: mark tables as served, flag for replacement

### 6.4 Real-Time Dashboard (Live During Event)
- Live counter: tickets scanned / total sold / remaining capacity
- Admission rate over time (graph showing entry flow by hour)
- Breakdown by ticket type: "245 GA in / 67 VIP in / 12 VVIP in"
- Pending (not yet scanned): "120 sold tickets not yet arrived"
- Alert threshold: "You've passed 80% capacity — activate overflow protocol"
- Revenue snapshot: total collected to date, by ticket type

### 6.5 Analytics and Reporting

**Sales Analytics**
- Revenue by ticket type and date; conversion rate (page views → purchases)
- Traffic source attribution: "65% of buyers came from Instagram, 20% WhatsApp link, 15% direct"
- Geographic heatmap: where buyers are coming from
- Sales velocity: daily/weekly ticket sales curve (enables restock decisions)

**Audience Analytics**
- Repeat buyer rate: "45% of attendees came to your last event"
- First-time vs. returning attendee split
- Age/gender breakdown from CitiID profile
- Top-spending ticket tier

**Check-in Analytics**
- Actual attendance vs. sold (no-show rate)
- Entry time distribution (peak entry hour for staffing decisions)
- No-show rate per ticket type (GA no-show is typically higher than VIP)

**Marketing Tools**
- Export attendee contact list for next event WhatsApp broadcast
- "People who attended this event also like" — cross-recommendation for next event
- Retargeting: follow up with users who viewed event page but didn't buy

### 6.6 Payouts and Financial Tools

**Event-Day Payout (CitiPay Advantage)**
- Organiser receives funds **on event day** — not 5–7 days later as with Eventbrite
- This is structurally only possible because CitiLive and CitiPay are the same platform
- Full revenue reconciliation report: total sales, CitiLive fees, net to organiser

**Pre-Event Cash Advance**
- Available to Pro/Enterprise organisers with verified track record
- Request up to 50% of projected revenue once 30% of tickets are sold
- Advance repaid from ticket proceeds at settlement; CitiLive charges 2% float fee
- Enables organisers to pay artist deposits and venue without waiting for ticket sales to mature

**Cancellation Escrow**
- All ticket proceeds held in CitiPay escrow until event check-in data confirms event took place
- If event cancelled: automatic refund to all ticket holders via original payment method within 48 hours
- **This is the single most differentiating feature in the Nigerian market** — no standalone platform offers this; it requires owning the payment infrastructure

---

## 7. VENUE MANAGEMENT TOOLS

### 7.1 Venue Profile (Public-Facing CitiLive Listing)
- Capacity (standing / theatre / banquet / cocktail)
- High-quality photo gallery + 360° tour
- Real-time availability calendar (public: "Available" / "Booked" / "Tentative Hold")
- Venue pricing guide
- Technical specifications: stage dimensions, PA, lighting rig, AV equipment
- Approved vendor list: caterers, AV companies, decorators, photographers with ratings
- Location with CitiMove transport integration

### 7.2 Enquiry and Booking Pipeline
- Structured enquiry form: event date, type, expected attendance, requirements
- Auto-response with availability check
- Quote generation: itemised (space hire + F&B minimum + equipment + staffing)
- Digital contract from approved templates; e-signature capture
- Deposit tracking: deposit paid → date formally held; balance invoice 30 days before event
- **Status pipeline:** Lead → Quoted → Confirmed → Deposit Received → Event Complete → Invoice Paid

### 7.3 Booking Calendar and Space Management
- Multi-space calendar: see all rooms simultaneously (main hall + terrace + breakout rooms)
- **Tentative holds:** Reserve date for prospective client — automatic release after X days if no deposit
- Layout configurations per booking: theatre / banquet / cocktail / exhibition per room
- Conflict prevention: system blocks double-booking and flags resource conflicts

### 7.4 Food and Beverage Management
- Menu builder: packages with per-person pricing
- BEO (Banquet Event Order): auto-generated F&B document from confirmed booking
- Dietary requirement tracking per attendee group
- CitiPay cashless bar integration: real-time spend per area
- F&B revenue reporting: total per event, average spend per head, best-performing items

### 7.5 Venue Analytics
- Revenue per booking; average contract value over time
- Busiest months; booking lead times
- Top event types by revenue (corporate vs. social vs. concerts)
- Repeat client tracking
- Utilisation rate: % of available slots filled

---

## 8. TICKETING FRAUD PREVENTION

### 8.1 Dynamic QR Architecture
1. Every ticket generates a unique ID stored in CitiLive database
2. QR code value rotates every 60 seconds
3. On scan, CitiScan app validates: "Has this ID been used in the last 60 seconds?"
4. First valid scan: green light, entry granted, ID marked used
5. Any subsequent scan of same code: red flag, entry denied
6. **Offline mode:** Scanner pre-downloads full valid ticket list; syncs redemption on reconnection — duplicate detection works without real-time internet

### 8.2 Screenshot Prevention (DICE Model)
- Tickets never delivered as PDF or image file
- QR code only displayed within the CitiLive app, with biometric/PIN authentication required
- Displayed code is live-rotating — static screenshot is invalid within 60 seconds
- No shareable ticket file format anywhere in the purchase flow

### 8.3 Fake Organiser Fraud Prevention
- CitiID BVN verification required for all event organisers before creating paid events
- **Escrow:** Organiser accesses proceeds only after event check-in data confirms event took place
- Pre-event advances only available to KYC-verified organisers with prior successful events on platform
- Consumer guarantee: automatic refund from escrow within 48 hours if event cancelled

### 8.4 NFT Tickets — Nigeria Assessment
**Verdict: Not viable for mainstream events in the near term**
- Blockchain wallet setup requires technical literacy unavailable to most Lagos event attendees
- Gas fees create unpredictable costs that scale poorly with ₦-denominated tickets
- However: Nigeria's blockchain funding grew to $18.86M in 2024 (from $1.57M); awareness growing
- **CitiLive position:** Skip for MVP; evaluate in 2027+ when wallet abstraction and L2 solutions mature. The fraud-prevention benefit of NFTs (provable ownership history) is achieved today with CitiLive's centralised ledger without the UX friction.

### 8.5 Chargeback Fraud Mitigation
- CitiLive ticket purchase creates an immutable transaction record tied to CitiID
- Check-in scan data proves attendance
- Both pieces of evidence submitted to bank in chargeback dispute automatically

---

## 9. SUPER-APP ADVANTAGES (CitiLive-Specific)

### 9.1 CitiPay — The Trust Infrastructure
- **One-tap purchase:** No card re-entry; CitiPay wallet pre-loaded — frictionless checkout
- **Event-day organiser payout:** Funds released same day event occurs. No standalone ticketing platform can offer this — it requires owning the payment rail. "Get paid on event day, not 7 days later" is a genuinely differentiating message.
- **Cancellation escrow:** Automatic refund from CitiPay escrow — builds consumer trust that no third-party platform can match
- **Pre-event advance:** CitiPay floats advance to organiser based on ticket sales trajectory; generates float revenue for CityConnect; impossible without payment ownership
- **RFID cashless bar:** CitiID wristband linked to CitiPay wallet for tap-to-pay at on-site vendors — Tix.Africa has prototype RFID support, but without CitiPay the cashless loop is incomplete

### 9.2 CitiMove Integration
- **Ride-to-event:** "Book your ride" button on event page — one tap opens CitiMove with venue address pre-filled
- **Group ride coordination:** Friends attending the same event coordinate a shared ride — "Your friends are taking a CitiMove to Landmark — join their ride"
- **Event surge transparency:** CitiLive warns attendees about expected CitiMove surge on event night; organiser can negotiate flat rate for attendees
- **Park and ride:** For events with limited parking, CitiLive shows CitiMove pickup points nearby

### 9.3 CitiEats Integration
- **On-site F&B ordering:** If a CitiEats restaurant operates a concession at the event, attendees order from the CitiLive app (QR on table) — eliminates bar queues
- **Pre-event dining:** "Eat near the venue before the event" — link to nearby CitiEats options; earns CitiPoints on both platforms
- **Organiser F&B bundle:** "VIP ticket + dinner for 2 at venue restaurant" — configurable by organiser as a premium package

### 9.4 CitiHomes Integration
- **Event-driven short-let pricing signal:** A sold-out concert at Landmark Beach creates a demand spike → CitiHomes hosts in Lekki/VI receive "High demand alert" and can price accordingly
- **Detty December bundle:** "Coming home for December? Buy your Flytime Fest ticket and book your Lekki apartment in one flow" — super-app bundle impossible on any standalone platform
- **Intimate venue discovery:** CitiHomes listings include private event spaces (large houses, rooftop terraces) bookable as intimate event venues

### 9.5 CitiPoints (Loyalty)
- Earn CitiPoints for every ticket purchased — redeemable across the entire super-app
- Bonus points for early-bird purchases (first 10% of tickets = 3x points — drives sales velocity for organisers)
- Exclusive pre-sale windows for CitiPoints tier members
- **Streak rewards:** Attend 5 events in a season, unlock VVIP upgrade offer
- Points earned at the CitiPay bar (via RFID) feed back into the same loyalty pool

### 9.6 CitiFeed Integration
- **Hyperlocal "tonight" card:** "Event near you in 3 hours — 14 friends are going" surfaced directly in home feed
- **Post-event social proof:** "500 people attended Asake Live last night — see reviews" — drives next-event discovery
- **Organiser feed presence:** Verified organisers post lineup reveals, ticket drops — boosted to followers' feeds
- **"New event near you"** district-level alerts for saved artists and categories

### 9.7 CitiID and Social Graph
- Every user who completed KYC for any CitiConnect vertical is pre-verified for CitiLive event purchases — zero re-KYC
- **CitiID wristband:** At RFID events, the wristband IS the identity — entry, payments, cloakroom all on one band
- **Age verification at purchase:** For 18+ events, CitiID eliminates door-level ID document checking
- **Social graph:** "Discover via friends" — see which CitiConnect contacts are attending; strongest discovery signal in West African social culture. "You and 8 friends attended Flytime Fest 2024 together" — social memory layer

---

## 10. REVENUE MODEL

### 10.1 Ticketing Fee Structure

**Competitive Benchmarks**

| Platform | Fee Structure |
|---|---|
| Eventbrite Nigeria | 3.5% + ₦1,000 per ticket |
| Tix.Africa Standard | 5% per ticket |
| Tix.Africa Pro | 3.5% + monthly subscription |
| Selar | 4% |
| Syticks | 3.5% |
| Nairabox | Not publicly disclosed |
| Ticketmaster (UK) | ~13.5% to buyer |

**CitiLive Recommended Fee Structure**

| Ticket Value | Platform Fee | Note |
|---|---|---|
| Free events | ₦0 | Always free to list |
| ₦1 – ₦5,000 | 3% + ₦150 | Small events; competitive with Syticks |
| ₦5,001 – ₦50,000 | 4% | Mid-tier; competitive with Selar |
| ₦50,001+ | 5% | Premium events; still below Eventbrite global |
| Box office (at-door) | 2% | Lower to encourage door adoption; drives CitiPay wallet usage |
| Organiser can pass fees to buyer | Optional | Mirrors industry standard |

### 10.2 Organiser Subscription Tiers

| Tier | Monthly Fee | Key Features |
|---|---|---|
| Starter | ₦0 | Up to 5 events/month; standard payout; basic analytics |
| Growth | ₦15,000 | Reduced fee (3.5%); 10 events/month; WhatsApp marketing; CitiScan app |
| Pro | ₦50,000 | Reduced fee (3%); unlimited events; affiliate tracking; seating charts; RFID; priority payout; pre-event advance access |
| Enterprise | Custom | White-label; dedicated account manager; API access; custom analytics |

### 10.3 Featured Event Placement
- Homepage carousel slot: **₦50,000–₦200,000/week**
- CitiFeed "Sponsored Event" card: **₦5,000–₦20,000/day**
- Category page top placement: **₦30,000–₦100,000/week**
- "Tonight in Lagos" push notification inclusion: **₦25,000 per send** (all Lagos-area users)

### 10.4 Pre-Event Cash Advances (Float Revenue)
- Advance up to 50% of projected revenue when 30%+ of tickets sold
- Float fee: **2% of advance amount**
- Example: ₦10M in tickets sold; organiser requests ₦5M advance; CitiLive earns ₦100,000 on that transaction
- At scale across hundreds of Detty December events: significant float revenue

### 10.5 On-Site CitiPay Revenue Share
- 0.5–1% revenue share on all CitiPay cashless bar/F&B transactions processed at events
- CitiLive creates the demand (tickets) + provides the payment infrastructure (CitiPay RFID) + earns on the full spend cycle

### 10.6 Ticket Insurance
- Optional add-on at checkout: "Event Cancellation Protection" — ₦500–₦2,000 per ticket
- Underwritten by partner insurer; CitiLive earns 15–20% distribution commission
- Covers: event cancellation, personal illness preventing attendance
- **Why it converts:** The trust deficit around Nigerian event cancellations means meaningful take rate
- Estimate: 10–15% take rate at ₦1,000 average = substantial revenue at scale

### 10.7 Venue Listing Subscription

| Tier | Annual Fee | Features |
|---|---|---|
| Basic | ₦120,000/year | Venue profile, availability calendar, enquiry form |
| Premium | ₦360,000/year | All above + featured in venue search + booking management + analytics |
| Enterprise | ₦1,200,000/year | All above + CitiLive venue partner badge + organiser event flow integration + F&B management + multi-space management |

### 10.8 Merchandise Fulfilment
- Organisers list official event merchandise on CitiLive event page
- Pre-order before event; collect at venue or deliver via CitiMove
- CitiLive charges **5–8% fulfilment fee** on merchandise sales
- Enables artists without e-commerce infrastructure to run merch drops seamlessly

### 10.9 B2B Revenue Stack Priority

| Revenue Stream | Priority |
|---|---|
| Ticketing fee (% per ticket) | P0 — core |
| Organiser subscription (SaaS) | P0 — core |
| CitiPay cashless on-site (RFID bar) | P1 — super-app advantage |
| Featured placement / ads | P1 |
| Pre-event advances (float) | P1 |
| Ticket insurance | P2 |
| Venue subscription | P2 |
| Merchandise fulfilment | P3 |
| Hospitality packages (CitiHomes tie-in) | P3 |

---

## 11. BUILD PRIORITIES (MVP vs POST-MVP)

### MVP (Phase 1)
- Event creation with multiple ticket types, capacity limits, promo codes
- Dynamic QR code ticket wallet (screenshot-proof, offline-capable)
- CitiScan check-in app (offline-capable, multiple zones)
- WhatsApp sharing and chatbot ticket purchase
- CitiPay one-tap checkout + CitiPay escrow on cancellation
- Event-day organiser payout (CitiPay advantage)
- Basic organiser analytics (sales by type, check-in rate)
- "Who's Going" social feature (CitiConnect social graph)
- Venue profile listing with availability calendar
- Box office mode (at-door tablet sales)

### Post-MVP (Phase 2+)
- RFID/wristband integration for cashless on-site experience
- Pre-event cash advance product
- Dynamic/surge pricing engine
- Seating chart builder for assigned-seating venues
- Table management module (nightclub mode)
- CitiEats on-site ordering integration
- Timed ticket drops (sneaker drop model)
- Affiliate/promoter tracking links
- Full venue booking management (enquiry → BEO → contract → invoice)
- Ticket insurance product
- Merchandise fulfilment integration
- Streaming rights / PPV for digital audiences

---

## 12. KEY PRODUCT CONCLUSIONS

1. **The biggest gap is trust, not technology.** Buyers have been burned by fake events, screenshot scams, and no-refund cancellations. CitiPay escrow — proceeds held until event confirmation — is the single most defensible feature in the Nigerian market. No standalone platform can offer this without owning the payment rail.

2. **Offline-first is non-negotiable.** The CitiScan check-in app must work without internet. Any platform that fails at the gate of a 5,000-person event in VI with poor connectivity will never recover its reputation.

3. **WhatsApp is the distribution channel, not the competitor.** Build WhatsApp ticket purchase, invite sharing, and reminders natively. Don't fight the behaviour — amplify it with dynamic QR security on top.

4. **Detty December is the beachhead.** The December season generates outsized revenue, creates brand awareness among the highest-value (diaspora, USD-spending) segment, and brings every major Lagos promoter to the table. Win December 2026 and the year-round market follows.

5. **VIP table management is an underserved gap.** The table-service model is how premium Lagos nightclub events actually make money, yet no existing platform has a proper table pre-sale + floor plan + bottle service management module. This is a direct revenue unlock for organisers.

6. **Organiser payout timing is the clearest competitive message.** "Get paid on event day, not 7 days later" is a factually differentiating claim that no third-party ticketing platform can ever match.

7. **The discovery layer is wide open.** There is no authoritative "what's on in Lagos" aggregator with real-time structured data. CitiLive + CitiFeed = Lagos's event OS if built with the hyperlocal district-level intelligence that standalone portals can't replicate.

---

## 13. KEY DATA SUMMARY

| Metric | Data |
|---|---|
| Nigeria formal event tickets market (2024) | $146.9M |
| Detty December Nigeria economic injection | $220M+ |
| Lagos December visitors | 1.2 million (90% diaspora) |
| A-list artist December earnings | $2–5M+ per artist |
| Standing ticket price increase 2019–2025 | 750–1,500% |
| Afrobeats annual global streams (2024) | 14+ billion |
| Nigerian artist Spotify royalties (2024) | $37.5M (2x year prior) |
| Burna Boy O2 Arena (single night) | $10M |
| Nairabox ticket sales inception | 13 bank partnerships; acquired by Wakanow 2025 |
| Tix.Africa ticket sales (Nigeria, 2023) | ₦2B+ |
| Tix.Africa H1 2024 tickets | 150,000+ |
| QR-powered check-in speed improvement | 45s → 7s per attendee (84% faster) |
| Nigeria blockchain funding (2024) | $18.86M (vs. $1.57M prior year) |
| Africa travel + entertainment (2028 projected) | $38B |
