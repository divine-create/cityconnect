# CityConnect — UI/UX Design Brief

> Paste this into an AI UI/UX generator (v0, Lovable, Figma AI, Galileo, etc.) to design the
> product. It describes **the vision, who it's for, the feel, and every screen to design.**

---

## 1. The Idea

**CityConnect is a city super-app.** One app for everything you do in a city — order food,
shop, find a home, buy event tickets, get things delivered, and pay for all of it from one
wallet. First city: **Lagos, Nigeria.**

It serves two kinds of people at once:
- **Residents** — discover and buy across every category in one place.
- **Businesses** — restaurants, shops, landlords, event organisers, and delivery riders run
  their whole operation from one dashboard, no extra hardware.

Three things tie it all together: **CitiPay** (one wallet for every payment), **CitiMove**
(one shared pool of delivery riders), and **CitiFeed** (a live, hyperlocal activity feed of
what's happening in your district).

The categories ("verticals"):

| Name | What it is |
|---|---|
| **CitiEats** | Food ordering + restaurant operations |
| **CitiMarket** | Retail shopping (grocery, fashion, electronics, hardware) |
| **CitiHomes** | Property rentals — browse, enquire, message landlords |
| **CitiLive** | Events & ticketing — buy a ticket, scan a QR at the door |
| **CitiMove** | Delivery — riders pick up and deliver across all categories |
| **CitiPay** | The wallet — top up, pay, get refunds, see history |
| **CitiFeed** | Real-time district feed — new spots, events, deliveries, alerts |

---

## 2. Who Uses It (design for each)

1. **Resident / consumer** — browses, orders, tracks, pays, rates. The main audience.
2. **Restaurant owner** — receives orders, manages menu, marks ready for pickup.
3. **Shop owner** — manages products and orders.
4. **Landlord** — lists properties, replies to enquiries.
5. **Event organiser** — creates events, sells tickets, scans entry.
6. **Delivery rider** — accepts jobs, navigates, marks delivered, sees earnings.

---

## 3. The Feel (visual direction)

- **Vibrant, warm, distinctly Lagos** — energetic and modern, not a sterile Western fintech
  clone. Bold color, confident type, lots of life.
- **Mobile-first.** Most users are on phones, often on slow networks. Big tap targets, fast,
  works one-handed.
- **Trust-forward.** Money and deliveries are involved — make status, prices, and confirmations
  unmistakably clear. No ambiguity about "did my payment go through?"
- **Friendly & human**, WhatsApp-native culture — conversational tone, simple words.
- **Suggested palette:** a confident primary (deep green or vivid orange evoke Lagos energy),
  a bright accent for CTAs, generous white space, soft rounded cards, clear status colors
  (green = success/delivered, amber = in progress, red = problem).
- **Typography:** clean, highly legible sans (e.g. Inter / Sora). Large headings, comfortable
  body size.
- **Components:** rounded cards, pill filters/chips, bottom sheets, sticky bottom CTA bars,
  clear empty states, skeleton loaders, toast confirmations.

---

## 4. Screens to Design

### A. Onboarding & Identity (everyone)
- Splash / value-prop intro
- Phone number entry → **OTP verification** (4–6 digit code)
- Pick your district (location)
- Home shell with **bottom navigation** (Home/Feed · Explore · Orders · Wallet · Profile)

### B. CitiFeed — Home
- Live feed of district cards: new restaurant, new event, price drop, "your delivery is on
  the way," safety alerts (visually urgent style for alerts)
- Quick category shortcuts to each vertical
- Pull-to-refresh feel

### C. CitiEats (consumer) — the flagship, design richest
- Restaurant list (filters: cuisine chips, "open now", "top rated", "new" badge; search bar)
- Restaurant page: cover image, logo, rating, hours, menu with item photos/prices, "most
  ordered" & "staff pick" badges, sold-out greyed items
- Item detail / add-to-cart with special-instructions note
- **Cart drawer** (per-item notes, edit quantity)
- Checkout: delivery address, wallet payment, total breakdown (subtotal/delivery/total)
- **Live order tracking** (status timeline + map: confirmed → preparing → on the way → delivered)
- Order receipt + rating screen (food stars + delivery stars)

### D. CitiMarket (consumer)
- Stores by category → product grid → product page (price, stock) → cart → checkout → track
  (reuses the CitiEats patterns)

### E. CitiHomes (consumer)
- Property listings (photos, price, bedrooms) → property detail → "send enquiry" → message
  thread with landlord

### F. CitiLive (consumer)
- Event list → event detail (date, venue, price, cover) → buy ticket → **QR ticket wallet**
  (works offline, big scannable code)

### G. CitiPay — Wallet (consumer)
- Wallet balance hero + top up (card / bank transfer)
- Transaction history (in/out, refunds)
- Payment confirmation states (success, pending, failed)

### H. Profile
- Name, photo, saved addresses (with notes), order history across categories, settings, logout

### I. Business Dashboards (web + mobile)
- **Onboarding forms** to register a business (restaurant / shop / property / event /
  rider) with image upload (logo, banner) and a 5MB limit indicator
- **Restaurant dashboard:** incoming orders board (New / In progress / Past), accept/reject
  with reason, progressive status buttons, audio-alert toggle for new orders; open/closed
  toggle, pause-new-orders, edit prep time; **menu manager** (add item with photo, edit price
  inline, mark sold-out "86", delete, star a staff-pick, drag/reorder)
- **Restaurant page customization:** upload logo + banner, edit description, phone, hours,
  location
- **Shop dashboard:** products + orders
- **Landlord dashboard:** listings + enquiry inbox/replies
- **Organiser dashboard:** create event, set ticket price + capacity, sales count + revenue,
  **CitiScan** QR scanner screen
- **Rider app:** online/offline toggle, incoming job card (pickup, dropoff, fee), accept/
  decline, navigate, mark delivered + photo proof, earnings (today / this week)

---

## 5. Cross-Cutting UX Rules

- Every order has an **unambiguous live status**; never leave the user guessing.
- **One-tap pay** from the wallet at checkout; always show a clear success/failure state.
- Show prices and fees **broken down** before the user commits.
- **Empty states** everywhere (no restaurants yet, empty cart, no orders) — friendly, with a
  next action.
- **Loading**: skeletons, not spinners, where possible.
- **Errors**: plain-language toast/banner with what to do next.
- Businesses get **audio + visual alerts** for new orders — they may not be staring at the screen.
- Design for **slow networks**: optimistic UI, cached lists, lightweight images.

---

*This brief is the input for UI generation. Build the resident experience first (Feed + CitiEats
end-to-end + Wallet), then the business dashboards, then the remaining verticals.*
