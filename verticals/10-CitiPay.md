# CitiPay — Payment Infrastructure and Financial Services

**CityConnect Super-App Vertical #10**
**Scope:** CitiPay is NOT a standalone fintech. It is the payment infrastructure layer powering every CityConnect vertical — plus a consumer wallet, merchant toolkit, agent network, BNPL product, loyalty currency (CitiPoints), and eventually a financial services platform.

---

## 1. MARKET CONTEXT

| Metric | Data |
|---|---|
| Nigeria NIP transaction value (2024) | ₦1.07 quadrillion — first quadrillion year; 79.6% YoY |
| Nigeria NIP transaction volume (2024) | 11.2 billion transactions |
| Nigeria PoS transaction value (2024) | ₦18.32 trillion (69% surge YoY) |
| Mobile money operators (OPay/PalmPay etc.) value (2024) | ₦79.5 trillion (70.6% YoY) |
| Cash usage trend | Nigeria recorded the **largest global drop in cash usage** 2014–2024 (59% decline) |
| Cash forecast | Cash will decline 32% further by 2030 (WorldPay/FIS) |
| Digital payment fraud (2024) | ₦52.26B; dropped 51% to ₦25.85B in 2025 (Lagos: 63% of incidents) |
| OPay registered users | 50M+ |
| OPay daily active users | 10M |
| OPay monthly payment value | $12B+ (early 2024) |
| OPay agent network | 500,000+ |
| PalmPay registered users | 35M+ |
| PalmPay daily transactions | 15M |
| Moniepoint 2025 payment volume | ₦412 trillion ($297B) |
| Moniepoint active POS terminals | 1M+ |
| Moniepoint SME loans disbursed (2025) | ₦1 trillion+ |
| NIBSS NIP fee (as of Jan 2026) | ₦2 per transaction |
| CBN T-bill yield (91-day, 2025) | 15–22% |

**The structural opportunity:** Nigeria processed ₦1.07 quadrillion in 2024 — and CityConnect captures a fraction of this through six verticals. CitiPay is not a payment gateway bolted on top. It IS the closed loop that makes T+0 settlement, instant rider earnings, escrow, and BNPL possible — and it earns yield on every idle naira in the system.

---

## 2. COMPETITOR LANDSCAPE

### 2.1 Nigerian Payment Infrastructure

#### Paystack
- Nigeria's most developer-loved payment gateway; acquired by Stripe 2020 for ~$200M
- Fee structure: 1.5% + ₦100 (waived under ₦2,500; capped ₦2,000); international 3.9% + ₦100
- Settlement: T+1 standard; Payout on Demand at +1% fee (only 70% of funds available; requires 4 consecutive weeks of payouts)
- Key products: Checkout, Payment Links, Recurring billing, Paystack Terminal (POS), Transfers API, Paystack Commerce
- **What Paystack does NOT do:** Consumer wallet, agent network, escrow, BNPL, T+0 settlement, loyalty layer
- **Notable:** Fined ₦250M by CBN in May 2025 for compliance violations on P2P product; Paystack and Flutterwave both pursuing MFB licences in 2026 — confirming the consumer wallet gap

#### Flutterwave
- Africa's most internationally ambitious processor; 150+ currencies, 34+ countries
- Fees: 1.4% base + 0.6% platform fee (local); up to 3.8% international
- Settlement: T+1
- Key products: Rave API, Flutterwave Store, Flutterwave Terminal; **Barter consumer wallet discontinued 2024**
- Stronger international/cross-border story; weaker developer experience; regulatory challenges (Kenya licence suspension 2022)
- Barter discontinuation leaves a consumer wallet gap in the market

#### OPay — The Closest CitiPay Analogue
- Scale: 50M+ registered users; 10M DAU; $12B+/month payment value; 500,000+ agents; ~$2.75–3B valuation
- Fees: Free (first 3 transfers/day); ₦10/transfer after; ₦50 stamp duty on transfers ≥₦10,000 (Jan 2026 CBN mandate)
- **What OPay got right:**
  1. Entered when traditional bank apps were failing constantly (2020–2023)
  2. 500,000+ physical agent kiosks → cash-in/cash-out infrastructure
  3. Minimal KYC to open wallet; instant activation
  4. POS terminals distributed to merchants at low/zero cost
  5. Free transfers → built daily-use habit; monetised after critical mass
  6. Pre-installed on Tecno/Infinix devices (85% of 2023 Nigerian smartphone shipments)

