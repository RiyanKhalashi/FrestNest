# Quality: security, testing, hosting and limits {#p11}

A defense board does not only ask "what does it do?". It also asks "is it safe?", "how do you know it works?", "where does it run?" and "what is missing?". This part answers those four questions. Testing and going online each start with a short idea chapter.

Board শুধু "কী করে?" জিজ্ঞেস করে না; জিজ্ঞেস করে "নিরাপদ তো?", "কাজ করে কীভাবে জানলে?", "কোথায় চলে?" আর "কী বাকি আছে?"। এই part এই চারটা প্রশ্নের উত্তর।

## Security: how FreshNest protects people and data {#g35}

> [!LEARNED]
> Chapters {{b17}} (bcrypt, cookies and JWT), {{b22}} (zod), {{b24}} (Prisma) and {{g7}} (`loadUser` and the guards).

> [!BN]
> FreshNest মানুষ আর data কীভাবে রক্ষা করে: কোন বিপদ আর তার প্রতিরোধ, SQL injection কেন সম্ভব নয়, কে কার phone number দেখতে পায়, আর ৭ দিনের token থাকা সত্ত্বেও ban কেন সাথে সাথে কাজ করে।

A good answer to any security question has three parts: **name the danger**, **say what FreshNest does**, and **point to the code**. The table below does this for every danger that boards usually ask about. The chapter number tells you where the code is explained.

### Dangers and protections

| Danger | What FreshNest does | Chapter |
|---|---|---|
| Someone steals the database and reads the passwords | Passwords are stored only as **bcrypt hashes** (cost 10, with a random salt). A hash cannot be turned back into the password. | 7 |
| Someone guesses passwords | bcrypt makes every try slow on purpose. The login error never says whether the phone number exists ("Wrong phone number or password"). | 7 |
| A script steals the session | The session cookie is `httpOnly` (JavaScript cannot read it), `sameSite: lax` (other websites cannot send it with their requests) and `secure` online (sent only over HTTPS). | 7 |
| Someone makes a fake login token | The token is **signed** with `JWT_SECRET`. A changed or made-up token fails `jwt.verify`, and the user is treated as signed out. | 7 |
| A farmer calls a dealer-only API | Every router checks the role **on the server** (`requireRole`) and answers 403. Hiding buttons on the website is only for comfort. | 7, 24 |
| An unverified dealer or transporter tries to bid or offer | `requireActive` answers 403 until an admin verifies the account. | 7 |
| Someone changes the id in the address to open a listing they may not see | Every market query adds `visibleTo(me)`. A hidden listing answers **404 "not found"**, the same as a listing that does not exist, so nothing leaks. | 8 |
| Someone changes another person's deal or offer | Each query also checks ownership (for example `mine(id, me.id)` or `farmerId === me.id`). Otherwise 404. | 11, 13 |
| SQL injection: typing SQL into a form | Prisma sends the SQL text and the values **separately** (parameters). Even the hand-written `FOR UPDATE` query uses a tagged template, so `${id}` becomes a parameter. | 6, 10 |
| Cross-site scripting: typing `<script>` into a description | React always shows text as text, never as HTML. The only `dangerouslySetInnerHTML` is a fixed script written by us (the language pre-paint), with no user text in it. | 21, 30 |
| Wrong or huge input | **zod** checks every request body (type, range, length). JSON bodies are limited to 1 MB. Uploads: JPEG, PNG or WebP only, 5 MB each, at most 4 photos. | 5, 16 |
| Two people act at the same moment (double sale) | Row locks (`SELECT … FOR UPDATE`) inside transactions, and `updateMany` with a status condition. | 10, 12 |
| Someone guesses a pickup or delivery code | Codes come from `crypto` (not `Math.random`). After 5 wrong tries the code is locked (429) until an admin resets it. There are 9,000 possible codes (1000 to 9999), so 5 guesses succeed only about 0.06% of the time. | 13 |
| Private documents leak (ID cards, vehicle papers, failure photos) | They are not public files. `/api/files/...` checks that the person is the owner or an admin. File names are 24 random characters and are checked with a pattern, so `../` tricks fail. Online they are "authenticated" Cloudinary files, opened through a link that works for 5 minutes. | 5, 16 |
| Phone numbers leak | The market never shows phone numbers. Inside a deal, the farmer, the dealer and the booked driver see each other's numbers; other transporters and cancelled deals show none. | 13 |
| An admin misuses power | Permissions per admin, controlled by the Super Admin; every decision is written to the admin log; case locks stop two admins deciding the same case. | 17 |
| Another website calls the API with the user's cookie | CORS allows only the addresses in `WEB_ORIGIN`, and the `sameSite` cookie is not sent from other sites. | 5, 7 |
| Error messages reveal the code | The error handler writes the details to the server log and sends only "Something went wrong. Please try again." | 5 |
| Secrets in the code | Secrets live in environment variables (`.env` locally, Render and Vercel settings online). `.env` and `.env.deploy` are listed in `.gitignore`, so they never reach GitHub. | 4, 37 |

