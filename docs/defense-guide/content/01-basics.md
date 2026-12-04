# Start here: web development basics

This part assumes you know nothing about web development. It explains the words and ideas you need, always with FreshNest as the example. After this part you can read every code example in the rest of the guide.

## How to use this guide

This guide explains **every feature of FreshNest and the code that makes it work**. All code you see is the real code of the project: the build script copies it straight from the source files, with the **real line numbers**, so what you read here is exactly what is in `backend/` and `frontend/`.

> [!TIP]
> New to programming? Read the companion book **Learn the code basics first** (`FreshNest-Code-Basics.pdf`, in the same folder as this guide) before this one. It teaches HTML, CSS, JavaScript, TypeScript, HTTP, Express, databases, React and Next.js from zero, with a Bangla explanation under each idea, and its last chapters say which chapter of this guide to read after each of its parts.

### What is in each part

| Part | What you learn | Read it when |
|---|---|---|
| 1. Basics | How a website works; the technologies (HTML, React, Next.js, Express, PostgreSQL, Prisma, JWT, Socket.IO); the project folders | First. Do not skip it if you are new to web development. |
| 2. The server (backend) | The database, login and roles, business rules, listings, bidding, offers, timed jobs, transport, delivery failure, notifications, uploads, admin office | Most defense questions about "how does X work" are answered here. |
| 3. The website (frontend) | How pages are built with React and Next.js, how a page talks to the server, every screen with a screenshot | When you want to connect a screen to its code. |
| 4. Journeys | Whole stories from the first click to the database and back | Before the defense, to explain a full flow on the board. |
| 5. Quality | Security, testing, deployment, the Android app, limits | For questions about safety, tests and hosting. |
| 6. Defense | About 80 likely questions with short answers, a glossary and a quick-reference table | The night before and the morning of the defense. |

### How to read a code block

Every code block has a dark bar on top with the **file path** on the left and the **line numbers** on the right. The grey numbers down the left side are the real line numbers in that file, so you can open the same file in VS Code and jump to the same line (press `Ctrl + G` and type the number). A `⋮` row means some lines in the middle were left out.

