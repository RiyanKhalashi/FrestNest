# FreshNest's features on the server {#p8}

You now know Express, middleware, zod and Prisma. This part uses them to explain every feature of the FreshNest server, in the order a sale happens: the listing, bidding and offers, the timed jobs, the deal and its transport, a delivery failure; then notifications, uploads, the admin office, profiles and reviews, and the full list of API endpoints. Most "how does X work?" questions at the defense are answered here.

Express, middleware, zod আর Prisma এখন তোমার জানা। এই part-এ সেগুলো দিয়ে FreshNest server-এর প্রতিটা feature, বিক্রি যে ক্রমে ঘটে সেই ক্রমে: listing, bidding আর offer, সময়মতো চলা কাজ, deal আর transport, delivery failure, তারপর notification, upload, admin অফিস, profile আর সব endpoint। Defense-এর "X কীভাবে কাজ করে?" প্রশ্নের বেশিরভাগ উত্তর এখানে।

## Listings: how a farmer sells {#g9}

> [!LEARNED]
> Chapters {{b20}} (routes), {{b21}} (middleware and guards), {{b22}} (zod), {{b24}} (Prisma) and {{g8}} (the rules).

> [!BN]
> করিম কীভাবে ৩০ মন আলুর listing দেন, তার পুরো code। Form দুবার যাচাই হয় (browser-এ আর server-এ), photo সহ listing save হয়, form পূরণের সময় live পরামর্শ আসে, আর পরে edit, withdraw বা relist কীভাবে হয়।

A **listing** is produce that a farmer offers for sale. The routes are in `backend/src/routes/listings.ts`. A farmer chooses one of two ways to sell:

| Mode | In the database | How it works |
|---|---|---|
| **Open bidding** | `mode = BID` | The whole lot is sold. Dealers place bids until the end time. The **highest bid wins automatically**. Optional **Buy Now** price ends it at once. |
| **My own price** | `mode = OWN` | The farmer sets a price per kg. Dealers send **offers** (quantity + price + how long the farmer has to answer). The farmer accepts, rejects or counters once. The lot can be sold in parts. |

@shot farmer-create The farmer's **Create listing** page. Choosing **Potato** immediately shows "keeps about 60 days after harvest, vehicle: Normal". The farmer sells by **mon** here: 30 mon at ৳880 per mon.

@shot farmer-create-bidding Further down the same form: who can see the listing (the suggestion is marked), the vehicle needed, and the selling mode. For open bidding the form shows the **safe window** for the end time and a suggested time, calculated by the server.

### The form is checked twice

The website checks the form while the farmer types, for convenience. But the server **always checks again**, because anybody can send a request without using our website (for example with Postman). Never trust the browser.

@code backend/src/routes/listings.ts 29-45 | const listingSchema

This zod schema describes a correct listing. A few details:

- `z.coerce.number()` accepts `"30"` (text) and turns it into the number `30`, because forms send text.
- `.int("Whole kg only")` gives the error message the farmer sees.
- `.max(1_000_000)` stops silly values.
- `minResponseHours` must be 2, 6, 12 or 24 (`.refine`).

After the shape is right, `check()` applies the **business rules**, which need the database and `rules.ts`:

@code backend/src/routes/listings.ts 58-81 | /** Validates the business rules

| Rule | Line |
|---|---|
| The harvest date cannot be so old that the produce is already spoiled | 65 |
| The harvest date can be at most 120 days ahead | 66 |
| Bidding needs an end time, at least 12 h (district) or 24 h (nationwide) away, with 15 minutes of grace for filling in the form | 70–71 |
| An end time after the safe time is allowed **with a warning** (not an error) | 72 |
| Buy Now must be higher than the base price | 73 |
| For own price: a minimum reply time is required, and the minimum order cannot be more than the quantity | 76–77 |

Errors are collected **per field** (`fields.harvestDate = [...]`), so the website can show each message under the right box.

### Creating the listing

@code backend/src/routes/listings.ts 135-150 | listingsRouter.post("/", requireRole("FARMER")

Read the first line from left to right: the address is `POST /api/listings`; the user must be a **farmer** (`requireRole`), must be **active** (`requireActive`), and the photos are received by **multer** (`listingPhotos`, chapter {{g16}}). Only then does the function run:

1. **Line 136–137:** the uploaded photos, and a small `cleanup` function that deletes them again if the form is rejected (so no rubbish files stay on disk).
2. **Line 138–139:** check the shape (zod).
3. **Line 141:** the farmer must have an upazila (the pickup place is the farmer's upazila).
4. **Line 142–143:** check the business rules.
5. **Line 144–147:** save the listing. `keep()` stores each photo and returns its address.
6. **Line 148:** `pingMarket()` tells all open market pages "something changed" (chapter {{g15}}), so dealers see the new listing without pressing refresh.
7. **Line 149:** answer **201 Created** with the listing and any warning.

With photos, the browser sends `multipart/form-data` (a format that can carry files). The form fields then travel as one JSON text in a field called `data`:

@code backend/src/routes/listings.ts 104-108 | function parseBody

### Live help while the farmer fills in the form

@code backend/src/routes/listings.ts 110-121 | /** Live help

Every time the farmer changes the product, harvest date or visibility, the form calls `POST /api/listings/preview` (after a short pause, so it does not call on every key press). The server answers with the product information, the suggested visibility and the reason, the season, and the deadline window from `deadlineWindow()`. This is how the green help texts and the "Safe window … Suggested …" line appear.

> [!WHY]
> The rules are calculated **only on the server**. The website shows the server's answer instead of repeating the calculation in the browser. So there is one copy of each rule and the help text can never disagree with the real check.

### Who may open a listing

@code backend/src/routes/listings.ts 157-171 | listingsRouter.get("/:id"

- A **farmer** can open only their own listings. Someone else's listing answers 404, as if it did not exist.
- A **dealer** can open it if it is visible in their area (`visibleTo`), **or** if they already bid or made an offer on it (so they can follow it even if the farmer changed something). The answer also says how near it is.
- A **transporter** cannot open listings at all; they work with deals.

### Editing, withdrawing and relisting

@code backend/src/routes/listings.ts 178-181,191-199 | listingsRouter.put("/:id"

A listing is **locked** as soon as it has one bid or offer: it cannot be edited or withdrawn any more (answer **409**). Otherwise a farmer could change the price or quantity after dealers had already bid on it.

If bidding ends with **no bids**, the listing becomes `NO_SALE`. The farmer may **relist it once**: with a new end time, a lower price, or switched to own price. The `relisted` column remembers that it was used:

@code backend/src/routes/listings.ts 201-218 | /** Bidding ended without bids

The listing statuses are:

@code backend/prisma/schema.prisma 211-217 | enum ListingStatus {

> [!VIVA]
> "A farmer creates a listing by POST /api/listings. The server checks the form with zod and then the business rules from rules.ts, such as the minimum bidding time and the safe deadline that leaves 40% shelf life for the dealer. Photos are uploaded with multer. Once a dealer bids or offers, the listing is locked so the farmer cannot change it."

## Bidding and Buy Now: how a dealer buys {#g10}

> [!LEARNED]
> Chapter {{b24}} (transactions and locks: Hasan and Rubel bidding in the same second) and chapter {{g8}} (which dealers may see a listing).

> [!BN]
> হাসান আর রুবেল কীভাবে bid দেন আর Buy Now করেন। মূল প্রশ্ন: একই মুহূর্তে দুজন dealer চাপলে কী হয়? এখানে আসল code-এ দেখবে transaction আর row lock কীভাবে নিশ্চিত করে যে দুজন কখনো একসাথে জিতবেন না, আর bidder-দের নাম কেন গোপন থাকে।

### The marketplace list

@code backend/src/routes/market.ts 14-40 | export const marketRouter

Line 15 protects **every** market route at once: signed in, and role `DEALER`. The list query (line 28) combines `visibleTo(me)` with `status: "OPEN"` and the dealer's filters (product, farmer's districts, upazila, mode, harvested or not). The dealer may tick **several** districts, so they arrive as one comma list, for example `districtIds=6,26` (line 21). Line 26 turns it into numbers, and line 30 asks for `districtId: { in: [6, 26] }`, so a listing from **any** of them matches; an empty list (the dealer pressed **None**) matches nothing. Listings past their shelf life are hidden (line 37). Then it sorts: **nearest first** (default), **newest**, or **ending soon**.

@shot dealer-market-bid The dealer **Marketplace**. Left: listings the dealer may see, nearest first, with filters on top. Right: a bidding lot of Tomato, 1,000 kg. The highest bid is ৳26.50 per kg and this dealer leads. The next bid must be at least the highest bid plus the minimum raise. **Buy Now** at ৳32.00 per kg ends the bidding at once.

### The problem: two dealers at the same moment

Imagine two dealers press **Buy Now** on the same lot in the same second. Both requests reach the server. Both read the listing, both see "still open", both create a deal. Now the farmer has sold the same potatoes twice. This kind of bug is called a **race condition**, and it is a classic examiner question.

FreshNest prevents it with a **database transaction** and a **row lock**:

@code backend/src/routes/market.ts 62-63 | /** Lock the listing row

- A **transaction** (`prisma.$transaction(async (tx) => {…})`) groups several database steps so they happen **all or nothing**. If anything fails halfway, every step is undone (*rolled back*).
- `SELECT … FOR UPDATE` **locks the listing row** until the transaction ends. A second transaction that wants to lock the same row must **wait**. When it continues, it reads the listing again and sees that it is already `SOLD`, so it answers "This listing is already closed" (409).

> [!KEY]
> Every place where money or goods change hands locks the row first: bidding, Buy Now, accepting an offer, closing the bidding, choosing transport. That is why two dealers can never both win the same lot. An automated test sends two Buy Now requests at exactly the same time and checks that exactly one deal is created (chapter {{g36}}).

### Placing a bid

@code backend/src/routes/market.ts 65-87 | marketRouter.post("/:id/bid"

1. **Line 66:** the price must be a positive number. Line 68 rounds it to paisa (2 decimals).
2. **Line 69–70:** start the transaction and lock the listing.
3. **Line 71:** read the listing **only if this dealer can see it**, together with the current highest bid (`orderBy: { pricePerKg: "desc" }, take: 1`).
4. **Line 73:** it must be a bidding lot, still open, and the end time not passed.
5. **Line 75–76:** the minimum is the **highest bid + the minimum raise** (default ৳0.50), or the **base price** for the first bid. A lower bid is refused with the exact minimum in the message. `1e-9` is a tiny tolerance for rounding.
6. **Line 77:** the leader cannot outbid themselves.
7. **Line 78:** save the bid. The transaction ends and the lock is released.
8. **Line 83–84:** notify the farmer ("New bid") and the dealer who was just **outbid**.
9. **Line 85:** `pingListing(id)` tells every page that shows this listing to reload it, so all dealers see the new highest bid immediately.

The amounts in the messages are shown in the farmer's unit by `priceText` (for example "৳1,080/mon").

### Buy Now

@code backend/src/routes/market.ts 89-102 | marketRouter.post("/:id/buy-now"

Buy Now uses the same lock. It is refused when the bidding has already reached the Buy Now price (line 97). Otherwise, inside the **same transaction**, the listing becomes `SOLD` and the deal is created (lines 98–99), so it is impossible to have one without the other. `transportWindowEnd()` sets when the transport offers close (12 hours by default). If the lot was an emergency sale, the delivery is set up specially (chapter {{g14}}).

### Bidders stay anonymous

@code backend/src/services/views.ts 27-43 | // anonymous labels

Dealers see each other only as **"Dealer #1"**, **"Dealer #2"**… (numbered in the order of their first bid), and their own bids marked "(you)". Only the **farmer** sees the real names and districts (line 41). This stops dealers from making private deals to keep prices low.

@shot farmer-sales-bids The farmer's view of a bidding lot (**My Sales**): the farmer sees every bid with the dealer's real business name and district (for example Hasan Traders · Bogura).

@fig docs/report/diagrams/seq-bidding.png The bidding journey as a sequence diagram (from the report).

> [!VIVA]
> "A bid goes to POST /api/market/:id/bid. Inside a transaction the listing row is locked with SELECT FOR UPDATE, so if two dealers act at the same moment, the second one waits and then sees the new state. The bid must be at least the highest bid plus the minimum raise. Other dealers are shown as Dealer #1, #2 so they stay anonymous."

## Offers: selling at the farmer's own price {#g11}

> [!LEARNED]
> Chapters {{b22}} (zod), {{b24}} (transactions) and {{g10}} (the lock).

> [!BN]
> Farmer নিজের দাম দিলে dealer পরিমাণ আর দাম লিখে offer পাঠান। এখানে দেখবে offer কীভাবে যায়, farmer accept করলে offer কীভাবে deal হয়ে যায় (lock সহ), আর একবারের counter-offer কীভাবে কাজ করে।

For `OWN` listings, dealers do not bid. They send an **offer**: how much they want, at what price, and how long the farmer has to answer. The routes are in `backend/src/routes/offers.ts`.

@code backend/prisma/schema.prisma 290-298 | enum OfferStatus {

### Sending an offer

@code backend/src/routes/offers.ts 17-22 | const offerBody

@code backend/src/routes/offers.ts 29-48 | /** Dealer sends an offer

| Rule | Line |
|---|---|
| The listing must be visible to this dealer, an own-price listing, and open | 34–36 |
| The quantity cannot be more than what is left | 37 |
| The quantity must be at least the farmer's minimum order (or what is left, if less) | 38 |
| The reply time must be at least what the farmer asked for (2, 6, 12 or 24 h) | 39 |
| The offer expires when the reply time ends, but never after the produce would be too old to deliver safely | 40–41 |
| Each dealer has **one active offer** per listing; to change it they edit or withdraw it | 42–43 |

@shot dealer-market-own A dealer opens an own-price listing (Kochur loti, ৳40 per kg) and fills in **Make an offer**: quantity, their price per kg, and how long the farmer has to reply.

### The farmer accepts: an offer becomes a deal

@code backend/src/routes/offers.ts 81-105 | /** Turns an offer into a Primary Deal

This function is shared by "farmer accepts the offer" and "dealer accepts the farmer's counter-offer". Everything happens in **one transaction** with the listing row locked:

1. **Line 89–92:** the offer must still be waiting (`PENDING`, or `COUNTERED` when the dealer accepts), not expired, and the listing must be open.
2. **Line 93–94:** after a counter-offer, the counter quantity and price are used.
3. **Line 95:** there must still be enough quantity left.
4. **Line 97–99:** mark the offer `ACCEPTED`, create the deal (`source: "OFFER"`), reduce `remainingKg`. When nothing is left, the listing becomes `SOLD`.
5. **Line 101–102:** other waiting offers that **no longer fit** in what is left are cancelled automatically, and those dealers are told why.

### One counter-offer

@code backend/src/routes/offers.ts 140-154 | /** Farmer may send ONE counter-offer

The farmer may answer an offer with **one** counter-offer (a different price, and optionally a different quantity). The offer becomes `COUNTERED`, and the dealer must answer before the original reply time ends. Only one is allowed so that the bargaining cannot go on forever. The dealer then calls `accept-counter` (which uses `acceptOffer` above) or `reject-counter`.

@shot farmer-sales-offers The farmer's **My Sales** page for an own-price listing (Potato, 50 mon): the waiting offer from Kawran Bazar Agro (20 mon at ৳840 per mon) with **Accept**, **Counter** and **Reject**.

@fig docs/report/diagrams/seq-offer.png The offer and counter-offer journey (from the report).

> [!VIVA]
> "For own-price listings a dealer sends an offer with quantity, price and reply time. The farmer can accept, reject or send one counter-offer. Accepting creates the deal inside a transaction, lowers the remaining quantity, and automatically cancels other offers that no longer fit."

## Timed jobs: things that happen by themselves {#g12}

> [!LEARNED]
> Chapters {{b12}} (async and await), {{b13}} (dates) and {{b24}} (transactions).

> [!BN]
> কিছু কাজ কেউ button না চাপলেও নিজে থেকে ঘটে: bidding শেষ হলে সর্বোচ্চ bid জেতে, সময় পেরোলে offer বাতিল হয়। এখানে দেখবে প্রতি ৫ সেকেন্ডে চলা loop, আর একই কাজ দুবার চললেও কেন ক্ষতি হয় না (idempotent)।

Some things must happen at a certain time, without anybody clicking: the bidding ends at 8 pm, an offer expires after 6 hours, a transport window closes. FreshNest handles them with a small **job loop** in `backend/src/jobs/sweeper.ts` that runs **every 5 seconds**.

### The loop

@code backend/src/jobs/sweeper.ts 111-127 | let running = false;

- `setInterval(…, 5000)` runs the function every 5,000 milliseconds.
- The `running` flag stops a new round from starting while the previous one is still working.
- `try … catch` makes sure one error is logged and does not stop the loop for ever.
- Checking expired listings is slower, so it runs only every 12th round (about once a minute).

| Job | What it does |
|---|---|
| `closeBidding` | bidding time is over: the highest bid wins and a deal is created; no bids means `NO_SALE` |
| `expireOffers` | offers (or counter-offers) not answered in time become `EXPIRED` |
| `expireCounters` | a dealer's counter-offer to a transporter not answered in 2 hours expires; the original offer stays |
| `transportWindows` | the transport offer window closed: tell the dealer to choose an offer, or that nobody offered |
| `failures` | delivery failures: urgent alert after 30 minutes, automatic emergency sale, widening (chapter {{g14}}) |
| `expireListings` | listings past harvest + shelf life are hidden (`EXPIRED`) |

### Closing the bidding: the highest bid wins

@code backend/src/jobs/sweeper.ts 11-42 | /** Bidding ended

1. **Line 13:** find open bidding listings whose end time has passed.
2. **Line 16:** for each one, start a transaction and **lock** the row (the same lock as Buy Now, so they cannot clash).
3. **Line 18:** read it again; if it is not open any more (for example someone used Buy Now one second earlier), do nothing.
4. **Line 17 and 19:** the winner is the highest bid; if two bids have the same price, the **earlier** one wins (`createdAt: "asc"`).
5. **Line 20–22:** no bids → `NO_SALE` (the farmer may relist once).
6. **Line 24–25:** otherwise → `SOLD`, and the deal is created with the winning price.
7. **Line 30–39:** notify the winner, the farmer, and the dealers who lost.

### Safe to run again: idempotent jobs

@code backend/src/jobs/sweeper.ts 44-55 | /** Offers the farmer did not answer

Look at line 48: the update has **two** conditions: this offer, **and** its status is still what we read. If the farmer accepted the offer a moment ago, the status is no longer `PENDING`, `updateMany` changes 0 rows, and line 49 skips it. This makes each job **idempotent**: running it twice, or after a crash in the middle, gives the same correct result and never sends double notifications.

> [!WHY]
> **Why not keep timers in memory**, like "in 6 hours, expire this offer"? Because if the server restarts (a new deploy, or the free Render server going to sleep) those timers are lost. FreshNest keeps every deadline **in the database** (`bidEndsAt`, `expiresAt`, `transportWindowEndsAt`…), and the loop simply looks for anything that is due. After a restart it continues where it stopped.

> [!HONEST]
> The jobs run **inside the same server process**. The stack plan mentioned a job queue library (pg-boss); a simple 5-second loop was chosen instead because it needs no extra setup and keeps all state in the database. With several servers, each would run the loop, which is still safe because of the row locks and the conditional updates, but a real queue would be the better design at large scale. A deadline can also be handled up to 5 seconds late (or later if the free server was asleep).

## Deals and transport {#g13}

> [!LEARNED]
> Chapters {{g10}} and {{g11}} (how a deal is born), {{b24}} (transactions) and {{g12}} (timed jobs).

> [!BN]
> Deal হওয়ার পরের পুরো পথ: transporter-রা deal খুঁজে offer পাঠান, dealer একটা বেছে নেন বা counter করেন, pickup আর delivery-তে ৪ অঙ্কের code, বাতিলের নিয়ম, আর শেষে review। রফিকের truck এই chapter-এর নায়ক।

When a sale is agreed, a **deal** is created. Now the produce must travel from the farmer to the dealer. Transport providers send price offers, the dealer chooses one, and the delivery is confirmed with two secret codes.

### The life of a deal

@code backend/prisma/schema.prisma 328-336 | enum DealStatus {

| Status | What is happening | What moves it on |
|---|---|---|
| `AWAITING_TRANSPORT` | transporters send offers during the offer window (12 h by default) | the dealer chooses an offer |
| `TRANSPORT_CONFIRMED` | a vehicle is booked; the farmer has a **pickup code**, the dealer a **delivery code** | the driver enters the farmer's pickup code |
| `IN_TRANSIT` | the produce is on the road | the driver enters the dealer's delivery code |
| `COMPLETED` | delivered; both sides can leave reviews | (end) |
| `FAILURE_REQUESTED` | the driver reported that the vehicle is stuck | an admin approves or rejects |
| `FAILED` | approved: "released for emergency sale" (chapter {{g14}}) | (end) |
| `CANCELLED` | cancelled before pickup | (end) |

### Finding deals to carry

@code backend/src/routes/transport.ts 23-30 | async function myVehicles

@code backend/src/routes/transport.ts 32-60 | transportRouter.get("/deals"

A transporter sees only deals that **at least one of their approved vehicles can carry**: the facility fits the need (`facilityFits`) and the capacity is at least the deal's quantity. Small loads (under 300 kg) are shown only to transporters from the pickup upazila or its neighbours. The answer also says how many deals were hidden and why (`hidden.facility`, `hidden.local`), so the page can explain why some deals are not shown. Phone numbers are **not** shown on this board (see 13.7).

@shot transporter-deals The transporter's **Find deals** page. A potato deal on a long trip from Bogura to Dhaka; below, **Send a transport offer**: which vehicle, the total price (paid by the dealer), pickup time and delivery time.

### Sending a transport offer

@code backend/src/routes/transport.ts 70-90 | async function checkOffer

| Check | Line |
|---|---|
| The deal is still waiting for transport, and the window is open | 72–73 |
| The vehicle is mine, approved by an admin, and switched on | 75–77 |
| The vehicle's facility fits, and it can carry the whole quantity | 78–80 |
| Small pickups only from nearby transporters | 81 |
| Pickup is not in the past; delivery is after pickup | 82–83 |
| Delivery is before the produce would spoil (harvest + shelf life) | 84–85 |
| The vehicle is not already booked at an overlapping time | 87–88 |

`POST /api/transport/deals/:id/offers` runs these checks, saves the `TransportOffer`, and notifies the dealer and the farmer. One transporter can have one waiting offer per deal.

### The dealer chooses: booking the transport

@shot dealer-transport-offers The dealer's **My Purchases** page: a potato deal waiting for transport with two offers. Each shows the company, vehicle, facility, a season tag ("Cost-saving" for a normal vehicle in winter), the rating, the times and the price, with **Counter** and **Choose**.

@code backend/src/services/dealOps.ts 16-53 | export async function bookTransport

`bookTransport` is the heart of transport. It runs when the dealer presses **Choose**, and also when a transporter accepts the dealer's counter-offer. Inside one transaction with the **deal row locked**:

1. **Line 21–25:** the deal and offer must belong to the right people; the deal must still be waiting; the offer must still be pending (and the counter-offer still open, if that is how it was accepted).
2. **Line 26–27:** check again that the vehicle is not busy at that time (someone might have booked it a second ago).
3. **Line 28–30:** the chosen offer becomes `ACCEPTED` (at the counter price, if it was a counter; the original price is kept in `originalPrice`).
4. **Line 31–32:** the other offers on this deal become `NOT_CHOSEN`.
5. **Line 34–35:** the **same vehicle's** other offers at overlapping times, on other deals, are `WITHDRAWN`, because one truck cannot be in two places at once.
6. **Line 37–39:** make two different random 4-digit codes, and the deal becomes `TRANSPORT_CONFIRMED`.
7. **Line 43–50:** after the transaction: notify the farmer (pickup time), the transporters not chosen, and refresh everyone's pages.
8. **Line 51:** send the pickup code by SMS too (see "The codes also go by SMS" below).

### Counter-offer to a transporter

@code backend/src/routes/deals.ts 38-56 | /** Dealer makes ONE lower counter-price

The dealer may ask a transporter for a **lower** price, **once per offer**. The transporter has 2 hours to answer. If they accept, `bookTransport` runs and the trip is booked at once at the counter price. If they reject or do not answer, their original offer still stands and the dealer can still choose it.

@shot dealer-counter The counter-offer window: the transporter offers ৳5,200; the dealer asks ৳4,400 and can add a short note.

### How long transporters can send offers

@code backend/src/services/rules.ts 66-78 | export const WINDOW_CHOICES

The dealer can choose the offer window: **3, 6, 12 or 24 hours**, until the first offer arrives. A choice is only allowed if the window plus the travel time still leaves 40% of the shelf life at delivery (the same idea as the bidding deadline). If the window ends without offers, the dealer can **extend it once** (`POST /api/deals/:id/extend`).

### Pickup and delivery codes

@code backend/src/routes/transport.ts 176-204 | const codeBody

This is how FreshNest proves the hand-overs without GPS or paper:

1. When the transport is booked, the **farmer** gets a 4-digit **pickup code** and the **dealer** a 4-digit **delivery code**, each in their own app only (and by SMS, see the next section).
2. At the farm, after loading, the farmer tells the driver the pickup code. The driver types it in. A correct code moves the deal to `IN_TRANSIT` (line 197), and line 201 sends the dealer the delivery code by SMS. This proves the farmer handed over the produce.
3. At the dealer's place, after checking the produce, the dealer tells the driver the delivery code. The driver types it in (`/deliver`, same pattern). A correct code moves the deal to `COMPLETED`. This proves the dealer received it.
4. **Only 5 tries** (`MAX_TRIES`): each wrong code adds 1 to `codeAttempts`; after 5 the server answers **429 Too Many Requests**, and only an admin can reset it. With 9,000 possible codes, guessing is hopeless.

@code backend/src/services/views.ts 160-161,173-173,181-181 | farmer: { id: d.farmerId

`dealView` decides what each person may see:

- **Line 173:** the pickup code goes **only to the farmer** (or to the original driver in an emergency hand-over), and only while waiting for pickup.
- **Line 181:** the delivery code goes **only to the dealer**.
- **Lines 160–161:** phone numbers are hidden from transporters who are not the booked driver, and from everybody when the deal is cancelled.

The driver never sees the codes; they must get them from the people. That is the whole point.

@shot farmer-deal-pickup The **farmer's** My Sales page: under the booked deal the farmer sees the **pickup code** 4826, to give to the driver only when the produce is loaded and weighed.

@shot dealer-delivery-code The **dealer's** My Purchases page: the dealer sees the **delivery code** 6043, to give to the driver only after receiving and checking the produce.

@shot transporter-trips-confirmed The driver's **My trips › Confirmed** tab: the trip with the pickup time and a box to type the **farmer's pickup code**, plus **Cancel trip**.

@shot transporter-trips-road **My trips › On the road**: a trip in transit with the box for the **dealer's delivery code** and **Report delivery failure**. The first trip already has a failure report waiting for an admin.

@fig docs/report/diagrams/seq-transport.png The transport journey: offers, choice, pickup code, delivery code (from the report).

### The codes also go by SMS

Many farmers have a basic phone, or no internet in the field. So each code is also sent by SMS, through the same `sendSms` as the password reset (chapter {{g7}}). Each SMS goes to the person who needs a code, or who is not there when something happens:

@code backend/src/services/dealSms.ts 26-48 | /** Transport booked

| When | SMS to | Why this person |
|---|---|---|
| transport is booked (`bookTransport`) | whoever loads the produce: the **farmer**, or the first driver in an emergency hand-over | they must give the **pickup code** to the driver |
| the driver enters the pickup code | the **dealer** | they will need the **delivery code** when the produce arrives |
| the driver enters the delivery code | the **farmer** | they are not at the dealer's place, so the SMS tells them the deal is complete |

- An example SMS: *"FreshNest: Potato FN-1042 pickup 6 Dec, 9:00 am by Bogura Logistics. Your pickup code: 4826. Give it to the driver only after loading."* It is short plain English, so it fits in one SMS.
- **`background` (line 16 of the same file):** the SMS is sent in the background. If BulkSMSBD is slow or refuses, the error is only logged: the pickup or the delivery itself has already succeeded and must not fail because of an SMS.
- The codes stay in the apps as before; the SMS is an extra way to receive them, not the only one.

> [!WHY]
> **Why not send every message by SMS?** Each SMS costs money, and too many messages are ignored. Three SMS per deal carry exactly what someone needs at that moment; everything else stays in the bell.

### Cancelling: the rules

@code backend/src/routes/deals.ts 95-119 | dealsRouter.post("/:id/cancel"

The same rules apply to farmers and dealers, and a written **reason** is always required:

| Deal status | What happens when someone cancels |
|---|---|
| `AWAITING_TRANSPORT` (no vehicle yet) | cancelled **at once**; the other side is told the reason |
| `TRANSPORT_CONFIRMED` (vehicle booked) | only a **request**: an admin must approve it, because a transporter has already planned the trip |
| `IN_TRANSIT` (picked up) | **not possible**; problems on the road go through the delivery-failure process |

@code backend/src/services/dealOps.ts 60-70 | export async function cancelDeal

When a deal is cancelled, the produce goes back on sale: for an own-price listing the quantity is added back; a bidding lot becomes `NO_SALE` so the farmer can relist it. Transport offers are closed, and the codes are deleted.

A **transporter** can also give up a booked trip before pickup (`POST /api/transport/trips/:id/cancel`, with a reason). The deal then reopens for new transport offers. Every cancellation counts towards the automatic admin alert (3 or more in 30 days, chapter {{g17}}).

### Reviews after delivery

@code backend/src/routes/deals.ts 121-135 | /** Ratings after a completed deal

Only after `COMPLETED`, the farmer can rate the dealer and the transporter, and the dealer can rate the farmer and the transporter: 1–5 stars and a short comment, **once per person per deal** (the database has a unique rule on deal + from + to). The person reviewed is notified. Ratings appear on profiles and next to transport offers.

> [!VIVA]
> "After a deal, transporters whose vehicle fits the produce send price offers. The dealer chooses one; in a locked transaction it is accepted, the others are closed, and the same vehicle's overlapping offers are withdrawn. Then the farmer gets a 4-digit pickup code and the dealer a delivery code. The driver must type the farmer's code at pickup and the dealer's code at delivery, with only 5 tries, which proves both hand-overs."

## Delivery failure and the emergency sale {#g14}

> [!LEARNED]
> Chapters {{g12}} (timed jobs) and {{g13}} (deals and transport).

> [!BN]
> পথে গাড়ি আটকে গেলে কী হয়: driver report করেন, admin সিদ্ধান্ত নেন, তারপর আটকে পড়া জেলায় জরুরি বিক্রি (emergency sale) শুরু হয়, ধাপে ধাপে আরও বেশি dealer-কে জানানো হয়, আর নতুন dealer-এর কাছে কে পৌঁছে দেবে তা ঠিক হয়।

What if the truck breaks down halfway, and the produce is spoiling? FreshNest has a process for this, agreed during the design: the driver reports it, an admin approves it, and the produce is sold quickly to dealers **near the stuck vehicle**.

@fig docs/report/diagrams/seq-failure.png The delivery-failure journey (from the report).

### Step 1: the driver reports

@shot transporter-failure-form The driver's **Report a delivery failure** form: where the vehicle is (district and upazila, plus an exact place), the reason, the condition of the produce, how many kg are still usable, whether the vehicle can still move slowly, and a **required photo** as proof.

@code backend/src/routes/transport.ts 248-276 | /** Driver: the vehicle is stuck

- Only the **booked driver** can report, and only while the deal is `IN_TRANSIT` (line 266).
- The usable quantity cannot be more than the deal's quantity, and a photo is required (lines 267–268).
- The report is saved as a `DeliveryFailure`, the photo is stored **privately**, and the deal becomes `FAILURE_REQUESTED` (lines 269–270).
- Every admin with the `DEALS` permission is notified, with the hours of shelf life left (lines 271–273).

### Step 2: an admin decides

@code backend/src/routes/admin/failures.ts 47-54 | /** Queue: waiting first

The admin queue puts the **most urgent** report first: the one with the least shelf life left.

@shot admin-failures The admin **Delivery failures** queue. Waiting reports are on top (here a green chili load stuck in Shahjadpur, Sirajganj) and decided ones below. The panel on the right shows where the vehicle is stuck, the reason, the produce condition, whether the vehicle can move, the shelf life left, the farmer and the dealer. This demo report was made by the demo script without a photo; a report sent from the app must have one.

@code backend/src/routes/admin/failures.ts 61-78 | adminRouter.post("/failures/:id/approve"

- **Line 62:** `guard` takes the **case lock**, so two admins cannot handle the same report at once (another admin gets **423 Locked**: "Being handled by …", chapter {{g17}}).
- **Line 66–67:** the conditional update (`status: "PENDING"`) makes sure that if two admins press Approve at the same moment, only one succeeds.
- **Line 68:** the deal becomes `FAILED` ("released for emergency sale").
- **Line 70–74:** the farmer gets the **suggested** emergency-sale values; the dealer and the driver are told.

If the admin **rejects** the report (with a reason), the deal goes back to `IN_TRANSIT` and the driver must deliver as planned. If nobody decides within **30 minutes**, the job loop sends an **URGENT** alert to the admins.

### Step 3: the emergency sale

@code backend/src/services/emergency.ts 12-19 | /** Suggested duration

| Shelf life left | Suggested bidding time | Suggested price drop |
|---|---|---|
| 1 day or less | 1 hour | 35% |
| up to 2 days | 3 hours | 25% |
| up to 4 days | 6 hours | 15% |
| more | 12 hours | 10% |

A **Buy Now** price at 92% of the original price is also suggested. The farmer can change all of these. On every deal the farmer can also choose in advance "**start automatically**": then, if they do not respond within 30 minutes after the approval, the job loop starts the sale with the suggested values (`emergencyAuto`).

@code backend/src/services/emergency.ts 52-76 | /** Start the emergency sale

The emergency sale is a **new bidding listing** whose pickup place is the **stuck vehicle's upazila**, with the usable quantity and the lower starting price. `isEmergency` and `failureId` link it to the failure.

### Widening: who is told first

@code backend/src/services/emergency.ts 34-40 | /** Visibility for each tier

The sale starts with the dealers who are **closest to the vehicle** and widens if nobody bids:

| Tier | Who can see it |
|---|---|
| 1 | dealers in the upazila where the vehicle is stuck |
| 2 | all dealers in that district |
| 3 | that district and its neighbouring districts |

@code backend/src/services/emergency.ts 78-89 | /** Widen to the next tier

`widen` moves to the next tier: automatically after **1 hour without bids** (job loop), or earlier when the farmer asks for it (`POST /api/emergency/listing/:id/widen`). Each time, the newly reached dealers get an "Emergency sale near you" notification.

### Step 4: who delivers to the new dealer

@code backend/src/services/emergency.ts 96-110 | export async function setupEmergencyDelivery

When the emergency sale is won, a new deal is created (`source: "EMERGENCY"`), and the delivery depends on the driver's answer "can the vehicle still move?":

- **Yes:** the **same vehicle** drives to the new dealer. The deal starts directly as `IN_TRANSIT` with a new delivery code for the new dealer (lines 103–106).
- **No:** a new transport stage opens at the stuck place. Local transporters send offers as usual, and the **original driver hands over** the produce using the pickup code, which they can see in their trips (lines 108–109).

> [!VIVA]
> "If a vehicle gets stuck, the driver reports where, why, the usable quantity and a photo. An admin approves it; the most urgent report is on top and a case lock prevents two admins deciding at once. Then the farmer starts an emergency bidding sale with a suggested shorter time and lower price, shown first to dealers in the stuck upazila and widened every hour without bids. The same vehicle delivers if it can still move; otherwise a local transporter collects it."

## Notifications and live updates {#g15}

> [!LEARNED]
> Chapters {{b18}} (WebSockets and Socket.IO) and {{b24}} (Prisma).

> [!BN]
> ঘণ্টার (bell) notification আর live update কীভাবে কাজ করে। `notify()` database-এ notification লেখে আর Socket.IO দিয়ে সাথে সাথে browser-কে জানায়। আর server কেন শুধু "কিছু বদলেছে" বলে, পুরো data পাঠায় না।

FreshNest tells people what happened in two ways: a **notification** that is saved in the database (the bell), and a **live ping** that makes open pages refresh by themselves.

### The bell: notify()

@code backend/src/services/notify.ts 4-13 | /** In-app notification

`notify(userId, title, body, link)` does two things:

1. It **saves** a row in the `Notification` table, so the message is still there when the user opens FreshNest tomorrow.
2. It **pings** the user's open tabs (`pingUser(…, "notification")`), so the bell's red number goes up at once.

`link` is the page that opens when the user clicks the notification, for example `/farmer/sales?l=<listing id>`. `notifyMany` sends the same message to several people; the `Set` removes duplicates so nobody gets it twice.

@code backend/src/routes/notifications.ts 8-24 | notificationsRouter.get("/"

The bell reads the 30 newest notifications and the unread count, and can mark one or all as read. Notice `updateMany({ where: { id, userId: me } })` on line 22: a user can only mark **their own** notifications.

@shot farmer-bell The farmer's notification bell, opened: "Deal confirmed", a message from an agri company, "New bid"… Each one links to the right page.

### Live updates with Socket.IO

@code backend/src/lib/realtime.ts 15-39 | export function startRealtime

A Socket.IO server runs on the same port as the API. Each open page keeps one connection. The server puts connections into **rooms**, and can send a message to everybody in a room:

| Room / message | Who is in it | Sent when | Function |
|---|---|---|---|
| `user:<id>` | every open tab of that user (joined only after the login token is checked, lines 20–25) | a notification, or one of their deals changed | `pingUser` |
| `listing:<id>` | every page that shows that listing (the page asks to `watch` it) | a bid, an offer or an edit on that listing | `pingListing` |
| `market` (everyone) | all connections | a listing opened or closed | `pingMarket` |
| `transport` (everyone) | all connections | a deal started or stopped taking transport offers | `pingTransport` |

### Why only "something changed"?

Look at the comment on line 28: the socket only says **"something changed"** (for example `{ id: "…", kind: "changed" }`), never the data itself. The page then fetches the new data through the normal API, which checks permissions as always.

> [!WHY]
> Anybody can ask to watch a listing room (it needs no login, line 29). If the socket sent the data, a dealer from another district could watch a listing they are not allowed to see and receive its bids. Because the socket only sends a ping and the data comes from the API (which uses `visibleTo`), the socket cannot leak anything. It also keeps the code simple: there is only one way to load data.

> [!VIVA]
> "Every important event creates a Notification row, which the bell shows, and also sends a Socket.IO ping. Users join a private room after their token is checked. The ping only says that something changed; the page then re-fetches the data through the API, so all permission checks still apply."

## Uploading photos and documents {#g16}

> [!LEARNED]
> Chapters {{b16}} (requests) and {{b21}} (middleware: multer is one).

> [!BN]
> Listing-এর ছবি, গাড়ির কাগজ, ID document কীভাবে upload হয়: server-এ multer file নেয়; কিছু file সবার জন্য খোলা, কিছু শুধু মালিক আর admin দেখতে পারেন। শেষ section-এ দেখবে upload-এর আগেই browser ছবি কীভাবে ছোট করে।

### Receiving files: multer

@code backend/src/lib/uploads.ts 11-20 | const EXT

**multer** is a library that receives files sent from a form. The settings:

- **Random file names** (line 16): 12 random bytes as 24 hex characters, plus the right extension. The user's own file name is never used, so nobody can upload a file called `../../index.ts` or guess another user's file name.
- **Limits** (line 18): at most **5 MB** per file and **4 photos** per listing.
- **Only images** (line 19): JPEG, PNG and WebP are accepted; anything else is ignored.

There are five upload kinds, each with its own settings: listing photos (up to 4), profile pictures, vehicle registration papers, ID documents (NID, trade licence, driving licence) and delivery-failure photos.

### Public and private files

@code backend/src/lib/uploads.ts 81-96 | /** Stores an uploaded file

| Kind | Who may see it | Address saved in the database |
|---|---|---|
| listing photos, profile pictures | everybody | `/uploads/listings/<name>` (online: a Cloudinary link) |
| vehicle papers, ID documents, failure photos | only the owner and admins | `/api/files/<kind>/<name>`, which checks permission first (chapter {{g5}}.3) |

- **On your laptop**, files stay in the folder `backend/uploads/`.
- **Online**, the server's own disk on Render is **wiped at every deploy**, so files go to **Cloudinary** (a picture hosting service). Private files are uploaded as `authenticated`, which means Cloudinary will not show them to anyone without a signed link. When an allowed person opens a private file, the server checks permission and then **redirects** to a Cloudinary download link that **expires in 5 minutes** (line 95).

The same routes work in both places; only `keep()` and `sendPrivate()` know where the files really are.

> [!TIP]
> Before uploading, the website makes photos smaller in the browser (at most 1600 pixels, JPEG quality 0.82; the last section of this chapter shows how). A 6 MB phone photo becomes a few hundred KB, which matters on slow mobile internet in villages.

### Smaller photos before upload

@code frontend/src/lib/image.ts 7-19 | export async function shrink

Before a photo is uploaded, the browser draws it on a hidden **canvas** at most **1,600 pixels** on its long side and saves it as JPEG at quality 0.82. A 3–5 MB phone photo becomes about 200–400 KB. If anything goes wrong, or the result is not smaller, the original file is used (lines 16 and 18), so an upload never fails because of this step.

## The admin office {#g17}

> [!LEARNED]
> Chapters {{b21}} (guards) and {{g7}} (roles and permissions).

> [!BN]
> নুসরাতের অফিস: Super Admin আর নির্দিষ্ট permission-ওয়ালা admin, একটা case একবারে একজনই সামলান (case lock), dealer আর transporter যাচাই, বাতিলের অনুরোধ, warning আর ban, স্বয়ংক্রিয় সতর্কতা, ঘোষণা আর ব্যবসার report।

Admins keep the marketplace safe and fair. Their routes are in `backend/src/routes/admin/` (`failures.ts`, `office.ts`, `analytics.ts`), all under `/api/admin`.

### The Super Admin and permissions

@code backend/prisma/schema.prisma 33-39 | enum AdminPermission {

There is one **Super Admin**, who can do everything, including managing the admin team and the system settings. Other admins get only the permissions they need:

| Permission | Lets the admin… | Demo admin |
|---|---|---|
| `VERIFY` | check dealers' and transporters' documents and vehicles | Tanvir Ahmed |
| `DEALS` | decide delivery failures and cancellation requests | Tanvir Ahmed |
| `REPORTS` | handle reports, warn, suspend or ban users, hide reviews | Mitu Rahman |
| `ANNOUNCE` | send announcements | Mitu Rahman |
| `ANALYTICS` | see the market reports and platform numbers | Mitu Rahman |

Each admin route uses `requirePermission("…")` (chapter {{g7}}.6). The website also hides menu items the admin cannot use, but the **server check is what really protects** the data.

### One admin per case: case locks

@code backend/src/services/locks.ts 5-22 | export const LOCK_IDLE

When an admin opens a case (a verification, a failure, a report…), `guard` takes a **lock** stored in the `CaseLock` table. If another admin tries to act on the same case, they get **423 Locked**: "Being handled by Tanvir Ahmed". The lock is released when the decision is made, or by itself after **15 minutes** without activity, so a lock is never stuck for ever. Lists show a small "being handled by" tag, so admins do not waste time on the same case.

### Verifying dealers and transporters

@shot admin-verification The **Verification** page: a new dealer (Sirajganj Sabji Ghar) with the National ID and trade licence photos, the account details, and **Approve**, **Ask for re-upload** and **Reject**.

@code backend/src/routes/admin/office.ts 117-118,133-151 | A2 verification

- Dealers must upload their **NID and trade licence**; transporters their **NID and driving licence** (line 118).
- The decision is `approve` (status `ACTIVE`), `reupload` (status `REUPLOAD`, with a reason) or `reject` (status `REJECTED`, with a reason). A reason is required unless approving.
- The user is notified, the action is written to the admin log, and the lock is released.

Each **vehicle** is also checked (its registration paper) before it can be used in offers (`/verification/vehicle/:id`, lines 152–166 of the same file).

### Cancellation requests and other cases

@code backend/src/routes/admin/office.ts 192-210 | r.post("/cases/cancel/:id"

When someone wants to cancel a deal whose transport is already booked (chapter {{g13}}), an admin with `DEALS` approves or rejects it with a note that both sides see. Approving calls the same `cancelDeal()` that users use, so the result is identical. It is refused if the produce was picked up in the meantime (line 199).

@shot admin-cases The **Cases** page with its tabs: cancellation requests, reports, reviews, and locked codes. Here a report against a dealer is open, with the dealer's history (deals, cancellations, earlier reports and warnings) on the right.

The **Locked codes** tab is for deals where the driver typed 5 wrong pickup or delivery codes: an admin can reset the counter after checking with the people (`POST /api/admin/cases/codes/:dealId/reset`).

### Warnings, suspensions and bans

@code backend/src/routes/admin/office.ts 212-227 | /** Suspend (7 / 30 days)

| Action | Effect | Can be undone by |
|---|---|---|
| **Warn** | a notification with the reason; recorded in the user's history | (just a record) |
| **Suspend 7 or 30 days** | status `SUSPENDED` until a date: active deals continue, nothing new can start | ends by itself, or an admin lifts it |
| **Ban** | status `BANNED`: cannot sign in | **only the Super Admin** |

@code backend/src/routes/admin/office.ts 285-294 | r.post("/users/:id/lift"

A **written reason** is always required, and every action goes to the **admin log**. Users can see their own warnings and suspensions with the reasons on their profile ("Account standing", chapter {{g18}}), which keeps the process fair and transparent.

### Automatic alerts

@code backend/src/routes/admin/office.ts 75-92 | /** Users with an automatic alert

The system counts, for the last **30 days**: deal cancellations, cancellation requests and cancelled trips per user, and delivery failures per driver. **3 or more** puts an alert next to the user in the admin lists. It is an **alert only**: nothing happens automatically; an admin looks and decides. This was a design decision, so that an honest transporter with bad luck is not punished by a machine.

@shot admin-users The **Users** page: search by name, shop or phone, filter by role, district, upazila and status. Each row shows the rating, the status and any automatic alert (for example "3 cancellations in 30 days").

### Announcements and sponsored offers

@code backend/src/routes/admin/office.ts 339-348,357-370 | async function audienceWhere

An admin with `ANNOUNCE` writes a message and chooses the audience: everyone, one role, one district or one upazila. Before sending, the page shows the **reach** (how many people will get it). Each person gets it as a notification.

A **sponsored** announcement comes from an agri company with an active subscription, and goes **only to farmers who switched on "Agri partner offers"** in their profile (line 346). Farmers who did not opt in never receive advertising. The title starts with "Sponsored · company name", so it is always clear that it is an advertisement.

### The business side: companies and market reports

@shot admin-business The **Business** page: the upazila market report with totals (tonnes sold, trade value, farmers selling, kg saved by emergency sales), a heat map of where each product sells, the top products, and a **Company report (CSV)** download.

@code backend/src/routes/admin/analytics.ts 42-46 | // KPIs

This is the **business model** of FreshNest: agri companies (seed, fertiliser, cold storage…) pay a **monthly subscription per upazila** (৳1,500 by default) to receive market reports for those upazilas and to send sponsored offers there. The company report contains **totals per upazila only, never farmer names**, so farmers' privacy is kept.

> [!HONEST]
> There is no payment system in FreshNest. Company subscriptions are recorded by the admin (with a trial period), not paid online. Payments between dealers, farmers and transporters also happen outside the app. Online payment (for example bKash) is future work.

### Team, settings and the admin log

@code backend/src/routes/admin/office.ts 382-396 | const PERMS

@code backend/src/routes/admin/office.ts 414-424 | const SETTINGS

Only the Super Admin can add admins (with at least one permission), change permissions, remove admins, and change the system settings. Removing an admin does **not delete** the account (line 409 of the same file): it is blocked and its permissions are removed, so its past actions stay in the log. Each setting has safe limits (for example the minimum bidding time is 1–72 hours).

@code backend/src/routes/admin/failures.ts 16-18 | export async function adminLog

Every admin decision calls `adminLog(...)`: who did what, to whom, when, and why. The Super Admin can read the whole log. This makes admins **accountable**.

@shot admin-team **Admin team & settings** (Super Admin only): the admins and their permissions, the system settings, and the activity log.

### Simple admin mode

@code backend/src/routes/admin/office.ts 21-29 | simple admin mode

For the demo, the admin menu has a **simple mode** (on by default) with 6 pages: Overview, Verification, Delivery failures, Cases, Users and Business. The Super Admin can switch to **all admin tools**: the menu then shows Products & seasons, Announcements, Analytics and Admin team & settings in place of the Business page. The choice is stored in the `Setting` table (`simpleAdmin`).

@shot admin-overview The admin **Overview**: what is waiting (verification, delivery failures, open cases), "Platform at a glance" (deals completed, active users, on-time deliveries, cancellations), what needs action now, and the automatic alerts.

> [!VIVA]
> "Admins have permissions: VERIFY, DEALS, REPORTS, ANNOUNCE and ANALYTICS, and one Super Admin manages the team and settings. A case lock stops two admins from deciding the same case. Every decision needs a reason and is written to the admin log, and users can see their own warnings and suspensions."

## Profile, documents, reports and reviews {#g18}

> [!LEARNED]
> Chapters {{b22}} (zod) and {{b24}} (Prisma), and the admin office in chapter {{g17}}.

> [!BN]
> প্রত্যেক ব্যবহারকারীর profile, যাচাইয়ের document, "Report a problem" form, নিজের account standing (warning, suspension), আর profile-এ দেখানো review — এগুলোর server code এখানে।

### The profile

@code backend/src/routes/profile.ts 10-38 | const update = z.object({

`PATCH /api/profile` changes only the fields that were sent (they are all `.optional()`). The district is always taken from the chosen upazila (line 30), so they cannot disagree. The **"Agri partner offers"** switch is for farmers only (line 25). The chosen **language** (`en` or `bn`) is saved here, so the Bangla setting follows the user to any device.

@code backend/src/routes/profile.ts 40-46 | profileRouter.post("/password"

To change the password, the user must type the **current** password first. Profile pictures are uploaded with `POST /api/profile/avatar` and removed with `DELETE /api/profile/avatar`.

@shot farmer-profile The farmer's **Profile & reviews** page: account standing, personal details with the profile picture, and the reviews received.

### Verification documents

@code backend/src/routes/profile.ts 94-121 | // ---------------- verification documents

A dealer or transporter uploads each document type with `POST /api/profile/docs`. The file is stored **privately** (`keep(file, "ids")`). When all required documents are there, the admins with `VERIFY` are notified. If an admin had asked for a **re-upload**, uploading again sends the account back to `PENDING` automatically (line 115).

### Reporting a problem

@code backend/src/routes/reports.ts 11-40 | reportsRouter.post("/"

All roles use the same report form: a **reason chosen from a list** (asked for a lower price after the deal, did not come, wrong quality, rude, fake review, other) and a description of at least 10 letters. Important rules:

- You can report someone **only if you were both in the same deal** (line 31), so reports cannot be used to attack strangers.
- The report is **linked to the deal** automatically (`dealCode`), so the admin sees the facts.
- A review can be reported only by the person it is about (line 24).
- The same open report cannot be sent twice (lines 34–35).
- Admins with `REPORTS` are notified. They can dismiss it, warn, suspend, or hide a fake review.

### Account standing

@code backend/src/routes/profile.ts 50-56 | profileRouter.get("/standing"

Every user can see, privately, their **account standing**: their status, and the list of warnings and suspensions with the reasons and dates, built from the admin log. Nobody else sees it.

### Reviews on the profile

@code backend/src/routes/profile.ts 81-92 | profileRouter.get("/reviews"

The profile shows the average rating (one decimal), how many reviews of each star (5 to 1), and the latest reviews. Reviews hidden by an admin are not counted.

## Every API endpoint {#g20}

> [!LEARNED]
> Chapters {{b16}} (methods, paths and status codes) and {{b20}} (routes).

> [!BN]
> FreshNest server-এর সব endpoint-এর তালিকা: method, ঠিকানা, কে ব্যবহার করতে পারে, আর কোন file-এ আছে। বই build হওয়ার সময় route file থেকে নিজে তৈরি হয়, তাই সম্পূর্ণ। কোনো feature-এর server code খুঁজতে এখানে দেখো।

This table is made automatically from the route files when the book is built, so it is complete. "Who may call it" comes from the guards on the route (and on its router).

@endpoints
