# CitiPharm — Pharmacies & Medical Supplies Vertical

> Independent pharmacies, drugstores, and medical supply retailers in a city.
> Every place to buy medicine — with a full dispensing and business management
> stack built for the pharmacist, not just an order router bolted on.
>
> Note: CitiPharm is NOT telemedicine or doctor-booking. It is specifically the
> pharmacy business: dispensing medications, selling OTC products, managing
> prescriptions, inventory, and patient safety.

---

## The Gap We Fill

Independent pharmacies in Lagos, Nairobi, Accra, and comparable cities are
the primary point of medicine access for hundreds of millions of people. Yet
the typical independent pharmacy operates with:

- **Paper inventory ledgers** — no digital stock count, no expiry date system,
  stockouts discovered only when the shelf is empty
- **No patient records** — a customer collecting chronic medication monthly is
  a stranger on every visit
- **No prescription management** — paper prescriptions arrive, are checked
  manually, are filed or lost
- **No insurance claims capability** — NHIA/NHIS accreditation is available
  but the claims process is so burdensome that only 17% of Nigerian LGAs have
  an accredited pharmacy (fewer than 7% of registered community pharmacies
  participate)
- **Cash-only settlement** — no wallet integration, no credit extension to
  trusted regulars
- **No demand forecasting** — buying decisions are gut-feel, leading to
  concurrent stockouts and overstock of expiring drugs
- **No controlled-substance audit trail** — opioids and Schedule equivalents
  are logged in a notebook if at all

Key numbers that frame the problem:
- Pharmacies lose over 50% of sales due to late restocking (Lifestores research)
- Expiry losses run 5–10% of stock value per year for pharmacies without
  digital tracking
- NAFDAC 2024 Traceability Regulations now mandate GS1-standard batch, expiry,
  and serial data recording — paper-ledger pharmacies face fines up to ₦5M
- mPharma Mutti members report 75%+ no stockouts; 70%+ experience lower prices
- Field Intelligence's model achieved 25% average annual pharmacy revenue growth
  across 700+ African pharmacies

CitiPharm gives an independent pharmacy capabilities that rival a Boots or CVS
digital operation — at a price point suited to thin-margin micro-retailers —
while adding CitiMove delivery, CitiPay settlement, NHIA claims automation,
and city-level demand intelligence that no standalone pharmacy app can provide.

---

## Competitors Studied

### Consumer-Facing Platforms

| Platform | Geography | Strengths | Key Gaps |
|---|---|---|---|
| **mPharma / Mutti** | Ghana, Nigeria, 8+ African countries | Pooled purchasing drives prices down 30–40%; Bloom inventory software; 400,000+ Mutti loyalty members | Does not expose a full consumer app; no prescription workflow; no delivery; no full PMS |
| **Lifestores / OGApharmacy** | Nigeria | PharmIQ ERP with sales, inventory, patient records, predictive ordering; VIVA chronic disease programme | Limited reach; no delivery vertical; consumer app minimal; no drug interaction check at checkout |
| **Remedial Health** | Nigeria | B2B distribution with verified suppliers, credit, logistics | No consumer ordering; no dispensing workflow; pure procurement play |
| **Field Intelligence / Shelf Life** | Nigeria, Kenya | Consignment model eliminates working capital; real-time demand across 700+ pharmacies | No consumer app; pharmacist cedes inventory control; not a PMS replacement |
| **MyDawa / MYDAWA** | Kenya | Chronic disease reminders, one-click refills, consultations | Narrow reach; no pharmacy PMS tools |
| **PharmEasy** | India | 19,000+ pin codes; 1 lakh+ products; diagnostic tests; subscription refill reminders | India-specific supply chain; no Africa presence |
| **1mg (Tata Health)** | India | Drug info (side effects, interactions, cheaper alternatives); OTC + Rx; teleconsultation | India-specific; strong on content, weak on pharmacy ops |
| **Boots** | UK, Ireland | NHS prescription integration; click-and-collect; loyalty; online doctor; medication reminders | Developed-market regulatory environment only; NHS integration non-transferable |
| **CVS / Walgreens** | USA | Scan-to-refill; drug interaction check; family prescription management; same-day delivery | US-only; tightly integrated with US insurance ecosystem |

