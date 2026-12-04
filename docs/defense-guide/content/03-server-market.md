## Listings: how a farmer sells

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

Read the first line from left to right: the address is `POST /api/listings`; the user must be a **farmer** (`requireRole`), must be **active** (`requireActive`), and the photos are received by **multer** (`listingPhotos`, chapter 16). Only then does the function run:

1. **Line 136–137:** the uploaded photos, and a small `cleanup` function that deletes them again if the form is rejected (so no rubbish files stay on disk).
2. **Line 138–139:** check the shape (zod).
3. **Line 141:** the farmer must have an upazila (the pickup place is the farmer's upazila).
4. **Line 142–143:** check the business rules.
5. **Line 144–147:** save the listing. `keep()` stores each photo and returns its address.
6. **Line 148:** `pingMarket()` tells all open market pages "something changed" (chapter 15), so dealers see the new listing without pressing refresh.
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

@code backend/prisma/schema.prisma 196-202 | enum ListingStatus {

> [!VIVA]
> "A farmer creates a listing by POST /api/listings. The server checks the form with zod and then the business rules from rules.ts, such as the minimum bidding time and the safe deadline that leaves 40% shelf life for the dealer. Photos are uploaded with multer. Once a dealer bids or offers, the listing is locked so the farmer cannot change it."

## Bidding and Buy Now: how a dealer buys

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
> Every place where money or goods change hands locks the row first: bidding, Buy Now, accepting an offer, closing the bidding, choosing transport. That is why two dealers can never both win the same lot. An automated test sends two Buy Now requests at exactly the same time and checks that exactly one deal is created (chapter 36).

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

Buy Now uses the same lock. It is refused when the bidding has already reached the Buy Now price (line 97). Otherwise, inside the **same transaction**, the listing becomes `SOLD` and the deal is created (lines 98–99), so it is impossible to have one without the other. `transportWindowEnd()` sets when the transport offers close (12 hours by default). If the lot was an emergency sale, the delivery is set up specially (chapter 14).

### Bidders stay anonymous

@code backend/src/services/views.ts 27-43 | // anonymous labels

Dealers see each other only as **"Dealer #1"**, **"Dealer #2"**… (numbered in the order of their first bid), and their own bids marked "(you)". Only the **farmer** sees the real names and districts (line 41). This stops dealers from making private deals to keep prices low.

@shot farmer-sales-bids The farmer's view of a bidding lot (**My Sales**): the farmer sees every bid with the dealer's real business name and district (for example Hasan Traders · Bogura).

@fig docs/report/diagrams/seq-bidding.png The bidding journey as a sequence diagram (from the report).

> [!VIVA]
> "A bid goes to POST /api/market/:id/bid. Inside a transaction the listing row is locked with SELECT FOR UPDATE, so if two dealers act at the same moment, the second one waits and then sees the new state. The bid must be at least the highest bid plus the minimum raise. Other dealers are shown as Dealer #1, #2 so they stay anonymous."

## Offers: selling at the farmer's own price

For `OWN` listings, dealers do not bid. They send an **offer**: how much they want, at what price, and how long the farmer has to answer. The routes are in `backend/src/routes/offers.ts`.

@code backend/prisma/schema.prisma 275-283 | enum OfferStatus {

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

## Timed jobs: things that happen by themselves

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
| `failures` | delivery failures: urgent alert after 30 minutes, automatic emergency sale, widening (chapter 14) |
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

## Deals and transport

When a sale is agreed, a **deal** is created. Now the produce must travel from the farmer to the dealer. Transport providers send price offers, the dealer chooses one, and the delivery is confirmed with two secret codes.

### The life of a deal

@code backend/prisma/schema.prisma 313-321 | enum DealStatus {

| Status | What is happening | What moves it on |
|---|---|---|
| `AWAITING_TRANSPORT` | transporters send offers during the offer window (12 h by default) | the dealer chooses an offer |
| `TRANSPORT_CONFIRMED` | a vehicle is booked; the farmer has a **pickup code**, the dealer a **delivery code** | the driver enters the farmer's pickup code |
| `IN_TRANSIT` | the produce is on the road | the driver enters the dealer's delivery code |
| `COMPLETED` | delivered; both sides can leave reviews | (end) |
| `FAILURE_REQUESTED` | the driver reported that the vehicle is stuck | an admin approves or rejects |
| `FAILED` | approved: "released for emergency sale" (chapter 14) | (end) |
| `CANCELLED` | cancelled before pickup | (end) |

### Finding deals to carry

@code backend/src/routes/transport.ts 22-29 | async function myVehicles

@code backend/src/routes/transport.ts 31-59 | transportRouter.get("/deals"

A transporter sees only deals that **at least one of their approved vehicles can carry**: the facility fits the need (`facilityFits`) and the capacity is at least the deal's quantity. Small loads (under 300 kg) are shown only to transporters from the pickup upazila or its neighbours. The answer also says how many deals were hidden and why (`hidden.facility`, `hidden.local`), so the page can explain why some deals are not shown. Phone numbers are **not** shown on this board (see 13.7).

@shot transporter-deals The transporter's **Find deals** page. A potato deal on a long trip from Bogura to Dhaka; below, **Send a transport offer**: which vehicle, the total price (paid by the dealer), pickup time and delivery time.

### Sending a transport offer

@code backend/src/routes/transport.ts 69-89 | async function checkOffer

| Check | Line |
|---|---|
| The deal is still waiting for transport, and the window is open | 71–72 |
| The vehicle is mine, approved by an admin, and switched on | 74–76 |
| The vehicle's facility fits, and it can carry the whole quantity | 77–79 |
| Small pickups only from nearby transporters | 80 |
| Pickup is not in the past; delivery is after pickup | 81–82 |
| Delivery is before the produce would spoil (harvest + shelf life) | 83–84 |
| The vehicle is not already booked at an overlapping time | 86–87 |

`POST /api/transport/deals/:id/offers` runs these checks, saves the `TransportOffer`, and notifies the dealer and the farmer. One transporter can have one waiting offer per deal.

### The dealer chooses: booking the transport

@shot dealer-transport-offers The dealer's **My Purchases** page: a potato deal waiting for transport with two offers. Each shows the company, vehicle, facility, a season tag ("Cost-saving" for a normal vehicle in winter), the rating, the times and the price, with **Counter** and **Choose**.

@code backend/src/services/dealOps.ts 15-51 | export async function bookTransport

`bookTransport` is the heart of transport. It runs when the dealer presses **Choose**, and also when a transporter accepts the dealer's counter-offer. Inside one transaction with the **deal row locked**:

1. **Line 20–24:** the deal and offer must belong to the right people; the deal must still be waiting; the offer must still be pending (and the counter-offer still open, if that is how it was accepted).
2. **Line 25–26:** check again that the vehicle is not busy at that time (someone might have booked it a second ago).
3. **Line 27–29:** the chosen offer becomes `ACCEPTED` (at the counter price, if it was a counter; the original price is kept in `originalPrice`).
4. **Line 30–31:** the other offers on this deal become `NOT_CHOSEN`.
5. **Line 33–34:** the **same vehicle's** other offers at overlapping times, on other deals, are `WITHDRAWN`, because one truck cannot be in two places at once.
6. **Line 36–38:** make two different random 4-digit codes, and the deal becomes `TRANSPORT_CONFIRMED`.
7. **Line 42–49:** after the transaction: notify the farmer (pickup time), the transporters not chosen, and refresh everyone's pages.

### Counter-offer to a transporter

@code backend/src/routes/deals.ts 38-56 | /** Dealer makes ONE lower counter-price

The dealer may ask a transporter for a **lower** price, **once per offer**. The transporter has 2 hours to answer. If they accept, `bookTransport` runs and the trip is booked at once at the counter price. If they reject or do not answer, their original offer still stands and the dealer can still choose it.

@shot dealer-counter The counter-offer window: the transporter offers ৳5,200; the dealer asks ৳4,400 and can add a short note.

### How long transporters can send offers

@code backend/src/services/rules.ts 66-78 | export const WINDOW_CHOICES

The dealer can choose the offer window: **3, 6, 12 or 24 hours**, until the first offer arrives. A choice is only allowed if the window plus the travel time still leaves 40% of the shelf life at delivery (the same idea as the bidding deadline). If the window ends without offers, the dealer can **extend it once** (`POST /api/deals/:id/extend`).

### Pickup and delivery codes

@code backend/src/routes/transport.ts 175-202 | const codeBody

This is how FreshNest proves the hand-overs without GPS or paper:

1. When the transport is booked, the **farmer** gets a 4-digit **pickup code** and the **dealer** a 4-digit **delivery code**, each in their own app only.
2. At the farm, after loading, the farmer tells the driver the pickup code. The driver types it in. A correct code moves the deal to `IN_TRANSIT` (line 196). This proves the farmer handed over the produce.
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

### Cancelling: the rules

@code backend/src/routes/deals.ts 95-119 | dealsRouter.post("/:id/cancel"

The same rules apply to farmers and dealers, and a written **reason** is always required:

| Deal status | What happens when someone cancels |
|---|---|
| `AWAITING_TRANSPORT` (no vehicle yet) | cancelled **at once**; the other side is told the reason |
| `TRANSPORT_CONFIRMED` (vehicle booked) | only a **request**: an admin must approve it, because a transporter has already planned the trip |
| `IN_TRANSIT` (picked up) | **not possible**; problems on the road go through the delivery-failure process |

@code backend/src/services/dealOps.ts 58-68 | export async function cancelDeal

When a deal is cancelled, the produce goes back on sale: for an own-price listing the quantity is added back; a bidding lot becomes `NO_SALE` so the farmer can relist it. Transport offers are closed, and the codes are deleted.

A **transporter** can also give up a booked trip before pickup (`POST /api/transport/trips/:id/cancel`, with a reason). The deal then reopens for new transport offers. Every cancellation counts towards the automatic admin alert (3 or more in 30 days, chapter 17).

### Reviews after delivery

@code backend/src/routes/deals.ts 121-135 | /** Ratings after a completed deal

Only after `COMPLETED`, the farmer can rate the dealer and the transporter, and the dealer can rate the farmer and the transporter: 1–5 stars and a short comment, **once per person per deal** (the database has a unique rule on deal + from + to). The person reviewed is notified. Ratings appear on profiles and next to transport offers.

> [!VIVA]
> "After a deal, transporters whose vehicle fits the produce send price offers. The dealer chooses one; in a locked transaction it is accepted, the others are closed, and the same vehicle's overlapping offers are withdrawn. Then the farmer gets a 4-digit pickup code and the dealer a delivery code. The driver must type the farmer's code at pickup and the dealer's code at delivery, with only 5 tries, which proves both hand-overs."

## Delivery failure and the emergency sale

What if the truck breaks down halfway, and the produce is spoiling? FreshNest has a process for this, agreed during the design: the driver reports it, an admin approves it, and the produce is sold quickly to dealers **near the stuck vehicle**.

@fig docs/report/diagrams/seq-failure.png The delivery-failure journey (from the report).

### Step 1: the driver reports

@shot transporter-failure-form The driver's **Report a delivery failure** form: where the vehicle is (district and upazila, plus an exact place), the reason, the condition of the produce, how many kg are still usable, whether the vehicle can still move slowly, and a **required photo** as proof.

@code backend/src/routes/transport.ts 245-273 | /** Driver: the vehicle is stuck

- Only the **booked driver** can report, and only while the deal is `IN_TRANSIT` (line 263).
- The usable quantity cannot be more than the deal's quantity, and a photo is required (lines 264–265).
- The report is saved as a `DeliveryFailure`, the photo is stored **privately**, and the deal becomes `FAILURE_REQUESTED` (lines 266–267).
- Every admin with the `DEALS` permission is notified, with the hours of shelf life left (lines 268–270).

### Step 2: an admin decides

@code backend/src/routes/admin/failures.ts 47-54 | /** Queue: waiting first

The admin queue puts the **most urgent** report first: the one with the least shelf life left.

@shot admin-failures The admin **Delivery failures** queue. Waiting reports are on top (here a green chili load stuck in Shahjadpur, Sirajganj) and decided ones below. The panel on the right shows where the vehicle is stuck, the reason, the produce condition, whether the vehicle can move, the shelf life left, the farmer and the dealer. This demo report was made by the demo script without a photo; a report sent from the app must have one.

@code backend/src/routes/admin/failures.ts 61-78 | adminRouter.post("/failures/:id/approve"

- **Line 62:** `guard` takes the **case lock**, so two admins cannot handle the same report at once (another admin gets **423 Locked**: "Being handled by …", chapter 17).
- **Line 66–67:** the conditional update (`status: "PENDING"`) makes sure that if two admins press Approve at the same moment, only one succeeds.
- **Line 68:** the deal becomes `FAILED` ("released for emergency sale").
- **Line 70–74:** the farmer gets the **suggested** emergency-sale values; the dealer and the driver are told.

If the admin **rejects** the report (with a reason), the deal goes back to `IN_TRANSIT` and the driver must deliver as planned. If nobody decides within **30 minutes**, the job loop sends an **URGENT** alert to the admins.

### Step 3: the emergency sale

@code backend/src/services/emergency.ts 11-18 | /** Suggested duration

| Shelf life left | Suggested bidding time | Suggested price drop |
|---|---|---|
| 1 day or less | 1 hour | 35% |
| up to 2 days | 3 hours | 25% |
| up to 4 days | 6 hours | 15% |
| more | 12 hours | 10% |

A **Buy Now** price at 92% of the original price is also suggested. The farmer can change all of these. On every deal the farmer can also choose in advance "**start automatically**": then, if they do not respond within 30 minutes after the approval, the job loop starts the sale with the suggested values (`emergencyAuto`).

@code backend/src/services/emergency.ts 51-75 | /** Start the emergency sale

The emergency sale is a **new bidding listing** whose pickup place is the **stuck vehicle's upazila**, with the usable quantity and the lower starting price. `isEmergency` and `failureId` link it to the failure.

### Widening: who is told first

@code backend/src/services/emergency.ts 33-39 | /** Visibility for each tier

The sale starts with the dealers who are **closest to the vehicle** and widens if nobody bids:

| Tier | Who can see it |
|---|---|
| 1 | dealers in the upazila where the vehicle is stuck |
| 2 | all dealers in that district |
| 3 | that district and its neighbouring districts |

@code backend/src/services/emergency.ts 77-88 | /** Widen to the next tier

`widen` moves to the next tier: automatically after **1 hour without bids** (job loop), or earlier when the farmer asks for it (`POST /api/emergency/listing/:id/widen`). Each time, the newly reached dealers get an "Emergency sale near you" notification.

### Step 4: who delivers to the new dealer

@code backend/src/services/emergency.ts 95-109 | export async function setupEmergencyDelivery

When the emergency sale is won, a new deal is created (`source: "EMERGENCY"`), and the delivery depends on the driver's answer "can the vehicle still move?":

- **Yes:** the **same vehicle** drives to the new dealer. The deal starts directly as `IN_TRANSIT` with a new delivery code for the new dealer (lines 102–105).
- **No:** a new transport stage opens at the stuck place. Local transporters send offers as usual, and the **original driver hands over** the produce using the pickup code, which they can see in their trips (lines 107–108).

> [!VIVA]
> "If a vehicle gets stuck, the driver reports where, why, the usable quantity and a photo. An admin approves it; the most urgent report is on top and a case lock prevents two admins deciding at once. Then the farmer starts an emergency bidding sale with a suggested shorter time and lower price, shown first to dealers in the stuck upazila and widened every hour without bids. The same vehicle delivers if it can still move; otherwise a local transporter collects it."
