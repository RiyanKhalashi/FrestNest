# Journeys: whole stories, click by click

The chapters so far looked at one file at a time. At the defense you will often be asked to explain a **whole flow**: "what happens from the moment the farmer lists the potatoes until the dealer receives them?" This part tells each story step by step, connecting the screen, the API call, the server code and the database. Practise telling them aloud, and drawing them on paper.

## From a bidding listing to a completed delivery

### The people in this story

| Name | Role | Demo account |
|---|---|---|
| Karim Uddin | farmer, Bogura Sadar | 01712345678 |
| Hasan Ali (Hasan Traders) | dealer, Bogura Sadar | 01811000001 |
| Rubel Hossain (Joypurhat Fresh) | dealer, Joypurhat | 01811000002 |
| Rafiq Islam (Bogura Logistics) | transport provider, Bogura Sadar | 01911000001 |

All demo passwords are `freshnest123`.

### Part A: listing and bidding

| # | What happens | API call | Server code | Database after |
|---|---|---|---|---|
| 1 | Karim opens **Create listing**, chooses Tomato and the harvest date. The help texts appear. | `POST /api/listings/preview` (after a 250 ms pause) | `productInfo`, `suggestScope`, `deadlineWindow` in `rules.ts` | nothing (only a calculation) |
| 2 | Karim fills in 1,000 kg, base price ৳24/kg, open bidding, end time, Buy Now ৳32, adds photos, presses **Publish**. | `POST /api/listings` (multipart: `data` + `photos`) | `listings.ts`: zod → `check()` → `prisma.listing.create`; `keep()` stores photos | new `Listing` (status `OPEN`, mode `BID`) |
| 3 | Every open Marketplace page refreshes by itself. | Socket.IO `market` ping, then `GET /api/market` | `pingMarket()`; market route with `visibleTo` and `closeness` | nothing |
| 4 | Hasan opens the listing and bids ৳26.50. | `POST /api/market/:id/bid` | transaction + `SELECT … FOR UPDATE`; minimum check | new `Bid` |
| 5 | Karim's bell shows "New bid". Every page showing the listing reloads it. | live `notification` + `listing` pings | `notify()`, `pingListing()` | new `Notification` |
| 6 | Rubel bids ৳27.00. Hasan gets "You were outbid". | `POST /api/market/:id/bid` | same as 4; notifies the previous leader | new `Bid`, `Notification`s |
| 7 | Hasan bids ৳27.50. | same | same | new `Bid` |
| 8 | The end time passes. Within 5 seconds the job loop closes the bidding: Hasan wins. | (no request: the job loop) | `closeBidding()` in `sweeper.ts`: lock, highest bid, create deal | listing `SOLD`; new `Deal` (source `BID`, status `AWAITING_TRANSPORT`, transport window 12 h) |
| 9 | Hasan: "You won the bidding". Karim: "Bidding won". Rubel: "Bidding ended". | live pings | `notify`, `notifyMany`, `pingTransport()` | `Notification`s |

### Part B: transport

| # | What happens | API call | Server code | Database after |
|---|---|---|---|---|
| 10 | Rafiq's **Find deals** board shows the new deal, because his truck fits (normal facility, enough capacity, near enough). | `GET /api/transport/deals` | `fitting()`, `facilityFits`, `smallPickupAllowed` | nothing |
| 11 | Rafiq offers his truck: ৳5,200, pickup and delivery times. | `POST /api/transport/deals/:id/offers` | `checkOffer()` (vehicle approved, fits, not busy, delivery before spoiling) | new `TransportOffer` (`PENDING`) |
| 12 | Hasan and Karim are told. Hasan sees the offer with a "Cost-saving" tag (normal vehicle in winter) and Rafiq's rating. | live pings, `GET /api/deals` | `dealView()`, `seasonTag()` | `Notification`s |
| 13 | (Optional) Hasan counters: ৳4,400. Rafiq has 2 hours to answer. | `POST /api/deals/:id/transport/:offerId/counter` | `deals.ts` counter route | offer gets `counterPrice`, `counterState = WAITING` |
| 14 | Hasan presses **Choose** on Rafiq's offer (or Rafiq accepts the counter). | `POST /api/deals/:id/transport/:offerId/accept` | `bookTransport()`: lock the deal, re-check the vehicle, accept, close the others, make codes | offer `ACCEPTED`; others `NOT_CHOSEN`; deal `TRANSPORT_CONFIRMED` with `pickupCode` and `deliveryCode` |
| 15 | Karim sees his **pickup code**; Hasan sees his **delivery code**; Rafiq sees the trip under **Confirmed**. | `GET /api/deals`, `GET /api/transport/trips` | `dealView()` shows each code only to its owner | nothing |