### Pharmacy Management Software

| Platform | Geography | Strengths | Gap for Emerging Markets |
|---|---|---|---|
| **PioneerRx** | USA (most-installed independent pharmacy PMS) | Full dispensing workflow; eCare Plans; inventory; POS; compliance reporting | $595–$1,999/month — unaffordable for African pharmacy; US-centric drug database; no African regulatory modules |
| **RxNT** | USA | Cloud-based; e-prescribing; formulary checking; real-time eligibility | US insurance-only; no NHIA/PCN/NAFDAC workflows |
| **Kroll** | Canada, some global | Hospital and retail PMS; robust dispensing audit trail | Enterprise pricing; no Africa localisation |
| **DispensaryManager / Swisspharm** | UK / Australia | Full dispensing + PMR; NHS/PBS-integrated | Jurisdiction-specific; not portable |
| **Medbook Africa / Robisearch** | Kenya | Basic pharmacy management / POS | Early-stage or POS-only; no full dispensing workflow |

### Drug Safety & Interaction APIs

| Tool | What It Provides | Fit for CitiPharm |
|---|---|---|
| **DrugBank DDI API** | 1.4M interactions; daily updates; severity + mechanism descriptions | Best fit for CitiPharm catalogue integration |
| **NLM Interaction API** | Free; DrugBank + High Priority DDI list; up to 20 req/sec | Free tier usable for MVP |
| **Truepill Patient Safety API** | Drug Utilization Review (DUR); DDI + drug-disease + drug-allergy; age/gender precautions; 100,000 Rx/day capacity | Most complete for pharmacy checkout safety at scale |
| **Epocrates** | Drug interaction check for 30 drugs; Rx/OTC monographs; black box warnings | Mobile-first; API via AthenaHealth |

### Key Findings
- **No affordable, mobile-first PMS** exists for the African independent pharmacy.
  PioneerRx costs $595–$1,999/month and is US-only.
- **NHIA non-participation** is primarily a software/process problem, not a
  willingness problem — "tedious claim filling" is the cited reason. Solvable.
- **No platform** combines consumer ordering + pharmacy PMS + NHIA claims +
  drug interaction checking + CitiMove delivery in one product. That is
  CitiPharm's position.
- **NAFDAC 2024 Traceability Regulations** create a compliance mandate for
  batch/expiry/serial tracking that CitiPharm satisfies automatically — while
  paper-ledger pharmacies face fines up to ₦5,000,000.

---

## Consumer Features

### Discovery and Drug Search

- Multi-modal search: by brand name, generic name, active ingredient (INN),
  symptom, medical condition, or NAFDAC number
- Canonical drug index: deduplicated catalogue linking all brands to their
  generic equivalent and active ingredient; price comparison across nearby
  pharmacies
- Pharmacy locator: map view showing live stock availability, operating hours,
  distance, ratings
- Generic alternative suggestion: at drug detail page, all in-stock alternatives
  with the same active ingredient ranked by price; savings displayed in local
  currency
- Drug information cards: dosage guidance, route of administration, common side
  effects, storage temperature, pregnancy/nursing flags, black box warnings
  (sourced from DrugBank or NLM)
- Symptom-to-drug lookup: patient enters symptom → system suggests appropriate
  OTC remedies with dosage guidance; Rx drugs not surfaced without prescription

### Prescription Workflow

