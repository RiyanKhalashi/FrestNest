# Before the code

This book teaches the things you need to know **before** you read "How the FreshNest code works" (the code guide). It starts from zero. Each idea is explained in simple English first, and then again in Bangla in an orange box, so you can check that you understood it.

## How to use this book

### Who this book is for

This book is for you if you opened the code guide and felt that the code used words you never learned: *function*, *array*, *promise*, *component*, *middleware*, *query*. You do not need any programming knowledge to start here. Read it in order: every chapter uses only words from the chapters before it.

> [!BN]
> এই বইটা তোমার জন্য, যদি code guide পড়তে গিয়ে মনে হয় যে function, array, promise, component, middleware এই শব্দগুলো আগে কখনো শেখা হয়নি। এখানে একদম শূন্য থেকে শুরু। শুধু ক্রমানুসারে পড়ো, কারণ প্রতিটা chapter শুধু আগের chapter-এর শব্দগুলোই ব্যবহার করে।

### How every idea is explained

Learning code is easier when a new idea is tied to something you already know. So most chapters follow the same steps:

@flow Story scene -> In one line -> Everyday comparison -> The idea -> In Bangla -> Small example -> Real FreshNest code -> Guess / Try -> Say it to a friend

1. **A story scene.** Something happens to the people of our story (next section). Then we ask: *what did the code do just now?*
2. **In one line.** The whole chapter in one sentence, so you know where you are going.
3. **Think of it like this.** The idea compared with something from daily life: a tea stall, a tailor's receipt, a haat, a bKash transfer.
4. **The idea in simple English**, and then **the same idea in Bangla** (the orange box). Code words stay in English, because you will see them in English in the code.
5. **A small example**, as easy as possible, and then **the same idea in the real FreshNest code**, with the real file name and line numbers.
6. **Guess first, then check**, **Try it yourself** and **step-by-step tables** that show how values change, line by line.
7. **Say it to a friend.** A short explanation you can say out loud. If you can say it, you understand it (and it is good practice for the viva).

> [!BN]
> নতুন ধারণা আগে থেকে জানা কোনো জিনিসের সাথে মিলিয়ে নিলে সহজে বোঝা যায়। তাই প্রতিটা chapter একই ধাপে চলে: গল্পের একটা দৃশ্য → এক কথায় পুরো chapter → দৈনন্দিন জীবনের একটা তুলনা (চায়ের দোকান, দর্জির রসিদ, হাট, bKash) → সহজ English-এ ধারণা → কমলা box-এ বাংলায় → ছোট উদাহরণ → FreshNest-এর আসল code → আগে অনুমান করো, তারপর মিলিয়ে দেখো → বন্ধুকে বুঝিয়ে বলো। নিজের মুখে বুঝিয়ে বলতে পারলে বুঝবে যে সত্যিই বুঝেছ (viva-র জন্যও এটা ভালো অনুশীলন)।

### The people in our story

The whole book follows one story. These people are the demo accounts of FreshNest, so you can log in as each of them and see their screens:

| Person | Role | Where | Phone (demo login) |
|---|---|---|---|
| **Karim Uddin** | farmer | Shakharia village, Bogura Sadar | `01712345678` |
| **Hasan Ali** (Hasan Traders) | dealer (buyer) | Bogura Sadar | `01811000001` |
| **Rubel Hossain** (Joypurhat Fresh) | dealer, Hasan's competitor | Joypurhat Sadar | `01811000002` |
| **Rafiq Islam** (Bogura Logistics) | transport provider (truck owner) | Bogura Sadar | `01911000001` |
| **Nusrat Jahan** | admin (Super Admin) | Bogura Sadar | `01700000001` |

