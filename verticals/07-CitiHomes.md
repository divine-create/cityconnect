# CitiHomes — Property Rentals, Sales & Management

**CityConnect Super-App Vertical #7**
**Scope:** Property rentals, property sales listings, short-let apartments, landlord/property-manager tools, tenant experience

---

## 1. MARKET CONTEXT

| Metric | Data |
|---|---|
| Nigeria housing deficit | 22–28 million units |
| Lagos housing deficit | 3.4 million units |
| Lagos residents who rent (vs. own) | 70%+ |
| Mortgage-to-GDP ratio, Nigeria | ~0.5% (vs. 77% US; 31% South Africa) |
| Typical mortgage rate (commercial) | 15–28% |
| FMBN/NHF mortgage rate | 6–9.75% |
| Lagos annual rent increase (2025) | 15–20% prime areas; 10–15% mainland |
| Nigeria real estate market total value | ~US$2.61 trillion |
| Nigeria proptech sector | ~US$1 billion, growing 25%/year |
| Real estate scam losses, Nigeria H1 2025 | ₦16.2 billion |
| Lagos short-let annual revenue (2025) | ₦281 billion |
| Lagos short-let ADR | $80/night (~₦128,000) |
| Lagos short-let annual occupancy (avg) | 30% (December peak: 90–95%) |
| Lagos short-let RevPAR | $23/night |
| Nigeria annual diaspora remittances | $19B+ |

**The core problem:** 70% of Lagos residents rent. They navigate a market where agents charge 20–30% on top of annual rent, two-year advance payment is normalised, ₦16.2B was lost to property scams in the first six months of 2025 alone, and the dominant management tool for both landlords and tenants is WhatsApp.

---

## 2. COMPETITOR LANDSCAPE

### 2.1 Nigerian Consumer-Side Listing Portals

#### Nigeria Property Centre (NPC)
- Monthly visitors: 548,220+ (market leader by traffic)
- Primarily B2B-tilted with strong agent/developer base
- Features: advanced search, mobile-friendly, market trend reports, demand dashboards
- Weakness: cluttered UI, no virtual tours, no tenant portal, no payment integration

#### PropertyPro.ng (formerly ToLet.com.ng)
- Monthly visitors: 284,450+ | Inventory: 67,770+ properties
- Features: verified listings, mortgage resources, neighbourhood insights, property alerts, client request board
- Trust mechanism: agent verification requires incorporation certificate + utility bill + office letting contract
- Agent pricing:

| Plan | Monthly Cost | Listings | Auto Push-Up |
|---|---|---|---|
| Freemium | ₦0 | 5 | — |
| Manager | ₦15,900 | 120 | Every 15 days |
| Executive | ₦27,900 | 300 | Every 9 days |
| Gold | ₦119,900 | 3,000 | Every 3 days |
| Platinum | ₦169,900 | Unlimited | Every 2 days |

- Weakness: no integrated rent payment, no tenant management tools, no maintenance workflow

#### Jiji.ng (Property Section)
- Inventory: 108,510+ listings (largest raw volume; C2C/B2C classifieds model)
- Weakness: highest concentration of fraudulent listings in Nigeria; zero trust layer; no payment integration

#### Other Nigerian Portals
- **NaijaHouses:** 6,990 visitors/month (growing); virtual tours; property financing options
- **Property24 Nigeria:** 8,320 visitors/month; strong analytics for investors
- **Quickteller Homes:** 8,560 visitors/month; standout: integrated digital payment for down payments — the closest existing platform to CitiHomes' embedded payments vision

### 2.2 Global Best-in-Class

#### Rightmove (UK) — The Gold Standard
- ~130M+ monthly visits; near-monopoly in UK residential market
- Signature features:
  - Map search with custom polygon drawing
  - Overlay layers: schools, parks, transport, flood risk
  - Filter for listings WITH virtual tours/3D walkthroughs
  - Keyword search within listing descriptions
  - Saved search + instant push alerts
  - Agent profiles with verified review aggregation
  - "Sold prices" history per street

#### Zillow (US) — The Consumer Data Play
- Zestimate: AI-powered property valuation (median error 1.74% on-market)
- Natural language / AI search: "walkable to coffee shops with 3 bedrooms under $2,500"
- Commute time overlay: calculate commute from any property to a workplace
- Walk/Transit/Bike Score per listing
- Rental Manager: full DIY landlord suite built into the same consumer app