| Stage | Feature |
|---|---|
| **Upload** | Patient photographs prescription; OCR extracts drug names and dosages to pre-fill cart |
| **Pharmacist verification queue** | Routes to chosen pharmacy; pharmacist reviews image, confirms quantities and dosages, adds clinical notes |
| **Controlled substance gate** | Scheduled/controlled drugs enforce pharmacist-only approval; no self-service |
| **Status tracking** | Received → Pharmacist reviewing → Approved → Dispensing → Ready / Out for delivery |
| **Rejected prescriptions** | Pharmacist rejects with reason; patient guided to re-upload or visit in person |
| **Refill management** | Push notification when refill is due; one-tap re-order restores the same cart to the same pharmacy |
| **Auto-refill subscription** | Chronic patients opt into monthly auto-refill; pharmacy pre-packs and ships without patient action |
| **Digital refill token** | For chronic conditions, pharmacist issues a digital refill authorization valid for a defined window (e.g. 90 days, 3 refills) |

### OTC Self-Service

- Category browsing: pain relief, cough/cold, vitamins, wound care, family
  planning, skincare, etc.
- Drug interaction check at checkout: patient's current medication list
  cross-checked against cart using DrugBank/Truepill API; warnings shown with
  severity levels before confirming
- Expiry transparency: batch expiry date shown per product; items within 60
  days flagged with a discount; items within 30 days blocked from sale
- Quantity limits: system enforces NAFDAC/PCN-defined limits for codeine-
  containing and other restricted OTCs
- Reorder past purchases in one tap

### Medication Management (Post-Purchase)

- **Medication reminder**: patient configures dosage schedule; CitiPharm sends
  push notifications at dose times
- **Adherence tracking**: "Did you take your dose?" check-in; history calendar
  visible to patient and pharmacist
- **Drug interaction manager**: persistent "My Medications" list; full
  interaction report across the patient's complete regimen
- **Caregiver mode**: parent/spouse/designated agent manages a dependent's
  medication list and ordering
- **Chronic disease dashboard**: condition-specific view (hypertension, diabetes,
  asthma) showing refill status, adherence, health tips

### Payment and Insurance

- CitiPay wallet (instant, no card friction)
- NHIA/HMO claim: patient enters enrollment ID; system submits claim; patient
  pays co-payment only
- Credit (buy now, pay on payday) via CitiPay credit facility for enrolled
  patients
- Delivery via CitiMove with real-time rider tracking (cold-chain-capable
  option for insulin, vaccines)

---

## Pharmacy Management Features

### Prescription Management System (PMS)

- **Prescription inbox**: queue with patient name, upload timestamp, drug list,
  urgency flag (chronic vs. new); filterable by status, drug type, patient
- **Pharmacist verification UI**: full-resolution prescription image viewer
  with zoom; tap each drug line to confirm name, strength, dosage form,
  quantity, directions; editable where OCR misread
- **Two-pharmacist sign-off**: configurable — controlled substances and high-
  risk drugs (warfarin, insulin, lithium) require a second pharmacist to
  counter-sign before dispensing is authorised
- **Clinical notes**: pharmacist attaches dispensing notes to any order; stored
  in patient record
- **Prescription archive**: every prescription image, pharmacist decision,
  counter-signature, and timestamp stored immutably; 7-year default retention
  for PCN/NAFDAC audit

### Drug Dispensing Workflow

- **Dispense screen**: per drug line — name, strength, form, quantity, lot
  number to pull, expiry date of batch
- **Barcode / QR scan verification**: pharmacist scans the physical stock;
  system verifies it matches the approved drug before handover
- **Label printing**: patient name, drug name, strength, dose instructions,
  dispensing date, expiry date, pharmacist name, pharmacy name, batch/lot number
- **Expiry gate**: system blocks dispense if scanned batch expires within 30
  days; pharmacist prompted to select another batch or return for credit
- **High-alert drug dosage confirmation**: for insulin, digoxin, warfarin,
  methotrexate, opioids — system shows an explicit "confirm dose is correct
  for this patient" prompt before dispense can proceed
- **Dispensed record**: who dispensed it, timestamp, batch number, patient ID,
  prescription reference — immutable audit trail