> [!STORY]
> Karim has just harvested **30 mon of potatoes**. In the old days he would carry them to the haat, and a middleman would set the price. This time he opens FreshNest on his phone and creates a listing: *Potato, 30 mon, bidding for 24 hours*. In Bogura, Hasan sees the listing and bids ৳26.50 per kg. In Joypurhat, Rubel bids ৳27. Hasan bids ৳27.50 and wins. Rafiq's truck carries the potatoes to Hasan's warehouse, and Nusrat, the admin, makes sure everyone plays fair.
>
> Every chapter of this book stops somewhere in this story and asks: what did the code do just now?
>
> করিম মাত্র **৩০ মন আলু** তুলেছেন। আগে হলে হাটে নিয়ে যেতেন, আর দালাল দাম ঠিক করত। এবার তিনি phone-এ FreshNest খুলে একটা listing দিলেন: *আলু, ৩০ মন, ২৪ ঘণ্টার নিলাম (bidding)*। বগুড়া থেকে হাসান ৳২৬.৫০ bid দিলেন, জয়পুরহাট থেকে রুবেল দিলেন ৳২৭, হাসান আবার ৳২৭.৫০ দিয়ে জিতলেন। রফিকের truck আলু পৌঁছে দিল, আর admin নুসরাত দেখলেন সব ঠিকঠাক হচ্ছে কিনা। এই বইয়ের প্রতিটা chapter গল্পের কোথাও থেমে জিজ্ঞেস করে: এই মুহূর্তে code কী করল?

@flow Karim lists 30 mon -> Hasan and Rubel bid -> Hasan wins (deal) -> Rafiq carries -> codes at pickup and delivery -> everyone rates

### The coloured boxes

> [!KEY]
> The one idea you must remember from a section.

> [!WORDS]
> New words, each with a one-line meaning. Learn these; the code guide uses them without explaining them again.

> [!MISTAKE]
> A mistake beginners often make, and how to avoid it.

> [!TRY]
> A small thing to type and run on your own computer. Doing it once teaches more than reading it three times.

And the teaching boxes:

> [!SHORT]
> The whole chapter in one sentence, at the start of a chapter.

> [!STORY]
> A scene from the story of Karim, Hasan, Rubel, Rafiq and Nusrat, in English and Bangla.

> [!LIKE]
> The idea compared with something from everyday life.

> [!GUESS]
> A question to answer in your head before reading on. The answer is in brackets after it.

> [!TRICK]
> A short trick to remember something.

> [!FRIEND]
> The chapter explained in a few sentences you can say aloud, in English and Bangla.

### How to study with this book

- **One chapter a day**, about 20–30 minutes. Short daily study is remembered far better than one long night.
- **Read the story box first**, then the "in one line" box. Now you know what the chapter is for.
- **Cover the answers.** In "Guess first" boxes and "Check yourself" questions, answer in your head (or on paper) *before* you read the answer. Trying to remember is what makes memory strong.
- **Type the small examples yourself** in the browser console. Do not copy-paste; typing makes you notice every sign.
- **Say it to a friend** (or to yourself, aloud) at the end of each chapter. If you get stuck, read that section again.
- **Come back after a few days** to the "Words to remember" boxes of earlier chapters. Repeating after a gap moves things into long-term memory.

> [!BN]
> প্রতিদিন একটা chapter, ২০–৩০ মিনিট: এক রাতে অনেক পড়ার চেয়ে প্রতিদিন অল্প পড়া অনেক বেশি মনে থাকে। আগে গল্পের box আর "এক কথায়" box পড়ো। "আগে অনুমান করো" আর "Check yourself" প্রশ্নে উত্তর ঢেকে রেখে আগে নিজে ভাবো: মনে করার চেষ্টাটাই স্মৃতিকে শক্ত করে। ছোট উদাহরণগুলো copy না করে নিজে টাইপ করো। Chapter শেষে কাউকে (বা নিজেকে জোরে) বুঝিয়ে বলো। কয়েক দিন পর আগের chapter-গুলোর "Words to remember" আবার দেখো।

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

> [!SHORT]
> A website is two computers talking: the user's phone or laptop asks, a server answers, and the server keeps everything in a database.

