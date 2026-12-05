# Defense preparation {#p12}

This last part is for the days just before the defense. Chapter {{g40}} has the questions a board is likely to ask, each with a short answer and the numbers of the chapters to read again. Chapter {{g41}} explains the technical words, chapter {{b35}} gives the English words with their Bangla meaning, and chapter {{g42}} maps every feature to its files and API addresses.

Karim's potatoes reached Hasan's warehouse, and you have reached the last part. When an answer feels hard, follow its chapter number back, read the story and the comparison again, and try once more. Every developer learned it exactly this way, one chapter at a time.

করিমের আলু হাসানের গুদামে পৌঁছে গেছে, আর তুমিও শেষ part-এ পৌঁছেছ। কোনো উত্তর কঠিন লাগলে তার chapter নম্বর ধরে পেছনে যাও, গল্প আর তুলনাটা আবার পড়ো, তারপর আবার চেষ্টা করো। সব developer ঠিক এভাবেই শিখেছেন, একটা একটা chapter করে।

## Questions and answers {#g40}

> [!BN]
> Board যেসব প্রশ্ন করতে পারে, প্রতিটার ছোট উত্তর। প্রতিটা উত্তরের শেষে [ ] বন্ধনীতে chapter নম্বর: উত্তর পরিষ্কার না হলে সেই chapter-এ ফিরে যাও। উত্তর ঢেকে রেখে আগে নিজে জোরে বলো, তারপর মিলিয়ে দেখো।

How to use this chapter: cover the answer, say your own answer aloud, then compare. The number in brackets at the end of an answer is the chapter with the full explanation and the code. Do not learn the answers word for word; learn the **idea**, and use the code chapters to show that you understand it.

### The project in general

Q: What is FreshNest, in one sentence?

A: An online marketplace for Bangladesh where farmers sell produce directly to dealers, transport providers carry it, and admins keep everything safe and fair, with the whole deal from listing to delivery inside one system. [{{g2}}]

Q: Who are the users, and what can each one do?

A: **Farmers** list produce and sell it by bidding or at their own price. **Dealers** bid or make offers, then choose and pay for transport. **Transport providers** register vehicles, send transport offers and carry the produce. **Admins** verify dealers, transporters and vehicles, handle delivery failures, cancellations and reports, and look after products, settings and announcements. There is one Super Admin and admins with chosen permissions. [{{g2}}, {{g17}}]

Q: Describe the main flow from start to end.

A: List, bid or offer, deal, transport offers, the dealer chooses one, the farmer gives the pickup code to the driver, the dealer gives the delivery code to the driver, and then everyone rates each other. [{{g32}}]

Q: What is special about FreshNest compared with an ordinary online shop?

A: The rules come from the produce's shelf life: who can see a listing, how long bidding may run, and which vehicle is needed. Bidding is anonymous and the highest bid wins automatically. Transport is matched by vehicle type, capacity, distance and season. Hand-overs are proved with one-time codes. A breakdown on the road becomes a quick local emergency sale. Farmers can use kg, mon or ton, and the site can be switched to Bangla. [{{g8}}, {{g13}}, {{g14}}, {{g19}}, {{g30}}]

Q: How big is the project?

A: About 3,100 lines of TypeScript in the server, 6,500 lines in the website and 1,100 lines of CSS; 22 database tables, 14 migrations, about 100 API endpoints and 26 pages, plus an Android app. [{{g20}}, {{g21}}]

Q: Does it work on a phone?

A: Yes. The website is responsive: below 1,024 px the menu slides in from the side, and below 640 px everything is one column. There is also an Android app that shows the live website. [{{g31}}, {{g38}}]

### Technology choices

Q: Why did you choose Next.js for the website?

A: Next.js is a framework on top of React. Every folder in `src/app` becomes a page, so routing needs no extra code. It can forward `/api` to the server in one setting, it works with TypeScript out of the box, and Vercel hosts it for free. [{{g3}}, {{g21}}]

Q: Why is there a separate Express server? Couldn't Next.js do everything?

A: The server must run **all the time**: it keeps the Socket.IO connections open and runs the job loop every 5 seconds. Vercel runs Next.js as short functions that start and stop for each request, so they cannot hold live connections or timers. That is why the website is on Vercel and the long-running server is on Render. [{{g5}}, {{g12}}, {{g37}}]

Q: Why TypeScript instead of plain JavaScript?

A: TypeScript checks types before the code runs. For example, if I write a field name that does not exist in the database, the editor shows an error at once, because Prisma creates the types from the schema. Many mistakes are caught before testing. [{{g3}}]

Q: Why PostgreSQL and not MongoDB?

A: FreshNest's data is **relational**: users, listings, bids, deals, offers and vehicles all point to each other. And it needs **transactions** with **row locks** (`SELECT … FOR UPDATE`) so that two dealers can never buy the same lot. PostgreSQL does both very well. [{{g6}}, {{g10}}]