#### REA Group — realestate.com.au (Australia) — The Tech Innovator
- ~85% market share of Australian residential listings
- realEstimate: AI property valuation with monthly market summaries (OpenAI-powered)
- iGUIDE immersive floor plans + 3D walkthroughs
- Agent performance profiles with quantified metrics (days on market, sale-to-asking ratio)
- Suburb profiles: median price, rental yields, demographic data

### 2.3 Short-Let Specific

#### Airbnb
- Fee structure (unified host-only, from Oct–Dec 2025): **15.5%** for PMS-connected hosts
- Host tools: smart pricing, AirCover ($3M damage + $1M liability protection, free), automated guest identity verification, co-host feature, performance dashboard
- Trust: dual review system, ID verification before first booking, secure messaging

#### Booking.com
- Multi-channel distribution, rate management, reservation dashboard, strong for business travellers and 7+ night stays

#### Lagos Short-Let Market Reality
- ~418 active Airbnb listings in Lagos
- Top neighbourhoods: Victoria Island > Lekki Phase 1 > Ikoyi > Ikeja
- Most operators use co-host model at 20–25% of revenue
- Pricing by intuition + competitor reference, not dynamic pricing tools
- Double-booking via manual multi-channel posting is a common operational failure
- **"Detty December" effect:** Near 100% occupancy December–January driven by diaspora influx; demand collapses if prices double

### 2.4 Property Management Software (Global)

| Platform | Best For | Pricing |
|---|---|---|
| Buildium | 100–500 units | $62–$400/month |
| AppFolio | 200+ units | $1.49–$5.00/unit/month; min $298/mo |
| Rentec Direct | Small landlords | $50–$65/month |
| TenantCloud | Independent landlords ≤75 units | Free–$57/month |

### 2.5 Nigerian Property Management Software

**OurProperty NG** — Built specifically for Nigeria; CBN-compliant naira accounting; WhatsApp/SMS reminders; digital tenant profiles. Early 2026: 5,700+ subscribed real estate companies, 1.65M+ properties, 4M+ daily active users.

**Kayapro360** — Integrates Flutterwave/Paystack; lease tracking; rent invoicing; multi-unit management.

**How Nigerian Landlords Actually Collect Rent Today:**
Direct bank transfer to personal account → no income separation, no audit trail. WhatsApp group reminders. Cash to caretaker. Occasionally Paystack payment links. "A significant problem most landlords face is that they have no idea what their properties actually make."

---

## 3. PAIN POINTS — NIGERIAN MARKET REALITY

### 3.1 How Tenants Find Rentals (Current State)
1. Word of mouth / personal networks — first port of call
2. Street-level estate agent touts — approach pedestrians in target neighbourhoods
3. Jiji.ng — high volume, low trust; widely used despite fraud risk
4. PropertyPro / NPC — middle-class and high-income; predominantly agent-intermediated
5. WhatsApp forwards — agents broadcast listings to contacts
6. Facebook groups ("Lagos Apartments for Rent") — active, unregulated
7. Direct landlord inquiry — rare; most landlords don't self-list publicly

### 3.2 Estate Agent "Wahala"
- **Legal standard:** 10% of annual rent as agency commission
- **Actual practice in Lagos:** Agency fee (10%) + agreement fee (10%) + caution deposit = **20–30% of annual rent on top of the rent itself**, collected upfront before any viewing
- **Documented case:** Tenant with ₦400,000 annual rent paid an additional ₦400,000 in fees — agency fee and "legal fees" each at 37.5% of rent
- Unregistered agents collect fees, show a property once, disappear. Or show the same property to multiple tenants simultaneously, collecting deposits from all
- Lagos Tenancy Bill 2025 proposes capping agency fees at 5–10% of annual rent

### 3.3 "One Year in Advance" — Why It Exists
- **Landlord financial precarity:** Most financed construction through personal savings/informal loans; need advance cash to service debts
- **No tenant credit data:** No formal credit history on tenants; annual advance is the only security
- **Weak eviction enforcement:** Court-ordered evictions take 12–24 months in practice
- **Inflation hedge:** At 33% annual inflation (2024–2025), monthly collection means devalued naira by year-end
- Two-year advance + agent fees = often ₦1.5M–₦5M cash to secure a ₦500K/year apartment
- **Market alternative emerging:** Spleet, RentSmallSmall offer monthly plans funded by BNPL at 3.5–4% monthly interest. Spleet has processed $3.5M+ in rent; 68,000+ unfulfilled requests demonstrate massive latent demand