### Inventory Management

- Real-time stock ledger: every dispense, goods-received entry, and adjustment
  updates stock count instantly
- Batch / lot number tracking: every receipt logs supplier, PO, batch number,
  manufacture date, expiry date, quantity; every dispensed unit traces to its
  original batch
- **Expiry date dashboard**:
  - < 30 days: action required — return to supplier or write off
  - 30–60 days: near-expiry consumer discount (auto-activatable by pharmacist)
  - 60–90 days: early warning
- **Near-expiry consumer discount**: pharmacist sets a % discount on near-expiry
  stock; discount visible to consumers on marketplace, increasing sell-through
  before write-off
- Low-stock alerts: configurable par levels per drug; in-app and SMS alert when
  stock falls below par
- Stockout prediction: based on 90-day dispense velocity, system predicts days-
  to-stockout and triggers a reorder recommendation
- Variance / shrinkage detection: monthly flag when physical count differs from
  system count beyond a configurable threshold; forces investigation log
- Multi-location inventory: unified view for multi-branch pharmacies; inter-
  branch transfer requests from the dashboard

### Drug Procurement

- Approved supplier directory: only NAFDAC-verified distributors; blocks
  purchases from unverified sources
- Purchase order creation from low-stock alert or manual; PO includes drug
  name, strength, form, quantity, preferred supplier, expected unit price
- Price comparison: last purchase price and current quoted price from each
  supplier displayed per drug
- Goods received note (GRN): staff scans batch number, expiry date, quantity
  received; linked to PO; discrepancies flagged
- NAFDAC number verification: every received stock's NAFDAC registration number
  verified against NAFDAC's published register; unregistered drugs cannot be
  accepted into inventory
- Supplier performance tracking: average lead time, fill rate, price trend,
  incident frequency per supplier
- Pooled purchasing (optional): opt into CitiPharm's network purchasing
  programme for volume-negotiated prices (similar to mPharma model)

### Patient Medication Records (PMR)

- Per-patient record: every dispense logged — drug, dose, quantity, prescribing
  doctor (if captured), date, pharmacist
- Complete dispense history across all visits to that pharmacy
- **Interaction check at dispense**: runs patient's current active medications
  against the new drug using DrugBank/Truepill API; pharmacist sees warnings
  with severity ratings before confirming
- Allergy record: patient's known allergies stored; system alerts pharmacist
  if a drug being dispensed is contraindicated