### Part C: pickup, delivery and reviews

| # | What happens | API call | Server code | Database after |
|---|---|---|---|---|
| 16 | At the farm, after loading and weighing, Karim tells Rafiq the pickup code. Rafiq types it. | `POST /api/transport/trips/:id/pickup` | compare with `pickupCode`; max 5 tries | deal `IN_TRANSIT`, `pickedUpAt` |
| 17 | Hasan: "Picked up … give the driver your delivery code when it arrives". | live ping | `notify` | `Notification` |
| 18 | At Hasan's shop, after checking the tomatoes, Hasan tells Rafiq the delivery code. Rafiq types it. | `POST /api/transport/trips/:id/deliver` | compare with `deliveryCode` | deal `COMPLETED`, `deliveredAt` |
| 19 | Karim and Hasan rate each other and Rafiq. | `POST /api/deals/:id/review` | only after `COMPLETED`; once per person | new `Review`s |

> [!KEY]
> Tell this story with **four words**: **list → bid → carry → confirm**. Then fill in the details: the row lock for bids, the 5-second job loop that picks the winner, `bookTransport` that books the vehicle and makes the codes, and the two codes that prove both hand-overs.

@fig docs/report/diagrams/use-case.png The use case diagram from the report: what each of the four roles can do. ("Reset password by SMS" is designed but not built yet: see chapter 39.)

@fig docs/report/diagrams/activity-farmer.png The farmer's activity diagram from the report: the same story from the farmer's side.

@fig docs/report/diagrams/seq-handover.png The hand-over with the pickup and delivery codes (sequence diagram from the report).

## Own price, counter-offers and cancellations

### An own-price sale in parts

Selina Begum (farmer, Gobindaganj) lists **50 mon of potato at ৳880 per mon**, own price, minimum order 10 mon, and dealers must give her at least 6 hours to reply.

