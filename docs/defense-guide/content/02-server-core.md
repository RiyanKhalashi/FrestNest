# The server (backend)

The server is the brain of FreshNest. It receives every request, checks who is asking, applies the business rules and talks to the database. This part goes through it file by file: how it starts, how the data is stored, how login works, and the rules that every feature uses. Most "how does it work?" questions at the defense are answered here.

## How the server starts: index.ts

`backend/src/index.ts` is the first file that runs. It builds the Express app, plugs in the middleware and routers, and starts listening on port 4000. If the examiner asks "where does your backend start?", open this file.

### Creating the app and the middleware chain

@code backend/src/index.ts 30-38 | const app = express();

Think of **middleware** as checkpoints at the gate of a building. Every request passes them in this order, before it reaches any route:

| Line | Middleware | What it does |
|---|---|---|
| 31 | `trust proxy` | Online, Render and Vercel sit in front of the server (they are *proxies*). This tells Express to trust them, so it sees HTTPS and the real user address correctly. |
| 32–33 | `cors(...)` | **CORS** (Cross-Origin Resource Sharing) is a browser rule. A page from another website is not allowed to call our API, except the addresses listed in `WEB_ORIGIN`. `credentials: true` allows the login cookie. |
| 34 | `express.json` | Reads the JSON body of a request and puts it in `req.body`. The `1mb` limit protects the server from huge requests. |
| 35 | `cookieParser` | Reads the cookies and puts them in `req.cookies`, so the login cookie can be found. |
| 36–37 | `express.static` | Serves public files: listing photos and profile pictures. Anyone may see them, like a shop window. |
| 38 | `loadUser` | Finds out **who** is asking, from the login cookie, and puts the user in `req.user` (chapter 7). It never blocks; the guards on each route decide. |

### Connecting the routers