@code backend/src/routes/meta.ts 7-10 | metaRouter.get("/locations"

The colours only help reading: **red** words are JavaScript keywords (`const`, `async`, `await`, `return`), **blue** is text in quotes (strings), **purple** is a function being called, **green** is a type or a class name, **grey italic** is a comment that the computer ignores (comments are notes for humans).

The example above is a complete server feature in 4 lines: when the browser asks for `/api/meta/locations`, the server reads all districts with their upazilas from the database, sorted by name, and sends them back. The register form uses this list for its district and upazila boxes.

### The coloured boxes

> [!KEY]
> The one idea you must remember from a section.

> [!VIVA]
> A short way to say it out loud when the board asks. Learn these by heart in your own words.

> [!HONEST]
> Something that is planned but not built, or a limit of the project. If the board asks, say it honestly. Examiners respect a student who knows the limits of their own work.

> [!TRY]
> A small thing you can do on your own computer to see the feature working.

### A study plan for the last week

1. **Day 1:** Part 1 (this part). Learn the words in chapter 3 until you can explain each in one sentence.
2. **Day 2:** Chapters 5 to 8 (server start, database, login, business rules). These are asked most.
3. **Day 3:** Chapters 9 to 14 (listing, bidding, offers, jobs, transport, delivery failure).
4. **Day 4:** Part 3 (the website). Open each screen on your laptop while reading.
5. **Day 5:** Part 4 (journeys). Practise drawing the bidding journey on paper.
6. **Day 6:** Part 5 and the question chapter. Answer each question aloud without reading.
7. **Day 7:** Run the project, click through every role once, and read the quick-reference table.

> [!TIP]
> When the board asks "show me the code for X", use the quick-reference table at the end of this guide (chapter 42) to find the file in seconds.

## What happens when someone opens FreshNest

### The three parts of a web application

FreshNest is made of three parts that talk to each other. A restaurant is a good picture of it:

| Restaurant | FreshNest | Technology | Folder |
|---|---|---|---|
| The dining room and the menu: what the guest sees | The **website** (frontend): pages, buttons, forms | Next.js + React + TypeScript | `frontend/` |
| The kitchen: does the real work, follows the rules | The **server** (backend, also called the API): checks every request, applies the business rules | Node.js + Express + TypeScript | `backend/` |
| The storeroom: keeps everything safely | The **database**: stores users, listings, bids, deals… | PostgreSQL, used through Prisma | `backend/prisma/` |

The guest never walks into the kitchen. In the same way, **the website never touches the database directly**. It only sends requests to the server, and the server decides what is allowed. This is the most important safety idea in the whole project.

> [!KEY]
> Browser (website) → server (API) → database. Only the server talks to the database, and the server checks every request (who you are, what your role is, whether the rules allow it).

### The journey of one click: "Log in"

Here is what happens, step by step, when Karim (a farmer) types his phone number and password and presses **Log in**. You will see the code of each step later in the guide.

1. **Browser:** the login page is a React component (`frontend/src/app/login/page.tsx`). Pressing the button runs its `submit` function.
2. **Website code:** `submit` calls `api("/auth/login", { body: { phone, password } })`. This sends an **HTTP POST request** to `/api/auth/login` with the phone and password as **JSON**.
3. **Next.js forwards it:** the website and the server are two programs. A rule in `frontend/next.config.ts` forwards every address that starts with `/api/` to the Express server.
4. **Express receives it:** in `backend/src/index.ts` the request passes through *middleware* (CORS check, read JSON, read cookies, find the signed-in user) and reaches `authRouter`.
5. **Validation:** the login route checks the input with **zod** (is the phone a valid Bangladeshi number?).
6. **Database:** Prisma runs a query to find the user with that phone in **PostgreSQL**.
7. **Password check:** **bcrypt** compares the typed password with the stored *hash* (the real password is never stored).
8. **Session:** the server creates a **JWT** (a signed ticket that says "this is user X") and puts it in a **cookie** called `fn_session`.
9. **Response:** the server answers `200 OK` with the user's data as JSON (without the password hash).
10. **Browser again:** the login page reads the user's role and moves to the right home page: `/farmer`, `/dealer`, `/transporter` or `/admin`.
11. **Every later request** automatically carries the cookie, so the server always knows who is asking.

@fig docs/report/diagrams/seq-login.png The login journey as a sequence diagram (from the project report, chapter 2).

### Where each part runs

On your laptop all three parts run on your own computer. On the internet each part runs at a different company:

| Part | On your laptop | Online (live) |
|---|---|---|
| Website | `npm run dev` starts Next.js at `http://localhost:3000` | **Vercel** (`freshnest-bd.vercel.app`) |
| Server | Express at `http://localhost:4000` | **Render** (free plan, Singapore) |
| Database | PostgreSQL 18 (Windows service) | **Neon** (cloud PostgreSQL, Singapore) |
| Photos and documents | the folder `backend/uploads/` | **Cloudinary** |
| Android app | (opens the live website) | APK built by **GitHub Actions** |

@fig docs/report/diagrams/block-diagram.png The block diagram of FreshNest (from the report). Users use the website or Android app; it talks to the Express server through a REST API and Socket.IO; the server stores data in PostgreSQL through Prisma and files in Cloudinary.

> [!HONEST]
> The block diagram shows an **SMS gateway (BulkSMSBD)**. That is for the planned "forgot password by SMS" feature. It is designed and written in the report, but **it is not in the code yet**. If asked, say: "SMS password reset is designed and planned; the current version resets passwords from the profile page while signed in."

### Two channels: requests and live updates

Most communication is **request → response**: the browser asks, the server answers. But some things happen without the user asking, for example another dealer places a higher bid, or bidding ends and a deal is created. For these, FreshNest keeps a second, always-open connection called a **WebSocket**, using the library **Socket.IO**. The server uses it to say "something changed", and the page then fetches the new data. Chapter 15 explains it.

## The technologies, explained simply

This chapter gives you a one-paragraph explanation of every technology in FreshNest. For each, learn: **what it is**, **where FreshNest uses it**, and **why it was chosen**.

### HTML, CSS and JavaScript

- **HTML** describes *what is on the page*: a heading, a button, a form, an image. Example: `<button>Log in</button>`.
- **CSS** describes *how it looks*: colours, sizes, spacing, layout. FreshNest's CSS is in `frontend/src/styles/` (for example `base.css`, `theme.css`). The farmer pages are green, dealer pages orange, transporter pages blue, admin pages teal: the colour comes from a class on the page body (`fm`, `dl`, `tp`, `ad`).
- **JavaScript** makes the page *do things*: react to clicks, send requests, update the screen. It is also used on the server, through Node.js. So FreshNest uses **one language for both sides**.

### TypeScript

TypeScript is JavaScript **plus types**. A type says what shape a value has, and the computer checks it before the program runs. All FreshNest code is TypeScript (`.ts` and `.tsx` files).

@code frontend/src/lib/api.ts 6-24 | export interface User

This `interface` says that every `User` object has an `id` (text), a `role` that can only be one of four words, a `phone`, and so on. If someone writes `user.rol` or `user.role = "Farmer"` by mistake, TypeScript shows an error immediately, before anyone runs the program. `string | null` means "text, or nothing".

> [!VIVA]
> "We used TypeScript so that many mistakes are caught while writing the code, not by users. For example, a user's role can only be FARMER, DEALER, TRANSPORTER or ADMIN; TypeScript refuses any other value."

### React

React is a JavaScript library for building pages out of **components**. A component is a function that returns what should appear on the screen (written in a HTML-like syntax called **JSX**). When the component's data (its **state**) changes, React redraws that part of the page automatically. FreshNest's pages and pieces (sidebar, notification bell, deal card, listing form) are all React components. Chapter 22 teaches React with the login page.

### Next.js

Next.js is a framework built on React. It adds what a real website needs:

- **Pages from folders:** the file `frontend/src/app/farmer/sales/page.tsx` automatically becomes the page `/farmer/sales`. No routing code is needed.
- **Layouts:** `app/farmer/layout.tsx` wraps every farmer page with the sidebar.
- **Rewrites:** the rule that forwards `/api/...` to the Express server.
- **Fonts and optimisation**, and a production build that Vercel can host.

FreshNest uses **Next.js 16** with **React 19**.

### Node.js and Express

**Node.js** runs JavaScript outside the browser, on a server. **Express** is a small library for Node.js that receives HTTP requests and sends responses. In Express you write **routes**: "when someone sends POST to `/api/auth/login`, run this function". You also use **middleware**: functions that run *before* the route, for example to read cookies or check that the user is signed in. FreshNest uses **Express 5**.

### HTTP, REST API and JSON

The browser and the server talk using **HTTP**. Every request has a **method** (what to do) and an **address** (what to do it to). FreshNest's server is a **REST API**: every action is a method plus an address, and data travels as **JSON** text.

| Method | Meaning | FreshNest example |
|---|---|---|
| `GET` | read something | `GET /api/market` — list the listings a dealer can see |
| `POST` | create or do something | `POST /api/market/:id/bid` — place a bid |
| `PUT` | replace / edit something | `PUT /api/listings/:id` — farmer edits a listing |
| `PATCH` | change part of something | `PATCH /api/profile` — change name or language |
| `DELETE` | remove something | `DELETE /api/profile/avatar` — remove the profile picture |

JSON is how data is written as text. A bid request body looks like this:

```json
{ "pricePerKg": 27.5 }
```

and the server's answer to `GET /api/auth/me` looks like this (shortened):

```json
{ "user": { "id": "cmx7n1…", "role": "FARMER", "name": "Karim Uddin", "phone": "01712345678" }, "unread": 3 }
```

Every answer also has a **status code**. FreshNest uses these, and you should know them:

| Code | Name | When FreshNest sends it |
|---|---|---|
| 200 | OK | the request worked |
| 201 | Created | something new was made (account, listing, offer, report) |
| 400 | Bad Request | the form has a mistake (for example a bid lower than the minimum) |
| 401 | Unauthorized | you are not signed in |
| 403 | Forbidden | you are signed in but not allowed (wrong role, not verified, banned) |
| 404 | Not Found | it does not exist, or you are not allowed to see it |
| 409 | Conflict | the state does not allow it (bidding already closed, offer already answered) |
| 423 | Locked | another admin is handling this case |
| 429 | Too Many Requests | 5 wrong pickup/delivery codes |
| 500 | Server Error | an unexpected error (logged on the server) |

> [!VIVA]
> "Our backend is a REST API: each action is an HTTP method and a URL, data goes as JSON, and the status code tells the result, for example 201 when a listing is created, 409 when bidding is already closed."

### Database, SQL and PostgreSQL

A **database** stores data permanently in **tables**. A table is like an Excel sheet: each **row** is one thing (one user, one bid) and each **column** is one property (name, phone, price). **SQL** is the language for asking a database questions. **PostgreSQL** is a free, reliable, professional database. FreshNest has **21 tables** (chapter 6).

Why PostgreSQL? It is **relational** (tables are linked by keys, which suits users–listings–bids–deals), it supports **transactions** and **row locks** (needed so two dealers cannot win the same lot at the same moment), it has good number types for money (`Decimal`), and it is free and widely hosted (Neon).

### Prisma (ORM)

Writing raw SQL by hand is slow and error-prone. **Prisma** is an **ORM** (Object–Relational Mapper): you describe the tables once in `schema.prisma`, and Prisma gives you TypeScript functions to read and write them. For example:

@code backend/src/routes/auth.ts 48-48 | prisma.user.findUnique

Prisma turns this into SQL similar to `SELECT * FROM "User" WHERE phone = $1` and gives back a typed `user` object. Because values are sent separately from the SQL text (the `$1`), **SQL injection is not possible** through these queries.

### Cookies, JWT and bcrypt (security basics)

- A **cookie** is a small piece of data the browser stores and sends back automatically with every request to the same site. FreshNest keeps the login in a cookie called `fn_session`.
- A **JWT** (JSON Web Token) is a signed text like `eyJhbGciOi…`. It contains the user's id and an expiry date, and a **signature** made with a secret key that only the server knows. If anyone changes the token, the signature no longer matches and the server rejects it.
- **bcrypt** turns a password into a **hash**: a scrambled text that cannot be turned back into the password. At login, bcrypt hashes the typed password the same way and compares.

### WebSocket and Socket.IO

A normal request is like sending a letter and waiting for a reply. A **WebSocket** is like a phone call that stays open: the server can speak first. **Socket.IO** is a library that makes this easy. FreshNest uses it for the notification bell, live bids and live lists.

### npm and package.json

Programmers reuse libraries written by others. **npm** downloads them. Each part of the project has a `package.json` that lists its libraries (*dependencies*) and its commands (*scripts*).

@code backend/package.json 24-38 | "dependencies"

| Library | What it does in FreshNest |
|---|---|
| `express` | the web server and its routes |
| `@prisma/client`, `@prisma/adapter-pg`, `pg` | talk to PostgreSQL |
| `zod` | check that request data has the right shape (validation) |
| `bcryptjs` | hash and check passwords |
| `jsonwebtoken` | create and check the JWT login ticket |
| `cookie-parser` | read cookies from requests |
| `cors` | allow only the FreshNest website to call the API from a browser |
| `multer` | receive uploaded photos and documents |
| `cloudinary` | store files online in production |
| `socket.io` | live updates |
| `dotenv` | read settings (secrets) from the `.env` file |

## The project folders and how it starts

### The folder map

```text
freshnest/
├── frontend/              the website (Next.js + React)
│   ├── public/            pictures and app icons
│   └── src/
│       ├── app/           one folder per page (farmer/, dealer/, login/ …)
│       ├── components/    reusable pieces (Shell, Bell, ListingForm, DealCard …)
│       ├── lib/           helpers: api.ts, live.ts, units.ts, i18n/ (Bangla)
│       └── styles/        CSS files
├── backend/               the server (Express + Prisma)
│   ├── prisma/            schema.prisma, migrations/, seed.ts, demo.ts, history.ts
│   ├── src/
│   │   ├── index.ts       starts the server
│   │   ├── routes/        one file per area (auth, listings, market … admin/)
│   │   ├── services/      business rules (rules.ts, dealOps.ts, emergency.ts …)
│   │   ├── jobs/          sweeper.ts: the timed jobs, every 5 seconds
│   │   └── lib/           db.ts, auth.ts, realtime.ts, uploads.ts
│   └── test/              Vitest, Postman and Selenium tests
├── mobile/                Android app (Capacitor) that opens the live website
├── docs/                  decisions, report, prototype and this guide
└── scripts/dev.mjs        starts the server and the website together
```

> [!TIP]
> Remember the backend pattern: **routes** receive the request and check who is asking, **services** hold the business rules, **lib** holds the technical plumbing. This separation is a common professional structure (sometimes called "layered architecture").

### Starting everything: npm run dev

On your laptop you type `npm run dev` in the project folder. That runs this small script:

@code scripts/dev.mjs 1-17 | // Starts backend + frontend

It starts two programs at the same time: `npm run dev -w backend` (the server) and `npm run dev -w frontend` (the website). `-w` means "workspace": the root `package.json` lists `backend` and `frontend` as workspaces of one project. If one program stops, the script stops the other too (line 17).

The backend's `dev` script is `tsx watch src/index.ts`: **tsx** runs TypeScript directly, and **watch** restarts the server whenever you save a file. The website's `dev` script is `next dev`.

### How the website reaches the server: the rewrite

@code frontend/next.config.ts 1-17 | import type { NextConfig }

Line 11 is the key: any address `/api/...` that the browser asks the website for is forwarded to the Express server (`API_URL`, which is `http://localhost:4000` on your laptop and the Render address online). Line 12 does the same for uploaded photos. Because the browser only ever talks to the website's own address, the login cookie stays a normal "first-party" cookie, which browsers handle most safely.

### Settings and secrets: the .env file

Some values must not be written in the code: the database password, the JWT secret. They live in a file called `.env`, which is **never committed to GitHub** (it is listed in `.gitignore`). The project includes an example file without real secrets:

@code backend/.env.example 1-7 | # Copy to .env

| Variable | Used for |
|---|---|
| `DATABASE_URL` | where the PostgreSQL database is, with user and password |
| `JWT_SECRET` | the secret key that signs login tokens. Whoever knows it could forge logins, so it is secret. On Render it is generated randomly. |
| `PORT` | the port the server listens on (4000) |
| `WEB_ORIGIN` | the website address allowed to call the API (CORS) |
| `CLOUDINARY_URL` | production only: where photos and documents are stored |

Online, these values are typed into the Render and Vercel dashboards instead of a file.

> [!TRY]
> Run `npm run dev`, open `http://localhost:3000`, and on the login page press the **Farmer** demo button (it fills in the phone number and the password `freshnest123`), then **Log in**. Then open `http://localhost:4000/api/health` in another tab: you are talking to the server directly and it answers `{"ok":true}`.
