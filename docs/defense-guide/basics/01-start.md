# Before the code

This book teaches the things you need to know **before** you read "How the FreshNest code works" (the code guide). It starts from zero. Each idea is explained in simple English first, and then again in Bangla in an orange box, so you can check that you understood it.

## How to use this book

### Who this book is for

This book is for you if you opened the code guide and felt that the code used words you never learned: *function*, *array*, *promise*, *component*, *middleware*, *query*. You do not need any programming knowledge to start here. Read it in order: every chapter uses only words from the chapters before it.

> [!BN]
> এই বইটা তোমার জন্য, যদি code guide পড়তে গিয়ে মনে হয় যে function, array, promise, component, middleware এই শব্দগুলো আগে কখনো শেখা হয়নি। এখানে একদম শূন্য থেকে শুরু। শুধু ক্রমানুসারে পড়ো, কারণ প্রতিটা chapter শুধু আগের chapter-এর শব্দগুলোই ব্যবহার করে।

### How every idea is explained

Most sections follow the same pattern:

1. **The idea in simple English**, in a few short paragraphs.
2. **The same idea in Bangla** (the orange box). Code words stay in English, because you will see them in English in the code.
3. **A small practice example**, made up to be as easy as possible.
4. **The same idea in the real FreshNest code**, with the real file name and line numbers. This connects the book to the project.
5. **Try it yourself**, **Words to remember**, **Common mistake** boxes, and a few **check yourself** questions at the end of a chapter.

> [!BN]
> প্রতিটা ধারণা একই নিয়মে বোঝানো হয়েছে: প্রথমে সহজ English-এ, তারপর কমলা box-এ বাংলায়, তারপর একটা ছোট অনুশীলনের উদাহরণ, আর শেষে FreshNest-এর আসল code-এ একই জিনিস (আসল file-এর নাম আর line number সহ)। Code-এর শব্দগুলো English-এই রাখা হয়েছে, কারণ code-এ তুমি সেগুলো English-এই দেখবে।

### The coloured boxes

> [!KEY]
> The one idea you must remember from a section.

> [!WORDS]
> New words, each with a one-line meaning. Learn these; the code guide uses them without explaining them again.

> [!MISTAKE]
> A mistake beginners often make, and how to avoid it.

> [!TRY]
> A small thing to type and run on your own computer. Doing it once teaches more than reading it three times.

### Where to practise

You do not need to install anything new to practise JavaScript. Every computer with Chrome already has a JavaScript playground:

1. Open Chrome (any page, for example `about:blank`).
2. Press **F12** (or right-click → *Inspect*). The **DevTools** panel opens.
3. Click the **Console** tab.
4. Type `2 + 3` and press Enter. You see `5`.

The console runs each line of JavaScript you type and shows the answer. You can also run a file with Node.js (chapter 3): save the code as `test.js` and type `node test.js` in a terminal.

> [!BN]
> JavaScript অনুশীলন করতে নতুন কিছু install করতে হবে না। Chrome খুলে **F12** চাপো, তারপর **Console** tab-এ যাও। সেখানে `2 + 3` লিখে Enter চাপলে `5` দেখাবে। Console প্রতিটা লাইন সাথে সাথে চালিয়ে উত্তর দেখায়। চাইলে code একটা `test.js` file-এ রেখে terminal-এ `node test.js` লিখেও চালাতে পারো।

> [!TRY]
> Open the console now and type these three lines, one at a time: `10 * 4`, `"Fresh" + "Nest"`, `new Date()`. Look at each answer.

### The order to read