Q: What is Prisma and why did you use it?

A: Prisma is an ORM: I describe the tables once in `schema.prisma`, and it creates the database changes (migrations) and a typed client, so I write `prisma.deal.create(...)` instead of SQL. It also sends values as parameters, which prevents SQL injection. [{{g6}}]

Q: What is a REST API?

A: A set of addresses (endpoints) that the website calls, such as `POST /api/market/:id/bid`. The method says what to do (GET read, POST create or act, PUT change), the JSON body carries the data, and the status code says the result (200 ok, 400 wrong input, 401 not signed in, 403 not allowed, 404 not found, 409 conflict). [{{g3}}, {{g20}}]

Q: What is middleware?

A: A function that runs before the route. FreshNest's chain is: CORS, JSON reader, cookie reader, `loadUser`, and then guards such as `requireAuth`, `requireRole` and `requireActive`. A middleware either stops the request with an error or calls `next()`. [{{g5}}, {{g7}}]

Q: Why Socket.IO?

A: Normal HTTP only answers when the browser asks. Socket.IO keeps a connection open so the **server** can tell the browser "something changed" at once: a new bid, a notification, a new deal on the transport board. [{{g15}}]

Q: Why is the login token in a cookie and not in localStorage?

A: The cookie is `httpOnly`, so JavaScript cannot read it. If someone ever managed to run a script on the page, they still could not steal the session. The browser also sends the cookie by itself with every request. [{{g7}}]

Q: What is zod?

A: A validation library. I describe what a correct request looks like (types, lengths, ranges), and `safeParse` either gives clean data or a list of errors for each field, which the website shows under the form fields. [{{g7}}, {{g9}}]

### The database

Q: What are the main tables?

A: There are 21: User, District, Upazila, Product, Listing, Bid, Offer, Deal, TransportOffer, Vehicle, Notification, Review, Report, CancelRequest, DeliveryFailure, VerificationDoc, Announcement, Company, Setting, AdminLog and CaseLock. The heart of the system is **Listing → Bid or Offer → Deal → TransportOffer**. [{{g6}}]

Q: What is a migration?

A: A file of SQL that changes the database structure one step at a time, for example "add the column `unit` to Listing". FreshNest has 13. Online, `prisma migrate deploy` applies new ones every time the server starts. [{{g6}}, {{g37}}]

Q: What is a transaction?

A: A group of database steps that succeed together or fail together. For example, when bidding closes: mark the listing SOLD **and** create the deal. If anything fails in the middle, nothing is saved, so the data never ends up half-changed. [{{g10}}, {{g12}}]

Q: What does `SELECT … FOR UPDATE` do?

A: It locks one row until the transaction finishes. A second transaction that wants the same row waits; when it continues, it sees the new state (for example "already SOLD") and stops with 409. This is how FreshNest prevents double sales. [{{g10}}]

Q: Why is everything stored in kg?

A: One unit inside the database avoids mistakes in sums and comparisons. The farmer chooses kg, mon (40 kg) or ton (1,000 kg) for each listing, and the website converts for display: 30 mon is stored as 1,200 kg, and ৳880 per mon is stored as ৳22 per kg. [{{g19}}]

Q: Where did the 64 districts and 496 upazilas come from?