- Pharmacist clinical notes per patient ("patient on dialysis — renally-adjusted
  dosing required")
- Data portability: patient views their own history in the consumer app; can
  share a PDF or digital token with any other CitiPharm-registered pharmacy

### NHIA / Insurance Claims Processing

- **NHIA accreditation workflow**: guided checklist, document upload portal,
  status tracking — reduces the barrier cited as the #1 reason pharmacies
  don't participate
- **Claim submission at dispense**: pharmacist selects scheme when patient
  presents NHIA/HMO card; system auto-populates claim form from dispense
  record; one-tap submit
- **NHIA medicines price list**: maintained digitally in CitiPharm; co-payment
  calculated automatically at checkout — no manual lookup
- Claim status tracking: submitted / approved awaiting payment / rejected
  (with reason) / paid — total outstanding receivable visible at a glance
- Rejection management: system flags reason and guides correction + resubmission
- Monthly reconciliation report: total submitted, paid, outstanding; exportable

### Controlled Substance Management

- Dedicated scheduled drug register separate from regular inventory
- Every movement logged: receipt, dispense, transfer, waste/destruction —
  timestamp, pharmacist ID, reason
- Perpetual running balance; variance triggers automatic incident report
- **Prescription enforcement**: controlled substance cannot be dispensed without
  a linked, pharmacist-verified prescription — no OTC walk-in
- **Two-person verification**: second staff member witnesses and countersigns
  every controlled substance dispense
- Destruction / waste logging with quantities, witness, and method
- PCN controlled substance periodic report auto-generated from transaction logs

### Financial Management

- Daily sales dashboard: real-time revenue by payment type (cash, CitiPay,
  insurance receivable); Rx vs. OTC; comparison to prior period
- CitiPay settlement: sales settle to pharmacy's CitiPay merchant wallet on
  T+1 basis (configurable)
- Credit patient ledger: outstanding balances per patient, due dates, payment
  reminders; debt aging report (30/60/90+ days)
- Expense tracking: rent, staff, utilities, supplier payments; simple P&L
- Tax reporting: VAT-applicable sales summaries for FIRS (Nigeria) / KRA
  (Kenya) — jurisdiction-configurable

### Staff Management

- Role-based access: Owner / Superintendent Pharmacist / Pharmacist / Pharmacy
  Technician / Cashier — each with defined dispensing permissions
- **Pharmacist license verification**: PCN registration number verified on
  onboarding and re-verified periodically; licensed status embedded in every
  dispense record
- Dispensing authority log: tracks which staff member performed every action
- Shift log: open/close shift; shift summary of all dispenses, cash, CitiPay
  settlements

### Analytics and Business Intelligence

- Top-selling drugs by revenue, units dispensed, margin
- **Expiry risk dashboard**: total stock value at risk by time bucket; ROI
  of near-expiry discounting vs. write-off
- Supplier performance scorecard: lead time, fill rate, price trend, incidents
- Revenue by category: Rx vs. OTC; chronic vs. acute; insurance vs. cash;
  delivery vs. pickup
- Patient cohort reports: active (dispensed in last 30/60/90 days); lapsed
  (90+ days — trigger re-engagement)
- **Demand seasonality**: aggregated city-level data across all CitiPharm
  pharmacies shows which drugs spike in Q4 (malaria season), which are flat —
  helps pharmacy plan procurement
- Gross margin by drug: purchase price vs. sell price vs. NHIA reimbursement
  rate; identifies unprofitable lines or renegotiation targets

### Marketing and Patient Engagement

- Loyalty points: pharmacy configures scheme; patients earn CitiPoints;
  redeemable against future orders
- Automated refill reminder campaigns (push/SMS) with optional discount
- Health tip broadcasts to opted-in patient base
- New patient welcome with introductory discount voucher
- Re-engagement campaign for patients inactive 90+ days

---

## Safety and Compliance

| Requirement | CitiPharm Implementation |
|---|---|
| **Prescription verification before dispensing** | Hard gate in code — no Rx drug ships or is dispensed without pharmacist digital sign-off; not a policy, not bypassable |
| **Controlled substance audit trail** | Immutable timestamped log of every movement; perpetual inventory; two-person verification; monthly PCN register report; satisfies NAFDAC requirements |
| **Expiry date enforcement** | Items within 30 days of expiry are system-blocked from consumer sale and from pharmacist dispense; override only permitted for destruction/return documentation |
| **Drug interaction warning at checkout** | Consumer: DrugBank/Truepill checks cart against patient's saved medication list; Pharmacist: interaction check runs again at dispense against full PMR |
| **NAFDAC number verification** | Every drug in catalogue carries its NAFDAC registration number; received stock verified against NAFDAC's published register; unregistered drugs cannot be listed or stocked |
| **NAFDAC 2024 Traceability Regulations** | CitiPharm records GS1-standard GTIN, batch number, expiry date, serial number for every stock receipt; 48-hour discrepancy reporting built in — satisfies the October 2024 regulations automatically |
| **PCN pharmacist license verification** | PCN registration verified on onboarding and periodically re-verified; licensed status embedded in every dispense record |
| **PCN pharmacy registration** | Pharmacy premises certificate uploaded on onboarding; certificate number displayed publicly on marketplace listing; expired certificates trigger a grace period warning then marketplace suspension |
| **Quantity limits on restricted OTCs** | NAFDAC-defined purchase limits for codeine-containing and other restricted OTCs enforced at checkout; same-basket duplicates blocked |
| **Pediatric / geriatric dosage flags** | Age-range dosage mismatches flagged at dispense when patient age is on record |
| **Cold chain handling** | Insulin, vaccines, and other cold-chain drugs flagged in catalogue; delivery offered only when cold-chain-capable CitiMove option is available; store-and-collect is default |
| **Kenya equivalent (PPB/KEBS)** | For Kenya deployments: Pharmacy and Poisons Board registration and KEBS standards replace NAFDAC/PCN; platform schema supports jurisdiction-configurable regulatory bodies |
| **Data privacy (NDPR)** | Patient medication history and prescription images stored encrypted at rest; pharmacist access requires patient to be registered at that pharmacy; patients can revoke access |

---

## CitiPharm Unique Advantages

| Advantage | How It Works | Why a Standalone App Cannot Match It |
|---|---|---|
| **CitiMove medication delivery** | CitiPharm taps the existing CitiMove rider fleet for same-hour delivery; cold-chain-capable option for insulin/vaccines | A standalone pharmacy app must negotiate its own last-mile; unit economics are brutal without an existing fleet |
| **CitiPay instant settlement** | T+1 settlement in pharmacy's CitiPay merchant wallet; patients pay from CitiPay wallet with no card friction | Standalone apps integrate 1–2 payment gateways with manual reconciliation; insurance receivables are a separate accounting problem |
| **CitiPay patient credit** | Patient's CitiPay credit history (from other verticals) informs a credit limit for pharmacy purchases; CitiPay underwrites the credit risk | Standalone pharmacy apps have no cross-vertical spend data to underwrite credit |
| **Cross-vertical health context** | Chronic disease flag in CityConnect health profile pre-populates refill basket and suppresses redundant information requests | Siloed app has no knowledge of other health interactions |
| **CitiStay travel medicine** | Patient books a CitiStay hotel → CitiPharm surfaces a travel medicine kit prompt; ordered from nearest open pharmacy with CitiMove delivery to the hotel | No standalone pharmacy app has visibility into a hotel booking event |
| **CitiLive crowd health** | Large CitiLive event → CitiPharm alerts nearby pharmacies to stock up on ORS, pain relief, blister packs; opting-in pharmacies appear as "Official Event Pharmacy" on the event page | No standalone pharmacy app has event-booking data |
| **City demand signal** | With hundreds of pharmacies on platform, CitiPharm produces a city-level drug demand heatmap; pharmacies see whether a seasonal illness is trending in their district | A standalone app for one pharmacy has no network effect |
| **Unified patient identity** | CityConnect residents are already KYC-verified; no separate pharmacy account registration; prescriptions linked to verified identity | Standalone pharmacy app requires its own onboarding and ID verification |
| **NHIA claims routing** | CitiPay can route NHIA reimbursements directly to pharmacy's wallet, reducing the 30–90 day lag that is the #1 reason pharmacies avoid NHIA participation | Standalone apps have no payments infrastructure for insurance routing |
| **Super-app distribution** | CitiPharm is discoverable to the entire CityConnect resident base from day one | Standalone pharmacy app starts with zero users; must spend on acquisition |

---

## What CitiPharm Replaces

| What the Pharmacy Uses Today | CitiPharm Replacement | Value Created |
|---|---|---|
| Paper stock ledger updated manually | Real-time digital inventory with barcode scan | Eliminates stockout blindness; 10–15% reduction in lost sales |
| No expiry tracking (drugs expire on shelf) | Expiry date dashboard; 30-day hard block; near-expiry consumer discount | Converts expiry losses into discounted sales; reduces write-offs running 5–10% of stock value/year |
| Paper prescription filing cabinet | Digital prescription archive with OCR, pharmacist sign-off, immutable audit trail | PCN/NAFDAC compliance; medical-legal protection; searchable records |
| No patient records (stranger on every visit) | Patient Medication Record (PMR) per registered patient | Enables interaction checking, adherence counselling, refill reminders |
| Word-of-mouth refill reminders | Automated push/SMS refill notifications; auto-refill subscription | Increases chronic patient retention |
| Cash box and manual daily tally | CitiPay settlement dashboard; daily sales report; P&L | Real-time financial visibility; 1-day cash settlement |
| No insurance participation (too complex) | Guided NHIA accreditation + one-tap claim submission | Opens a new revenue channel; reduces patient out-of-pocket cost |
| Notebook for controlled substance log | Immutable digital controlled substance register; PCN report auto-generated | Legal compliance; eliminates regulatory risk; NAFDAC fine avoidance |
| Phone calls to distributors to check prices | Supplier catalogue with price comparison; purchase orders | 10–20% procurement cost reduction through price transparency |
| No marketing capability | Loyalty points; refill campaigns; health tip broadcasts | Increases repeat visit rate; chronic disease enrolment grows basket size |
| No delivery | CitiMove integration for same-day delivery | Opens homebound, elderly, and time-poor customer segments |
| No drug interaction checking | DrugBank/Truepill API at checkout and at dispense | Reduces dispensing errors; reduces pharmacy liability |
| Notebook for staff actions | Role-based access; dispensing authority log; shift summary | Accountability; enables multi-staff operations |
| NAFDAC traceability non-compliance | Automatic GS1-standard batch/expiry/serial recording | Avoids fines of up to ₦5,000,000 per violation |

---

## Revenue Model

| Revenue Stream | Rate / Structure | Notes |
|---|---|---|
| **SaaS — Starter** | ₦15,000/month (~$9.50 USD) | Core PMS: inventory, dispense, patient records, basic reporting; no marketplace listing |
| **SaaS — Growth** | ₦35,000/month (~$22 USD) | Starter + NHIA claims + controlled substance register + analytics + marketplace listing |
| **SaaS — Enterprise** | ₦80,000/month per chain (up to 5 branches) + ₦10,000 per additional branch | Full feature set + priority support + custom reporting |
| **Marketplace commission** | 8–12% of consumer order value | OTC and Rx orders placed through the consumer marketplace; consumer pays no markup |
| **CitiMove delivery fee** | ₦500–₦1,500 per delivery (distance tier) | Majority to rider; small platform cut; consumer pays |
| **NHIA claims facilitation** | 2–3% of successful claim value | Charged on success only; aligns incentives with the pharmacy |
| **Pooled purchasing margin** | 3–5% of procurement value | Pharmacy still pays less than current direct supplier price; net positive for pharmacy |
| **Patient credit facilitation** | 3–5% of credit value | Underwritten through CitiPay; pharmacy bears no credit risk |
| **Data intelligence (B2B)** | Annual licence per data buyer | Anonymised city/district-level demand reports sold to manufacturers, distributors, public health bodies |
| **Premium features** | ₦20,000–₦50,000/month add-on | White-label patient app, advanced loyalty engine, custom-branded reminders — for pharmacies with 200+ active patients |

---

*Research sources: mPharma/Mutti (Africa Signal), Lifestores/OGApharmacy
(TechCrunch, TechCabal), Field Intelligence/Shelf Life (TechCrunch), Remedial
Health, MyDawa, PharmEasy, 1mg, Boots, CVS, Walgreens (consumer); PioneerRx
(SoftwareAdvice), RxNT, Kroll, DispensaryManager, Medbook Africa, Robisearch
(PMS); DrugBank, NLM, Truepill, Epocrates (safety APIs); NHIA participation
data (PMC), NAFDAC Traceability 2024 (GS1 Nigeria), PCN Laws (Pharmacy Council
of Nigeria); Indepth Research Africa, AllBusiness Africa, AccountableHQ.*

*Last updated: 2026-05-29*