| # | What happens | API call | Database after |
|---|---|---|---|
| 1 | Selina publishes the listing. The website sends 2,000 kg and ৳22/kg with `unit: "MON"`. | `POST /api/listings` | `Listing` (mode `OWN`, `remainingKg` 2,000) |
| 2 | Dealer A offers 20 mon at ৳840/mon and gives Selina 12 hours to reply (the choices are 2, 6, 12 or 24 h; Selina's minimum is 6). | `POST /api/offers/listing/:id` | `Offer` (`PENDING`, `expiresAt` = now + 12 h) |
| 3 | Dealer B offers 40 mon at ৳870/mon. | same | another `Offer` |
| 4 | Selina counters Dealer A: ৳860/mon (a farmer can counter an offer only once). | `POST /api/offers/:offerId/counter` | offer A `COUNTERED`, `counterPrice` |
| 5 | Dealer A accepts the counter. | `POST /api/offers/:offerId/accept-counter` | `acceptOffer()` in a transaction: offer A `ACCEPTED`, new `Deal` (source `OFFER`, 800 kg at ৳21.50/kg), `remainingKg` = 1,200 |
| 6 | Dealer B's offer (40 mon = 1,600 kg) no longer fits in the 1,200 kg left: it is **cancelled automatically** and Dealer B is told why. | (inside step 5) | offer B `CANCELLED` |
| 7 | The listing stays open for the remaining 30 mon. Deal A continues with transport exactly as in chapter 32. | | |

If Selina had not answered Dealer A within 12 hours (or Dealer A had not answered her counter before that time), the job loop would have marked the offer `EXPIRED` and told both of them.

### Cancelling a deal

| Situation | Who | What the system does |
|---|---|---|
| Deal waiting for transport | farmer or dealer | cancelled at once with a reason; own-price quantity goes back to the listing, a bidding lot becomes `NO_SALE` so the farmer can relist |
| Transport booked | farmer or dealer | a `CancelRequest` is created; admins with `DEALS` are notified; the deal stays as it is until an admin approves (then `cancelDeal()` runs) or rejects |
| Transport booked | transporter | the trip is given up with a reason; the deal goes back to `AWAITING_TRANSPORT` with a new 12-hour window |
| Produce picked up | anyone | not possible; problems on the road go through the delivery-failure process |

Every cancellation is counted. Three or more cancellations (or three delivery-failure reports) in 30 days put an **automatic alert** next to the user in the admin pages. The alert only informs: nothing happens until an admin acts.

@fig docs/report/diagrams/activity-dealer.png The dealer's activity diagram from the report.

## A delivery failure, minute by minute

Rafiq is carrying 400 kg of brinjal from Bogura to Dhaka. On the highway near Sirajganj, the engine breaks down.

| Time | What happens | Code |
|---|---|---|
| 0:00 | Rafiq opens **My trips › On the road › Report delivery failure**: Shahjadpur upazila, engine breakdown, produce partly damaged, 380 kg usable, the vehicle cannot move, photo. | `POST /api/transport/trips/:id/failure`; deal → `FAILURE_REQUESTED`; admins with `DEALS` notified |
| 0:05 | Admin Tanvir opens **Delivery failures**. Waiting reports are sorted so the one with the least shelf life left is on top. | `GET /api/admin/failures` |
| 0:08 | Tanvir looks at the photo and approves. The route first takes the case lock, so no other admin can decide the same report at the same moment. | `POST /api/admin/failures/:id/approve`; `guard()`; failure `APPROVED`; deal `FAILED`; `adminLog()` |
| 0:08 | Karim is told: "Set up the emergency sale. Suggested: drop the price 15% and bid for 6 hours" (about 3 days of shelf life left). Hasan and Rafiq are told too. | `suggest()` |
| 0:20 | Karim accepts the suggestion (or changes it) and starts the sale. | `POST /api/emergency/deal/:dealId/start` → `startEmergency()`: new bidding listing at the stuck upazila, tier 1 |
| 0:20 | Dealers in Shahjadpur get "Emergency sale near you". | `notifyTier()` |
| 1:20 | No bids in the first hour: the job loop widens it to all of Sirajganj district. | `failures()` → `widen()` → tier 2 |
| 1:50 | A Sirajganj dealer bids. | `POST /api/market/:id/bid` |
| 6:20 | Bidding ends; the job loop creates the deal (`source: "EMERGENCY"`). The vehicle cannot move, so the new deal waits for local transport, and Rafiq will hand over with the pickup code. | `closeBidding()` → `setupEmergencyDelivery()` → `afterEmergencyDeal()` |

If Tanvir had not decided within **30 minutes**, every admin with `DEALS` would have received an **URGENT** alert. If Karim had ticked "start automatically", the job loop would have started the sale by itself with the suggested values 30 minutes after the approval (unless he started it himself first).

> [!VIVA]
> "This is the most unique part of FreshNest. Instead of the produce rotting in a broken truck, the system turns the failure into a quick local sale: the driver reports with a photo, an admin approves, the farmer starts a short bidding sale with a suggested lower price, it is shown first to dealers nearest to the truck and widened every hour, and the winner gets the produce either from the same vehicle or through a local transporter."

@fig docs/report/diagrams/activity-transporter.png The transport provider's activity diagram from the report.