### 3.4 Tenant Screening (Current State)
- Informal and inconsistent: personal interview, phone call to employer, request for work ID
- Almost never: credit check, NIN verification, formal background screen
- Professional screening services (BCI, Verify Africa, VerifyMyTenant.com.ng) barely used by individual landlords due to cost and friction

### 3.5 Maintenance Requests (Current State)
- Tenant WhatsApp-messages landlord or caretaker directly
- Response times: days to never
- No tracking, no escalation, no documentation
- No artisan marketplace — finding a plumber involves personal referrals; quality varies wildly

### 3.6 Property Fraud — Scale and Typologies
- ₦16.2B estimated losses to real estate scams Jan–Jul 2025 (Lagos accounts for largest share)
- LASRERA recovered ₦270M+ from fraudulent agents (2025–2026); 400–500 new fraud cases per year in Lagos
- Common typologies:
  1. **Ghost listings:** Advertise non-existent/occupied property; collect "inspection fee" then vanish
  2. **Multiple sales:** Collect deposits from multiple tenants for same unit
  3. **Fake documents:** Counterfeit C of O, forged Survey Plans, fake Deeds of Assignment
  4. **Impersonation:** Scammer poses as absent/diaspora landlord, collects rent

### 3.7 Diaspora Landlords
- Nigeria receives $19B+ in annual remittances; significant portion from diaspora property owners
- Current reality: caretakers pocket rent, properties damaged without notice, tenants sub-let, repairs authorised but not executed, legal issues drag for years
- Primary management tool today: phone calls, WhatsApp, annual visits

---

## 4. CONSUMER FEATURES — DISCOVERY AND SEARCH

### 4.1 Property Search (Best-in-Class Adapted for Nigeria)

| Feature | Nigeria Adaptation |
|---|---|
| Map search + polygon drawing | Essential — Lagos navigation is hyper-local (Lekki Phase 1 vs Phase 2 matters enormously) |
| Layer overlays | Add: LASTMA traffic data, generator/power infrastructure, flood risk (VI flooding is real) |
| Virtual tours / 3D walkthroughs | High importance — many renters relocating from other cities or abroad; also hard to fake (fraud deterrent) |
| AI natural language search | "3BR near Admiralty Way with CCTV and 24/7 power" — highly relevant for Nigeria's unique amenity requirements |
| Keyword search | "Boys quarters", "serviced apartment", "fence and gate", "diesel generator", "24hr security" |
| Saved search + instant alerts | Push notification + WhatsApp alert option (>80% mobile traffic) |
| Commute time overlay | Integrate CitiMove route data: "How long to Third Mainland Bridge from here at 8am?" |
| Agent/landlord verified profiles | Include: LASRERA registration number, properties listed/let, verified reviews from past tenants |
| WhatsApp enquiry button | ESSENTIAL — primary conversion channel; one-tap "Chat on WhatsApp" on every listing |
| Mortgage / rent-to-own calculator | Given <1% mortgage penetration: show BNPL payment plan calculator + FMBN/NHF eligibility |

### 4.2 Nigeria-Specific Features Not Found in Global Portals
- **Power supply rating:** Properties rated by power availability (24hr PHCN, generator hours/day, solar/inverter). As important as bedroom count for Lagos renters.
- **Security rating:** Manned security gate, CCTV, perimeter fence, estate security.
- **Boys' Quarters (BQ) indicator:** Standard Nigerian housing feature — critical search filter.
- **Service charge transparency:** Estate service charge clearly disclosed per month/year.
- **Flood risk rating:** Verified flood history indicator for Lekki/VI properties.
- **Verified landlord badge:** Confirming listing poster is the actual owner (NIN-matched to property title).
- **CitiEstimate:** Over time, CitiHomes builds Nigeria's first Zestimate-equivalent — automated valuation using transaction data from platform. Currently no equivalent exists in Nigeria — massive white space.

---

## 5. LANDLORD / PROPERTY MANAGER TOOLS

### 5.1 Property Listing Management
- Multi-photo upload with AI-assisted ordering (best photo first)
- Video walkthrough upload (hosted on platform)
- Floor plan upload
- 3D virtual tour integration (Matterport or local equivalent)
- Power/security/amenities checklist (auto-populates listing highlights)
- Multiple unit type management for blocks of flats (one listing, multiple unit variants)

### 5.2 Availability Calendar
- Long-let: lease start/end dates, renewal pipeline
- Short-let: availability calendar with hold/block dates; two-way sync to Airbnb and Booking.com via channel manager
- Seasonal pricing tiers linked to CitiLive events data for dynamic bumps