### SQL injection in one picture

```ts
// UNSAFE (FreshNest never does this): the user's text becomes part of the SQL
db.query("SELECT * FROM \"User\" WHERE phone = '" + phone + "'");
// a "phone" of  ' OR '1'='1  would return every user

// SAFE (what Prisma does): the SQL text and the value travel separately
prisma.user.findUnique({ where: { phone } });
tx.$queryRaw`SELECT id FROM "Listing" WHERE id = ${id} FOR UPDATE`; // ${id} is sent as a parameter
```

### Why a ban works at once, even with a 7-day token

A JWT cannot be "taken back" before it expires. FreshNest handles this in `loadUser` (chapter {{g7}}): on **every** request it reads the user again from the database. So when an admin bans someone, the very next request sees `status = "BANNED"` and `requireAuth` answers 403, even though the token itself is still valid.

> [!HONEST]
> What is **not** there yet, and what you can say about it:
> - **No rate limiting.** Nothing stops a script from trying many passwords quickly; bcrypt only slows each try. Future work: a limiter such as `express-rate-limit` on `/api/auth/login`.
> - **No security headers package** (such as `helmet`).
> - **No phone number check at registration.** Nobody confirms by SMS that a phone number belongs to the person who registers. The SMS sending is built (chapter {{g7}}), so this is a small next step (chapter {{g39}}).
> - **No two-step login** for admins.
> - **The session lasts 7 days.** Logging out deletes the cookie in that browser, but a copied token would still work until it expires (bans still work at once, as explained above).

> [!VIVA]
> "Security is enforced on the server, not in the browser. Passwords are bcrypt hashes, the session is a signed JWT in an httpOnly cookie, every route checks the role and, where needed, verification, and every query checks visibility or ownership. Prisma prevents SQL injection, React prevents script injection, zod checks every input, row locks prevent double sales, and the hand-over codes allow only five tries. The weak points I know of are the missing rate limit and the missing SMS verification, which are in my future work."

## Tests: how we know it works {#b32}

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

And a real API test of the race condition from Part {{p7}}: two dealers press **Buy Now** at the same moment, and exactly one of them must get the deal:

@code backend/test/phase2.test.ts 102-108 | test("two dealers press Buy Now at the same moment

Line 103 makes a new listing as the farmer Karim. Line 105 sends two Buy Now requests **at the same time** with `Promise.all` (Part {{p3}}), as two different dealers. Line 106 expects one `200` and one `409`; line 107 asks the database directly that exactly one deal exists. Chapter {{g36}} explains all FreshNest tests and their results.

> [!BN]
> **Test** হলো ছোট একটা program যা আসল code-এর একটা অংশ চালিয়ে **নিজে থেকে ফলাফল মিলিয়ে দেখে**। কোনো পরিবর্তনের পরে সব test pass করলে বোঝা যায় পুরোনো feature ভাঙেনি। FreshNest-এ চার ধরনের test: **unit test** (একটা function একা, Vitest), **API test** (চলমান server-এ আসল request, test database সহ), **Postman** (প্রতিটা endpoint), আর **Selenium** (আসল Chrome ব্যবহারকারীর মতো click করে)। `describe` একটা দলের নাম, `test` একটা ঘটনার নাম, `expect(…).toBe(…)` একটা ফল মিলিয়ে দেখে। Race condition-এর test-এ দুজন dealer একসাথে Buy Now চাপে, আর test নিশ্চিত করে যে ঠিক একজনই deal পায় (`200` আর `409`)।

> [!INAPP]
> Next, chapter {{g36}} shows FreshNest's real tests (Vitest, Postman and Selenium) and their results.
>
> পরের chapter {{g36}}-এ FreshNest-এর আসল test (Vitest, Postman, Selenium) আর তাদের ফলাফল।

## Testing: how we know it works {#g36}

> [!LEARNED]
> Chapter {{b32}} (what tests are and why they matter).

> [!BN]
> FreshNest কীভাবে পরীক্ষা করা হয়েছে: Vitest (unit আর API test), Postman (প্রতিটা request), Selenium (browser-এ আসল click)। এখানে প্রতিটার আসল উদাহরণ, ফলাফল আর চালানোর command।

FreshNest is tested with **three tools**, each from a different angle:

| Tool | What it tests | How | Size |
|---|---|---|---|
| **Vitest** (unit) | the pure rules in `rules.ts` and `units.ts` | calls the functions directly, no server, no database | 20 tests |
| **Vitest** (API) | the real API with the real database | starts the API inside the test on port 4100 and sends real HTTP requests as the demo users | 67 tests |
| **Postman / Newman** | the API from outside, like another program would use it | a collection of 42 requests with 119 checks, run from the command line by Newman | 42 requests |
| **Selenium** | the real website in Google Chrome | a robot opens pages, types, clicks and checks the screen and the database | 8 flows |

### The Vitest setup

@code backend/vitest.config.ts 21-28 | projects: [

Each "project" is a group of tests. `unit` needs nothing. `api` runs `test/start-api.ts` first, which starts the real server in the same process, so the coverage report also counts the server code. `e2e` is Selenium and needs the website running.

### A unit test

@code backend/test/unit/rules.test.ts 9-23 | describe("Visibility suggestion (suggestScope)"

| Word | Meaning |
|---|---|
| `describe("…", () => {…})` | a group of tests with a title |
| `test("…", () => {…})` | one test: a sentence that should be true |
| `expect(x).toBe(y)` | the check: if `x` is not `y`, the test fails and shows both values |
| `toMatch(/…/)` | the text must contain this pattern |

The first test says in plain words: "a product that lasts 60 days and needs normal storage should be suggested nationwide". If someone later breaks `suggestScope`, this test turns red.

### An API test

The API tests log in as the demo users, exactly as the website does, and keep the cookie:

@code backend/test/phase2.test.ts 10-20 | async function session(phone: string)

Then they use the real API. This is the test for the race condition from chapter {{g10}}:

@code backend/test/phase2.test.ts 102-108 | two dealers press Buy Now at the same moment

`Promise.all` sends both Buy Now requests **at the same moment**. The test checks that one got 200 (success) and the other 409 (conflict), and that the database has exactly **one** deal. Without the row lock, this test would fail sometimes.

### A Postman request

The Postman collection is made by a small script, so the checks are easy to read:

@code backend/test/postman/make-collection.mjs 23-30 | const login = (who, phoneVar, role)

`pm.test` is Postman's version of `test`, and `pm.expect` its version of `expect`. Every request also checks that the answer came in **under 2 seconds**.

### A Selenium flow

@code backend/test/e2e/flows.test.ts 129-152 | farmer creates a bidding listing

The robot fills in the Create listing form like a person (`choose`, `type`, `click`), waits until the "Safe window" help text has loaded, publishes, and then checks the **database** to see that the listing really was saved as an open bidding listing of 1,000 kg of tomato.

### Results

| Measure | Result |
|---|---|
| Vitest | 87 tests (20 unit + 67 API), 386 checks, all pass, about 1 minute |
| Code coverage (lines of backend code run by the tests) | 79.0% of lines, 68.3% of statements, 60.3% of branches, 57.0% of functions; the rules in `src/services`: 97.3% of lines |
| Postman / Newman | 42 requests, 119 checks, all pass, about 2 seconds |
| Selenium | 8 flows pass (the report shows 7; the language flow is left out, as chapter {{g30}} explains) |
| Defect found | the transport offer window stayed open 18 hours instead of 12: a time-zone shift in a database default. Fixed by setting the end time in code; a test now checks the length. |

@fig docs/report/screenshots/test-vitest.jpg Vitest: all unit and API tests pass (from the report).

@fig docs/report/screenshots/test-coverage.jpg The coverage summary (from the report).

@fig docs/report/screenshots/test-newman.jpg Newman running the Postman collection (from the report).

@fig docs/report/screenshots/test-selenium.jpg Selenium flows in Chrome (from the report).

### Commands

| Command (in `backend/`) | What it runs |
|---|---|
| `npm test` | unit + API tests (needs PostgreSQL with the demo data) |
| `npm run test:unit` | only the unit tests |
| `npm run test:coverage` | unit + API tests with the coverage report (HTML in `backend/coverage/`) |
| `npm run test:e2e` | Selenium (needs `npm run dev` running; add `SHOW=1` to watch the browser) |
| `npm run test:postman` | Newman with the Postman collection (needs the API on port 4000) and cleans up its test data |

The full test report with every test and screenshot is `docs/report/FreshNest-Test-Report.pdf`.

> [!HONEST]
> Not tested automatically (also listed in the report, section 3.2.2): live updates and the look of each page (checked by hand), profile editing and the vehicle form, market analytics, the CSV export and company subscriptions, uploads to Cloudinary, and load testing with many users at once.

> [!VIVA]
> "I tested at three levels. Unit tests check the business rules alone. API tests run the real server and database and check every rule, including a race test where two dealers press Buy Now at the same moment. Postman checks the API from outside, and Selenium drives the real website in Chrome for the main flow of each role. 82 Vitest tests, 119 Postman checks and 8 Selenium flows all pass, with 79% line coverage and 97% on the business rules."

## Git and going online {#b33}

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

> [!INAPP]
> Next, chapter {{g37}} shows how a push updates the live site, and chapter {{g38}} builds the Android app from the same repository.
>
> পরের chapter {{g37}}-এ দেখবে push করলে live site কীভাবে update হয়, আর chapter {{g38}}-এ একই repository থেকে Android app build।

## Hosting: how FreshNest runs on the internet {#g37}

> [!LEARNED]
> Chapters {{b3}} (`.env` files) and {{b33}} (git and going online).

> [!BN]
> FreshNest internet-এ কীভাবে চলে: website Vercel-এ, API Render-এ, database Neon-এ। Online-এ website কীভাবে API-র কাছে পৌঁছায়, আর code push করলে live site কীভাবে নিজে থেকে update হয়।

@fig docs/report/diagrams/deployment.png The deployment diagram from the report.

| Part | Service | Address or place | Plan |
|---|---|---|---|
| Website (Next.js) | **Vercel** | freshnest-bd.vercel.app | free |
| API, live updates and the job loop (Express, Socket.IO) | **Render** | freshnest-api-lls6.onrender.com, Singapore | free |
| Database (PostgreSQL) | **Neon** | Singapore (AWS ap-southeast-1) | free, 0.5 GB |
| Photos and private documents | **Cloudinary** | | free |

Singapore is the closest region to Bangladesh, so requests travel a shorter distance.

### The API's hosting recipe

@code render.yaml 1-25 | Render blueprint

| Line | Meaning |
|---|---|
| `rootDir: backend` | Render works inside the `backend` folder |
| `buildCommand` | install the libraries, then `npm run build` = `prisma generate && tsc` (TypeScript → JavaScript in `dist/`) |
| `startCommand: npm start` | `prisma migrate deploy && node dist/index.js`: first bring the database up to date with any new migrations, then start the server |
| `healthCheckPath: /api/health` | Render calls this address; if it answers, the new version goes live |
| `envVars` | the settings: `DATABASE_URL` (the Neon address) and `WEB_ORIGIN` (the Vercel address, for CORS) and `CLOUDINARY_URL` are typed in by hand in Render (`sync: false`), so they are never in the code; `JWT_SECRET` is made by Render as a long random value (`generateValue: true`). The SMS settings (`BULKSMS_API_KEY`, `BULKSMS_SENDER_ID`, `SMS_MODE`) are added by hand in Render's Environment page |

### How the website reaches the API online

On Vercel two settings are used: `API_URL` (where `next.config.ts` forwards `/api/...`, chapter {{g4}}) and `NEXT_PUBLIC_SOCKET_URL` (where the browser opens the Socket.IO connection). Because `/api` is forwarded, the browser thinks the API is on the **same site** as the website, so the session cookie works with `sameSite: lax`. The live connection goes straight to Render, which is a different site; that is why it uses the 2-minute socket ticket (chapter {{g15}}) instead of the cookie.

### Updating the live site

Every `git push` to the `main` branch on GitHub starts a new build on Vercel, and on Render when the push changes the `backend` folder. Render runs the new migrations at start, so the online database always matches the code. The demo data was put online once by running the seed scripts against the Neon address.

> [!HONEST]
> The free Render server **sleeps after 15 minutes** without visitors. The first visit after that takes about 50 seconds while it wakes up; the website shows a "waking up" notice (chapter {{g23}}). Before presenting, open the site a minute early. The job loop also sleeps while the server sleeps; when it wakes, it catches up at once, because all deadlines are stored in the database (chapter {{g12}}).

> [!VIVA]
> "The website is on Vercel, the API with Socket.IO and the job loop on Render in Singapore, the PostgreSQL database on Neon in Singapore, and photos on Cloudinary. A push to GitHub redeploys them automatically, and the server applies database migrations before it starts. Secrets are environment variables, never in the code."

## The Android app {#g38}

> [!LEARNED]
> Chapters {{b33}} (git and going online) and {{g37}} (hosting).

> [!BN]
> Android app আসলে live website-এর একটা Capacitor মোড়ক, তাই website update হলে app-ও update হয়। APK GitHub Actions-এ নিজে থেকে build হয়।

FreshNest also has an Android app. It is a **wrapper**: a small native app that opens the live website inside the phone's built-in browser view. The tool that makes this is **Capacitor**.

@code mobile/capacitor.config.json 1-25 | {

| Setting | Meaning |
|---|---|
| `appId` | the app's unique name on Android |
| `server.url` | the app shows the live website |
| `errorPath: offline.html` | a friendly page from inside the app when there is no internet |
| `SplashScreen`, `StatusBar` | the dark green start screen and top bar (`#0B3B24`) |

Because the app shows the live website, **every website update reaches the phones at once**, without a new download. A new app file (APK) is needed only when the app shell itself changes.

### Building the APK automatically

GitHub Actions builds the APK on GitHub's computers:

@code .github/workflows/android.yml 6-10,52-60 | on:

| Step | What happens |
|---|---|
| when | a push that changes `mobile/`, or started by hand in GitHub (`workflow_dispatch`) |
| setup | Node 22 and Java 21 are installed; `npx cap sync android` copies the app shell into the Android project |
| signing | the signing key comes from GitHub secrets, so every new version installs over the old one |
| build | `./gradlew assembleRelease` makes the APK |
| publish | a GitHub Release named `app-v1.0.<number>` with `FreshNest.apk` to download |

> [!HONEST]
> The app needs internet (it shows the live website). It has no push notifications yet: notifications appear inside the app, in the bell. It is installed from the APK file, not from the Play Store, and there is no iPhone version.

> [!VIVA]
> "I used Capacitor to wrap the live website as an Android app. One code base serves the website and the app, website updates reach the app instantly, and GitHub Actions builds and signs the APK automatically."

## Limits and future work {#g39}

> [!BN]
> যা এখনো বানানো হয়নি বা যেখানে সীমাবদ্ধতা আছে (যেমন registration-এর সময় phone number যাচাই, online payment, free server-এর ঘুম)। Board জিজ্ঞেস করলে এগুলো সৎভাবে বলো।

Every project has limits. Saying them yourself, with a reason and a plan, makes a strong impression. Saying "it is perfect" makes a weak one.

| Limit | Why it is like this now | Future work |
|---|---|---|
| No phone number check at registration | SMS was built first for the password reset and the deal codes | send a code at registration with the same `sendSms` |
| No online payment | payment between farmer, dealer and transporter happens outside the app (agreed scope) | bKash or Nagad payment, or holding the money until the delivery code is entered |
| Closeness is by upazila and district neighbours, not GPS | the 496 upazilas and their neighbours are enough for matching | real distances with maps and live vehicle tracking |
| Seasons come from a calendar, not live weather | a fixed calendar is simple and needs no paid service (agreed: calendar first) | a weather API for the pickup day |
| Most notifications only inside the app (SMS only for the reset code and the deal codes) | push needs extra services, and each SMS costs money | push notifications in the Android app |
| The free server sleeps | free hosting | a paid plan that stays awake |
| The job loop runs inside the one server | enough for one server | a job queue (for example pg-boss) if there are several servers |
| Bangla comes from a dictionary | quick to add to the whole site | full translation files for every page |
| Analytics history is synthetic | a new system has no real history | real data as people use it |
| No rate limiting, no two-step login | not needed for the demo | add both before real use |
| No load testing | time | test with many users at once |

> [!VIVA]
> "The main things I would add next are a phone number check by SMS at registration, online payment that is released by the delivery code, GPS tracking, live weather, and push notifications. The design already leaves room for them: for example, the season advice is in one function, so a weather API can replace the calendar without changing the rest."