| Part | What you learn | Then you can read in the code guide |
|---|---|---|
| 1. Before the code | What a program, a website, a server and a database are; files, terminal, npm | Part 1 (Start here) |
| 2. HTML and CSS | What a page is made of and how it gets its look | Chapter 31 (Design, CSS and phones) |
| 3. JavaScript | Values, functions, arrays, objects, errors, waiting for answers | Every code example |
| 4. TypeScript | The type labels you see everywhere (`: string`, `interface`, `<T>`) | Every code example |
| 5. How the web talks | HTTP, JSON, status codes, cookies, login tokens, live updates | Chapters 2, 7, 15, 23, 25 |
| 6. The server | Node.js, Express, routes, middleware, checking input | Part 2 (The server) |
| 7. The database | Tables, keys, SQL, Prisma, transactions | Chapter 6 and Part 2 |
| 8. The website | React components, state, hooks, Next.js pages | Part 3 (The website) |
| 9. Putting it together | One click from the button to the database and back; reading code and errors; tests; git | Parts 4 to 6 |

The last chapters of this book give a full reading map and an English–Bangla word list.

## Computers, programs and the web

### A program is a list of instructions

A computer does nothing by itself. A **program** is a list of instructions that tells it exactly what to do, step by step, written in a **programming language** that both humans and the computer can read. FreshNest is written in two languages that are almost the same: **JavaScript** and **TypeScript** (TypeScript is JavaScript with extra labels; Part 4).

The text of a program is called **source code** (or just **code**). Code lives in normal text files, such as `units.ts`. A file is **run** (executed) by another program that understands the language: **Node.js** runs JavaScript on a computer, and **Chrome** runs JavaScript inside a web page.

> [!BN]
> Computer নিজে থেকে কিছুই করে না। **Program** হলো ধাপে ধাপে লেখা নির্দেশের একটা তালিকা, যা computer-কে বলে ঠিক কী করতে হবে। এই নির্দেশগুলো লেখা হয় একটা **programming language**-এ। FreshNest লেখা হয়েছে **JavaScript** আর **TypeScript**-এ (TypeScript হলো label লাগানো JavaScript)। লেখা নির্দেশগুলোকে বলে **source code** বা **code**। Code থাকে সাধারণ text file-এ। Node.js computer-এ JavaScript চালায়, আর Chrome web page-এর ভেতরে JavaScript চালায়।

### Client and server

When you open a website, two computers work together:

- The **client** is the computer (or phone) in front of the user. On it, the **browser** (Chrome, Firefox, Safari) shows the pages.
- The **server** is a computer somewhere on the internet that waits for questions and sends answers. It never sleeps; it serves many clients at the same time.

The client sends a **request** ("give me the list of listings"), and the server sends back a **response** ("here are 12 listings"). Everything on the web is requests and responses. Part 5 explains them in detail.

```text
 Client (browser)                    Server
 +----------------+   request -->   +------------------+
 |  the page      |                 |  the program     |
 |  you see       |   <-- response  |  that answers    |
 +----------------+                 +------------------+
```

> [!BN]
> কোনো website খুললে দুটো computer একসাথে কাজ করে। **Client** হলো ব্যবহারকারীর সামনের computer বা phone, যেখানে **browser** page দেখায়। **Server** হলো internet-এর কোথাও থাকা একটা computer, যেটা প্রশ্নের জন্য অপেক্ষা করে আর উত্তর পাঠায়। Client একটা **request** পাঠায় ("listing-গুলো দাও"), server একটা **response** ফেরত দেয় ("এই নাও ১২টা listing")। Web-এর সব কিছুই আসলে request আর response।

### Frontend, backend and database

A web application is usually split into three parts. FreshNest has exactly these three:

| Part | What it does | In FreshNest | Folder |
|---|---|---|---|
| **Frontend** | The pages the user sees and clicks. Runs in the browser. | Next.js + React | `frontend/` |
| **Backend** | The server program. Checks every request, applies the business rules (who may bid, what the minimum bid is), and talks to the database. | Node.js + Express | `backend/` |
| **Database** | Stores all data permanently: users, listings, bids, deals. | PostgreSQL, used through Prisma | `backend/prisma/` |

The frontend never talks to the database directly. It always asks the backend, and the backend decides whether the user is allowed to do it. This is the most important safety rule of every web application: **never trust the browser**, because a user can change anything that runs in their own browser.