> [!STORY]
> In Shakharia village, Karim taps the FreshNest icon on his phone. A second later he sees his listings. Where did that list come from? Not from his phone: his phone only *asked*. A computer far away (the server) read his listings from its records (the database) and *sent* them back. This chapter is about those three: the asker, the answerer and the records.
>
> শাখারিয়া গ্রামে করিম phone-এ FreshNest খুললেন, এক সেকেন্ডে নিজের listing-গুলো দেখলেন। তালিকাটা এল কোথা থেকে? Phone থেকে নয়, phone শুধু *জিজ্ঞেস* করেছে। দূরের একটা computer (server) তার খাতা (database) থেকে listing পড়ে *পাঠিয়ে* দিয়েছে। এই chapter এই তিনজনকে নিয়ে: যে জিজ্ঞেস করে, যে উত্তর দেয়, আর খাতা।

### A program is a list of instructions

> [!LIKE]
> A program is like a **recipe for khichuri** written for a new cook who knows nothing: "Wash 2 cups of rice. Add 1 cup of dal. Add 6 cups of water. Boil for 20 minutes." The cook follows each line exactly, in order, and never guesses. A computer is that cook: very fast, very obedient, and with no common sense. If the recipe says "add 60 cups of water", it will.
>
> Program হলো একদম নতুন রাঁধুনির জন্য লেখা **খিচুড়ির রেসিপি**: "২ কাপ চাল ধোও, ১ কাপ ডাল দাও, ৬ কাপ পানি দাও, ২০ মিনিট সেদ্ধ করো।" রাঁধুনি প্রতিটা লাইন হুবহু ক্রমানুসারে মানে, নিজে কিছু আন্দাজ করে না। Computer ঠিক এই রাঁধুনি: খুব দ্রুত, খুব বাধ্য, কিন্তু কোনো কাণ্ডজ্ঞান নেই। রেসিপিতে "৬০ কাপ পানি" লিখলে সে তাই দেবে।

A computer does nothing by itself. A **program** is a list of instructions that tells it exactly what to do, step by step, written in a **programming language** that both humans and the computer can read. FreshNest is written in two languages that are almost the same: **JavaScript** and **TypeScript** (TypeScript is JavaScript with extra labels; Part 4).

The text of a program is called **source code** (or just **code**). Code lives in normal text files, such as `units.ts`. A file is **run** (executed) by another program that understands the language: **Node.js** runs JavaScript on a computer, and **Chrome** runs JavaScript inside a web page.

> [!BN]
> Computer নিজে থেকে কিছুই করে না। **Program** হলো ধাপে ধাপে লেখা নির্দেশের একটা তালিকা, যা computer-কে বলে ঠিক কী করতে হবে। এই নির্দেশগুলো লেখা হয় একটা **programming language**-এ। FreshNest লেখা হয়েছে **JavaScript** আর **TypeScript**-এ (TypeScript হলো label লাগানো JavaScript)। লেখা নির্দেশগুলোকে বলে **source code** বা **code**। Code থাকে সাধারণ text file-এ। Node.js computer-এ JavaScript চালায়, আর Chrome web page-এর ভেতরে JavaScript চালায়।

### Client and server

> [!LIKE]
> Think of a **restaurant**. You (the **client**) sit at a table and give your order to the waiter. The **kitchen** (the **server**) cooks it and sends the plate back. The **store room** (the **database**) holds the rice, fish and vegetables. You never walk into the kitchen or the store room yourself; you only order and receive. A website works exactly like this, many times a second.
>
> একটা **রেস্টুরেন্ট** ভাবো। তুমি (**client**) টেবিলে বসে waiter-কে order দাও; **রান্নাঘর** (**server**) রান্না করে plate পাঠায়; **ভাঁড়ার ঘর** (**database**)-এ চাল, মাছ, সবজি রাখা থাকে। তুমি নিজে কখনো রান্নাঘরে বা ভাঁড়ারে ঢোকো না, শুধু order দাও আর খাবার পাও। Website ঠিক এভাবেই কাজ করে, প্রতি সেকেন্ডে অনেকবার।

@flow You at the table = client (browser) -> order = request -> kitchen = server -> store room = database -> plate = response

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

