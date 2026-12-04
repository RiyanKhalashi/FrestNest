# Putting it all together {#p10}

You now know every building block and every feature. This part first follows one click through the whole system, then tells the three big FreshNest stories click by click, connecting the screen, the API call, the server code and the database. Practise telling them aloud and drawing them on paper. It ends with two methods you will use for the rest of your life: reading code you have never seen, and reading error messages.

এখন সব টুকরো আর সব feature তোমার জানা। এই part-এ প্রথমে একটা click-এর পুরো যাত্রা, তারপর FreshNest-এর তিনটা বড় গল্প ধাপে ধাপে: screen, API call, server code আর database একসাথে। শেষে অচেনা code আর error বার্তা পড়ার পদ্ধতি।

## One click, from the button to the database and back {#b29}

> [!SHORT]
> Almost every FreshNest feature follows one path: click → state → request → middleware → route → zod → Prisma → database → JSON → state → screen.

> [!LIKE]
> Following one click is like following **one parcel through a courier company**. Hasan hands over the parcel at the counter (the click and the request). It gets a label and is checked at the gate (middleware and guards), sorted to the right van (the route), checked again at the warehouse (zod), stored on and taken from the right shelf (the database), and finally the reply comes back to Hasan's door (the response and the new screen).
>
> একটা click-এর পেছনে যাওয়া হলো **courier company-র ভেতর দিয়ে একটা parcel-এর যাত্রা দেখার** মতো। হাসান counter-এ parcel দিলেন (click আর request); gate-এ label লাগানো আর যাচাই হলো (middleware আর guard); ঠিক গাড়িতে তোলা হলো (route); গুদামে আবার যাচাই (zod); ঠিক তাক থেকে নেওয়া হলো (database); আর শেষে উত্তর ফিরে এল হাসানের দরজায় (response আর নতুন screen)।

### The story

A dealer from Bogura opens the Marketplace, opens the **Farmer's districts** dropdown and clicks **Only my district**. Less than a second later the list shows only listings from Bogura. Here is everything that happens in between, with the part of this book that explains each step.

**1. The click (Part {{p9}}).** The button inside the district dropdown has an `onClick` callback. It calls the `onChange` prop with a list holding only the dealer's own district id:

@code frontend/src/components/common/DistrictPicker.tsx 53-53 | {mine !== null &&

**2. The page changes its state (Parts {{p3}} and {{p9}}).** On the Marketplace page, `onChange` is `pickDists`. If every district is chosen it stores `null` ("all"), otherwise the list of ids; it also clears the upazila filter, because an upazila from another district would no longer fit:

@code frontend/src/app/dealer/market/page.tsx 204-204 | const pickDists = (ids: number[])

**3. React re-renders and reloads (Part {{p9}}).** `setDists([6])` makes React call the page function again. Because `load` depends on `dists`, it is a new function now, and the effect `useEffect(() => { load(); }, [load])` runs it.

**4. The request is built and sent (Parts {{p3}} and {{p5}}).** `load` builds the query string and calls `api()`, which calls `fetch`:

```text
GET /api/market?sort=near&districtIds=6
Cookie: fn_session=eyJhbGciOi...        (added by the browser by itself)
```

**5. Next.js passes it on (Part {{p5}}).** The browser sent it to the website's own address; the `rewrites` rule in `next.config.ts` forwards it to the Express server.

**6. Middleware (Part {{p6}}).** `cors` checks where it comes from; `cookieParser` reads the cookie; `loadUser` verifies the JWT's signature and puts the dealer into `req.user`. The market router's guards check: logged in (`requireAuth`), and a dealer (`requireRole("DEALER")`).

**7. The handler checks the input (Part {{p6}}).** zod checks the query: `districtIds` is `"6"`, only digits and commas, so it passes, and `dists` becomes `[6]`.

**8. The database query (Part {{p7}}).** The handler builds the `where` object and asks Prisma:

@code backend/src/routes/market.ts 27-34 | const where: Prisma.ListingWhereInput = {

Read it with Part {{p7}}: listings that this dealer may see (`visibleTo(me)`, the visibility rules) **and** that are open; plus each filter only if it was given (the `...( cond ? {…} : {})` spread adds a condition or nothing). For the district list, the condition is "the listing's upazila is in one of these districts". Prisma turns this into SQL with a JOIN, PostgreSQL returns the rows, and Prisma turns them into objects.

**9. The answer (Parts {{p3}}, {{p5}} and {{p6}}).** The handler turns each listing into the shape the page expects (`listingView`, with distance information), sorts them nearest first, and sends `res.json({ listings, options })` with status 200.

**10. Back in the browser (Parts {{p3}} and {{p9}}).** `api()` reads the JSON and returns it; `load` calls `setListings(r.listings)`; React re-renders; the list now shows only Bogura listings, and the dropdown's button reads "Bogura".

```text
 click -> onChange([6]) -> setDists -> re-render -> useEffect -> load()
   -> api() -> fetch GET /api/market?districtIds=6  (with cookie)
   -> Next.js rewrite -> Express :4000
   -> cors -> json -> cookieParser -> loadUser (JWT -> req.user)
   -> requireAuth -> requireRole("DEALER") -> handler
   -> zod check -> where {...} -> prisma.listing.findMany -> SQL -> PostgreSQL
   <- rows <- listingView + sort <- res.json(...)  200
 <- api() returns data -> setListings -> re-render -> new list on screen
```

> [!BN]
> একটা click-এর পুরো যাত্রা: dealer **Only my district** চাপে → button-এর `onClick` `onChange([6])` call করে → page `setDists` দিয়ে state বদলায় → React re-render করে, `load` নতুন function হয়, `useEffect` সেটা চালায় → `api()` cookie সহ `GET /api/market?districtIds=6` পাঠায় → Next.js সেটা Express-এ পৌঁছে দেয় → middleware-গুলো (cors, cookieParser, loadUser) চলে, JWT থেকে `req.user` হয় → guard দেখে login আছে আর role dealer → handler zod দিয়ে query যাচাই করে, `[6]` বানায় → `where` বানিয়ে Prisma-কে জিজ্ঞেস করে → Prisma SQL বানায়, PostgreSQL row ফেরত দেয় → handler সাজিয়ে `res.json(…)` পাঠায় → browser-এ `setListings` → React আবার আঁকে → এখন শুধু Bogura-র listing। এই পুরো পথ এক সেকেন্ডেরও কম সময়ে হয়। এই গল্পটা বোর্ডে আঁকতে পারলে তুমি পুরো project-এর গঠন বোঝো।

> [!KEY]
> Almost every feature of FreshNest follows this same path. Only the page, the endpoint and the rules change. If you can draw this path on a board, you understand the architecture of the whole project.

> [!GUESS]
> Hasan changes the address by hand to `/api/market?districtIds=abc`. Does he get an error? *(Answer: no. zod sees that `abc` is not digits and commas, so `safeParse` fails, and line 25 of the market route falls back to no filters. He gets status 200 with all the listings in his area. A broken filter must not break the Marketplace.)*

> [!TRY]
> Trace a second click on your own, on paper: **Karim accepts Hasan's offer** on *My Sales*. Find the button text in `frontend/src/app/farmer/sales/page.tsx`, the `api(…)` call it makes, the route in `backend/src/routes/offers.ts`, and what it writes to the database. Use the method from chapter {{b30}}. Then check your answer in chapter {{g11}} ("Offers").

> [!INAPP]
> The same method, used on whole stories: chapters {{g32}} to {{g34}}, next.
>
> একই পদ্ধতি পুরো গল্পে: পরের chapter {{g32}} থেকে {{g34}}।

## From a bidding listing to a completed delivery {#g32}

> [!LEARNED]
> Everything so far. Chapter {{b29}} showed the method on one click; here it is used on a whole sale.

> [!BN]
> পুরো গল্প এক টানে: করিমের listing থেকে bidding, হাসানের জয়, রফিকের transport, pickup আর delivery code, আর review পর্যন্ত। প্রতিটা ধাপে screen, API call, server code আর database একসাথে। Defense-এ এই গল্প মুখে বলতে আর কাগজে আঁকতে পারা জরুরি।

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

@fig docs/report/diagrams/use-case.png The use case diagram from the report: what each of the four roles can do. ("Reset password by SMS" is designed but not built yet: see chapter {{g39}}.)

@fig docs/report/diagrams/activity-farmer.png The farmer's activity diagram from the report: the same story from the farmer's side.

@fig docs/report/diagrams/seq-handover.png The hand-over with the pickup and delivery codes (sequence diagram from the report).

## Own price, counter-offers and cancellations {#g33}

> [!LEARNED]
> Chapters {{g11}} (offers) and {{g13}} (deals and transport).

> [!BN]
> Farmer নিজের দাম দিলে বিক্রি কীভাবে ভাগে ভাগে হয়, counter-offer কীভাবে চলে, আর deal বাতিল হলে কী হয় — ধাপে ধাপে।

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
| 7 | The listing stays open for the remaining 30 mon. Deal A continues with transport exactly as in chapter {{g32}}. | | |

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

## A delivery failure, minute by minute {#g34}

> [!LEARNED]
> Chapter {{g14}} (delivery failure and the emergency sale).

> [!BN]
> পথে আটকে পড়া truck-এর গল্প, মিনিট ধরে ধরে: report, admin-এর সিদ্ধান্ত, জরুরি বিক্রি, আর নতুন dealer-এর কাছে পৌঁছানো।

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

## Reading code you have never seen {#b30}

### A method that always works

1. **Start from the screen.** Look at the URL (`/dealer/market`) and open the same folder: `frontend/src/app/dealer/market/page.tsx`.
2. **Search for the text you see.** Press `Ctrl + Shift + F` in VS Code and search for a button's text or a message, for example `Only my district` or `You already have the highest bid`. This takes you straight to the code that shows it or sends it.
3. **Follow the `api(…)` call** to the server. The path `"/market"` → `index.ts` mounts `/api/market` on `marketRouter` → `backend/src/routes/market.ts` → the route with the matching method and path.
4. **Read a handler in four steps**: check the input (zod) → check who may do it (guards, rules) → read or write the database (Prisma) → answer (`res.json`, or `res.status(…)` for an error).
5. **Names and comments first, details later.** On the first reading, skip the type labels and read only the names: `const open = ls.filter(…)` already tells you "the open listings".
6. **Ask VS Code.** Hover a name to see its type and comment; `F12` or `Ctrl + click` jumps to where it is made.
7. **Look inside a running program.** Add `console.log("dists", dists)` for a moment, run it, read the output in the browser console (frontend) or the terminal (backend), then remove the line.

> [!BN]
> অচেনা code পড়ার পদ্ধতি: (১) screen-এর URL দেখে একই folder-এর `page.tsx` খোলো। (২) screen-এ দেখা লেখা (button বা message) `Ctrl + Shift + F` দিয়ে খোঁজো, সরাসরি সেই code-এ পৌঁছে যাবে। (৩) `api(…)` call ধরে server-এ যাও: path → `index.ts` → routes file → মিলে যাওয়া route। (৪) Handler পড়ো চার ধাপে: input যাচাই → কে করতে পারবে যাচাই → database → উত্তর। (৫) প্রথমবার শুধু নাম আর comment পড়ো, type label বাদ দাও। (৬) VS Code-এ hover বা `F12` ব্যবহার করো। (৭) কিছুক্ষণের জন্য `console.log` বসিয়ে চলমান program-এর ভেতরটা দেখো।

> [!TRY]
> Find, without help, where the server refuses a bid that is too low. (Search for `Your bid must be at least`. You will land in `backend/src/routes/market.ts`, inside the transaction shown in Part {{p7}}.)

> [!INAPP]
> To find the file for any feature quickly, use the quick-reference table in chapter {{g42}}, and the list of endpoints in chapter {{g20}}.
>
> যেকোনো feature-এর file তাড়াতাড়ি খুঁজতে chapter {{g42}}-এর quick-reference তালিকা আর chapter {{g20}}-এর endpoint তালিকা ব্যবহার করো।

## Reading error messages {#b31}

### The parts of an error

An error message has three parts: the **kind** of error, the **message**, and the **stack trace**, a list of the functions that were running, newest first, each with a file, line and column:

```text
TypeError: Cannot read properties of null (reading 'id')
    at MarketPage (src/app/dealer/market/page.tsx:205:30)
    at renderWithHooks (node_modules/react-dom/...)
```

Read the first line, then the **first line of the stack that points at a project file** (not `node_modules`). Here: on line 205 of the Marketplace page, something was `null` and the code tried to read its `id`. The fix is usually `?.` or waiting until the data has loaded.

### Where errors appear

| Where | What you see there |
|---|---|
| Browser console (F12 → Console) | errors of the website's JavaScript, in red |
| Browser Network tab | each request with its status code; click it to see the server's message |
| The terminal running `npm run dev` | the server's errors and `console.log` output, and Next.js build errors |
| VS Code (red underlines) and `npm run typecheck` | TypeScript errors, before anything runs |

### Errors you are likely to meet

| Error | Usually means |
|---|---|
| `Cannot read properties of null / undefined (reading 'x')` | something is missing: data not loaded yet, or an optional part; use `?.` / a check |
| `x is not a function` | a wrong name, a missing import, or a value that is not what you thought |
| `Module not found: Can't resolve '@/lib/…'` | a wrong import path or file name |
| `EADDRINUSE: address already in use :::4000` | the server is already running in another terminal; stop that one with `Ctrl + C` |
| Prisma `P1001: Can't reach database server` | PostgreSQL is not running (on Windows: the service `postgresql-x64-18`) |
| Status `401` "Please sign in." | not logged in, or the login cookie has expired |
| Status `400` with a message | an input check failed; the message says which |
| Status `500` "Something went wrong" | a crash on the server; the real error is in the server's terminal |
| `TS2322: Type 'string' is not assignable to type 'number'` | a TypeScript label does not match (Part {{p4}}) |

> [!BN]
> একটা error message-এর তিনটা অংশ: error-এর **ধরন**, **message**, আর **stack trace** (তখন চলা function-গুলোর তালিকা, নতুনটা আগে, file:line:column সহ)। প্রথম লাইন পড়ো, তারপর stack-এর যে প্রথম লাইন project-এর file দেখায় (`node_modules` নয়)। Website-এর error দেখা যায় browser console-এ, request-এর status আর server-এর message Network tab-এ, server-এর error `npm run dev` চলা terminal-এ, আর TypeScript-এর error VS Code-এর লাল দাগে। `500` হলে আসল কারণ server-এর terminal-এ থাকে।

> [!INAPP]
> Where the server's error answers come from: chapter {{g5}}. How a page shows them to the user: chapter {{g23}}.
>
> Server-এর error উত্তর কোথা থেকে আসে: chapter {{g5}}। Page কীভাবে ব্যবহারকারীকে দেখায়: chapter {{g23}}।