> [!BN]
> একটা web application সাধারণত তিন ভাগে ভাগ করা থাকে। **Frontend** হলো যে page-গুলো ব্যবহারকারী দেখে আর click করে; এটা browser-এ চলে (FreshNest-এ Next.js + React, `frontend/` folder)। **Backend** হলো server program; এটা প্রতিটা request যাচাই করে, ব্যবসার নিয়ম প্রয়োগ করে, আর database-এর সাথে কথা বলে (Node.js + Express, `backend/` folder)। **Database** সব data স্থায়ীভাবে রাখে (PostgreSQL)। Frontend কখনো সরাসরি database-এ যায় না, সবসময় backend-কে জিজ্ঞেস করে। কারণ browser-এ চলা জিনিস ব্যবহারকারী বদলে ফেলতে পারে, তাই browser-কে কখনো বিশ্বাস করা যায় না।

> [!KEY]
> Browser (frontend) → asks → server (backend) → reads and writes → database. The answer goes back the same way.

### URLs: the address of everything

A **URL** is the address of a page or of a piece of data. Take this one:

```text
https://freshnest-bd.vercel.app/dealer/market?l=abc123
|___|   |_____________________||____________| |______|
protocol        domain            path         query
```

- **Protocol**: `https` means the connection is encrypted (nobody in between can read it).
- **Domain**: the name of the server computer.
- **Path**: which page or which data on that server.
- **Query** (after `?`): extra settings, written as `name=value` pairs joined by `&`. Here `l=abc123` tells the Marketplace page which listing to open.

On your own computer, the domain is **localhost** ("this computer"), and a **port** number tells which program should answer: FreshNest's website runs on `http://localhost:3000` and its server on `http://localhost:4000`.

> [!BN]
> **URL** হলো কোনো page বা data-র ঠিকানা। `https` মানে সংযোগটা encrypted, মাঝখানে কেউ পড়তে পারবে না। **Domain** হলো server computer-এর নাম। **Path** বলে server-এর কোন page বা কোন data। **Query** (`?`-এর পরে) হলো বাড়তি setting, `name=value` আকারে লেখা। নিজের computer-এ domain হয় **localhost** ("এই computer"), আর **port** নম্বর বলে কোন program উত্তর দেবে: FreshNest-এর website চলে port 3000-এ, server চলে port 4000-এ।

### Where FreshNest runs

FreshNest runs in two places:

- **On your laptop** (development): you type `npm run dev`, and the website, the server and the local PostgreSQL database all run on your computer. Only you can open it.
- **On the internet** (production): the website is on **Vercel** (`freshnest-bd.vercel.app`), the server on **Render**, and the database on **Neon**. Anyone can open it.

The code is the same in both places. Only the **settings** (which database, which secret keys) are different. Settings come from `.env` files, explained in the next chapter.

> [!BN]
> FreshNest দুই জায়গায় চলে। **নিজের laptop-এ** (development): `npm run dev` লিখলে website, server আর database সব তোমার computer-এ চলে, শুধু তুমিই দেখতে পারো। **Internet-এ** (production): website Vercel-এ, server Render-এ, database Neon-এ, তাই যে কেউ খুলতে পারে। দুই জায়গায় code একই, শুধু setting আলাদা (কোন database, কোন secret key)।

> [!WORDS]
> **client**: the user's browser. **server**: the program that answers. **request / response**: question and answer between them. **frontend / backend**: the browser part / the server part. **database**: permanent storage. **URL**: an address. **localhost**: this computer. **port**: a number that picks the program on a computer. **development / production**: on your laptop / live on the internet.

## Files, folders and your tools

### Files, folders and paths

Code is kept in **files**, and files are kept in **folders** (also called **directories**). A **path** is the way to a file through its folders. In this book and in the code guide paths are written with forward slashes, like `frontend/src/lib/units.ts`. That means: open folder `frontend`, then `src`, then `lib`, and there is the file `units.ts`.