@code backend/src/index.ts 40-53 | app.get("/api/health"

A **router** is a group of routes for one area. `app.use("/api/market", marketRouter)` means: every address that starts with `/api/market` is handled by the routes in `routes/market.ts`. For example, `marketRouter.post("/:id/bid", …)` answers `POST /api/market/<listing id>/bid`. The `:id` part is a *route parameter*: the real listing id is read with `req.params.id`.

The `/api/health` route only answers `{ ok: true }`. Render calls it (`healthCheckPath` in `render.yaml`) to check that the server is alive.

### Private files

@code backend/src/index.ts 54-61 | // private documents

Vehicle registration papers, NID cards and delivery-failure photos are **private**. They are not served like public photos. Before sending one, the server checks three things:

1. `requireAuth`: you must be signed in.
2. Line 57: the file name must look exactly like the random names the server makes (24 hex characters plus `.jpg`, `.png` or `.webp`). A *regular expression* checks this, so tricks like `../../.env` cannot be used to read other files.
3. Lines 58–59: you must be the **owner** of the file or an **admin**. Otherwise the answer is 404, which does not even admit that the file exists.

The same pattern is repeated for NID documents (`/api/files/ids/…`) and failure photos (`/api/files/failures/…`, which the reporting driver, the farmer, the dealer and admins may see).

### When something goes wrong

@code backend/src/index.ts 78-87 | app.use((_req, res) => res.status(404)

Line 78 catches every address that no route handled and answers **404 Not found**. The function on lines 80–87 is the **error handler**: Express 5 sends any error from any route here. Known problems get a friendly message (a photo over 5 MB, more than 4 photos, broken JSON), and anything else is written to the server log (`console.error`) while the user only sees "Something went wrong". The user never sees technical details, which is safer.

### Starting everything

@code backend/src/index.ts 89-94 | const port

| Line | What starts |
|---|---|
| 90 | An HTTP server from the Express app. |
| 91 | **Socket.IO** on the same server, for live updates (chapter 15). |
| 92 | The **timed jobs** that run every 5 seconds: closing bidding, expiring offers… (chapter 12). |
| 93 | Loads the season calendar now and again every 60 seconds (`60_000` ms; the `_` only makes the number easier to read). |
| 94 | Starts listening on port 4000. |

> [!VIVA]
> "When the server starts, index.ts creates the Express app, adds middleware for CORS, JSON, cookies and the signed-in user, connects one router per area under /api, adds a 404 and an error handler, and then starts the HTTP server together with Socket.IO for live updates and a 5-second job loop for timed rules."

## The database: tables, Prisma and migrations

### What is stored

FreshNest's PostgreSQL database has **21 tables**. Each table is described once, as a **model**, in `backend/prisma/schema.prisma`.

| Area | Tables | What they hold |
|---|---|---|
| People and places | `User`, `District`, `Upazila` | every account (all four roles in one table, with a `role` column); all 64 districts and 496 upazilas of Bangladesh with Bangla names and neighbours |
| Products | `Product` | the product list (68 products) with Bangla name, shelf life in days and storage need |
| Selling | `Listing`, `Bid`, `Offer` | what farmers sell; dealers' bids on bidding lots; dealers' offers on own-price lots |
| Deals | `Deal`, `Review`, `CancelRequest` | a confirmed sale between one farmer and one dealer; star ratings; cancellations that need an admin |
| Transport | `Vehicle`, `TransportOffer` | transporters' vehicles; their price offers to carry a deal |
| Problems | `DeliveryFailure`, `Report` | a stuck vehicle; complaints against a user |
| Admin | `VerificationDoc`, `AdminLog`, `CaseLock`, `Setting`, `Announcement`, `Company`, `Notification` | uploaded ID documents; a record of every admin action; "being handled by" locks; adjustable rules; messages; agri companies; the bell messages |

Prisma also creates **4 small hidden link tables** for the many-to-many lists (for example "which extra districts can see this listing").

@fig docs/report/diagrams/er-diagram.png The entity–relationship (ER) diagram of the database, from the project report. Boxes are tables; lines are relations between them.

### How to read schema.prisma

@code backend/prisma/schema.prisma 74-105,124-128 | model User {

Each line inside a model is one **column**: its name, its type, and optional *attributes* that start with `@`.

| Piece | Meaning | Example |
|---|---|---|
| `String`, `Int`, `Boolean`, `DateTime`, `Decimal`, `Json` | the data type | `phone String` |
| `?` after the type | the value may be empty (`null`) | `village String?` |
| `@id` | the **primary key**: the unique identity of the row | `id String @id` |
| `@default(cuid())` | made automatically: a random, hard-to-guess id like `cmx7n1k2p0000qz…` | `id` |
| `@default(autoincrement())` | 1, 2, 3… used for the readable codes `FN-1001` | `Listing.code` |
| `@unique` | no two rows may have the same value | `phone String @unique`: one account per phone |
| `@default(now())`, `@updatedAt` | the time is filled in automatically | `createdAt`, `updatedAt` |
| `Role`, `UserStatus` | an **enum**: only a fixed list of words is allowed | see below |
| `@relation(fields: […], references: […])` | a **foreign key**: this column points to a row in another table | `districtId` → `District.id` |
| `User[]` | the "many" side of a relation (no column; Prisma follows the link) | `listings Listing[]` |
| `@@index([...])` | an **index**, like the index of a book, makes searches on those columns fast | `@@index([role, status])` |

@code backend/prisma/schema.prisma 17-31 | enum Role {

Enums make wrong values impossible: the database itself refuses a role like `"Farmer"` or `"BOSS"`.

### The three kinds of relations

| Kind | Meaning | FreshNest example |
|---|---|---|
| One-to-many | one row is linked to many rows | one farmer (`User`) has many `Listing`s; one `Listing` has many `Bid`s |
| One-to-one | at most one row on each side (made with `@unique` on the foreign key) | one accepted `Offer` becomes at most one `Deal` (`offerId String? @unique`) |
| Many-to-many | many on both sides (Prisma makes a hidden link table) | a listing can target many extra districts, and a district can be targeted by many listings |

A table can also point to **itself**: `District.neighbours` lists the nearby districts of a district. FreshNest uses these neighbour links instead of GPS to decide what is "near".

### The Listing table

@code backend/prisma/schema.prisma 204-245 | model Listing {

Things worth noticing (examiners like these):

- **Quantities are stored in kg** (`quantityKg`, `remainingKg`) and prices **per kg**, whatever unit the farmer chose (`unit` only changes how it is shown; chapter 19).
- **Money uses `Decimal(10, 2)`**: exact numbers with 2 decimal places. Normal computer numbers (floating point) cannot store 0.1 exactly (in JavaScript `0.1 + 0.2` is `0.30000000000000004`), which is not acceptable for money.
- One table holds **both selling modes**. The `BID` columns (`bidEndsAt`, `minIncrement`, `buyNowPrice`) are empty for `OWN` listings and the other way round.
- `productId` is optional (`Int?`): when the product is not in the list, the farmer gives `customName`, `customShelfLife` and `customStorage` instead.
- `remainingKg` is needed because an own-price listing can be sold in parts to several dealers.

### The Deal table

@code backend/prisma/schema.prisma 323-341 | model Deal {

A **deal** is created when a sale is agreed: the highest bid wins, a dealer uses Buy Now, or the farmer accepts an offer (`source` says which). The deal keeps its own copy of the quantity and price, so later changes to the listing cannot change an agreed deal. Its `status` moves through the delivery stages (chapter 13).

### Talking to the database from code: db.ts

@code backend/src/lib/db.ts 1-6 | import "dotenv/config";

These 6 lines create **one shared Prisma client** that every other file imports with `import { prisma } from "../lib/db.js"`. The *adapter* (`PrismaPg`) connects through the `pg` driver to the `DATABASE_URL` from the `.env` file. Prisma *generates* a TypeScript client from the schema (into `src/generated/prisma`), so `prisma.listing.findMany` knows every column and its type.

### Prisma queries you will see everywhere

| Prisma code | What it does | Similar SQL |
|---|---|---|
| `prisma.user.findUnique({ where: { phone } })` | find one row by a unique column | `SELECT * FROM "User" WHERE phone = $1` |
| `prisma.listing.findMany({ where, include, orderBy, take: 200 })` | find many rows; `include` also loads related rows; `take` = limit | `SELECT … WHERE … ORDER BY … LIMIT 200` plus a join |
| `prisma.bid.create({ data: {...} })` | insert a row | `INSERT INTO "Bid" …` |
| `prisma.listing.update({ where: { id }, data: { status: "SOLD" } })` | change one row | `UPDATE "Listing" SET status = 'SOLD' WHERE id = $1` |
| `prisma.offer.updateMany({ where: { id, status: "PENDING" }, data: {...} })` | change all matching rows, returns how many changed | `UPDATE … WHERE id = $1 AND status = 'PENDING'` |
| `prisma.notification.count({ where })` | count rows | `SELECT COUNT(*) …` |
| `prisma.deal.groupBy({ by: ["farmerId"], _count: true })` | group and count | `SELECT "farmerId", COUNT(*) … GROUP BY "farmerId"` |
| `prisma.$transaction(async (tx) => {...})` | do several steps **all or nothing** | `BEGIN … COMMIT` |
| ``tx.$queryRaw`SELECT … FOR UPDATE` `` | run hand-written SQL (used for row locks) | the SQL itself |

Prisma sends values separately from the SQL text (the `$1` above). That is called a **parameterised query**, and it is why **SQL injection** (typing SQL into a form to attack the database) does not work against FreshNest.

### Migrations: changing the database safely

When the schema changes, the database must change the same way. Prisma writes each change as a **migration**: a SQL file in `backend/prisma/migrations/`, named with the date. FreshNest has 13 migrations, from `20261117171624_init` to `20261127144956_user_language`. This one added the kg/mon/ton units:

@code backend/prisma/migrations/20261125130000_listing_unit/migration.sql 1-8 | -- CreateEnum

`npx prisma migrate deploy` applies every migration that the database does not have yet, in order. The server's `start` command runs it automatically on Render, so the online database always matches the code.

### Starting data: seed, demo and history

| Command | File | What it puts in the database |
|---|---|---|
| `npm run seed` | `prisma/seed.ts` (+ `products.ts`, `locations.json`) | all districts and upazilas with their neighbours, the product list, 12 demo accounts (3 admins, farmers, dealers, transporters; password `freshnest123`) and the default settings |
| `npm run demo` | `prisma/demo.ts` then `prisma/history.ts` | clears the market and adds 7 demo listings with bids, offers, deals and transport offers; then 12 months of made-up past deals so the admin charts have data |

> [!HONEST]
> The past deals made by `history.ts` are **synthetic** (generated for the demo). If the board asks about the numbers in the admin charts, say they come from generated demo history so the analytics pages can be shown; the charts read real database rows, so with real use they would show real numbers.

### Rules the admin can change: the Setting table

Some numbers in the rules are not fixed in the code. They are stored in the `Setting` table (a key and a JSON value) so the Super Admin can change them from the admin pages:

@code backend/src/services/rules.ts 9-12 | export async function setting

`setting("transportOfferWindowHours", 12)` reads the value, or uses `12` if the admin never set it. The Super Admin can change: the minimum bidding hours (12 within district, 24 nationwide), the transport offer window (12 h), the shelf life that must be left for the dealer (40%), the small-pickup limit (300 kg) and the subscription fee per upazila (৳1,500). The time a transporter has to answer a counter-offer (2 h) is read the same way, with 2 as the default.

## Accounts, login and roles

### Registering an account

@code backend/src/routes/auth.ts 10-21 | // Bangladesh mobile

This is **validation with zod**: a description of what a correct form looks like. Line 11 cleans the phone number first (removes spaces and dashes, turns `+880` into `0`) and then checks it with a regular expression: `^01[3-9]\d{8}$` means "starts with 01, then a digit from 3 to 9, then exactly 8 more digits", which is the shape of every Bangladeshi mobile number. Line 21 adds a rule across fields: dealers and transporters must give a business name; farmers need not.

@code backend/src/routes/auth.ts 25-43 | authRouter.post("/register"

Step by step:

1. **Line 26–27:** check the form. If it is wrong, answer **400** with the error of each field, so the form can show the message under the right box.
2. **Line 29:** if the phone is already registered, answer **409 Conflict**.
3. **Line 30–31:** the upazila must exist. The district is taken from the upazila, so they can never disagree.
4. **Line 34:** the password is **hashed** with bcrypt (cost 10) and only the hash is saved.
5. **Line 36:** farmers are `ACTIVE` at once. Dealers and transporters start as `PENDING`: they can sign in and look around, but cannot bid, make offers or carry produce until an admin checks their documents (chapter 17).
6. **Line 41–42:** sign the new user in (set the cookie) and answer **201 Created**.

@fig docs/report/diagrams/seq-registration.png Registration as a sequence diagram (from the report).

> [!WHY]
> Farmers are not verified because the project wants to make selling as easy as possible for them, and a fake farmer cannot do much harm: dealers inspect the produce, and a pickup only happens with the farmer's own code. Dealers and transporters handle money and goods, so they are checked.

### Passwords: hashing with bcrypt

FreshNest never stores a password. `bcrypt.hash("mypassword1", 10)` turns it into something like `$2b$10$Q9…` (60 characters). This is a **one-way** function: there is no way to turn the hash back into the password. Each hash also contains a random **salt**, so two users with the same password get different hashes. The **cost** of 10 means the calculation is repeated 2¹⁰ = 1,024 times, which makes guessing millions of passwords very slow for an attacker who steals the database.

### Logging in

@code backend/src/routes/auth.ts 45-53 | authRouter.post("/login"

`bcrypt.compare` hashes the typed password with the salt stored in the hash and compares the results. Notice line 49: **the same message** is used whether the phone does not exist or the password is wrong. A different message would tell an attacker which phone numbers have accounts. A banned user gets **403** with the reason.

### The session: a JWT in an httpOnly cookie

@code backend/src/lib/auth.ts 6-16 | const SECRET

After a successful login, `setSession` makes a **JWT**: `jwt.sign({ sub: userId }, SECRET, { expiresIn: "7d" })`. A JWT has three parts separated by dots: a header, the data (here the user id as `sub`, plus the issue and expiry times) and a **signature** made with `JWT_SECRET`. Anyone can read the data, but nobody can change it or make a new one without the secret.

The token is stored in a cookie named `fn_session` with these settings:

| Setting | Why |
|---|---|
| `httpOnly: true` | JavaScript on the page **cannot read** the cookie. Even if an attacker managed to run a script on the page (XSS), they could not steal the login. |
| `sameSite: "lax"` | The browser does not send the cookie with form posts from other websites. This protects against **CSRF** (another site making your browser do actions on FreshNest). |
| `secure` (in production) | The cookie is only sent over HTTPS, so it cannot be read on public Wi-Fi. |
| `maxAge: WEEK` | The login lasts 7 days, like the token. |

### Finding the user on every request: loadUser

@code backend/src/lib/auth.ts 23-40 | /** Reads the session cookie

For every request: read the cookie (line 25), check the signature and expiry (line 28; a bad or old token throws an error and the user is treated as signed out on line 37), and load the user from the database (line 29). Loading the user every time means a ban or a role change works **immediately**, not after 7 days. Two small extras: a suspension whose end date has passed is lifted automatically (lines 32–33), and the "last seen" time is updated at most every 2 minutes (line 35) for the admin team page.

### Guards: who may use which route

@code backend/src/lib/auth.ts 42-66 | export function requireAuth

@code backend/src/lib/auth.ts 68-78 | export const requirePermission

| Guard | Lets through | Otherwise | Used for |
|---|---|---|---|
| `requireAuth` | any signed-in user who is not banned | 401 / 403 | almost every route |
| `requireRole("FARMER")` | only these roles | 403 "Not allowed for your role" | farmer-only, dealer-only routes… |
| `requireActive` | only `ACTIVE` accounts | 403 with the reason (pending, suspended…) | **starting** something new: a listing, bid, Buy Now, offer, transport offer |
| `requirePermission("VERIFY")` | an admin with that permission, or the Super Admin | 403 | admin pages |
| `requireSuperAdmin` | only the Super Admin | 403 | team, settings, admin log |

`requireRole` is a **function that returns a middleware** (lines 48–52): `requireRole("FARMER", "DEALER")` makes a new checker for exactly those roles. Guards are placed before the route function, for example `listingsRouter.post("/", requireRole("FARMER"), requireActive, listingPhotos, async (req, res) => {…})`: Express runs them left to right, and any of them can stop the request.

> [!KEY]
> `requireActive` is only on routes that **start** something. That is how "a suspended user's active deals continue, but they cannot start new ones" is built: the pickup and delivery routes do not use `requireActive`, so a deal that is already running can finish.

### The account statuses

| Status | Who | Can sign in? | Can start new things? |
|---|---|---|---|
| `ACTIVE` | everyone who is allowed | yes | yes |
| `PENDING` | new dealer / transporter | yes (sees a banner) | no, waiting for verification |
| `REUPLOAD` | admin asked for a clearer document | yes | no; uploading again returns to `PENDING` |
| `REJECTED` | verification refused | yes | no |
| `SUSPENDED` | for 7 or 30 days, with a reason | yes | no; it ends by itself |
| `BANNED` | permanent; only the Super Admin can lift it | no (403) | no |

### The other account routes

@code backend/src/routes/auth.ts 55-66 | /** Short-lived ticket

- `GET /api/auth/me`: "who am I?" Every page calls it when it opens, to get the user and the number of unread notifications.
- `POST /api/auth/logout`: deletes the cookie.
- `GET /api/auth/socket-token`: a **2-minute ticket** for the live-updates connection. Online, the website (`vercel.app`) and the API (`onrender.com`) are on different domains, and the live connection goes straight to the API, so the website's cookie is not sent with it. The page therefore asks for this short ticket through the normal `/api` path (which has the cookie) and hands it to Socket.IO. `purpose: "socket"` makes sure this ticket cannot be used as a login.

### Never sending the password hash

@code backend/src/lib/auth.ts 80-84 | /** Safe public shape

Every route that returns a user passes it through `publicUser`, which removes `passwordHash`. The `...rest` syntax copies all the other fields.

> [!VIVA]
> "Passwords are hashed with bcrypt and never stored. On login the server signs a JWT with the user id and puts it in an httpOnly, sameSite cookie for 7 days. On every request, loadUser verifies the token and loads the user, and guard middleware like requireRole, requireActive and requirePermission decide what that user may do. Because the user is loaded from the database each time, a ban takes effect immediately."

## The business rules: rules.ts

`backend/src/services/rules.ts` holds the rules that were agreed in the design phase (they are recorded in `docs/decisions/`). Keeping them in one file means listings, the market, offers, transport and the timed jobs all use exactly the same rule. Most of these functions also have unit tests (chapter 36).

### Shelf life and the vehicle a product needs

@code backend/src/services/rules.ts 14-29 | const RANK

Every product in the list has a **shelf life** (days it stays fresh after harvest) and a **storage need**: `NORMAL`, `VENTILATED` or `REFRIGERATED`. `productInfo` works out what this listing needs:

- `RANK` (line 14) puts the needs in order, so they can be compared: a refrigerated vehicle (2) is good enough for something that needs ventilation (1).
- The product's special need applies to **long trips** only. Inside an upazila or district a normal vehicle is enough (line 24).
- Some products, like tomato, are fine locally but need ventilation on long trips (`ventilatedForLongTrips`, line 23).
- The farmer may ask for a **better** vehicle than suggested, never a worse one (line 26).

### Suggesting who should see the listing

@code backend/src/services/rules.ts 31-36 | /** Suggested visibility

| Product | Shelf life | Suggestion | Why |
|---|---|---|---|
| Potato | 60 days, normal | Nationwide | keeps well; a normal vehicle is fine |
| Tomato | 7 days, ventilated on long trips | District | a normal vehicle is enough inside the district |
| Spinach | 2 days | Upazila | spoils fast; buyers nearby |

It is only a suggestion. The farmer can choose another visibility, and can also tick neighbouring upazilas or extra districts.

### The bidding deadline window

This is the most "clever" rule, and examiners often ask about it. When does bidding have to end so that the dealer still receives fresh produce?

@code backend/src/services/rules.ts 38-59 | const TRAVEL_H

- **Earliest end (`min`)**: bidding must run at least **12 hours** (upazila or district) or **24 hours** (nationwide), so enough dealers can see it.
- **Latest safe end (`latestSafe`)**: the dealer must receive the produce with at least **40% of its shelf life left**, so they can still resell it. Working backwards from harvest: harvest + 60% of the shelf life, minus the time to find a vehicle (the transport offer window, 12 h) and minus the travel time (3 h upazila, 6 h district, 24 h nationwide).
- **Recommended**: one day before the harvest, so the pickup can happen on harvest day; moved inside the window if needed. It is rounded up to the next quarter hour.
- **`tooShort`**: true when even the earliest end is already too late (then the form says so).

> [!EXAMPLE]
> **Tomato**, shelf life 7 days, harvest on **10 Dec at 08:00**, sold **within the district**, form filled in on 6 Dec at 10:00.
>
> - min = 6 Dec 10:00 + 12 h = **6 Dec 22:00**
> - latestSafe = 10 Dec 08:00 + 7 × 0.6 days (4.2 days = 100.8 h) − (12 h + 6 h) = 10 Dec 08:00 + 82.8 h = **13 Dec 18:48**
> - recommended = harvest − 1 day = **9 Dec 08:00** (inside the window, so it stays)
> - the listing expires at harvest + 7 days = **17 Dec 08:00**
>
> If the farmer picks a time after 13 Dec 18:48, the listing is still saved but with a warning: "the produce may reach the dealer with less than 40% shelf life left."

The numbers 12, 24, 12 and 40 come from the `Setting` table, so the admin can change them.

### Which dealers can see a listing

@code backend/src/services/rules.ts 84-94 | /** Prisma filter

`visibleTo(dealer)` returns a Prisma **filter** (a `where` condition) that is added to every query a dealer makes. A listing is visible if **one** of these is true:

1. its scope is `NATION`; or
2. its scope is `DISTRICT` and it is in the dealer's district, or the farmer ticked the dealer's district as an extra; or
3. its scope is `UPAZILA` and it is in the dealer's upazila, or the farmer ticked the dealer's upazila.

Because the same filter is used for the market list, for opening one listing, for bidding and for sending offers, a dealer can never act on a listing they are not allowed to see, even by typing its address.

### How near is a listing?

@code backend/src/services/rules.ts 96-110 | /** How close

The market is sorted from nearest to farthest using the neighbour links between upazilas and districts: same upazila (0), next upazila (1), same district (2), nearby district (3), far (4). The labels on the market cards ("Your upazila", "Nearby district") come from here.

> [!HONEST]
> FreshNest does not use GPS or road distance. "Near" is based on the official upazila and district neighbours, which were computed from their coordinates when the database was seeded. Live GPS tracking and map distance are future work.

### Transport rules

@code backend/src/services/rules.ts 117-130 | /** A refrigerated

- `facilityFits(have, need)`: a vehicle fits if its facility is at least as good as the need.
- `tripNeed(deal)`: a trip is **long** when the dealer is in a different district that is not a neighbour of the pickup district. Long trips use the product's long-trip need.

@code backend/src/services/rules.ts 154-178 | /** Vehicle is booked

- `vehicleBusy`: a vehicle is busy if it has an accepted trip whose time **overlaps** the new one. Two time ranges overlap when *the first starts before the second ends* **and** *ends after the second starts* (line 160). It returns the deal code (for the message) or `null`.
- `smallPickupAllowed`: loads under **300 kg** are offered only to transporters from the pickup upazila or a neighbouring one, because sending a truck from far away for a small load makes no sense.
- `newCode`: the 4-digit pickup and delivery codes. `randomInt` from Node's `crypto` module is **cryptographically random**, so the codes cannot be predicted (normal `Math.random()` could be).

### Seasons and weather advice

@code backend/src/services/rules.ts 143-152 | /** Advice only

A transport offer with a **normal** vehicle gets a tag: "Cost saving" in winter (November–February), and a "Weather risk" warning in summer and the monsoon. It is **advice only and never blocks** a choice, as agreed in the design. The months are stored in the `Setting` table and the Super Admin can edit them.

> [!HONEST]
> The seasons come from a calendar, not a live weather service. A weather API was planned as a later step.

> [!VIVA]
> "All business rules are in one file, rules.ts, so every part of the system applies them the same way. For example, the bidding deadline must be at least 12 hours away and early enough that the dealer receives the produce with 40% of its shelf life left, after allowing time to find a vehicle and to travel."