> [!LIKE]
> In a **shop**, the counter with the goods on display is the **frontend**: what customers see and touch. The shopkeeper behind the counter is the **backend**: he checks the money, applies the shop's rules ("no credit to strangers") and fetches goods. The locked godown at the back and the shop's khata are the **database**. A customer may point at anything, but only the shopkeeper opens the godown.
>
> একটা **দোকানে** সাজানো জিনিসসহ counter হলো **frontend**: ক্রেতা যা দেখে আর ছোঁয়। Counter-এর পেছনের দোকানদার হলো **backend**: টাকা মিলিয়ে দেখে, দোকানের নিয়ম মানে ("অচেনা লোককে বাকি নয়") আর জিনিস এনে দেয়। পেছনের তালাবন্ধ গুদাম আর দোকানের খাতা হলো **database**। ক্রেতা যেকোনো জিনিস দেখাতে পারে, কিন্তু গুদাম খোলে শুধু দোকানদার।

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

> [!LIKE]
> A URL is like the **address on an envelope**: *Bogura → Sadar → Shakharia → Karim's house → please give this to the eldest son*. The domain is the town and the house, the path is the room inside the house, and the query is the little note "please give this to…". A **port** is like a **counter number at a bank**: same building, but counter 3000 serves the website and counter 4000 serves the server.
>
> URL হলো **খামের উপরের ঠিকানার** মতো: *বগুড়া → সদর → শাখারিয়া → করিমের বাড়ি → বড় ছেলেকে দেবেন*। Domain হলো শহর আর বাড়ি, path বাড়ির ভেতরের ঘর, আর query হলো ছোট্ট নোট "অমুককে দেবেন"। **Port** হলো **ব্যাংকের counter নম্বরের** মতো: একই ভবন, কিন্তু ৩০০০ নম্বর counter website দেখে, ৪০০০ নম্বর counter server।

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

> [!GUESS]
> Karim's phone shows his listings. Where are they **stored**: on his phone, on the website, or in the database? *(Answer: in the database. The phone only shows a copy that the server sent. That is why Karim sees the same listings on any phone he logs in with.)*

## Files, folders and your tools

> [!SHORT]
> Code lives in files and folders; you read it in VS Code, run it from the terminal, and npm brings in ready-made code from others.

> [!STORY]
> You copy the FreshNest project to your laptop and open it in VS Code. On the left you see folders: `backend`, `frontend`, `docs`. Inside them, hundreds of files. Where do you even start? This chapter gives you the map: how files and folders are named, how to find a file in two seconds, and how to start the whole app with one command.
>
> FreshNest project laptop-এ নিয়ে VS Code-এ খুললে বাম দিকে দেখবে `backend`, `frontend`, `docs` folder, ভেতরে শত শত file। কোথা থেকে শুরু করবে? এই chapter সেই মানচিত্র দেয়: file আর folder-এর নাম কীভাবে পড়তে হয়, দুই সেকেন্ডে কীভাবে একটা file খুঁজে পাবে, আর এক command-এ পুরো app কীভাবে চালু করবে।

### Files, folders and paths

> [!LIKE]
> A path is like telling someone where a paper is kept: *"the almirah in the bedroom → the second drawer → the blue file → the land paper"*. In code that becomes `bedroom/almirah/drawer-2/blue-file/land-paper.pdf`. Each `/` means "go inside".
>
> Path হলো কাগজটা কোথায় রাখা তা বলে দেওয়ার মতো: *"শোবার ঘরের আলমারি → দ্বিতীয় ড্রয়ার → নীল ফাইল → জমির কাগজ"*। Code-এ এটা হয় `bedroom/almirah/drawer-2/blue-file/land-paper.pdf`। প্রতিটা `/` মানে "ভেতরে যাও"।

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

> [!LIKE]
> Clicking is like pointing at things in a shop; the terminal is like **telling the shopkeeper exactly what you want in words**: "give me 2 kg of rice". It feels harder at first, but it is faster and exact, and many developer tools only understand words.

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