- An **absolute path** starts from the top of the disk: `C:\Users\User\freshnest\frontend\src\lib\units.ts` (Windows writes `\`, but code and tools accept `/`).
- A **relative path** starts from where you are now. Inside code you see `./` ("this folder") and `../` ("one folder up"): `../lib/db.js` means "go one folder up, then into `lib`".

The **file extension** (the end of the name) says what is inside: `.ts` TypeScript, `.tsx` TypeScript with page parts (React), `.css` styles, `.json` data, `.md` text notes (Markdown), `.prisma` the database design.

> [!BN]
> Code থাকে **file**-এ, আর file থাকে **folder**-এ। **Path** হলো folder-এর ভেতর দিয়ে একটা file-এর পথ: `frontend/src/lib/units.ts` মানে `frontend` খোলো, তারপর `src`, তারপর `lib`, সেখানে `units.ts`। **Absolute path** disk-এর একদম উপর থেকে শুরু হয়; **relative path** তুমি এখন যেখানে আছো সেখান থেকে শুরু হয়। Code-এ `./` মানে "এই folder", `../` মানে "এক folder উপরে"। File-এর শেষের অংশ (**extension**) বলে ভেতরে কী আছে: `.ts` TypeScript, `.tsx` React page-এর অংশ, `.css` style, `.json` data।

### VS Code: where you read and write code

**VS Code** (Visual Studio Code) is the editor used for FreshNest. Useful keys:

| Key | What it does |
|---|---|
| `Ctrl + P` | Open a file by typing part of its name (type `units.ts`) |
| `Ctrl + G` | Go to a line number (the code guide gives real line numbers) |
| `Ctrl + F` / `Ctrl + Shift + F` | Find in this file / find in the whole project |
| `F12` on a word | Jump to where that function or type is made (its **definition**) |
| Mouse over a word | Shows its type and comment |
| `` Ctrl + ` `` | Open the terminal inside VS Code |

> [!BN]
> FreshNest-এর code লেখা ও পড়া হয় **VS Code** editor-এ। `Ctrl + P` চেপে file-এর নামের অংশ লিখলে file খোলে; `Ctrl + G` দিয়ে নির্দিষ্ট line number-এ যাওয়া যায় (code guide-এ আসল line number দেওয়া আছে)। `Ctrl + Shift + F` দিয়ে পুরো project-এ খোঁজা যায়। কোনো শব্দের উপর `F12` চাপলে যেখানে সেটা বানানো হয়েছে সেখানে চলে যায়। কোনো শব্দের উপর mouse রাখলে তার type আর comment দেখায়।

### The terminal

The **terminal** (also called the command line or shell) is a window where you type commands instead of clicking. On Windows it is PowerShell; in VS Code press `` Ctrl + ` ``. A few commands you will use:

```bash
cd freshnest          # change directory: go into the folder "freshnest"
ls                    # list the files in this folder
npm run dev           # start the FreshNest website and server
node test.js          # run a JavaScript file
```

The text after `#` is a **comment**: a note for humans that the computer ignores. Every language has comments; in JavaScript they start with `//` or sit between `/*` and `*/`.

To stop a running program (such as `npm run dev`), click in the terminal and press `Ctrl + C`.

> [!BN]
> **Terminal** হলো এমন একটা window যেখানে click না করে command লিখে কাজ করা হয় (Windows-এ PowerShell; VS Code-এ `` Ctrl + ` `` চাপো)। `cd` দিয়ে folder বদলানো হয়, `ls` দিয়ে file-এর তালিকা দেখা যায়, `npm run dev` দিয়ে FreshNest চালু হয়। `#`-এর পরের লেখা **comment**: মানুষের জন্য নোট, computer এটা উপেক্ষা করে। চলমান program থামাতে `Ctrl + C` চাপো।

### Node.js, npm and packages

**Node.js** is the program that runs JavaScript outside a browser. The FreshNest server is a Node.js program.

Nobody writes everything from zero. Developers share ready-made code as **packages** (also called **libraries**): Express (a web server), Prisma (database access), React (pages), bcrypt (password hashing). **npm** (Node Package Manager) downloads packages and runs scripts.

Each project has a **package.json** file. It lists the packages the project needs (**dependencies**) and short names for long commands (**scripts**):

@code backend/package.json 6-7,12-19,24-38 | "scripts"

When you type `npm run dev` in the `backend` folder, npm looks up `"dev"` in this list and runs `tsx watch src/index.ts`: start the server from the file `src/index.ts`, and restart it by itself whenever a file changes. The `"dependencies"` list names every package the server uses, with its version (`express` 5, `zod` 4, `bcryptjs` for passwords, `socket.io` for live updates). `npm install` downloads every package listed in `package.json` into a folder called **node_modules**. That folder is huge and is never edited by hand or saved in git: anyone can make it again with `npm install`.

> [!BN]
> **Node.js** হলো browser-এর বাইরে JavaScript চালানোর program; FreshNest-এর server একটা Node.js program। কেউ সব কিছু শূন্য থেকে লেখে না: অন্যদের বানানো তৈরি code **package** (বা **library**) হিসেবে পাওয়া যায়, যেমন Express, Prisma, React। **npm** package download করে আর script চালায়। প্রতিটা project-এ একটা **package.json** থাকে, যেখানে দরকারি package-এর তালিকা (**dependencies**) আর লম্বা command-এর ছোট নাম (**scripts**) লেখা থাকে। `npm install` সব package **node_modules** folder-এ নামিয়ে আনে; এই folder হাতে বদলানো হয় না, git-এও রাখা হয় না।

### Settings and secrets: .env files

Some values must not be written in the code: the database password, the secret key that signs login tokens, the SMS API key. They are different on your laptop and online, and they must stay secret. They live in a **.env** file, one `NAME=value` per line, and the code reads them through `process.env.NAME` (Part 6).

```bash
DATABASE_URL="postgresql://freshnest:freshnest@localhost:5432/freshnest"
JWT_SECRET="a long random text"
```

`.env` files are listed in **.gitignore**, so git never uploads them to GitHub. Online, the same names are typed into the Render and Vercel dashboards instead.

> [!BN]
> কিছু মান code-এ লেখা যায় না: database-এর password, login token sign করার secret key, SMS API key। এগুলো laptop-এ আর online-এ আলাদা, আর গোপন রাখতে হয়। এগুলো থাকে **.env** file-এ, প্রতি লাইনে `NAME=value`, আর code এগুলো পড়ে `process.env.NAME` দিয়ে। `.env` file **.gitignore**-এ থাকে, তাই git কখনো এগুলো GitHub-এ পাঠায় না।

> [!MISTAKE]
> Never paste a real secret (API key, password) into code, a screenshot, a chat or a report. If it was uploaded once, change the key, because the old one must be treated as public.

> [!WORDS]
> **path**: the way to a file. **extension**: `.ts`, `.css` … at the end of a file name. **terminal**: a window for typed commands. **comment**: a note the computer ignores. **Node.js**: runs JavaScript outside the browser. **package / library**: ready-made code from others. **npm**: downloads packages, runs scripts. **package.json**: the project's package list and scripts. **node_modules**: the downloaded packages. **.env**: settings and secrets, never uploaded.

### Check yourself

Q: What is the difference between the frontend and the backend?

A: The frontend is the pages that run in the user's browser; the backend is the server program that checks every request, applies the rules and talks to the database.

Q: Why does the frontend never talk to the database directly?

A: Because the user controls their own browser and can change anything there. Only the server can be trusted to check who is allowed to do what.

Q: In `https://freshnest-bd.vercel.app/dealer/market?l=abc123`, what is the path and what is the query?

A: The path is `/dealer/market` (the Marketplace page); the query is `l=abc123` (open the listing with id `abc123`).

Q: Why is the `.env` file not saved in git?

A: It holds secrets (database password, signing key, API keys) and settings that differ between the laptop and the live site.