### 5.3 Tenant Screening
- **NIN verification:** Smile ID (NIMC API) — 132M+ records
- **BVN verification:** Smile ID (CBN-licensed) — financial identity
- **Biometric liveness check:** Smile ID SmartSelfie — confirms document holder = person submitting
- **Employment verification:** Verify Africa, BCI
- **Criminal record check:** BCI, VerifySure
- **Guarantor verification:** NIN + employment check for guarantor
- **Credit scoring:** CreditRegistry Nigeria / FirstCentral Credit Bureau
- **Rental history:** CitiHomes internal database (builds with platform growth)
- Packaged screening report delivered to landlord within 24–48 hours; fee charged to landlord

### 5.4 Tenancy Agreement Generation
- Template library: standard Lagos residential lease, commercial lease, short-let agreement
- Customisable clauses: maintenance obligations, sub-let restriction, rent review frequency
- E-signature via Smile ID or DocuSign
- Automatic LASRERA registration submission (once mandatory registration bill passes)
- Immutable cloud storage, time-stamped, legally admissible
- Expiry alert 60/30/7 days before lease end

### 5.5 Rent Collection via CitiPay
- **Direct debit mandate:** Tenant authorises recurring deduction from bank account (NIBSS direct debit)
- **USSD fallback:** *737#, *919# style payment initiation — critical for Nigeria's mixed digital literacy
- **Automated reminder sequence:** 14 days before → 7 days before → due date → 3 days overdue → 7 days overdue (escalation to landlord alert)
- **Escrow hold:** Advance rent paid into CitiPay escrow, released to landlord after tenant confirms possession
- **Automatic receipting:** PDF receipt generated and stored for every payment
- **Rent Now, Pay Later:** CitiPay advances annual rent to landlord on day 1; collects monthly installments from tenant at 3.5–4% monthly interest (market rate: Spleet charges 4%). NPL risk benchmark: Spleet recorded 1.2% NPL in beta.

### 5.6 Maintenance Request Management
- Tenant submits request via app with photo/video; categorise (plumbing, electrical, structural, appliance)
- Landlord receives alert; approves/declines/reassigns
- **CitiServices integration:** Landlord approves → CitiHomes dispatches verified CitiServices tradesperson from dashboard; real-time job status tracking
- **Cost management:** Deduct from tenant deposit (with documented evidence) or invoice landlord via CitiPay
- **Audit trail:** All requests logged with timestamps, photos, costs — feeds into deposit dispute resolution

### 5.7 Utility Management
- DISCO bill integration: tenant pays EKEDC, IKEDC, BEDC etc. through CitiPay within the app
- Water bill payment; estate service charge payment
- Automatic allocation to individual tenant accounts (for blocks with shared metering)

### 5.8 Financial Reporting Dashboard
- Rent roll: all properties, current tenants, rent amounts, payment status
- Income/expense statement: rent received vs. maintenance costs, management fees, service charges
- Occupancy rate: days vacant vs. occupied per property
- Year-on-year rent growth per property
- Tax-ready income summary (personal income tax filing support)
- Export: PDF and Excel

### 5.9 Multi-Property Portfolio Management
- Portfolio overview: all properties, aggregate income, aggregate vacancies
- Property tagging by type (residential / short-let / commercial)
- Cross-property maintenance spend analysis
- Multi-currency view for diaspora landlords (₦ + USD/GBP/CAD toggle)