> [!LIKE]
> Cooking a big dinner, you do not grow your own spices and grind your own flour: you **buy ready-made packets**. Packages are those packets of code. `package.json` is the **shopping list**, `npm install` is **going to the shop with the list**, and `node_modules` is the **full shopping bag** (big, and you can always buy it again with the same list, so it is never saved in git).
>
> বড় দাওয়াতের রান্নায় কেউ নিজে মশলা চাষ করে না বা আটা ভাঙায় না, **তৈরি প্যাকেট কেনে**। Package হলো code-এর সেই প্যাকেট। `package.json` হলো **বাজারের ফর্দ**, `npm install` হলো **ফর্দ নিয়ে বাজারে যাওয়া**, আর `node_modules` হলো **ভরা বাজারের ব্যাগ** (অনেক বড়, আর একই ফর্দ দিয়ে আবার কেনা যায়, তাই git-এ রাখা হয় না)।

**Node.js** is the program that runs JavaScript outside a browser. The FreshNest server is a Node.js program.

Nobody writes everything from zero. Developers share ready-made code as **packages** (also called **libraries**): Express (a web server), Prisma (database access), React (pages), bcrypt (password hashing). **npm** (Node Package Manager) downloads packages and runs scripts.

Each project has a **package.json** file. It lists the packages the project needs (**dependencies**) and short names for long commands (**scripts**):

@code backend/package.json 6-7,12-19,24-38 | "scripts"

When you type `npm run dev` in the `backend` folder, npm looks up `"dev"` in this list and runs `tsx watch src/index.ts`: start the server from the file `src/index.ts`, and restart it by itself whenever a file changes. The `"dependencies"` list names every package the server uses, with its version (`express` 5, `zod` 4, `bcryptjs` for passwords, `socket.io` for live updates). `npm install` downloads every package listed in `package.json` into a folder called **node_modules**. That folder is huge and is never edited by hand or saved in git: anyone can make it again with `npm install`.

> [!BN]
> **Node.js** হলো browser-এর বাইরে JavaScript চালানোর program; FreshNest-এর server একটা Node.js program। কেউ সব কিছু শূন্য থেকে লেখে না: অন্যদের বানানো তৈরি code **package** (বা **library**) হিসেবে পাওয়া যায়, যেমন Express, Prisma, React। **npm** package download করে আর script চালায়। প্রতিটা project-এ একটা **package.json** থাকে, যেখানে দরকারি package-এর তালিকা (**dependencies**) আর লম্বা command-এর ছোট নাম (**scripts**) লেখা থাকে। `npm install` সব package **node_modules** folder-এ নামিয়ে আনে; এই folder হাতে বদলানো হয় না, git-এও রাখা হয় না।

### Settings and secrets: .env files

> [!LIKE]
> The shop's **signboard** (the code) is seen by everyone. The **key of the cash box** (a secret) stays in the shopkeeper's pocket, never painted on the signboard. A `.env` file is that pocket.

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

> [!FRIEND]
> "When Karim opens FreshNest, his phone's browser is the client. It sends a request to the server, which is a program on another computer. The server reads his data from the database and sends a response back. The website part is called the frontend, the server part the backend. Secrets like passwords live in a `.env` file, not in the code."
>
> "করিম FreshNest খুললে তার phone-এর browser হলো client। সেটা server-এ request পাঠায়; server হলো অন্য computer-এ চলা একটা program। Server database থেকে তার data পড়ে response পাঠায়। Website-এর অংশকে বলে frontend, server-এর অংশকে backend। Password-এর মতো গোপন জিনিস থাকে `.env` file-এ, code-এ নয়।"

### Check yourself

Q: What is the difference between the frontend and the backend?

A: The frontend is the pages that run in the user's browser; the backend is the server program that checks every request, applies the rules and talks to the database.

Q: Why does the frontend never talk to the database directly?

A: Because the user controls their own browser and can change anything there. Only the server can be trusted to check who is allowed to do what.

Q: In `https://freshnest-bd.vercel.app/dealer/market?l=abc123`, what is the path and what is the query?

A: The path is `/dealer/market` (the Marketplace page); the query is `l=abc123` (open the listing with id `abc123`).

Q: Why is the `.env` file not saved in git?

A: It holds secrets (database password, signing key, API keys) and settings that differ between the laptop and the live site.
