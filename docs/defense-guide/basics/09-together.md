# Putting it all together

You now know every building block. This last part follows one click through the whole system, then gives you methods for reading unknown code and error messages, the basics of testing and git, a map of what to read next in the code guide, and an English–Bangla word list.

## One click, from the button to the database and back

> [!SHORT]
> Almost every FreshNest feature follows one path: click → state → request → middleware → route → zod → Prisma → database → JSON → state → screen.

> [!LIKE]
> Following one click is like following **one parcel through a courier company**. Hasan hands over the parcel at the counter (the click and the request). It gets a label and is checked at the gate (middleware and guards), sorted to the right van (the route), checked again at the warehouse (zod), stored on and taken from the right shelf (the database), and finally the reply comes back to Hasan's door (the response and the new screen).
>
> একটা click-এর পেছনে যাওয়া হলো **courier company-র ভেতর দিয়ে একটা parcel-এর যাত্রা দেখার** মতো। হাসান counter-এ parcel দিলেন (click আর request); gate-এ label লাগানো আর যাচাই হলো (middleware আর guard); ঠিক গাড়িতে তোলা হলো (route); গুদামে আবার যাচাই (zod); ঠিক তাক থেকে নেওয়া হলো (database); আর শেষে উত্তর ফিরে এল হাসানের দরজায় (response আর নতুন screen)।

### The story

A dealer from Bogura opens the Marketplace, opens the **Farmer's districts** dropdown and clicks **Only my district**. Less than a second later the list shows only listings from Bogura. Here is everything that happens in between, with the part of this book that explains each step.

**1. The click (Part 8).** The button inside the district dropdown has an `onClick` callback. It calls the `onChange` prop with a list holding only the dealer's own district id:

@code frontend/src/components/common/DistrictPicker.tsx 53-53 | {mine !== null &&

**2. The page changes its state (Parts 3 and 8).** On the Marketplace page, `onChange` is `pickDists`. If every district is chosen it stores `null` ("all"), otherwise the list of ids; it also clears the upazila filter, because an upazila from another district would no longer fit:

@code frontend/src/app/dealer/market/page.tsx 204-204 | const pickDists = (ids: number[])

**3. React re-renders and reloads (Part 8).** `setDists([6])` makes React call the page function again. Because `load` depends on `dists`, it is a new function now, and the effect `useEffect(() => { load(); }, [load])` runs it.

**4. The request is built and sent (Parts 3 and 5).** `load` builds the query string and calls `api()`, which calls `fetch`:

```text
GET /api/market?sort=near&districtIds=6
Cookie: fn_session=eyJhbGciOi...        (added by the browser by itself)
```

**5. Next.js passes it on (Part 5).** The browser sent it to the website's own address; the `rewrites` rule in `next.config.ts` forwards it to the Express server.

**6. Middleware (Part 6).** `cors` checks where it comes from; `cookieParser` reads the cookie; `loadUser` verifies the JWT's signature and puts the dealer into `req.user`. The market router's guards check: logged in (`requireAuth`), and a dealer (`requireRole("DEALER")`).

**7. The handler checks the input (Part 6).** zod checks the query: `districtIds` is `"6"`, only digits and commas, so it passes, and `dists` becomes `[6]`.

**8. The database query (Part 7).** The handler builds the `where` object and asks Prisma:

@code backend/src/routes/market.ts 27-34 | const where: Prisma.ListingWhereInput = {

Read it with Part 7: listings that this dealer may see (`visibleTo(me)`, the visibility rules) **and** that are open; plus each filter only if it was given (the `...( cond ? {…} : {})` spread adds a condition or nothing). For the district list, the condition is "the listing's upazila is in one of these districts". Prisma turns this into SQL with a JOIN, PostgreSQL returns the rows, and Prisma turns them into objects.

**9. The answer (Parts 3, 5 and 6).** The handler turns each listing into the shape the page expects (`listingView`, with distance information), sorts them nearest first, and sends `res.json({ listings, options })` with status 200.

**10. Back in the browser (Parts 3 and 8).** `api()` reads the JSON and returns it; `load` calls `setListings(r.listings)`; React re-renders; the list now shows only Bogura listings, and the dropdown's button reads "Bogura".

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
> Trace a second click on your own, on paper: **Karim accepts Hasan's offer** on *My Sales*. Find the button text in `frontend/src/app/farmer/sales/page.tsx`, the `api(…)` call it makes, the route in `backend/src/routes/offers.ts`, and what it writes to the database. Use the method from the next chapter. Then check your answer in the code guide (chapter 11, "Offers").

## Reading code you have never seen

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
> Find, without help, where the server refuses a bid that is too low. (Search for `Your bid must be at least`. You will land in `backend/src/routes/market.ts`, inside the transaction shown in Part 7.)

## Reading error messages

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
| `TS2322: Type 'string' is not assignable to type 'number'` | a TypeScript label does not match (Part 4) |

> [!BN]
> একটা error message-এর তিনটা অংশ: error-এর **ধরন**, **message**, আর **stack trace** (তখন চলা function-গুলোর তালিকা, নতুনটা আগে, file:line:column সহ)। প্রথম লাইন পড়ো, তারপর stack-এর যে প্রথম লাইন project-এর file দেখায় (`node_modules` নয়)। Website-এর error দেখা যায় browser console-এ, request-এর status আর server-এর message Network tab-এ, server-এর error `npm run dev` চলা terminal-এ, আর TypeScript-এর error VS Code-এর লাল দাগে। `500` হলে আসল কারণ server-এর terminal-এ থাকে।

## Tests: how we know it works

### What a test is

A **test** is a small program that runs a piece of the real code and **checks the result automatically**. When all tests pass after a change, you know the change did not break the features they cover. FreshNest has four kinds:

| Kind | Tool | Tests | How to run |
|---|---|---|---|
| **Unit tests** | Vitest | one function on its own, no server or database (unit conversions, visibility rules) | `npm run test:unit` in `backend` |
| **API tests** | Vitest | real requests to a running server with a test database (bidding, offers, transport) | `npm test` in `backend` |
| **API collection** | Postman (Newman) | every endpoint with example requests and checks | `npm run test:postman` |
| **End-to-end tests** | Selenium | a real Chrome clicking through the website like a user | `npm run test:e2e` |

### Reading a test

Tests are written in a form that reads almost like English: `describe` names a group, `test` names one case, and `expect(actual).toBe(expected)` checks one result. These are real unit tests of the server's unit conversion:

@code backend/test/unit/units.test.ts 5-14 | describe("Units: kg / mon / ton", () => {

And a real API test of the race condition from Part 7: two dealers press **Buy Now** at the same moment, and exactly one of them must get the deal:

@code backend/test/phase2.test.ts 102-108 | test("two dealers press Buy Now at the same moment

Line 103 makes a new listing as the farmer Karim. Line 105 sends two Buy Now requests **at the same time** with `Promise.all` (Part 3), as two different dealers. Line 106 expects one `200` and one `409`; line 107 asks the database directly that exactly one deal exists. The code guide's chapter 36 explains all FreshNest tests and their results.

> [!BN]
> **Test** হলো ছোট একটা program যা আসল code-এর একটা অংশ চালিয়ে **নিজে থেকে ফলাফল মিলিয়ে দেখে**। কোনো পরিবর্তনের পরে সব test pass করলে বোঝা যায় পুরোনো feature ভাঙেনি। FreshNest-এ চার ধরনের test: **unit test** (একটা function একা, Vitest), **API test** (চলমান server-এ আসল request, test database সহ), **Postman** (প্রতিটা endpoint), আর **Selenium** (আসল Chrome ব্যবহারকারীর মতো click করে)। `describe` একটা দলের নাম, `test` একটা ঘটনার নাম, `expect(…).toBe(…)` একটা ফল মিলিয়ে দেখে। Race condition-এর test-এ দুজন dealer একসাথে Buy Now চাপে, আর test নিশ্চিত করে যে ঠিক একজনই deal পায় (`200` আর `409`)।

## Git and going online

### Git: the project's history

**Git** saves snapshots of the whole project. Each snapshot is a **commit**, with a short message that says what changed. The commits together are the project's history: you can see what changed when, and go back if needed. The project folder with its history is a **repository** (repo). A copy of the repository lives on **GitHub**, so the work is safe even if the laptop breaks.

| Command | Does |
|---|---|
| `git status` | which files changed since the last commit |
| `git diff` | the changed lines themselves |
| `git add .` | choose all changes for the next commit |
| `git commit -m "Add sort to My Sales"` | save the snapshot with a message |
| `git push` | upload new commits to GitHub |
| `git log --oneline` | the list of commits, newest first |

The main line of history is the **branch** called `main`. Files listed in `.gitignore` (`node_modules`, `.env`) are never committed.

### From a commit to the live site

Pushing to `main` on GitHub starts the deployment by itself:

- **Vercel** sees the new commit, runs `next build` for the frontend, and replaces the live website when the build succeeds.
- **Render** does the same for the backend when files in `backend/` changed: it builds the server, runs the migrations (`prisma migrate deploy`), and starts it.
- **Neon** keeps the live PostgreSQL database; only migrations change its tables.

Settings and secrets for the live site are typed into the Vercel and Render dashboards as environment variables, never committed.

> [!BN]
> **Git** পুরো project-এর snapshot রাখে; প্রতিটা snapshot একটা **commit**, সাথে কী বদলেছে তার ছোট message। সব commit মিলে project-এর ইতিহাস, তাই কখন কী বদলেছে দেখা যায় আর দরকার হলে ফেরত যাওয়া যায়। ইতিহাস সহ project folder হলো **repository**, যার একটা কপি থাকে **GitHub**-এ। `git status` কী বদলেছে দেখায়, `git commit -m "…"` snapshot রাখে, `git push` GitHub-এ পাঠায়। `main` branch-এ push করলে নিজে থেকেই deploy শুরু হয়: **Vercel** frontend build করে live website বদলায়, **Render** backend বদলালে server build করে migration চালিয়ে চালু করে, আর **Neon**-এ live database থাকে।

## What to read next: the reading map

### From this book to the code guide

You are ready for "How the FreshNest code works". Read it in order, but if you want to connect it to this book, use this map:

| After this book's… | Read in the code guide | Why |
|---|---|---|
| Part 1 (before the code) | Part 1, chapters 1–4 | the project's tour: what happens when someone opens FreshNest, the technologies, the folders |
| Part 2 (HTML and CSS) | Chapter 31 (Design, CSS and phones) | the real styles, themes and phone layout |
| Part 3 (JavaScript) | Chapter 19 (Units) and chapter 23 (`api.ts`) | short files that use only JavaScript basics |
| Part 4 (TypeScript) | Chapter 6 (the database types) and any code example | the labels are now readable everywhere |
| Part 5 (how the web talks) | Chapters 2, 7 (login and roles), 15 (notifications and live updates), 25 (live pages) | HTTP, cookies, JWT and Socket.IO in FreshNest |
| Part 6 (the server) | Chapter 5 (how the server starts), chapter 8 (business rules), then chapters 9–14 | routes, guards and rules for every feature |
| Part 7 (the database) | Chapter 6 (tables, Prisma, migrations), chapter 10 (bidding, with the lock) | the full data model and transactions |
| Part 8 (the website) | Chapters 21–30 | pages, React, the dashboard frame, every screen |
| Part 9 (putting it together) | Part 4 (journeys, chapters 32–34), Part 5 (quality, 35–39), Part 6 (defense, 40–42) | whole stories, testing and hosting, and the questions |

> [!TIP]
> Keep this book next to the code guide. When the guide uses a word you do not remember, look it up in the word list in the next chapter, then go back to the chapter of this book where it was explained.

> [!BN]
> এখন তুমি "How the FreshNest code works" পড়ার জন্য প্রস্তুত। ক্রমানুসারে পড়ো; উপরের table বলে এই বইয়ের কোন part-এর পরে code guide-এর কোন chapter পড়লে সবচেয়ে ভালো মিলবে। Code guide-এ কোনো শব্দ মনে না পড়লে পরের chapter-এর শব্দ-তালিকায় দেখো, তারপর এই বইয়ের যে chapter-এ সেটা বোঝানো হয়েছে সেখানে ফিরে যাও।

### Your next steps, as a story

> [!STORY]
> Karim's potatoes reached Hasan's warehouse. In the same way, you have reached the end of this book: you know the words, the pictures and the path of one click. Now open "How the FreshNest code works". When a chapter feels hard, come back here: find the word in the list below, read the story and the comparison again, and try once more. Every developer you meet learned it exactly this way, one chapter at a time.
>
> করিমের আলু হাসানের গুদামে পৌঁছে গেছে। একইভাবে তুমিও এই বইয়ের শেষে পৌঁছেছ: শব্দগুলো, ছবিগুলো আর একটা click-এর পুরো পথ তুমি জানো। এখন "How the FreshNest code works" খোলো। কোনো chapter কঠিন লাগলে এখানে ফিরে এসো: নিচের তালিকায় শব্দটা খোঁজো, গল্প আর তুলনাটা আবার পড়ো, তারপর আবার চেষ্টা করো। যত developer দেখবে, সবাই ঠিক এভাবেই শিখেছেন, একটা একটা chapter করে।

## English–Bangla word list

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