A: From `prisma/locations.json`, with English and Bangla names and coordinates. The seed script loads them and works out which districts and upazilas are neighbours from the coordinates (Bogura's own upazilas were set by hand). Neighbours are used for visibility and for sorting the market by closeness. [{{g6}}, {{g8}}]

Q: Can the admin change the rules without changing the code?

A: Yes, some of them are in the Setting table: the transport offer window (12 h), the transporter's time to answer a counter-offer (2 h), the shortest bidding time (12 h for upazila or district listings, 24 h nationwide), the small-pickup limit (300 kg), the share of shelf life a dealer needs to resell (40%) and the company subscription fee (৳1,500 per upazila). [{{g6}}, {{g17}}]

Q: What is in the demo data?

A: The seed adds the locations, 68 products, 12 demo accounts (password `freshnest123`), vehicles, companies and settings. The demo script adds demo listings, bids, offers and deals at different stages, and the history script adds 12 months of made-up sales for the analytics pages. [{{g6}}]

### Accounts and security

Q: How does registration work?

A: The form is checked with zod (the phone number must look like `01[3-9]` and 8 more digits), the phone number must be new, the password is hashed with bcrypt, and the user is created. Farmers are ACTIVE at once; dealers and transporters are PENDING until an admin checks their documents. [{{g7}}]

Q: Why are farmers not verified?

A: To make selling as easy as possible for farmers. A fake farmer can do little harm: dealers see the produce before paying, and nothing is picked up without the farmer's own code. Dealers and transporters handle money and goods, so they are checked. [{{g7}}]

Q: How does the server know who is making a request?

A: The `fn_session` cookie holds a JWT signed with the server's secret. `loadUser` checks the signature, reads the user id from it, loads the user from the database and puts it in `req.user`. [{{g7}}]

Q: What is the difference between 401 and 403?

A: 401 means "I don't know who you are: please sign in". 403 means "I know who you are, but you are not allowed to do this", for example a farmer calling a dealer route, or an unverified dealer trying to bid. [{{g7}}]

Q: A farmer is clever and opens `/admin` in the browser. What happens?

A: The website's frame sends them back to their own dashboard, but that is only for comfort. The real protection is on the server: every admin API checks the role and the permission and answers 403. Without the API, the admin page has no data. [{{g7}}, {{g24}}]

Q: How are passwords stored?

A: As bcrypt hashes with a random salt and cost 10. A hash is one-way: even with the database, nobody can read the passwords. At login, bcrypt hashes the typed password the same way and compares. [{{g7}}]

Q: What happens when a user is suspended or banned?

A: The status changes in the database. Because `loadUser` reads the user again on every request, the change works at the next click. Suspended users keep their running deals but cannot start new ones; a temporary suspension ends by itself. Banned users are refused everywhere. [{{g7}}, {{g17}}]

Q: What stops two admins from deciding the same case?

A: A case lock. The first admin who acts on a case takes the lock; another admin gets 423 "being handled by …". The lock is released after the decision or after 15 minutes without activity, and the Super Admin can unlock it. [{{g17}}]

Q: How do you stop SQL injection and cross-site scripting?

A: Prisma sends values separately from the SQL, so typed text is never run as SQL. React always shows user text as text, never as HTML. [{{g35}}]

Q: What security is missing?

A: There is no rate limiting on login, no security-header package, no SMS check of phone numbers and no two-step login for admins. I list them as future work. [{{g35}}, {{g39}}]

### Listings, bidding and offers

Q: What are the two ways to sell?

A: **Open bidding**: the whole lot, dealers bid, the highest bid wins automatically at the end time, with an optional Buy Now price. **Own price**: the farmer sets the price, and dealers send offers with their quantity and price; the farmer accepts, rejects or counters once, and can sell in parts. [{{g9}}, {{g10}}, {{g11}}]

Q: Who can see a listing?

A: It depends on the **scope**: own upazila, district (plus extra districts the farmer chooses), or nationwide. FreshNest suggests a scope from the shelf life and storage need (for example, produce that spoils in 2 days stays in the upazila), and the farmer may change it. On the server, `visibleTo(me)` is added to every market query. [{{g8}}, {{g9}}]

Q: What are the bidding rules?

A: The first bid must be at least the base price. Every next bid must be at least the highest bid plus the minimum step (৳0.50 per kg by default). You cannot outbid yourself. When the end time passes, the highest bid wins; if two bids are equal, the earlier one wins. [{{g10}}, {{g12}}]

Q: Why are bidders anonymous?

A: Other dealers see only "Dealer #1", "Dealer #2". This keeps the competition fair: big dealers cannot pressure small ones, and dealers cannot easily agree on prices. The farmer sees the real names. [{{g10}}]

Q: Why does the highest bid win automatically? Shouldn't the farmer choose?

A: It keeps bidding simple and fair: the farmer does not need to be online at the end time, and dealers know the rules in advance. Farmers who want to choose can sell at their own price instead. [{{g10}}]

Q: What if two dealers press Buy Now at exactly the same moment?

A: Both requests lock the listing row with `FOR UPDATE`. The first one creates the deal and marks the listing SOLD; the second waits, then sees SOLD and gets 409. A test checks exactly this. [{{g10}}, {{g36}}]

Q: What happens if nobody bids?

A: The job loop marks the listing NO_SALE and tells the farmer, who can relist once: extend the time, lower the price, or switch to their own price. [{{g12}}]

Q: What happens when the farmer accepts an offer?

A: In one transaction: the listing is locked, the offer becomes ACCEPTED, a deal is created, and the remaining quantity goes down. Other offers that no longer fit in the remaining quantity are cancelled automatically, and those dealers are told why. [{{g11}}]

Q: What if the farmer does not answer an offer?

A: Each offer has a reply time (2, 6, 12 or 24 hours, and at least the farmer's minimum). When it passes, the job loop marks the offer EXPIRED and tells both sides. [{{g11}}, {{g12}}]

Q: What happens when produce passes its shelf life?

A: About once a minute the job loop checks open listings. When harvest date plus shelf life has passed, the listing becomes EXPIRED, disappears from the market, and its open offers are cancelled. [{{g12}}]

Q: How do you calculate the recommended bidding end time?

A: From the harvest date and the shelf life. The earliest end is 12 hours from now (24 hours for nationwide listings). The latest safe end keeps 40% of the shelf life for the dealer to resell, after also subtracting the 12-hour transport window and the travel time. The recommended end is one day before harvest, so that pickup can happen on harvest day, kept between those two limits. [{{g8}}]

### Transport and delivery

Q: How does a transporter find work?

A: The Find deals page shows only deals that fit at least one of their vehicles: the vehicle is approved, its facility is good enough, it has enough capacity, and for small loads (under 300 kg) the transporter must be in the same or a neighbouring upazila. They can search other districts too. [{{g13}}]

Q: What does "facility fits" mean?

A: Vehicles have a level: normal, ventilated or refrigerated. A vehicle can carry produce that needs its level **or lower**, so a refrigerated truck can carry potatoes, but a normal truck cannot carry fish over long distances. [{{g8}}, {{g13}}]

Q: How do you stop one vehicle being booked twice?

A: Before an offer is sent and again when it is accepted, `vehicleBusy` checks whether the vehicle has another booked trip whose time overlaps. If so, the offer is refused with the clashing deal's number. [{{g8}}, {{g13}}]

Q: Who chooses and pays for the transport?

A: The dealer, because the produce travels to the dealer. Transporters send offers during the transport window (12 hours); the dealer sees prices, ratings and season tags and chooses one. [{{g13}}]

Q: How does the counter-offer to a transporter work?

A: The dealer may answer an offer with a lower price, only once per offer. The transporter has 2 hours. If they accept, the trip is booked at once at that price. If they do not answer, their original offer still stands. [{{g13}}]

Q: How do the pickup and delivery codes work?

A: When transport is booked, the server makes two random 4-digit codes. Only the farmer sees the pickup code and only the dealer sees the delivery code. The driver types the farmer's code at pickup (deal becomes IN_TRANSIT) and the dealer's code at delivery (deal becomes COMPLETED). So each hand-over is proved by the person who hands over or receives. [{{g13}}]

Q: What if the driver keeps typing wrong codes?

A: After 5 wrong tries the server answers 429 and stops checking. An admin can reset the counter from the Cases page after checking what happened. [{{g13}}, {{g17}}]

Q: What is the season tag?

A: Advice for normal (non-cooled) vehicles based on the month: in winter they get a green "Cost-saving" tag; in summer and the monsoon a "Weather risk" tag with advice. It never blocks a choice. [{{g8}}, {{g13}}]

Q: Can a deal be cancelled?

A: Before transport is booked, the farmer or dealer can cancel with a reason. After booking, they can only **ask** an admin. The transporter can give up a booked trip before pickup; the deal then looks for transport again. After pickup, nobody can cancel; problems on the road go through the delivery-failure process. [{{g13}}, {{g33}}]

Q: Why can't a dealer arrange their own transport outside FreshNest?

A: This option was removed to keep the scope focused: when every delivery goes through FreshNest, every hand-over is proved with the codes, and transporters build up ratings. It can be added later. [{{g13}}]

### Delivery failure and the admin

Q: What happens if the truck breaks down on the road?

A: The driver reports a delivery failure with the place, the reason, the usable quantity, whether the vehicle can move, and a photo. An admin approves it, and the farmer starts an emergency sale: a short bidding sale near the stuck vehicle at a lower price, first for dealers in that upazila, then the district, then neighbouring districts. [{{g14}}, {{g34}}]

Q: How is the emergency price suggested?

A: From the shelf life left: 1 day or less → 1-hour sale, 35% lower; up to 2 days → 3 hours, 25% lower; up to 4 days → 6 hours, 15% lower; more → 12 hours, 10% lower. The farmer can change both. [{{g14}}]

Q: What if no admin looks at the failure?

A: After 30 minutes, every admin with the DEALS permission gets an URGENT notification. The waiting list is sorted so the report with the least shelf life left is on top. [{{g14}}, {{g34}}]

Q: Who delivers after an emergency sale?

A: If the vehicle can still move, the same vehicle drives to the new dealer. If not, local transporters send offers to collect from the stuck vehicle, and the original driver hands over with a pickup code. [{{g14}}]

Q: What do admins verify?

A: Dealers' and transporters' identity and business documents, and every vehicle's papers. They can approve, reject, or ask for a clearer upload. [{{g17}}]

Q: What are admin permissions?

A: VERIFY (users and vehicles), DEALS (delivery failures and cancellation requests), REPORTS (reports and reviews), ANNOUNCE (announcements) and ANALYTICS. The Super Admin has everything, creates admins and gives permissions. [{{g17}}]

Q: How do reports about bad behaviour work?

A: A user chooses a reason from a list; the report is linked to the deal automatically, with an optional comment and photo. An admin with REPORTS reviews it and can warn, suspend for 7 or 30 days, or ban. Warnings and suspensions appear in a private "Account standing" box that only the user and admins see. [{{g17}}, {{g18}}]

Q: How can admins see what other admins did?

A: Every admin decision is written to the admin log with who, what, which case and when. [{{g17}}]

Q: How would FreshNest earn money?

A: Agri companies (seed, fertiliser, cold storage) pay a monthly fee per upazila (৳1,500 by default) to receive market reports for those upazilas and to send sponsored offers to farmers who agreed to receive them. There is no online payment yet; subscriptions are recorded by the admin. [{{g17}}]

### The website

Q: What is a React component?

A: A function that returns what a part of the page should look like, for example `OfferRow` or `DealCard`. Pages are built from components, and the same component is reused in many places. [{{g22}}]

Q: What are state, `useState` and `useEffect`?

A: State is data that can change on a page, like the text in a field. `useState` keeps it, and changing it redraws the page. `useEffect` runs code after the page is drawn, for example loading data from the API when the page opens. [{{g22}}]

Q: How does the website call the server?

A: Through one helper, `api()` in `lib/api.ts`. It calls `fetch` with the cookie, turns the JSON answer into data, and turns errors into an `ApiError` with the server's message, which the page shows. [{{g23}}]

Q: How do pages update without pressing refresh?

A: The page joins Socket.IO rooms (its user, the listing, the market). When something changes, the server sends a small ping, and the page loads fresh data from the API (the hooks in `lib/live.ts` do this). [{{g15}}, {{g25}}]

Q: Why does the server send only a ping, not the new data?

A: The API decides what each person may see (for example, anonymous bidders and private codes). If the socket carried the data, those rules would have to be repeated there. With a ping, the normal API is the only place that sends data, so the rules live in one place. [{{g15}}]

Q: How does the Bangla switch work?

A: A component watches the page with a `MutationObserver` and replaces English text with Bangla from a dictionary of about 1,250 phrases; numbers become Bangla digits. Each user's choice is saved in their profile. The admin pages stay in English. [{{g30}}]

Q: Why are photos made smaller before upload?

A: Phone photos are large. The website shrinks them to at most 1,600 px and saves them as JPEG, so uploads are fast on mobile data and stay under the 5 MB limit. [{{g16}}]

### Testing and hosting

Q: How did you test FreshNest?

A: With three tools: Vitest for unit tests and API tests against the real server and database, Postman (run by Newman) for the API from outside, and Selenium for the website in Chrome. [{{g36}}]

Q: What is code coverage?

A: The share of the code that ran during the tests. FreshNest's tests ran 79% of the server's lines, and 97% of the business rules. [{{g36}}]

Q: Did testing find any bugs?

A: Yes: the transport offer window was open for 18 hours instead of 12, because a database default was shifted by the time zone. The end time is now set in code, and a test checks its length. [{{g36}}]

Q: Where is FreshNest hosted?

A: Website on Vercel, server on Render in Singapore, database on Neon in Singapore, photos on Cloudinary. A push to GitHub deploys the new version automatically. [{{g37}}]

Q: Why is the first page slow sometimes?

A: The free Render plan puts the server to sleep after 15 minutes without visitors, and waking takes about 50 seconds. The website shows a "waking up" notice. A paid plan would remove this. [{{g23}}, {{g37}}]

Q: How is the Android app made?

A: With Capacitor: a small Android app that shows the live website. GitHub Actions builds and signs the APK and publishes it as a GitHub Release. Website changes reach the app without a new download. [{{g38}}]

### Limits and "what if" questions

Q: Can users reset a forgotten password?

A: Yes. **Forgot password?** on the login page sends a 6-digit code by SMS through BulkSMSBD. The code is stored only as a hash, works for 5 minutes and allows 5 wrong tries; a number gets at most one code a minute and three an hour, and the answer never shows whether a number is registered. A correct code sets the new password and signs the user in. [{{g7}}]

Q: What if a farmer has no smartphone or no internet in the field?

A: The pickup code also goes to the farmer by SMS when transport is booked, the dealer gets the delivery code by SMS when the produce is picked up, and the farmer gets an SMS when it is delivered. A basic phone is enough to hand over the produce. [{{g13}}]

Q: Is there online payment?

A: No. Payments happen outside the app, as agreed for the project's scope. A future version could use bKash or Nagad and hold the dealer's money until the delivery code is entered. [{{g39}}]

Q: Do you use GPS or maps?

A: No. Closeness uses upazilas, districts and their neighbours, which is enough for matching. GPS tracking is future work. [{{g8}}, {{g39}}]

Q: What happens if the server restarts during bidding?

A: Nothing is lost. All deadlines are stored in the database, and the job loop only looks for "things whose time has passed". After the restart, it handles anything that became due in the meantime. Each step is locked and checks the status first, so nothing happens twice. [{{g12}}]

Q: Can FreshNest handle many users?

A: The design is ready for it: indexes, transactions and row locks keep the data correct with many people at once. It was not load-tested, and the free server is small. For many servers, the job loop would move to a job queue such as pg-boss. [{{g35}}, {{g39}}]

Q: If you had three more months, what would you add?

A: A phone number check by SMS at registration, online payment released by the delivery code, push notifications in the app, GPS tracking with maps, and a live weather service for the season advice. [{{g39}}]

## Glossary {#g41}

> [!BN]
> Technical শব্দের সংক্ষিপ্ত অর্থ, English-এ। পরের chapter-এ একই ধরনের শব্দ বাংলা অর্থ সহ আছে।

| Word | Meaning in FreshNest |
|---|---|
| API | the list of server addresses the website calls (chapter {{g20}}) |
| Endpoint | one API address with a method, e.g. `POST /api/market/:id/bid` |
| HTTP status code | the number that says how a request went: 200 ok, 201 created, 400 wrong input, 401 sign in, 403 not allowed, 404 not found, 409 conflict, 423 locked by another admin, 429 too many tries, 500 server error |
| JSON | the text format for data between the website and the server |
| Frontend | the website (Next.js, React) that runs in the browser |
| Backend | the server (Express) that checks rules and talks to the database |
| Database | where data is stored for good (PostgreSQL) |
| Table, row, column | a table holds one kind of thing (Deal); a row is one deal; a column is one field (status) |
| Primary key | the unique id of a row |
| Foreign key, relation | a column that points to a row in another table (a deal's `listingId`) |
| Enum | a fixed list of allowed values, such as the deal statuses |
| ORM | a library that turns code into SQL (Prisma) |
| Migration | a step that changes the database structure |
| Seed | a script that fills the database with starting data |
| Transaction | database steps that succeed or fail together |
| Row lock (`FOR UPDATE`) | holds a row so other transactions wait |
| Race condition | two actions at the same moment giving a wrong result; prevented by locks |
| Idempotent | doing it twice has the same effect as once |
| Middleware | a function that runs before the route handler |
| Router | a group of related routes, such as everything under `/api/deals` |
| Validation | checking input before using it (zod) |
| Hash, bcrypt | a one-way scramble of a password |
| Salt | random data mixed into each hash so equal passwords give different hashes |
| JWT | a signed token that says who the user is |
| Cookie | a small value the browser keeps and sends with every request |
| httpOnly, sameSite, secure | cookie protections: no JavaScript access, not sent from other sites, HTTPS only |
| CORS | the rule that says which websites may call the API |
| SQL injection | an attack that sneaks SQL into input; prevented by parameters |
| XSS | an attack that sneaks a script into a page; prevented by React's escaping |
| WebSocket, Socket.IO | a connection that stays open so the server can tell the browser about changes |
| Room | a group of socket connections that receive the same pings |
| Job loop (sweeper) | the timer in the server that handles deadlines every 5 seconds |
| Component | a reusable piece of a React page |
| Props | the inputs given to a component |
| State | data on a page that can change |
| Hook | a React function starting with `use`, such as `useState` or FreshNest's `useLiveEvent` |
| Client component | a component that runs in the browser (`"use client"`) |
| Layout | a frame that wraps all pages in a folder |
| Responsive | a layout that adapts to the screen width |
| Media query | a CSS rule for some screen widths only |
| Debounce | waiting until typing pauses before acting (250 ms in the listing form) |
| Environment variable | a setting given to a program from outside, used for secrets |
| Deployment | putting the system online |
| Health check | an address the host calls to see whether the server is alive |
| Unit test, API test, end-to-end test | testing one function, the server through HTTP, and the whole website in a browser |
| Coverage | how much code ran during the tests |
| Capacitor | the tool that wraps the website as an Android app |
| APK | the Android app file |
| Scope | who can see a listing: upazila, district or nationwide |
| Mon | a Bangladeshi weight unit: 40 kg |
| Shelf life | how many days the produce stays good after harvest |
| Facility | the vehicle level: normal, ventilated or refrigerated |
| Transport window | the time transporters have to send offers (12 hours) |
| Pickup code, delivery code | 4-digit one-time codes that prove each hand-over |
| Emergency sale | the quick local bidding sale after an approved delivery failure |
| Tier | how widely an emergency sale is shown: upazila, district, neighbouring districts |
| Case lock | marks that one admin is handling a case |

## English–Bangla word list {#b35}

### The words of this book

| Word | Meaning | বাংলায় |
|---|---|---|
| API / endpoint | the server's data addresses / one method + path | server-এর data-র ঠিকানা / একটা method + path |
| argument | a value passed to a function | function-কে দেওয়া মান |
| array | an ordered list `[…]`, index from 0 | তালিকা, ০ থেকে গোনা |
| async / await | mark slow work / wait for its answer | ধীর কাজ চিহ্নিত করা / উত্তরের অপেক্ষা |
| backend / frontend | the server part / the browser part | server-এর অংশ / browser-এর অংশ |
| bcrypt / hash | one-way scramble of a password | password-এর একমুখী গোলমাল রূপ |
| boolean | `true` or `false` | হ্যাঁ বা না |
| callback | a function handed over to be called later | পরে চালানোর জন্য দেওয়া function |
| client / server | the user's browser / the program that answers | ব্যবহারকারীর browser / উত্তর দেওয়া program |
| commit / repository | a saved snapshot / the project with its history | সংরক্ষিত snapshot / ইতিহাস সহ project |
| component | a function that returns a piece of page | page-এর একটা অংশ ফেরত দেওয়া function |
| cookie | text the browser sends back by itself | browser নিজে থেকে ফেরত পাঠানো লেখা |
| CSS / selector | how a page looks / which elements a rule changes | page কেমন দেখাবে / rule কোন element-এ লাগবে |
| database / table / row / column | permanent storage / a sheet / a record / a field | স্থায়ী ভান্ডার / sheet / রেকর্ড / ঘর |
| dependency | a package the project uses; or a value an effect watches | project-এর ব্যবহার করা package; বা effect যে মান দেখে |
| DOM | the page as a tree of objects | object-এর গাছ হিসেবে page |
| enum | a fixed list of allowed words | অনুমোদিত শব্দের নির্দিষ্ট তালিকা |
| environment variable / .env | a setting given to the program / the file with them | program-এর setting / সেগুলোর file |
| event / listener | something that happens / code that reacts | যা ঘটে / যে code সাড়া দেয় |
| Express / route / handler | the server package / method + path / its function | server package / method + path / তার function |
| foreign key / primary key | a link to another table's row / a row's unique id | অন্য table-এর row-এর সাথে সংযোগ / row-এর অনন্য id |
| function / parameter / return | a named recipe / its input box / its answer | নাম দেওয়া রেসিপি / input-এর বাক্স / উত্তর |
| generic | a type filled in by the caller, `<T>` | caller-এর পূরণ করা type |
| hook | a `use…` function for state and effects | state আর effect-এর জন্য `use…` function |
| HTML / tag / attribute | page structure / `<p>` / `name="value"` | page-এর গঠন / tag / বাড়তি তথ্য |
| HTTP / method / status code | request rules / GET, POST… / 200, 404… | request-এর নিয়ম / কাজের ধরন / ফলাফলের সংখ্যা |
| import / export / module | take / offer / one file | আনা / দেওয়া / একটা file |
| interface | the shape of an object | object-এর আকার |
| JSON | objects written as text | লেখা আকারে object |
| JSX | HTML inside TypeScript | TypeScript-এর ভেতরে HTML |
| JWT | a signed ticket saying who you are | তুমি কে তা বলা sign করা টিকিট |
| layout | the frame around pages | page-এর চারপাশের ফ্রেম |
| middleware / guard | a step before the handler / one that may stop a request | handler-এর আগের ধাপ / যে request থামাতে পারে |
| migration | a SQL file that changes the tables | table বদলানোর SQL file |
| Node.js / npm / package | runs JS on a computer / installs packages / shared code | computer-এ JS চালায় / package আনে / অন্যের বানানো code |
| null / undefined | no value on purpose / no value given | ইচ্ছা করে খালি / মানই দেওয়া হয়নি |
| object / property | a thing with named parts / one part | নাম দেওয়া অংশসহ জিনিস / একটা অংশ |
| Prisma / query | the database tool / a question to the database | database tool / database-কে প্রশ্ন |
| Promise | a receipt for a later answer | পরে আসা উত্তরের রসিদ |
| props | a component's inputs | component-এর input |
| query string | `?a=1&b=2` in a URL | URL-এর `?`-এর পরের অংশ |
| race condition | two requests clash at the same moment | একই মুহূর্তে দুটো request-এর সংঘর্ষ |
| re-render | React draws the component again | React component আবার আঁকে |
| SQL | the database's language | database-এর ভাষা |
| state / setter | data that changes the page / its change function | page বদলানো data / বদলানোর function |
| string / number | text / a number | লেখা / সংখ্যা |
| test / expect | a program that checks code / one check | code যাচাইয়ের program / একটা যাচাই |
| transaction / lock | all steps or none / make others wait | সব ধাপ বা কোনোটাই না / অন্যদের অপেক্ষা করানো |
| TypeScript / type | JS with labels / a value's kind | label সহ JS / মানের ধরন |
| union type | one of several types, `A \| B` | কয়েকটা type-এর একটা |
| URL / path / port | an address / the part after the domain / the program number | ঠিকানা / domain-এর পরের অংশ / program-এর নম্বর |
| variable / const / let | a named box / never changes / may change | নাম দেওয়া বাক্স / বদলায় না / বদলাতে পারে |
| WebSocket / Socket.IO | an open two-way line / the library for it | খোলা দুইমুখী সংযোগ / তার library |
| zod | the input checker | input যাচাইয়ের tool |

> [!KEY]
> You do not need to remember every detail of this book. You need to recognise the words, know where they were explained, and be able to follow the path of one click from the button to the database and back.

## Quick reference: feature → files → API {#g42}

> [!BN]
> Board "X-এর code দেখাও" বললে এই তালিকা থেকে কয়েক সেকেন্ডে file আর API ঠিকানা খুঁজে নাও।

| Feature | Website page | Server code | Main API addresses |
|---|---|---|---|
| Register, log in, forgot password | `/register`, `/login`, `/forgot-password` | `routes/auth.ts`, `lib/auth.ts` | `POST /api/auth/register`, `/login`, `/logout`, `/forgot`, `/reset`, `GET /api/auth/me` |
| SMS (reset code, pickup and delivery codes) | (no page: SMS to the phone) | `services/sms.ts`, `services/dealSms.ts` | sent by `/api/auth/forgot` and by booking, pickup and delivery |
| Lists for forms (districts, products) | all forms | `routes/meta.ts` | `GET /api/meta/...` |
| Create and manage listings | `/farmer/create`, `/farmer/sales` | `routes/listings.ts`, `services/rules.ts` | `POST /api/listings/preview`, `POST /api/listings` |
| Market, bidding, Buy Now | `/dealer/market` | `routes/market.ts`, `services/views.ts` | `GET /api/market`, `POST /api/market/:id/bid`, `/buy-now` |
| Own-price offers | `/dealer/market`, `/farmer/sales` | `routes/offers.ts` | `POST /api/offers/listing/:id`, `/:offerId/accept`, `/counter`, `/accept-counter` |
| Deadlines and expiry | (automatic) | `jobs/sweeper.ts` | (no API: the job loop) |
| Deals, transport choice, cancel, reviews | `/dealer/purchases`, `/farmer/sales` | `routes/deals.ts`, `services/dealOps.ts` | `GET /api/deals`, `POST /api/deals/:id/transport/:offerId/accept`, `/counter`, `/cancel`, `/review` |
| Vehicles | `/transporter/vehicles` | `routes/vehicles.ts`, `lib/uploads.ts` | `/api/vehicles` |
| Transport offers and trips | `/transporter/deals`, `/transporter/trips` | `routes/transport.ts` | `GET /api/transport/deals`, `POST /api/transport/deals/:id/offers`, `/trips/:id/pickup`, `/deliver` |
| Delivery failure | `/transporter/trips`, `/admin/failures` | `routes/transport.ts`, `routes/admin/failures.ts` | `POST /api/transport/trips/:id/failure`, `POST /api/admin/failures/:id/approve` |
| Emergency sale | `/farmer/sales` | `routes/emergency.ts`, `services/emergency.ts` | `POST /api/emergency/deal/:dealId/start`, `/listing/:id/widen` |
| Notifications and live updates | the bell on every page | `services/notify.ts`, `lib/realtime.ts`, `routes/notifications.ts` | `GET /api/notifications`, Socket.IO |
| Photos and documents | forms with photos | `lib/uploads.ts` | `/uploads/...` (public), `/api/files/...` (private) |
| Profile, documents, reviews | `/farmer/profile`, `/dealer/profile`, `/transporter/profile` | `routes/profile.ts` | `PATCH /api/profile`, `POST /api/profile/password`, `/docs`, `/avatar`, `GET /api/profile/standing` |
| Reports | report buttons on deals | `routes/reports.ts` | `POST /api/reports` |
| Admin: verification, cases, users | `/admin/verification`, `/admin/cases`, `/admin/users` | `routes/admin/office.ts`, `services/locks.ts` | `/api/admin/...` |
| Admin: products, announcements, team, settings | `/admin/products`, `/admin/announcements`, `/admin/team` | `routes/admin/office.ts` | `/api/admin/...` |
| Admin: analytics and business | `/admin/analytics`, `/admin/business` | `routes/admin/analytics.ts` | `/api/admin/...` |
| Language switch | every page except admin | `frontend/src/lib/i18n/` | `PATCH /api/profile` (saves the choice) |
| Units | listing forms and cards | `services/units.ts`, `frontend/src/lib/units.ts` | (inside the listing APIs) |

> [!TIP]
> On the evening before the defense, read chapter {{g2}} (the big picture), chapter {{g32}} (the main journey), chapter {{g35}} (security) and this chapter. On the day, open the live site a minute early so the free server is awake, and keep the demo accounts from chapter {{g32}} at hand. Good luck!
