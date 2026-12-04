# The server: Node.js and Express {#p6}

The server (`backend/`) is a JavaScript program that runs on Node.js. It waits for HTTP requests, checks them, applies the business rules, reads and writes the database, and answers with JSON. This part teaches the pieces it is built from: Node.js, Express, routes, middleware and input checks. It ends with `index.ts`, the file where the FreshNest server starts.

Server হলো Node.js-এ চলা একটা JavaScript program: request নেয়, যাচাই করে, নিয়ম মানে, database পড়ে-লেখে, JSON-এ উত্তর দেয়। এর টুকরোগুলো শেখার পর দেখবে FreshNest server যেখান থেকে চালু হয়: `index.ts`।

## Node.js: JavaScript on the server {#b19}

> [!SHORT]
> Node.js runs JavaScript on a computer without a browser; the FreshNest server is one Node.js program that starts at `index.ts` and then waits for requests day and night.

> [!LIKE]
> JavaScript is like a **cook**. In the browser, the cook works in a **home kitchen**: small, and only for the people at that table (one page). Node.js gives the same cook a **restaurant kitchen**: big stoves, a store room, a phone for orders. The language is the same; the workplace and the tools are different.
>
> JavaScript হলো একজন **রাঁধুনি**। Browser-এ সে কাজ করে **বাড়ির রান্নাঘরে**: ছোট, শুধু ওই টেবিলের মানুষদের জন্য (একটা page)। Node.js একই রাঁধুনিকে দেয় **রেস্টুরেন্টের রান্নাঘর**: বড় চুলা, ভাঁড়ার ঘর, order নেওয়ার phone। ভাষা একই, কাজের জায়গা আর যন্ত্রপাতি আলাদা।

### What Node.js adds

In the browser, JavaScript can only touch the page. **Node.js** runs JavaScript directly on a computer, and gives it what a server needs: reading and writing files (`node:fs`), network connections (`node:http`), timers, and the settings of the computer (`process.env`). Modules whose names start with `node:` are built into Node.js; you do not install them.

A Node.js program starts at one file and runs from top to bottom. The FreshNest server starts at `backend/src/index.ts`. Its last lines start everything:

@code backend/src/index.ts 89-94 | const port = Number(process.env.PORT

- **89**: the port number comes from the setting `PORT` (Render sets it online), or `4000` on your laptop. `Number(…)` turns the text into a number.
- **90–91**: make an HTTP server from the Express `app` (next chapter), and attach Socket.IO to it for live updates.
- **92**: start the timed jobs (closing auctions when their time ends, expiring offers).
- **93**: load the season rules now, and again every 60 seconds (`60_000` ms; the `_` only makes long numbers easier to read).
- **94**: start listening. From now on the program waits for requests and never ends by itself.

> [!BN]
> Browser-এ JavaScript শুধু page ছুঁতে পারে। **Node.js** সরাসরি computer-এ JavaScript চালায় আর server-এর দরকারি জিনিস দেয়: file পড়া-লেখা, network সংযোগ, timer, আর computer-এর setting (`process.env`)। `node:` দিয়ে শুরু হওয়া module Node.js-এর নিজস্ব, install করতে হয় না। FreshNest server শুরু হয় `backend/src/index.ts` থেকে: port ঠিক করে (online-এ Render দেয়, laptop-এ 4000), HTTP server বানায়, live update-এর জন্য Socket.IO জোড়ে, timed job চালু করে, আর `listen` করে: এরপর program request-এর জন্য অপেক্ষা করে, নিজে থেকে কখনো শেষ হয় না।

### Settings: process.env

> [!LIKE]
> `process.env` is the **sealed envelope of instructions** the owner gives the shop manager every morning: the godown key number, the bank account, today's rules. The manager reads it when he opens the shop; customers never see it.

`process.env` is an object with all the settings (**environment variables**) the program was started with. `process.env.DATABASE_URL` is the address of the database, `process.env.JWT_SECRET` the key for signing login tokens. The first line of `index.ts` is `import "dotenv/config";`: the **dotenv** package reads the `.env` file and puts every `NAME=value` line into `process.env`. Online there is no `.env` file; Render puts the same names into `process.env` directly.

The database connection is made once, from that setting, and shared by every file:

@code backend/src/lib/db.ts 5-6 | const adapter = new PrismaPg

Every route file then writes `import { prisma } from "../lib/db.js";` and uses `prisma` to talk to the database (Part {{p7}}).

> [!BN]
> `process.env` হলো program কোন setting (**environment variable**) নিয়ে চালু হয়েছে তার একটা object: `DATABASE_URL` database-এর ঠিকানা, `JWT_SECRET` login token sign করার key। `index.ts`-এর প্রথম লাইন `import "dotenv/config";`: **dotenv** package `.env` file পড়ে প্রতিটা `NAME=value` `process.env`-এ রাখে। Online-এ `.env` file নেই; Render একই নামগুলো সরাসরি দেয়। Database সংযোগ একবারই বানানো হয় (`lib/db.ts`) আর সব file `prisma` import করে সেটা ব্যবহার করে।

> [!TIP]
> `.js` at the end of imports such as `"../lib/db.js"` is not a mistake even though the file is `db.ts`. The server is compiled to `.js` files before it runs online, and Node.js needs the final name.

> [!INAPP]
> Chapter {{g5}}, at the end of this part, walks through `backend/src/index.ts`, the file Node.js starts.
>
> এই part-এর শেষে chapter {{g5}}-এ `backend/src/index.ts`, যে file Node.js চালু করে।

## Express: routes, requests and responses {#b20}

> [!SHORT]
> Express connects each method + path to a function (a route); the function reads the request (`req`) and sends exactly one response (`res`).

> [!STORY]
> Hasan's bid arrives at the server: `POST /api/market/cm3x9/bid`. At the same moment, Karim's phone asks `GET /api/listings/mine`, and Rafiq's asks for transport jobs. Who decides which code handles which request? Express does: it looks at the method and the path, and hands each request to the right function.
>
> হাসানের bid server-এ এল: `POST /api/market/cm3x9/bid`। ঠিক সেই মুহূর্তে করিমের phone চাইল `GET /api/listings/mine`, আর রফিকের phone চাইল transport-এর কাজ। কোন request কোন code সামলাবে, কে ঠিক করে? Express: method আর path দেখে প্রতিটা request ঠিক function-এর হাতে দেয়।

> [!LIKE]
> Express is the **sorting room of a post office**. Letters (requests) come in; a clerk reads each address (method + path) and drops it on the right desk (the route's function). The desks are grouped into **departments** (routers): the listings desk, the market desk, the transport desk. Each desk must send exactly one reply per letter.
>
> Express হলো **ডাকঘরের বাছাই ঘর**। চিঠি (request) আসে; একজন কেরানি প্রতিটার ঠিকানা (method + path) পড়ে ঠিক টেবিলে (route-এর function) রেখে দেন। টেবিলগুলো **বিভাগে** (router) ভাগ করা: listings টেবিল, market টেবিল, transport টেবিল। প্রতিটা চিঠির জন্য প্রতিটা টেবিল ঠিক একটা উত্তর পাঠায়।

@flow POST /api/market/cm3x9/bid -> app.use("/api/market", marketRouter) -> marketRouter.post("/:id/bid", …) -> handler(req, res) -> res.json({ ok: true })

### A server in six lines

**Express** is the package that turns Node.js into a web server with very little code. A complete example:

```ts
import express from "express";
const app = express();                                  // make the app
app.use(express.json());                                // read JSON bodies
app.get("/api/hello", (req, res) => {                   // a route
  res.json({ message: "Hello " + (req.query.name ?? "farmer") });
});
app.listen(4000);                                       // start listening
```

Opening `http://localhost:4000/api/hello?name=Rahim` gives `{"message":"Hello Rahim"}`.

A **route** says: *for this method and this path, run this function*. The function is called a **handler**; Express calls it with two objects:

| `req` (the request) | means |
|---|---|
| `req.params.id` | the `:id` part of the path (`/listings/:id` → `req.params.id`) |
| `req.query` | the query string as an object (`?mode=BID` → `{ mode: "BID" }`) |
| `req.body` | the JSON body, already turned into an object |
| `req.cookies` | the cookies the browser sent |
| `req.user` | FreshNest's own addition: the logged-in user (see *Middleware*) |

| `res` (the response) | does |
|---|---|
| `res.json(obj)` | send `obj` as JSON, status 200 |
| `res.status(409).json(obj)` | choose the status code first, then send |
| `res.cookie(name, value, options)` | ask the browser to keep a cookie |
| `res.end()` | send nothing |

A handler must answer **exactly once**. That is why the checks in FreshNest are written as `if (…) return res.status(400).json(…);`: `return` stops the handler right after the answer.

> [!BN]
> **Express** হলো সেই package যা খুব কম code-এ Node.js-কে web server বানায়। একটা **route** বলে: *এই method আর এই path-এর জন্য এই function চালাও*। Function-টাকে বলে **handler**; Express এটাকে দুটো object দিয়ে call করে: `req` (request: `req.params.id` path-এর `:id`, `req.query` query string, `req.body` JSON body, `req.user` login করা user) আর `res` (response: `res.json(…)` JSON পাঠায়, `res.status(409)` status ঠিক করে, `res.cookie(…)` cookie রাখতে বলে)। Handler ঠিক **একবার** উত্তর দেবে; তাই FreshNest-এ যাচাই লেখা হয় `if (…) return res.status(400).json(…);` আকারে: `return` উত্তরের পরেই handler থামিয়ে দেয়।

### Routers: one file per area

FreshNest has more than a hundred endpoints, so they are grouped by area into **routers**, one file each in `backend/src/routes/`. `index.ts` mounts each router under a path:

@code backend/src/index.ts 41-46 | app.use("/api/auth", authRouter);

`app.use("/api/listings", listingsRouter)` means: every request whose path starts with `/api/listings` goes to the listings router, which sees only the rest of the path. So this route in `routes/listings.ts`:

@code backend/src/routes/listings.ts 152-155 | listingsRouter.get("/mine", requireRole("FARMER"), async (req, res) => {

answers `GET /api/listings/mine`: the farmer's own listings, the list behind My Sales. Line 153 asks the database for all listings whose `farmerId` is the logged-in user's id, newest first (Part {{p7}}). Line 154 turns each one into the shape the website expects (`listingView`) and sends them as `{ listings: [...] }`. Between the path and the handler sits `requireRole("FARMER")`: a guard, explained next.

> [!BN]
> FreshNest-এ একশোর বেশি endpoint, তাই এলাকা অনুযায়ী এগুলো **router**-এ ভাগ করা, `backend/src/routes/`-এ প্রতিটা আলাদা file। `index.ts` প্রতিটা router-কে একটা path-এর নিচে বসায়: `app.use("/api/listings", listingsRouter)` মানে `/api/listings` দিয়ে শুরু হওয়া সব request listings router-এ যাবে। তাই `listingsRouter.get("/mine", …)` আসলে `GET /api/listings/mine`: farmer-এর নিজের listing, নতুনগুলো আগে, My Sales-এর পেছনের তালিকা। Path আর handler-এর মাঝে `requireRole("FARMER")` একটা পাহারাদার (guard)।

> [!INAPP]
> Every feature in Part {{p8}} is a set of Express routes, and chapter {{g20}} lists them all.
>
> Part {{p8}}-এর প্রতিটা feature কিছু Express route দিয়ে তৈরি; chapter {{g20}}-এ সবগুলোর তালিকা।

## Middleware: steps before the route {#b21}

> [!SHORT]
> Middleware are checkpoints every request passes before it reaches its route; any checkpoint can add information or stop the request.

> [!LIKE]
> Think of **boarding a plane**. At the **entrance**, a guard checks you are allowed into the airport (`cors`). Your **bag goes through the scanner** and is opened up for checking (`express.json` reads the body). At the **check-in counter** your ID is matched with your ticket (`loadUser` reads the JWT and finds who you are). At the **boarding gate** they check your ticket is for *this* flight (`requireRole("DEALER")`). Only then do you sit on the plane (the route handler). Any checkpoint can send you back.
>
> **বিমানে ওঠার** কথা ভাবো। **প্রবেশপথে** একজন guard দেখেন তুমি airport-এ ঢুকতে পারবে কিনা (`cors`)। তোমার **ব্যাগ scanner-এ** যায় আর খুলে দেখা হয় (`express.json` body পড়ে)। **Check-in counter-এ** তোমার ID টিকিটের সাথে মেলানো হয় (`loadUser` JWT পড়ে বোঝে তুমি কে)। **Boarding gate-এ** দেখা হয় টিকিটটা *এই* flight-এর কিনা (`requireRole("DEALER")`)। তারপরই তুমি বিমানে বসো (route handler)। যেকোনো চেকপোস্ট তোমাকে ফেরত পাঠাতে পারে।

@flow cors (entrance) -> express.json (bag scanner) -> cookieParser + loadUser (check-in: who are you?) -> requireAuth + requireRole (boarding gate) -> handler (your seat)

### A row of checkpoints

**Middleware** is a function that runs **before** the route handler. It receives `req`, `res` and a third thing, `next`. It can:

- look at the request and add something to it (for example `req.user`), then call `next()` to pass it on;
- or answer at once (for example `401`) and **not** call `next()`, so the request stops there.

A request goes through the middleware in the order they were added, like a row of checkpoints before the room where the handler sits. The real row in `index.ts`:

@code backend/src/index.ts 30-38 | const app = express();

- **33** `cors`: allow requests that come from the FreshNest website's own address(es) only, with cookies.
- **34** `express.json`: read a JSON body into `req.body` (at most 1 MB).
- **35** `cookieParser`: read the `Cookie` header into `req.cookies`.
- **36–37** `express.static`: serve listing photos and profile pictures as plain files.
- **38** `loadUser`: if the session cookie holds a valid JWT, find the user and put it in `req.user`. It never blocks: without a cookie the request simply goes on with no user.

### Guards: requireAuth and requireRole

> [!GUESS]
> Rafiq (a transporter) is logged in and sends `GET /api/market`. Which line of `requireRole` stops him, and with which status? *(Answer: line 50, `!roles.includes(req.user.role)`, because the market router only allows `"DEALER"`. He gets 403 "Not allowed for your role.")*

Two middleware functions guard most routes:

@code backend/src/lib/auth.ts 42-52 | export function requireAuth

- `requireAuth` (42–46): no `req.user` → `401 Please sign in.`; a banned account → `403`; otherwise `next()`.
- `requireRole(...roles)` (48–52) is a function that **makes** a middleware. `requireRole("FARMER")` gives back a guard that lets only farmers through; `requireRole("DEALER", "ADMIN")` would let two roles through. `...roles` collects all the arguments into an array, and `roles.includes(req.user.role)` checks the user's role against it.

A router can put a guard in front of **all** its routes with `router.use(…)`. The market router does this, so every Marketplace endpoint is for logged-in dealers only:

@code backend/src/routes/market.ts 14-15 | export const marketRouter = Router();

> [!BN]
> **Middleware** হলো এমন function যা route handler-এর **আগে** চলে। এটা `req`, `res` আর `next` পায়; হয় request-এ কিছু যোগ করে (`req.user`) আর `next()` call করে সামনে পাঠায়, নয়তো সাথে সাথে উত্তর দেয় (`401`) আর `next()` call করে না, ফলে request সেখানেই থেমে যায়। Request middleware-গুলোর ভেতর দিয়ে ক্রমানুসারে যায়, handler-এর ঘরের আগে কয়েকটা চেকপোস্টের মতো। `requireAuth` বলে login করা আছে কিনা (না থাকলে `401`); `requireRole("FARMER")` একটা guard **বানায়** যা শুধু farmer-দের যেতে দেয় (না হলে `403`)। `marketRouter.use(requireAuth, requireRole("DEALER"))` মানে Marketplace-এর সব endpoint শুধু login করা dealer-দের জন্য।

> [!KEY]
> Request → `cors` → `express.json` → `cookieParser` → `loadUser` → router → `requireAuth` / `requireRole` → handler → `res.json(…)`. If any step answers early, the rest never runs.

### When something crashes

> [!LIKE]
> The error handler is the **hospital's emergency room**. Whatever goes wrong anywhere ends up there. The patient's family gets a calm message ("we are taking care of it"), while the doctors write the full details in the record (the server's log).

If a handler throws an error that nobody catches, Express 5 sends it to the **error handler**: a middleware with four parameters, added last in `index.ts`:

@code backend/src/index.ts 78-87 | app.use((_req, res) => res.status(404)

Line 78 answers `404 Not found` for any path that no route matched. Lines 80–87 turn known problems into friendly `400` messages (a photo over 5 MB, broken JSON), write any other error to the server's log (`console.error`), and answer `500` with a general message. The user never sees the technical details.

> [!INAPP]
> The real middleware chain: chapter {{g5}}. The guards `requireRole` and `requireActive`: chapter {{g7}}. Receiving uploaded files with multer: chapter {{g16}}.
>
> আসল middleware-এর সারি: chapter {{g5}}। `requireRole` আর `requireActive` guard: chapter {{g7}}। multer দিয়ে upload করা file নেওয়া: chapter {{g16}}।

## Checking input: zod {#b22}

> [!SHORT]
> zod describes what valid input looks like, and the server refuses anything that does not match, before using it.

> [!STORY]
> Someone who wants to cause trouble opens a tool like Postman and sends a bid of **৳-5** to a listing, or a quantity of "lots", or a role called "SUPERADMIN" at registration. The website's form would never allow this, but the tool skips the form completely. The server is the last line of defence: it checks every value before it touches the database.
>
> ঝামেলা করতে চাওয়া কেউ Postman-এর মতো tool খুলে কোনো listing-এ **৳-৫** bid পাঠাল, বা পরিমাণ পাঠাল "অনেক", বা registration-এ role পাঠাল "SUPERADMIN"। Website-এর form কখনো এটা হতে দিত না, কিন্তু tool form-কে পুরোপুরি এড়িয়ে যায়। Server হলো শেষ প্রতিরক্ষা: database ছোঁয়ার আগে প্রতিটা মান যাচাই করে।

> [!LIKE]
> zod is the **quality checker at a rice godown**. Before a sack is accepted, he checks it against his checklist: *weight between 49 and 51 kg, moisture below 14%, the bag sewn shut*. A sack that fails is sent back with a note saying why. The zod schema is the checklist; `safeParse` is the checking.
>
> zod হলো **চালের গুদামের মান-পরীক্ষক**। একটা বস্তা নেওয়ার আগে তিনি তালিকা ধরে মিলিয়ে দেখেন: *ওজন ৪৯ থেকে ৫১ kg, আর্দ্রতা ১৪%-এর কম, মুখ সেলাই করা*। না মিললে কারণ লিখে বস্তা ফেরত। zod schema হলো সেই তালিকা, আর `safeParse` হলো মিলিয়ে দেখা।

### Never trust input

Anything in `req.body` or `req.query` comes from the user's browser, and the user can send anything: text instead of a number, a negative price, a role called `"SUPERUSER"`. Every route must **check** its input before using it. FreshNest does this with **zod**, a package for describing what valid input looks like.

### zod in five lines

```ts
import { z } from "zod";
const BidInput = z.object({
  pricePerKg: z.coerce.number().positive().max(100000),   // a number > 0, at most 100000
  note: z.string().trim().max(200).optional(),            // text, may be left out
});
const p = BidInput.safeParse(req.body);
if (!p.success) return res.status(400).json({ error: "Enter a valid price per kg." });
p.data.pricePerKg   // now surely a positive number
```

- `z.object({…})` describes an object, property by property.
- `z.string()`, `z.number()`, `z.enum(["BID", "OWN"])` (one of these words), `.int()`, `.positive()`, `.min()`, `.max()`, `.optional()`, `.default(…)` add rules.
- `z.coerce.number()` first **converts** text to a number. This is needed for query strings, which are always text.
- `safeParse(x)` checks `x` and never throws. It returns `{ success: true, data }` with clean data, or `{ success: false, error }`.

The real Marketplace route starts like this:

@code backend/src/routes/market.ts 17-26 | marketRouter.get("/", async (req, res) => {

- **18**: `me` is the logged-in dealer (`!` because the router's guard already made sure there is one).
- **19–24**: the allowed filters (line 24 checks `req.query` against them): ids are whole numbers; `districtIds` must be digits and commas only (a regular expression, the pattern between `/…/`, checks this: `"8,12"` passes, `"8;DROP"` fails); `mode` is `BID` or `OWN`; `sort` is one of three words and defaults to `"near"`.
- **25**: if the query is broken, simply use no filters and the default sort; a broken filter should not break the Marketplace page.
- **26**: turn `"8,12"` into the array `[8, 12]`, or `null` when the dealer did not choose districts.

> [!BN]
> `req.body` বা `req.query`-র সব কিছু ব্যবহারকারীর browser থেকে আসে, আর ব্যবহারকারী যা খুশি পাঠাতে পারে: সংখ্যার জায়গায় লেখা, ঋণাত্মক দাম, বানানো role। তাই প্রতিটা route ব্যবহারের আগে input **যাচাই** করে, **zod** package দিয়ে। `z.object({…})` বলে object-এর প্রতিটা property কেমন হবে; `.int()`, `.positive()`, `.max()`, `.optional()` নিয়ম যোগ করে; `z.coerce.number()` আগে লেখাকে সংখ্যায় বদলায় (query string সবসময় লেখা)। `safeParse` কখনো throw করে না: হয় `success: true` আর পরিষ্কার `data`, নয় `success: false`। Marketplace route-এ `districtIds` শুধু সংখ্যা আর কমা হতে পারে (`"8,12"` চলবে, `"8;DROP"` চলবে না), তারপর সেটা `[8, 12]` array-তে বদলানো হয়।

> [!MISTAKE]
> Checking input only in the browser form (`required`, `type="tel"`). Those checks help honest users but stop nobody else: the server must check again, every time.

> [!WORDS]
> **Node.js**: runs JavaScript on the server. **process.env / environment variable**: the program's settings. **dotenv**: copies `.env` into `process.env`. **Express**: the web-server package. **route / handler**: method + path → function. **req / res**: the request / the response. **router**: a group of routes in one file. **mount**: `app.use("/api/x", xRouter)`. **middleware**: a step before the handler; **next()**: go on. **guard**: middleware that may stop a request (`requireAuth`, `requireRole`). **error handler**: catches crashes, answers 500. **zod / schema**: a description of valid input. **safeParse**: check without throwing. **regular expression**: a text pattern like `/^\d+$/`.

> [!FRIEND]
> "The FreshNest server is a Node.js program built with Express. Express sends each request to a route by its method and path, and routes are grouped into routers like the market router. Before a route runs, middleware checks the request: it reads the JSON body and the cookie, finds the logged-in user, and guards like `requireRole` stop anyone without the right role. Every route checks its input with zod, then uses the database and answers with `res.json`."
>
> "FreshNest server হলো Express দিয়ে বানানো একটা Node.js program। Express প্রতিটা request-কে method আর path দেখে একটা route-এ পাঠায়, আর route-গুলো market router-এর মতো router-এ ভাগ করা। Route চলার আগে middleware request যাচাই করে: JSON body আর cookie পড়ে, login করা user খুঁজে বের করে, আর `requireRole`-এর মতো guard সঠিক role ছাড়া কাউকে ঢুকতে দেয় না। প্রতিটা route zod দিয়ে input যাচাই করে, তারপর database ব্যবহার করে `res.json` দিয়ে উত্তর দেয়।"

### Check yourself

Q: What does `app.use("/api/market", marketRouter)` do?

A: It sends every request whose path starts with `/api/market` to the market router, which handles the rest of the path.

Q: What is middleware, and what does `next()` do?

A: A function that runs before the route handler. It can add to the request and call `next()` to pass it on, or answer at once and stop the request.

Q: What does `requireRole("FARMER")` return?

A: A middleware function that answers `403` unless the logged-in user's role is FARMER, and calls `next()` otherwise.

Q: Why does the server check input with zod even though the website form already checks it?

A: The browser is under the user's control; anyone can send a request by hand. Only the server's checks cannot be skipped.

Q: Why does a Marketplace filter use `z.coerce.number()`?

A: Query-string values always arrive as text. `coerce` converts them to numbers before checking.

> [!INAPP]
> Every form is checked with zod on the server: registering in chapter {{g7}}, a new listing in chapter {{g9}}, offers in chapter {{g11}}.
>
> Server-এ প্রতিটা form zod দিয়ে যাচাই হয়: register chapter {{g7}}-এ, নতুন listing chapter {{g9}}-এ, offer chapter {{g11}}-এ।

## How the server starts: index.ts {#g5}

> [!LEARNED]
> Chapters {{b10}} (import and export), {{b19}} (Node.js), {{b20}} (Express routes) and {{b21}} (middleware).

> [!BN]
> `backend/src/index.ts` হলো server-এর মূল দরজা। এখানে দেখবে Express app কীভাবে তৈরি হয়, প্রতিটা request কোন কোন middleware পার হয় (cors, cookie, `loadUser`), কোন router কোন ঠিকানা সামলায়, ভুল হলে কী উত্তর যায়, আর শেষে Socket.IO আর timed job কীভাবে চালু হয়।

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
| 38 | `loadUser` | Finds out **who** is asking, from the login cookie, and puts the user in `req.user` (chapter {{g7}}). It never blocks; the guards on each route decide. |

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
| 91 | **Socket.IO** on the same server, for live updates (chapter {{g15}}). |
| 92 | The **timed jobs** that run every 5 seconds: closing bidding, expiring offers… (chapter {{g12}}). |
| 93 | Loads the season calendar now and again every 60 seconds (`60_000` ms; the `_` only makes the number easier to read). |
| 94 | Starts listening on port 4000. |

> [!VIVA]
> "When the server starts, index.ts creates the Express app, adds middleware for CORS, JSON, cookies and the signed-in user, connects one router per area under /api, adds a 404 and an error handler, and then starts the HTTP server together with Socket.IO for live updates and a 5-second job loop for timed rules."