#### PalmPay
- Scale: 35M+ users; 15M daily transactions; $63.9M revenue (2023); 1M+ agents; in talks for $50–100M Series B at unicorn valuation (June 2025)
- **Transsion distribution advantage:** Pre-installed on Tecno/Infinix — ~40%+ of all African smartphone sales. This structural distribution is near-impossible to replicate with money.
- Free transfers (vs. OPay's ₦10 after 3rd) — single most powerful differentiation
- Verve debit card launched 2025; bridges into physical retail
- Agent commissions: 2% on PHCN/cable TV bill payments; 4% Airtel, 2% MTN airtime

#### Moniepoint — B2B Dominance
- Nigeria's #1 POS terminal provider; ~50% of Nigeria's POS economy by transaction value
- "8 out of 10 in-person payments" processed by Moniepoint (2025 Year in Review)
- ₦412T processed in 2025; 14B+ transactions; 6M+ active business accounts; 16M+ personal banking customers
- ₦1T+ SME loans disbursed in 2025; merchants see 36% increase in transaction value post-loan
- Revenue estimated at $264.5M (2023 FT Africa 100); reached unicorn status October 2024 ($200M Series C)
- **CitiPay vs. Moniepoint:** Moniepoint is purely B2B — no consumer wallet, no super-app verticals, no loyalty, no consumer BNPL. CitiPay wins on cross-vertical consumer data, T+0 closed-loop settlement, and the consumer ecosystem that ties spend across 6+ verticals.

#### NIBSS — The National Rails CitiPay Runs On
- **NIP (Nigeria Instant Payment):** ₦1.07 quadrillion (2024); 11.2B transactions; processed in milliseconds
- **National Payment Stack (NPS):** New ISO 20022-based upgrade launched November 2025; first live transaction "in milliseconds" between PalmPay and Wema Bank; **fintechs can now participate directly** without bank intermediary — significant for CitiPay's direct NIBSS connectivity
- **NIBSS NIP fee:** Reduced to ₦2/transaction (Jan 2026); banks charge consumers ₦10 minimum
- **NIBSS Direct Debit (NDD):** Mandate-based recurring debit — essential for CitiHomes rent collection and CitiSchools fees; customer signs mandate once, automatic monthly debits execute
- **Stamp duty:** ₦50 Electronic Money Transfer Levy on all transfers ≥₦10,000 (Jan 2026 CBN)

### 2.2 Global Super-App Payment Models

#### GrabPay (Southeast Asia) — The Blueprint
- GrabPay transaction volume: $5.8B in Q2 2025 (+29% YoY)
- Financial services revenue: $92M in Q2 2025 (+42% YoY)
- Loan disbursements: $420M in Q2 2025 (+51% YoY)
- Digital bank deposit base: $1.54B
- **How GrabPay became a profit centre:**
  1. Vertical integration: consumer already in Grab ecosystem → GrabPay is frictionless payment
  2. GrabFinancial: BNPL, insurance, wealth management — all higher-margin than payments
  3. Merchant float + working capital lending to GrabFood/GrabMart merchants
  4. Float invested for yield
  5. Full cross-vertical spending data → superior credit underwriting
  6. Network effects: merchants accept because consumers use; consumers use because merchants accept

#### Alipay (Ant Group) — The Float and Loyalty Model
- **Yu'e Bao ("leftover balance"):** Money market fund built directly into Alipay wallet. Minimum deposit: 1 yuan. By 2017: world's largest money market fund, 152M users, ¥810B ($117B) AUM — all from idle wallet balances.
- **The insight:** Every idle naira in a CitiPay wallet should earn yield. Yu'e Bao earned 4–6% annual yield vs. 0.35% bank savings rate.
- **Micro-lending:** Credit scoring from Alipay transaction data → unsecured loans at 15–24% annualised — higher margin than payments.
- **CitiPay translation:** CitiPay wallet idle balances → CBN T-bills (15–22% yield in 2025); CitiPoints as engagement layer; CitiScore from transaction history as credit underwriting engine.

#### M-Pesa — Why It Didn't Dominate Nigeria
- Scale globally: 40M+ users; $314B+ annual transactions; ~80% of Kenyan adult population
- **Why M-Pesa failed in Nigeria:**

| Factor | Kenya (M-Pesa succeeded) | Nigeria (M-Pesa didn't dominate) |
|---|---|---|
| Telecom structure | Safaricom monopoly 85% share | 4 operators at ~25% each — no champion |
| Regulatory model | Telco-led (Safaricom owned distribution) | Bank-led model mandated by CBN |
| Catalysing event | 2008 post-election crisis → mass adoption | No equivalent urgency moment |
| Bank penetration | Very low in 2007 → M-Pesa filled gap | More banks → urban Nigerians had alternatives |

- **The OPay/PalmPay disruption:** These app-based wallets under fintech licences effectively BECAME Nigeria's M-Pesa — faster, more feature-rich, better suited to smartphone-native Lagosians.
- **Implication for CitiPay:** The mobile money gap has been filled. CitiPay's advantage is closed-loop super-app payments — structurally different from and superior to M-Pesa for its use case.

#### Stripe Connect — The Architectural Template
- **Destination charges:** Platform collects full payment → routes portions to multiple connected accounts atomically
- **Split ratios:** Configurable per transaction (CitiEats order: 80% restaurant + 12% CitiMove + 8% platform in one atomic API call)
- **Platform fees:** Extracted automatically at capture — platform never chases revenue
- **Escrow:** Funds held pending trigger events (dispute resolution, service confirmation)
- **Why it's the template:** Stripe Connect's separate-charges-and-transfers model is exactly what CitiPay's internal ledger implements. The difference: CitiPay does this within its own closed system at near-zero cost. Stripe Connect charges 0.25% + $0.25 per payout; CitiPay's internal transfers cost only ₦2 NIBSS fee (and zero for wallet-to-wallet).

---

## 3. NIGERIAN CONSUMER PAYMENT BEHAVIOUR

### 3.1 Payment Method Market Share

| Payment method | Trend | Notes |
|---|---|---|
| Cash | 91% (2019 PoS) → ~40% (2024) | Rapidly declining |
| Digital (all) | 9% (2019) → ~60% (2024) | Rapidly growing |
| Bank transfer (NIP) | Dominant digital method | ₦1.07 quadrillion in 2024 |
| PoS card | Growing | ₦18.32T in 2024 |
| Mobile wallet (OPay/PalmPay) | Fastest growing | ₦79.5T in 2024 |

- Electronic transaction volume: 793M (2018) → 11.3B (2024) — **1,514% growth in 6 years**

### 3.2 USSD Banking
- Major codes: *737# (GTBank), *901# (Access Bank), and bank-specific codes
- 70M+ Nigerians still on feature phones — USSD is their only mobile banking channel
- 2024 H1 volume: 252M USSD transactions, ₦2.19T value — **declining** as smartphones penetrate
- Daily/weekly limits typically ₦20,000–₦100,000 depending on bank and KYC tier
- **CitiPay must provide USSD access** (*XXX#) to serve the 36% still financially excluded

### 3.3 Card Penetration
- Debit cards: ~35% of adults 15+; declining as mobile wallets grow
- Credit cards: ~2% of population — Nigeria is NOT a credit card market
- **Afrigo:** CBN's new domestic card scheme (2024–2025) — intended to reduce Visa/Mastercard fees; CitiPay should issue Afrigo-branded debit cards at PSB stage

### 3.4 NQR (Nigeria Quick Response Code)
- CBN's national QR standard; now the **second most popular PoS payment method** (2024)
- Significant adoption at small merchants who cannot afford traditional POS terminals
- CitiPay must support NQR natively — both for accepting payments and for consumer QR payments from CitiPay wallet

---

## 4. REGULATORY ENVIRONMENT

### 4.1 CBN Licensing Framework

| Licence Type | Min. Capital | What It Allows | Key Restrictions |
|---|---|---|---|
| **PSSP** | ₦100M–₦250M | Payment APIs and gateways for merchants | Cannot hold customer funds or issue wallets |
| **MMO** | ₦2 billion | Digital wallets, money transfers, bill payments, agent banking | Cannot accept traditional deposits; e-money only |
| **Switching & Processing** | ₦2 billion | Payment switching, card processing, clearing | Must maintain settlement guarantee funds |
| **PSB** | ₦5 billion | Accept deposits, issue debit cards, fund transfers, savings products | Cannot make loans, cannot operate forex; ≥25% agents in rural areas |

**CitiPay licensing roadmap:**
1. **PSSP (₦100–250M) — Pre-launch:** Immediate merchant payment gateway licence. Enables CitiEats, CitiMarket, CitiLive checkouts while MMO application is in process.
2. **MMO (₦2B) — Year 1–2:** Unlocks consumer wallets, agent banking, bill payments. What OPay and PalmPay operate under. Core CitiPay product.
3. **PSB (₦5B) — Year 3+:** Unlocks deposit-taking, debit card issuance, deeper financial services. Positions CitiPay as a near-bank.

### 4.2 KYC/AML Wallet Tiers (CBN Framework)

| Tier | Requirements | Daily Limit | Balance Limit |
|---|---|---|---|
| **Tier 1** | Phone number + NIN or BVN + passport photo + DOB | ₦30,000/day | Low |
| **Tier 2** | Tier 1 + government photo ID | ₦200,000/day | ₦500,000 |
| **Tier 3** | Tier 2 + liveness check + address verification | ₦5,000,000/day | Unlimited |

**CitiPay onboarding strategy:**
- Tier 1 at registration (phone + NIN/BVN) → sufficient for casual CitiEats orders
- Tier 2 prompt after ₦50,000 cumulative spend → photo ID required
- Tier 3 at ₦1M+ transactions or application for CitiHomes rent financing → liveness check (Smile ID SmartSelfie)

### 4.3 CBN Anti-SIM Swap Rules (May 2026)
- BVN phone number can only be changed **once per lifetime**
- Flagged BVNs placed on watchlist for up to 24 hours before transactions clear
- Mobile banking app restricted to **single device** at a time
- ₦20,000 transaction cap in **first 24 hours** of new device activation
- **TIRMS:** Banks can query in real-time if a phone number linked to a transaction has been recently SIM-swapped

### 4.4 NIBSS Direct Debit (NDD)
Mandate-based recurring debit. Customer signs mandate once (digitally); debits execute automatically. Essential for:
- CitiHomes monthly rent collection (after annual advance to landlord)
- CitiSchools quarterly fee collection
- Any CitiPay subscription product

### 4.5 CBN Regulatory Sandbox
Established 2020; formalised further 2026. Allows testing of innovative products — including those not covered by existing regulation — in a controlled environment **without requiring a full licence**. CitiPay should pilot **CitiRentScore** (alternative credit scoring using transaction data) and any insurance distribution products through the sandbox before scaling.

### 4.6 Compliance Obligations
- **NDPR:** Explicit consent for data processing; Data Protection Officer required; Data Protection Impact Assessments for new products; data deletion rights; NDPC fines up to 2% of annual gross revenue
- **PCI DSS:** Required for card data handling. Use Paystack/Flutterwave tokenisation initially to avoid PCI DSS burden; build own card vault at scale
- **CBN AML/CFT:** CDD at onboarding; EDD for PEPs; automated transaction monitoring; SARs to NFIU; 5-year records retention

---

## 5. CITIPAY CORE PRODUCT ARCHITECTURE

### 5.1 Internal Ledger

CitiPay operates a double-entry append-only ledger (similar to Stripe Ledger or TigerBeetle open-source):
- Every debit has a corresponding credit; zero-sum across the system
- Every transaction is immutable; balance computed from ledger history
- Supports: multi-account split (one payment → N recipients), escrow states, float accounts, CitiPoints ledger

**The CitiEats atomic settlement example:**
```
Consumer pays ₦5,000 for food order
↓
Single atomic ledger entry:
  DEBIT:  Consumer Wallet           ₦5,000
  CREDIT: Restaurant Account        ₦4,000  (80%)
  CREDIT: CitiMove Rider Account    ₦600    (12%)
  CREDIT: CityConnect Platform      ₦400    (8%)
  TIMESTAMP: 14:23:07.341
  STATUS: SETTLED
```
All three recipients see funds simultaneously. No float held between collection and payout. This is structurally impossible for a standalone processor like Paystack, which must route through NIBSS and settle to the merchant's bank the next day.

### 5.2 Split Payment Routing

CitiPay must support configurable split ratios per vertical:
- CitiEats: restaurant % + CitiMove rider % + platform %
- CitiMarket: merchant % + CitiMove % + platform %
- CitiLive: organiser % + platform % (with escrow until event confirmed)
- CitiServices: provider escrow release + platform % on completion
- CitiHomes: landlord escrow release + platform %

Splits are configured per vertical in platform settings; CitiPay enforces them atomically at payment time.

### 5.3 Escrow Architecture

CitiPay maintains multiple concurrent escrow states:

| Escrow Type | Trigger to Hold | Release Trigger | Float Yield |
|---|---|---|---|
| CitiHomes lease deposit | Tenant payment | Both parties confirm possession | Yes — CitiPay earns yield during hold |
| CitiHomes advance rent | Tenant annual payment | After CitiPay BNPL advance to landlord | Yes |
| CitiLive ticket proceeds | Ticket purchase | Event completion confirmed (check-in data) | Yes — held until event day |
| CitiServices provider escrow | Consumer books service | Service completed + consumer confirms | Yes |
| CitiMove COD | Rider collects cash | GPS delivery confirmation + photo | Brief — minutes |

**CitiPay earns T-bill yield on all escrow balances during hold periods** — a revenue stream with no cost of capital.

### 5.4 Float Management

| Float Pool | Year 2 Estimate | T-bill Yield (2025) | Annual Revenue |
|---|---|---|---|
| Consumer wallet balances | ₦2–5B | 19–22% | ₦380M–₦1.1B |
| Merchant escrow | ₦500M–1B | 19–22% | ₦95M–₦220M |
| CitiHomes lease deposits | ₦200M–500M | 19–22% | ₦38M–₦110M |
| CitiLive ticket proceeds (pre-event) | ₦50–200M | 19–22% | ₦9.5M–₦44M |
| **Conservative total (Year 2)** | **₦2.75B avg** | **~20%** | **~₦550M/year** |

**At scale:** OPay manages ~₦9 trillion/month in flows. At Year 5 with ₦20B average float at 16% yield: **₦3.2B/year from float alone.** Float becomes CitiPay's single largest revenue line — identical to how Yu'e Bao dominated Ant Group's early economics.

### 5.5 Consumer Wallet Features

- Account creation with progressive KYC (Tier 1 → Tier 3)
- Wallet funding: bank transfer (NIP), card top-up, USSD (*XXX#), cash via CitiPay agent
- **Peer-to-peer transfers:** Send to CitiConnect contacts by username/phone number — "Pay Chidi ₦2,000"
- **Bill payments:** PHCN electricity (EKEDC, IKEDC, BEDC), DSTv/GoTV/Startimes, airtime/data top-up, water
- **Savings pockets:** Ringfenced sub-wallets for specific goals ("December trip," "new phone") — idle pocket balances earn T-bill yield shared with consumer (a Yu'e Bao lite product)
- **Transaction history:** Categorised by vertical — "CitiEats spend: ₦45,000 this month; CitiLive: ₦12,000"
- **CitiPoints balance and redemption** interface
- **Recurring payment authorisations:** For CitiHomes rent (NIBSS Direct Debit mandate), CitiSchools fees
- **USSD access:** *XXX# for feature phone users — check balance, transfer, top up airtime
- **QR/NQR payment:** Consumer scans merchant QR or shows CitiPay QR for contactless payment

### 5.6 Merchant Tools

- **Merchant onboarding:** KYB — CAC verification, BVN of directors, business address
- **Payment acceptance:** QR code (NQR-compliant), payment link, CitiPay Terminal (POS), API integration
- **CitiPay Terminal:** Android-based POS with offline transaction queuing; syncs on reconnection; prints thermal receipt; accepts CitiPay QR, NQR, card, USSD
- **Settlement:** T+0 always for in-platform merchants (closed-loop); T+1 for external bank withdrawal
- **Sub-merchant accounts:** All CityConnect verticals (CitiEats restaurants, CitiMarket stores, CitiPharm pharmacies) operate as merchant sub-accounts with their own dashboard
- **Merchant analytics:** Revenue by day/week/month, average transaction value, top customers, peak hours
- **Refund management:** One-click refund to original payment method; refund from merchant balance or escrow

---

## 6. CITIPAY BNPL (BUY NOW PAY LATER)

### 6.1 CitiHomes Rent Now Pay Later

**Market benchmark:** Spleet charges 4% monthly on reducing balance; 15% equity contribution from tenant required; max ₦5M loan. Spleet recorded 1.2% NPL in beta with NIN/BVN gating. 68,000+ unfulfilled monthly requests demonstrate massive latent demand.

**CitiPay RNPL model:**
- CitiPay advances full annual rent to landlord on Day 1 (landlord gets T+0 settlement)
- Tenant pays 1/12 of annual rent + 3.5% monthly interest on reducing balance
- NIBSS Direct Debit mandate auto-debits tenant's bank account monthly
- CitiPay underwrites using CitiScore: payment history, CitiEats spend patterns, CitiID verification, BVN-linked account data
- **Revenue per ₦1M loan at 3.5% monthly:** Total interest ≈ ₦230,000 (23% effective annual rate) over 12 months
- NPL management: mandate auto-debit reduces NPL; CitiHomes lease provides underlying collateral; guarantor verification required for loans above ₦2M

### 6.2 CitiSchools Fee Financing
- Advance school fees per term (CitiSchools merchants get T+0 settlement)
- Parents pay in installments over the term
- 2.5% monthly on reducing balance (lower than rent financing — shorter term, lower risk)

### 6.3 CitiMarket Installments
- For high-value electronics/appliances (₦100,000+)
- Merchant paid upfront by CitiPay; consumer pays in 3–6 installments
- 3% monthly on reducing balance

### 6.4 Risk Assessment Without Credit Bureaus

CitiPay's proprietary CitiScore (because Nigeria's formal credit bureaus have thin data):

| Signal | Weight |
|---|---|
| CitiID verification (NIN match, BVN match, address verified) | 20% |
| CitiPay transaction history (frequency, average balance, bill payment regularity) | 30% |
| Cross-vertical spend patterns (CitiHomes enquiries, CitiEats ordering consistency) | 20% |
| NIBSS BVN-linked account data (salary credits, balance patterns) | 20% |
| Referral network quality | 10% |

---

## 7. CITIPAY AGENT NETWORK

### 7.1 Why Physical Agents Matter in Nigeria
- 26% of Nigerians remain financially excluded (EFInA 2023)
- 36% without formal financial inclusion still transact in cash
- Physical agents bridge: financially excluded users walk up with cash, walk away with funded CitiPay wallet

**OPay agent economics (the benchmark):**
- Agent gross earnings: ₦3,000–₦12,000/day
- Net after expenses: ₦15,000–₦20,000/month for full-time operator
- Agent charges: ~₦100–₦150 for ₦5,000 withdrawal; ₦250 for ₦10,000
- OPay estimated commission: 0.2–0.5% of transaction value per agent transaction

### 7.2 CitiMove Riders as CitiPay Agents — The Cross-Vertical Synergy
CitiMove riders are idle ~40–50% of their working day. CitiPay enables them to act as cash-in/cash-out agents during idle periods:
- Rider carries ₦50,000–₦100,000 float in CitiPay account
- Customer approaches rider at designated spots; rider exchanges cash for CitiPay wallet credit
- Rider earns ₦50–₦100 commission per transaction (additional income stream on top of delivery earnings)
- CitiPay gains distributed cash-in points without fixed-location investment
- Riders become more loyal to CitiMove (additional income dependency)

**No direct competitor precedent exists in Nigeria for this model — it is a genuine structural advantage.**

### 7.3 Agent Commission Structure

| Transaction Type | Agent Earns | CitiPay Earns |
|---|---|---|
| Cash-in (₦1,000–₦5,000) | ₦50 | ₦30 |
| Cash-in (₦5,001–₦20,000) | ₦100 | ₦50 |
| Cash-out (withdrawal) | ₦100–₦200 | ₦0–₦50 |
| Airtime top-up | 2% of rack rate | 1.5% |
| Bill payment (electricity/cable TV) | 1.5% | 0.5% |

---

## 8. CITIPOINTS (LOYALTY CURRENCY)

### 8.1 Earning Structure

| Activity | CitiPoints Earned |
|---|---|
| CitiEats order | 1 point per ₦100 spent |
| CitiMarket purchase | 1 point per ₦100 spent |
| CitiHomes rent payment (on-time) | 5 points per ₦1,000 paid |
| CitiLive ticket purchase | 2 points per ₦100 spent |
| CitiMove delivery (consumer) | 1 point per delivery received |
| Wallet top-up | 0.5 points per ₦100 funded |
| Referral (successful) | 500 points flat |
| Bill payment via CitiPay | 1 point per ₦100 |

### 8.2 Redemption

| Redemption | Rate |
|---|---|
| CitiEats discount | 100 points = ₦100 discount |
| CitiLive ticket upgrade | 500 points per tier |
| CitiMove delivery fee waiver | 200 points per delivery |
| CitiHomes rent credit | 1,000 points = ₦500 credit |
| Airtime/data top-up | 100 points = ₦100 airtime |

### 8.3 Economics and Tier System

- **Cost to CitiPay per point redeemed:** ~₦0.80–₦1.00 (depending on vertical margin at redemption point)
- **Breakage rate:** Industry standard 20–30% of points never redeemed — reduces actual cost
- **At scale:** 100,000 users × 5,000 points/month × 25% redemption × ₦0.90 = ₦112.5M/month loyalty cost, offset by repeat purchase behaviour

| Tier | Lifetime Spend | Benefits |
|---|---|---|
| Bronze | ₦0–₦100,000 | Standard earn rate |
| Silver | ₦100,001–₦1,000,000 | 1.5× earn; priority support |
| Gold | ₦1,000,001–₦5,000,000 | 2× earn; free CitiMove deliveries |
| Platinum | ₦5,000,001+ | 3× earn; dedicated account manager; CitiLive VIP access |

**Anti-fraud:** Velocity caps on CitiPoints earning per transaction type; points earned only on completed, non-refunded transactions; cooldown on referral points pending referee's first real transaction.

---

## 9. FRAUD PREVENTION

### 9.1 SIM Swap Fraud Prevention Stack

Nigeria digital payment fraud: ₦52.26B in 2024 → ₦25.85B in 2025 (51% drop from NIBSS/CBN interventions). Lagos = 63% of incidents.

**CitiPay's fraud stack:**
1. **TIRMS integration:** Query CBN/NCC's Telecom Identity Risk Management System before any sensitive transaction — real-time check if phone number was recently SIM-swapped
2. **BVN cooling period:** Block high-value transactions for 24 hours after any phone number change (aligned with CBN May 2026 rules)
3. **Device fingerprinting:** App binds to device fingerprint; new device triggers 24-hour ₦20,000 cap + verification
4. **Single-device rule:** Only one device registered per CitiPay account; second device triggers full re-verification
5. **Velocity limits:** Flag and pause transactions exceeding unusual frequency/amount (e.g. 5 transfers >₦50,000 in 10 minutes)
6. **Biometric step-up:** For Tier 3 and transactions >₦500,000, require face ID or fingerprint (not just PIN)

### 9.2 2FA Strategy (Beyond SMS OTP)
Given OTP interception via SIM swap:
1. **In-app push authentication:** User approves transaction in CitiPay app rather than typing an SMS code
2. **TOTP:** Google Authenticator/Authy-style time-based OTP for high-value operations
3. **Biometric authentication:** Face ID/fingerprint as primary factor for transactions >₦100,000
4. **Transaction signing:** High-value transfers require biometric + secondary PIN (two distinct factors, neither is SMS)

---

## 10. T+0 SETTLEMENT — THE COMPETITIVE ADVANTAGE

### 10.1 Settlement Comparison

| Provider | Settlement Model | Merchant Experience |
|---|---|---|
| Paystack | T+1; Payout on Demand at +1% | Waits until next business day |
| Flutterwave | T+1 | Same delay |
| OPay (to OPay wallet) | Instant (closed-loop) | T+0 internal only |
| Moniepoint (internal) | Instant | T+0 internal only |
| Eventbrite | T+5–7 | Organisers wait ~1 week post-event |
| **CitiPay** | **T+0 always — in-platform** | **Instant — structural advantage** |

### 10.2 What T+0 Means Per Vertical

- **CitiEats restaurant:** Capital-free operation; can reorder supplies same day with today's revenue
- **CitiLive event organiser:** Ticket proceeds available instantly vs. 5–7 days post-event (Eventbrite standard); pre-event cash advance possible
- **CitiHomes landlord:** Annual rent advanced to landlord on Day 1; tenant pays monthly — landlord has no exposure
- **CitiMove rider:** Earnings settle after every single delivery; critical for gig workers managing daily cash flow. No competing platform offers this.
- **CitiPharm pharmacy:** Medication order revenue available immediately for restocking

### 10.3 Why T+0 Is Structurally Impossible for Standalone Processors
Paystack must: collect from consumer's bank/card → route through NIBSS (₦2 fee) → settle to merchant's bank (next business day). CitiPay IS the bank on both sides of every in-platform transaction — both consumer and merchant hold CitiPay accounts. Settlement is an internal ledger entry completed in milliseconds.

---

## 11. REVENUE MODEL

### 11.1 Transaction Take Rate

| Transaction Type | CitiPay Rate | Benchmark |
|---|---|---|
| In-platform wallet-to-wallet | 0.5–0.8% | Paystack: 1.5%; Flutterwave: 1.4% |
| External card top-up (card → wallet) | 1.5% + ₦100 | Standard card processing cost pass-through |
| Wallet → external bank (withdrawal) | 0.5% capped ₦1,000 | Paystack Payout on Demand: 1% |
| International (remittance in) | 1–1.5% + FX spread | Flutterwave Send: 0–1.5% |

**Why CitiPay can afford lower in-platform rates:** No NIBSS fee on internal transfers; no card network fee (no Visa/Mastercard on wallet-to-wallet); revenue recovered through float, BNPL, and cross-vertical margin. Payment is a loss leader for the financial services business.

### 11.2 Complete Revenue Model (Year 2 Estimates)

| Revenue Stream | Unit Economics | Year 2 Estimate |
|---|---|---|
| Transaction fees (in-platform) | 0.6% of GMV | ₦600M (on ₦100B GMV) |
| Withdrawal fees | 0.5% capped ₦1,000 | ₦120M |
| Bill payment commission | 1.5–2% on utilities/airtime | ₦80M |
| Agent network (cash-in/cash-out) | ₦30–₦50 per transaction | ₦60M |
| **Float / T-bill yield** | ~20% on ₦2.75B avg float | **₦550M** |
| **CitiHomes BNPL interest** | 3.5% monthly (₦500M book) | **₦210M** |
| CitiMarket installments | 3% monthly (₦200M book) | ₦72M |
| Working capital bridge | 0.5% on ₦2B advanced | ₦10M |
| FX / remittance spread | 1.5% + spread | ₦50M |
| CitiPay Terminal + subscription | ₦50k–100k device + ₦5k/mo | ₦30M |
| Premium API access (B2B) | Monthly SaaS fee | ₦20M |
| **TOTAL (Year 2, conservative)** | | **~₦1.8B/year** |

*Assumes: 500K registered users; 100K monthly active; ₦100B annualised GMV; ₦2.75B average float; ₦700M BNPL book.*

### 11.3 Float Revenue at Scale

| Scenario | Avg Float | Yield | Annual Float Revenue |
|---|---|---|---|
| Conservative (Year 2) | ₦1B | 18% | ₦180M |
| Base (Year 3) | ₦5B | 17% | ₦850M |
| Scale (Year 5) | ₦20B | 16% | **₦3.2B** |

At scale, float becomes CitiPay's single largest revenue line — the Yu'e Bao model applied to Lagos.

---

## 12. SUPER-APP PAYMENT ADVANTAGES SUMMARY

| Capability | CitiPay | Paystack | Flutterwave | OPay |
|---|---|---|---|---|
| T+0 settlement (always) | ✓ | Only at +1% fee | ✗ | Only internal |
| Consumer wallet | ✓ | ✗ | ✗ | ✓ |
| Cross-vertical spending data | ✓ (6 verticals) | ✗ | ✗ | Partial |
| Closed-loop zero-fee internal transfers | ✓ | ✗ | ✗ | Partial |
| Float yield | ✓ | ✗ | ✗ | ✓ |
| BNPL | ✓ | ✗ | ✗ | ✗ |
| Escrow (native) | ✓ | ✗ | ✗ | ✗ |
| CitiPoints loyalty | ✓ | ✗ | ✗ | ✗ |
| Agent network (incl. CitiMove riders) | ✓ | ✗ | ✗ | ✓ |
| Atomic split payments | ✓ | Available, T+1 | Available, T+1 | ✗ |
| USSD access | ✓ | ✗ | ✗ | ✓ |
| NIBSS Direct Debit (recurring) | ✓ | Partial | ✗ | ✗ |

**The structural moat:** CitiPay is simultaneously the processor AND the consumer wallet AND the merchant account. This eliminates every friction point standalone processors face — and generates float yield, BNPL interest, and cross-vertical credit data that no single-vertical fintech can replicate.

---

## 13. BUILD PRIORITIES

### MVP (Phase 1 — PSSP licence)
- CitiPay wallet (Tier 1 + Tier 2 KYC)
- Wallet funding: bank transfer, card top-up
- In-platform payment processing for all CityConnect verticals
- Atomic split payment routing (restaurant + rider + platform)
- CitiMove rider instant earnings settlement
- Basic bill payments (airtime, electricity)
- CitiPoints earning and basic redemption
- USSD access (*XXX#)

### Phase 2 (MMO licence)
- Full consumer wallet with savings pockets + T-bill yield sharing
- Agent network onboarding (CitiMove riders first)
- CitiHomes Rent Now Pay Later (BNPL product)
- NIBSS Direct Debit integration for recurring payments
- CitiLive ticket proceeds escrow
- CitiPay Terminal (POS hardware)
- Peer-to-peer transfers ("Pay Chidi")
- NQR merchant QR payments

### Phase 3 (PSB licence)
- Deposit-taking (interest-bearing CitiPay savings account)
- Afrigo debit card issuance
- CitiRentScore → third-party credit bureau sharing
- CitiMarket installments (BNPL for electronics)
- Working capital loans for CitiEats restaurants and CitiMarket merchants
- International remittance (diaspora inbound)
- Full CitiScore credit underwriting model