### 5.10 Deposit Management
- Deposit held in CitiPay escrow (third-party — not in landlord's hands)
- Move-in checklist: photos of property condition before tenancy
- Move-out checklist: photos after tenancy; landlord documents any deductions
- Dispute resolution: timestamped photo evidence submitted to CitiHomes arbitration
- Automatic refund after agreed deductions, within 14 days of move-out
- Reduces the current reality where most tenants never recover deposits

### 5.11 Diaspora Landlord Features
- Full platform access from any country
- CitiPay remittance bridge: convert naira rent income to USD/GBP/EUR for withdrawal
- Local Property Manager designation: assign a trusted local manager with controlled access (view-only, maintenance-authorise, or full-manage roles)
- Remote document signing
- Real-time property condition reports via maintenance photo log
- IoT power monitoring integration (future: smart plug status reports)

---

## 6. TENANT EXPERIENCE FEATURES

### 6.1 Digital Tenancy Application
- Document upload portal: NIN, passport/driver's licence, last 3 months payslips, 6-month bank statements, employer letter, guarantor details
- Application status tracker: submitted → under review → approved / rejected
- **Reusable rental passport:** Tenant builds a verified profile once, shares with multiple landlord applications — eliminates repeated document submission

### 6.2 Rent Split / Roommate Matching
- Co-tenant application: multiple applicants on one lease
- Rent split calculator: divide proportionally by room size or equally
- Roommate matching: anonymous match based on lifestyle preferences (schedule, habits, pets, etc.)

### 6.3 CitiRentScore — Rent History as Financial Identity
- Every on-time CitiPay rent payment recorded on CitiHomes + shared (with tenant consent) to Nigerian credit bureaus
- **CitiRentScore:** Proprietary alternative credit score based solely on rent payment history
- Over 12–24 months, this becomes a platform moat:
  - Tenants with good CitiRentScore get faster approvals
  - Better rates on Rent Now, Pay Later
  - Priority in competitive listing situations
  - Path to mortgage access for the 99%+ of Nigerians locked out of mortgage finance
- Position as: **"Building your financial identity through rent"**

### 6.4 Maintenance Request (Tenant View)
- In-app submission: category → photo/video → description → submit
- Real-time status tracker: Submitted → Landlord Reviewing → Approved → CitiServices Assigned → In Progress → Completed
- Push notification at each status change
- Rate the repair: 5-star rating of the CitiServices tradesperson

### 6.5 Move-In / Move-Out Checklist
- Guided photo walkthrough: tenant and landlord photograph every room at move-in and move-out
- Photos time-stamped, GPS-tagged, stored immutably
- Both parties sign off digitally
- Checklist feeds directly into deposit resolution workflow

### 6.6 Deposit Dispute Resolution
- Both parties submit evidence (photos, communication logs, receipts)
- CitiHomes trained arbitration layer reviews documented evidence
- Binding decision within 7–14 days
- Funds released from escrow per decision
- Eliminates the current reality where disputes are resolved by who shouts loudest

### 6.7 Rent-to-Own Pathway
- Partner with Family Homes Fund, FMBN, Jubilee Life Mortgage Bank
- For qualifying tenants: portion of monthly rent credited toward purchase price over 5–10 years
- "Equity tracker" in tenant dashboard: how much accrued toward ownership
- Eligible properties marked with "Rent-to-Own" badge
- Government Renewed Hope scheme integration: FG 1BR at ₦8.5M, 2BR at ₦11.5M, 3BR at ₦12.5M

### 6.8 Tenant Insurance
- Partner with AXA Mansard, Leadway, or Coronation Insurance
- Tenant contents insurance as an add-on during lease signing
- Premium deducted from CitiPay wallet monthly

---

## 7. SHORT-LET / SERVICED APARTMENT FEATURES

### 7.1 Dynamic Pricing Engine
- Base rate set by operator; CitiHomes algorithm adjusts nightly rate based on:
  - Local occupancy rate (platform data)
  - Seasonal calendar (Detty December, Easter, school holidays)
  - **CitiLive integration:** Upcoming event within 3km triggers price increase recommendation
  - Competitor rate reference (Airbnb/Booking.com in same neighbourhood)
  - Days until check-in (last-minute discount to avoid vacancy)
- Lagos data reference: 40% moderate rate increase in December is optimal; doubling causes demand collapse

### 7.2 Channel Manager
- Two-way sync with Airbnb, Booking.com, Expedia
- Real-time availability updates across all channels
- Unified inbox: messages from all platforms in one CitiHomes dashboard
- Rate parity management
- Commission comparison: CitiHomes shows what each channel charges; nudges guests toward direct booking

### 7.3 Automated Check-In
- CitiHomes-issued smart lock code (time-limited, single-use) sent to guest 2 hours before check-in
- Check-in instructions WhatsApp-messaged automatically
- No physical key handover required
- Smart lock integration: Igloohome, Nuki, Yale Assure
- Fallback: manual key collection with agent code verification

### 7.4 Housekeeping Task Management
- Cleaning job auto-created when guest checks out
- Assign to in-house cleaner or CitiServices professional cleaner
- Room-by-room checklist with photo evidence of completed clean
- Automated CitiPay payment to cleaner upon checklist completion

### 7.5 Guest Communication Automation
- Booking confirmation → welcome message
- 24hr pre-arrival → check-in instructions + local area guide + WiFi code
- Check-in day → smart lock code
- Day 2 → satisfaction nudge
- 24hr pre-checkout → reminder
- Post-checkout (within 1 hour) → review request
- All via WhatsApp (primary) + email (backup)

### 7.6 Income Reporting
- Monthly P&L per property
- Occupancy: nights booked vs. available
- Channel revenue breakdown: CitiHomes direct vs. Airbnb vs. Booking.com
- Annual income summary for tax filing
- VAT computation for properties above ₦25M annual revenue threshold

---

## 8. REGULATORY AND TRUST

### 8.1 Lagos Tenancy Law 2011 (Operative Framework)

| Provision | What the Law Says |
|---|---|
| Advance rent (new tenants) | Maximum 1 year upfront |
| Advance rent (sitting tenants) | Maximum 6 months (monthly) / 1 year (yearly) |
| Penalty for excess advance rent | ₦100,000 fine or 3 months imprisonment |
| Eviction | Requires valid court order; self-help eviction illegal |
| Quit notice | Monthly tenant: 1 month; Yearly tenant: 6 months |
| Rent receipts | Mandatory; written receipt required for every payment |
| Illegal eviction | ₦250,000 fine or 6 months imprisonment |

**Gap:** Despite the 1-year cap, enforcement is near-zero. Two-year advance is the norm in practice.

### 8.2 Lagos Tenancy Bill 2025 (Pending Enactment)

| Provision | Proposed Change |
|---|---|
| Advance rent (new tenants) | Still max 1 year (re-affirmed) |
| Advance rent (existing tenants) | Cap reduced to 3 months |
| Agency fee cap | 5–10% of annual rent |
| Agent registration | LASRERA registration compulsory; operating without = criminal offence |
| Tenancy agreement registration | Mandatory LASRERA registration of all agreements |
| Violations penalty | Up to ₦1M, 2 years imprisonment, or both |

**LASRERA enforcement:** ₦270M+ recovered from fraudulent agents 2025–2026. The bill transforms LASRERA from reactive enforcement to mandatory licensing.

### 8.3 Identity Verification Stack

| Verification Type | Provider | What It Checks |
|---|---|---|
| NIN verification | Smile ID (NIMC API) | National ID — 132M+ records |
| BVN verification | Smile ID (CBN-licensed) | Financial identity |
| Biometric liveness | Smile ID SmartSelfie | Document holder = person submitting |
| Employment verification | Verify Africa, BCI | Work history, employer confirmation |
| Criminal record | BCI, VerifySure | Police clearance equivalent |
| CAC verification | CAC API | Company registration (corporate landlords) |
| Credit score | CreditRegistry Nigeria / FirstCentral | Formal credit history |

All verifications comply with Nigeria Data Protection Regulation (NDPR). Explicit tenant consent required; data protection audit trail maintained.

### 8.4 Property Listing Fraud Prevention Architecture
1. **Landlord onboarding:** NIN-verified identity + property document upload (C of O or Deed of Assignment) before listing goes live
2. **Document verification:** Lagos State Land Registry digital integration (FG Digital Land Registry Lagos, launched 2025) to auto-verify title documents
3. **CAC check:** Corporate landlords verified against CAC database
4. **Escrow:** No funds paid to landlord/agent until tenant confirms possession (or 24hr after key handover)
5. **Anti-fraud AI:** Duplicate listing detection; image reverse-search to flag reused fraudulent photos; price anomaly flagging
6. **LASRERA cross-check:** Registration number required for professional agents; badge displayed on listings
7. **Reporting system:** In-app fraud report button on every listing; fast-tracked investigation with funds freeze if fraud suspected

---

## 9. SUPER-APP ADVANTAGES (CitiHomes-Specific)

These capabilities are structurally impossible for standalone property portals and represent CitiHomes' true competitive moat:

### 9.1 CitiPay — The Foundation of Trust
- **Escrow as a primitive:** The single most powerful fraud-prevention tool available — funds released only upon confirmed possession. Standalone portals cannot offer this; they're just listing boards.
- **Instant rent collection at scale:** Full audit trail, automatic receipts. Replaces bank transfer to personal accounts.
- **Rent Now, Pay Later:** CitiPay extends credit; advances annual rent to landlord on day 1. Only possible with an integrated payment system.
- **CitiRentScore:** 12–24 months of on-time CitiPay rent payments become a verifiable credit history. This creates a credible path to mortgage access for the 99%+ of Nigerians excluded from mortgage finance — a genuinely transformative product that no property portal can build alone.
- **Diaspora remittance:** CitiPay bridges diaspora landlords directly — rent collected in Nigeria, converted and withdrawn in USD/GBP/EUR. Eliminates the caretaker middleman entirely.

### 9.2 CitiMove Integration
- **Property viewing dispatch:** Schedule a viewing; CitiMove dispatches a driver to take the prospective tenant to the property — one-tap from the listing page, address pre-populated.
- **Moving day logistics:** Lease signed → CitiMove prompts: "Need a van for moving day?" — one-tap booking with address pre-populated from the lease.
- **Agent mobility:** CitiMove provides agents with drivers for property showing tours across Lagos traffic.

### 9.3 CitiServices Integration
- **Maintenance fulfilment:** Tenant submits request → CitiHomes dispatches CitiServices verified tradesperson (plumber, electrician, painter, AC technician). No WhatsApp hunting. Job tracked in real time.
- **Property inspection service:** Diaspora landlords book a CitiServices property inspector for a photo/video condition report before re-letting.
- **Pre-tenancy snag list:** New tenant requests a professional defect report; snags documented before deposit clock starts.

### 9.4 CitiLive Integration
- **Dynamic short-let pricing:** CitiLive event listings (concert at Eko Convention Centre, Lagos Film Festival) automatically trigger price increase recommendations for short-lets within 3km.
- **Event proximity badge:** Listings near a major upcoming event get "Near [Event Name]" badge during booking window — drives demand from event attendees.

### 9.5 CitiEats Integration
- **New tenant welcome:** On lease signing, CitiEats sends a "Welcome to your new home" ₦2,000 food delivery credit.
- **Short-let guest amenity:** Operators can include a CitiEats welcome credit as part of their listing — a differentiator vs. hotel rooms.

### 9.6 CitiPoints (Loyalty)
- **On-time rent payment:** Every month of on-time payment earns CitiPoints — redeemable across the entire super-app (food, rides, tickets). Creates a direct financial incentive to pay on time that no standalone landlord can offer.
- **Referral rewards:** Tenant refers a friend → both earn CitiPoints.

### 9.7 CitiFeed Integration
- **"New listing near you"** feed items: hyperlocal notification when a new property matching a user's saved criteria appears in their district.
- **Price drop alerts:** Feed item when a saved listing drops its price.
- **Market data broadcasting:** Monthly neighbourhood price trend report as a CitiFeed item — content marketing that drives repeat visits.
- **Neighbourhood pulse:** Feed items about new developments, road projects, school openings near saved properties.

### 9.8 Identity Infrastructure Leverage
- Every user who completes NIN + BVN verification for any CitiConnect vertical (food, health, etc.) is pre-verified for CitiHomes rental applications — zero re-KYC friction. A massive onboarding advantage over standalone portals.

---

## 10. REVENUE MODEL

### 10.1 Subscription Tiers (Landlords and Agents)

| Tier | Target | Price | Key Features |
|---|---|---|---|
| Free | Individual landlords, 1–3 properties | ₦0 | 3 listings, basic tools, CitiPay rent collection (platform earns transaction fee) |
| Starter | Small landlords, 4–10 properties | ₦8,000–12,000/month | 15 listings, tenant management, maintenance tracking, alert system |
| Professional | Active agents, 11–50 properties | ₦25,000–35,000/month | 100 listings, tenant screening, lease generation, financial reports, featured badges |
| Agency | Agent firms, 50+ properties | ₦80,000–150,000/month | Unlimited listings, team accounts, API access, priority support, social ad creation |
| Short-Let Manager | STR operators | ₦40,000–60,000/month | Channel manager, dynamic pricing, automation, housekeeping tools |

*Benchmark: PropertyPro charges ₦15,900–₦169,900/month. CitiHomes Professional tier undercuts while bundling payment tools that create direct ROI.*

### 10.2 CitiPay Transaction Fees
- **1–1.5% per transaction** on rent processed through CitiPay
- Scale: 100,000 tenancies at average ₦600,000/year = ₦60B annual rent flow → **₦600M–₦900M in transaction fees annually**

### 10.3 Rent Now, Pay Later (BNPL)
- Tenant pays monthly; CitiHomes advances annual rent to landlord on day 1
- Charge tenant **3.5–4% monthly on reducing balance** (Spleet market rate: 4%)
- On ₦600,000 annual rent advanced, interest revenue ≈ **₦120,000–₦140,000 per tenancy per year**
- NPL benchmark: Spleet recorded 1.2% NPL in beta with NIN/BVN gating

### 10.4 Tenant Screening Fees
- Per-screening report: **₦3,000–₦5,000** charged to landlord
- Bundled into higher subscription tiers at volume discount

### 10.5 Short-Let Commission
- CitiHomes direct booking commission: **10–12%** charged to property operator (vs. Airbnb's 15.5%)
- Lower commission incentivises direct bookings via CitiHomes
- Lagos market: ₦281B total short-let revenue at 5% market share (₦14B) at 10% commission = **₦1.4B annual revenue**

### 10.6 Premium Placement
- Featured listing (top of search, 7/14/30 days): **₦5,000–₦20,000 per campaign**
- "New Listing" spotlight in CitiFeed: **₦3,000–₦8,000 per boost**
- Developer neighbourhood banner: **₦50,000–₦150,000/month**

### 10.7 Legal Template Marketplace
- Basic lease template: **free** (drives adoption)
- Premium templates (commercial lease, short-let T&Cs, co-tenancy agreement): **₦5,000–₦15,000 each**
- LASRERA registration submission service: **₦2,000–₦3,000 per agreement**
- E-signature processing: **₦500–₦1,000 per document**

### 10.8 Mortgage / Housing Finance Referral
- Partners: FMBN (NHF loans 6–9.75%), Home Base Mortgage Bank, Jubilee Life Mortgage, LAPO
- Referral commission: **0.5–1.5% of loan amount** per successful origination
- "Get Pre-Qualified" CTA on every "For Sale" listing

### 10.9 Property Management Enterprise SaaS
- White-label CitiHomes PM tools for established property management companies: **₦200,000–₦500,000/month**
- API access to CitiPay rent collection + CitiServices maintenance dispatch

### 10.10 Data and Market Intelligence
- Neighbourhood price trend reports to developers: **₦50,000–₦200,000 per report**
- Demand analytics API for property investors: **₦150,000–₦500,000/year**
- Anonymous aggregate search data to Lagos State Government for housing policy

### 10.11 Market Sizing Illustration

| Revenue Stream | Conservative Scenario | Notes |
|---|---|---|
| Subscription (10,000 paid users avg ₦20k/mo) | ₦2.4B/year | — |
| CitiPay transaction fees (₦60B rent flow at 1%) | ₦600M/year | 100,000 tenancies |
| BNPL interest (10,000 BNPL tenancies) | ₦1.3B/year | ₦120k/tenancy avg |
| Short-let commission (5% of ₦281B market) | ₦1.4B/year | At 10% commission |
| Screening fees (₦4k × 50,000 screenings) | ₦200M/year | — |
| **Total conservative** | **₦5.9B/year** | — |

---

## 11. BUILD PRIORITIES (MVP vs POST-MVP)

### MVP (Phase 1)
- Property listing with photos, video, power/security/amenity metadata
- Map search with neighbourhood filters
- NIN-verified landlord onboarding
- WhatsApp enquiry button on every listing
- CitiPay rent collection with USSD fallback
- Escrow on advance rent (core fraud protection)
- Basic tenant management (current tenant, lease dates, rent status)
- Short-let availability calendar + Airbnb/Booking.com channel sync
- Maintenance request submission (photo + category) → landlord alert

### Post-MVP (Phase 2+)
- Rent Now, Pay Later (BNPL product) — requires lending licence or partner
- Dynamic short-let pricing engine
- CitiRentScore and credit bureau integration
- Tenant rental passport (reusable verified profile)
- Automated lease generation + e-signature
- CitiServices maintenance dispatch integration
- Diaspora landlord dashboard with FX conversion
- Tenant screening full suite
- CitiEstimate (automated valuation) — requires transaction data accumulation
- Roommate matching
- Rent-to-own pathway with FMB/Family Homes Fund

---

## 12. KEY DATA SUMMARY

| Metric | Data |
|---|---|
| Lagos residents who rent | 70%+ |
| Lagos housing deficit | 3.4 million units |
| Typical Lagos 2BR rent (premium areas) | ₦2.5M–₦5M/year |
| Typical Lagos 2BR rent (mid-market) | ₦800K–₦1.5M/year |
| Lekki Phase 1 net rental yield (2BR) | 7.0% |
| Annual real estate scam losses H1 2025 | ₦16.2 billion |
| LASRERA fraud recovery 2025–26 | ₦270M+ |
| Lagos short-let annual revenue | ₦281 billion |
| Lagos short-let ADR | $80/night (~₦128,000) |
| Lagos December short-let occupancy | 90–95% |
| Airbnb host commission (unified, 2025) | 15.5% |
| Spleet BNPL rate | 4% monthly on reducing balance |
| Spleet unfulfilled monthly requests | 68,000+ |
| OurProperty NG properties managed | 1.65M+ |
| Nigeria mortgage-to-GDP | ~0.5% |
| Construction material cost increase 2023–24 | 100%+ |
