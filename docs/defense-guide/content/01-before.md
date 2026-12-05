# Before the code {#p1}

This part starts from zero: what a program, a website, a server and a database are, and the tools you will use (files, folders, the terminal, npm). After each idea you see it in FreshNest: what happens when someone opens the site, which technology does which job, and how the project's folders are arranged.

এই part একদম শূন্য থেকে শুরু: program, website, server আর database কী, আর কোন কোন tool ব্যবহার করবে। প্রতিটা ধারণার পরেই দেখবে FreshNest-এ সেটা কোথায় আর কীভাবে আছে।

## How to use this book {#b1}

### Who this book is for

This book explains how FreshNest is built, and it starts from zero. You do not need any programming knowledge: every chapter uses only words from the chapters before it. It has two kinds of chapters, mixed together in the order you need them:

- **Idea chapters** teach one building block (a function, an HTTP request, a database table, a React component) with a story, an everyday comparison, a small example and a Bangla explanation.
- **FreshNest chapters** then show where and how the real project uses those ideas: the real files with their real line numbers, screenshots, the reasons behind each design, and what to say at the defense.

So you never meet a word in the code that you have not learned, and you never learn an idea without seeing it at work in FreshNest.

> [!BN]
> এই বই শূন্য থেকে শুরু করে দেখায় FreshNest কীভাবে বানানো। Programming না জানলেও চলবে: প্রতিটা chapter শুধু আগের chapter-এর শব্দগুলোই ব্যবহার করে। বইয়ে দুই রকম chapter পাশাপাশি সাজানো: **ধারণার chapter** (গল্প, দৈনন্দিন তুলনা, ছোট উদাহরণ আর বাংলা ব্যাখ্যা দিয়ে একটা জিনিস শেখায়), আর ঠিক তার পরেই **FreshNest chapter** (আসল file, আসল line number আর screenshot দিয়ে দেখায় সেই ধারণা project-এ কোথায় আর কীভাবে কাজ করছে)। তাই যা পড়বে, সাথে সাথেই দেখবে সেটা কোথায় implement হয়েছে।

### How the two kinds of chapters are linked

@flow Idea chapter -> "Where FreshNest does this" box -> FreshNest chapter -> "You already know" box points back

- Every **idea chapter** ends with a **Where FreshNest does this** box: the chapters where the idea is used in the real code, with their numbers.
- Every **FreshNest chapter** starts with a **You already know** box (the idea chapters it builds on) and a Bangla box that says, in two or three sentences, what the chapter shows.
- All chapter numbers in the text are links: in the PDF, click one to jump there. If a word in a FreshNest chapter feels strange, follow the link back to its idea chapter, read the story and the comparison again, and come back.

> [!BN]
> প্রতিটা ধারণার chapter শেষ হয় **"Where FreshNest does this"** box দিয়ে: কোন কোন chapter-এ এই ধারণা আসল code-এ ব্যবহার হয়েছে। আর প্রতিটা FreshNest chapter শুরু হয় **"You already know"** box দিয়ে (কোন ধারণাগুলোর উপর এটা দাঁড়িয়ে), সাথে একটা বাংলা box যা দুই-তিন বাক্যে বলে এই chapter-এ কী দেখবে। লেখার ভেতরের chapter নম্বরগুলো link: PDF-এ click করলে সেখানে চলে যাবে। কোনো শব্দ অচেনা লাগলে link ধরে পেছনের ধারণার chapter-এ যাও, তারপর ফিরে এসো।

### How every idea is explained

Learning code is easier when a new idea is tied to something you already know. So most idea chapters follow the same steps:

@flow Story scene -> In one line -> Everyday comparison -> The idea -> In Bangla -> Small example -> Real FreshNest code -> Guess / Try -> Say it to a friend

1. **A story scene.** Something happens to the people of our story (next section). Then we ask: *what did the code do just now?*
2. **In one line.** The whole chapter in one sentence, so you know where you are going.
3. **Think of it like this.** The idea compared with something from daily life: a tea stall, a tailor's receipt, a haat, a bKash transfer.
4. **The idea in simple English**, and then **the same idea in Bangla** (the orange box). Code words stay in English, because you will see them in English in the code.
5. **A small example**, as easy as possible, and then **the same idea in the real FreshNest code**, with the real file name and line numbers.
6. **Guess first, then check**, **Try it yourself** and **step-by-step tables** that show how values change, line by line.
7. **Say it to a friend.** A short explanation you can say out loud. If you can say it, you understand it (and it is good practice for the viva).

> [!BN]
> নতুন ধারণা আগে থেকে জানা কোনো জিনিসের সাথে মিলিয়ে নিলে সহজে বোঝা যায়। তাই প্রতিটা ধারণার chapter একই ধাপে চলে: গল্পের একটা দৃশ্য → এক কথায় পুরো chapter → দৈনন্দিন জীবনের একটা তুলনা (চায়ের দোকান, দর্জির রসিদ, হাট, bKash) → সহজ English-এ ধারণা → কমলা box-এ বাংলায় → ছোট উদাহরণ → FreshNest-এর আসল code → আগে অনুমান করো, তারপর মিলিয়ে দেখো → বন্ধুকে বুঝিয়ে বলো। নিজের মুখে বুঝিয়ে বলতে পারলে বুঝবে যে সত্যিই বুঝেছ (viva-র জন্যও এটা ভালো অনুশীলন)।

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
> Every idea chapter stops somewhere in this story and asks: what did the code do just now?
>
> করিম মাত্র **৩০ মন আলু** তুলেছেন। আগে হলে হাটে নিয়ে যেতেন, আর দালাল দাম ঠিক করত। এবার তিনি phone-এ FreshNest খুলে একটা listing দিলেন: *আলু, ৩০ মন, ২৪ ঘণ্টার নিলাম (bidding)*। বগুড়া থেকে হাসান ৳২৬.৫০ bid দিলেন, জয়পুরহাট থেকে রুবেল দিলেন ৳২৭, হাসান আবার ৳২৭.৫০ দিয়ে জিতলেন। রফিকের truck আলু পৌঁছে দিল, আর admin নুসরাত দেখলেন সব ঠিকঠাক হচ্ছে কিনা। প্রতিটা ধারণার chapter গল্পের কোথাও থেমে জিজ্ঞেস করে: এই মুহূর্তে code কী করল?

@flow Karim lists 30 mon -> Hasan and Rubel bid -> Hasan wins (deal) -> Rafiq carries -> codes at pickup and delivery -> everyone rates

### What is in each part

| Part | First the idea | Then FreshNest |
|---|---|---|
| {{p1}}. Before the code | program, client and server, files, terminal, npm, `.env` | what happens when someone opens FreshNest, its technologies, its folders |
| {{p2}}. HTML and CSS | what a page is made of and how it gets its look | FreshNest's real style files and phone layout |
| {{p3}}. JavaScript | values, functions, arrays, objects, errors, waiting for answers | small real examples in every chapter |
| {{p4}}. TypeScript | the type labels (`: string`, `interface`, `<T>`) | kg, mon and ton: a whole FreshNest file |
| {{p5}}. How the web talks | HTTP, JSON, status codes, cookies, JWT, Socket.IO | `api.ts`, how every page calls the server |
| {{p6}}. The server | Node.js, Express, routes, middleware, zod | `index.ts`, where the server starts |
| {{p7}}. The database | tables, keys, SQL, Prisma, transactions and locks | the real tables, login and roles, the business rules |
| {{p8}}. Features on the server | (uses Parts {{p5}} to {{p7}}) | listings, bidding, offers, timed jobs, transport, delivery failure, notifications, uploads, admin office, every endpoint |
| {{p9}}. The website | the DOM, React, props, state, hooks, Next.js | pages and layouts, the dashboard frame, live pages, every screen of every role, the language switch |
| {{p10}}. Putting it together | one click from the button to the database and back; reading code and errors | three whole FreshNest stories, click by click |
| {{p11}}. Quality | what tests are; git and going online | security, the real tests, hosting, the Android app, limits |
| {{p12}}. Defense | an English–Bangla word list | about 80 likely questions, a glossary, a quick-reference table |

### How to read a code block

Every code block has a dark bar on top with the **file path** on the left and the **line numbers** on the right. The grey numbers down the left side are the real line numbers in that file, so you can open the same file in VS Code and jump to the same line (press `Ctrl + G` and type the number). A `⋮` row means some lines in the middle were left out. The build script copies every code block straight from the source files, so what you read is exactly what is in `backend/` and `frontend/`.

@code backend/src/routes/meta.ts 7-10 | metaRouter.get("/locations"

The colours only help reading: **red** words are JavaScript keywords (`const`, `async`, `await`, `return`), **blue** is text in quotes (strings), **purple** is a function being called, **green** is a type or a class name, **grey italic** is a comment that the computer ignores (comments are notes for humans).

The example above is a complete server feature in 4 lines: when the browser asks for `/api/meta/locations`, the server reads all districts with their upazilas from the database, sorted by name, and sends them back. The register form uses this list for its district and upazila boxes. You do not need to understand it yet; by the end of Part {{p7}} you will be able to explain every word of it.

> [!BN]
> প্রতিটা code block-এর উপরের কালো bar-এ বাঁয়ে file-এর ঠিকানা আর ডানে line নম্বর। বাঁ পাশের ধূসর নম্বরগুলো ওই file-এর আসল line নম্বর, তাই VS Code-এ একই file খুলে `Ctrl + G` চেপে নম্বর লিখলে ঠিক সেই লাইনে যাবে। `⋮` মানে মাঝের কিছু লাইন বাদ দেওয়া। রংগুলো শুধু পড়তে সাহায্য করে: লাল keyword, নীল লেখা (string), বেগুনি function call, সবুজ type, ধূসর comment।

### The coloured boxes

> [!KEY]
> The one idea you must remember from a section.

> [!WORDS]
> New words, each with a one-line meaning. Learn these; later chapters use them without explaining them again.

> [!MISTAKE]
> A mistake beginners often make, and how to avoid it.

> [!TRY]
> A small thing to type and run on your own computer. Doing it once teaches more than reading it three times.

> [!WHY]
> Why FreshNest is built this way, and not another way. Boards love "why" questions.

> [!VIVA]
> A short way to say it out loud when the board asks. Learn these by heart in your own words.

> [!HONEST]
> Something that is planned but not built, or a limit of the project. If the board asks, say it honestly. Examiners respect a student who knows the limits of their own work.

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

> [!INAPP]
> At the end of an idea chapter: the FreshNest chapters where the idea is used.

> [!LEARNED]
> At the start of a FreshNest chapter: the idea chapters it builds on.

### How to study with this book

- **One chapter a day**, about 20–30 minutes. Short daily study is remembered far better than one long night.
- **Read the story box first**, then the "in one line" box. Now you know what the chapter is for.
- **Cover the answers.** In "Guess first" boxes and "Check yourself" questions, answer in your head (or on paper) *before* you read the answer. Trying to remember is what makes memory strong.
- **Type the small examples yourself** in the browser console. Do not copy-paste; typing makes you notice every sign.
- **Say it to a friend** (or to yourself, aloud) at the end of each chapter. If you get stuck, read that section again.
- **Come back after a few days** to the "Words to remember" boxes of earlier chapters. Repeating after a gap moves things into long-term memory.

> [!BN]
> প্রতিদিন একটা chapter, ২০–৩০ মিনিট: এক রাতে অনেক পড়ার চেয়ে প্রতিদিন অল্প পড়া অনেক বেশি মনে থাকে। আগে গল্পের box আর "এক কথায়" box পড়ো। "আগে অনুমান করো" আর "Check yourself" প্রশ্নে উত্তর ঢেকে রেখে আগে নিজে ভাবো: মনে করার চেষ্টাটাই স্মৃতিকে শক্ত করে। ছোট উদাহরণগুলো copy না করে নিজে টাইপ করো। Chapter শেষে কাউকে (বা নিজেকে জোরে) বুঝিয়ে বলো। কয়েক দিন পর আগের chapter-গুলোর "Words to remember" আবার দেখো।

### If the defense is in a week

Read the whole book in order if you have a few weeks. If the defense is close, read the FreshNest chapters first and follow their "You already know" links only when a word is unclear:

1. **Day 1:** chapters {{g2}}, {{g3}} and {{g4}} (the big picture, the technologies, the folders).
2. **Day 2:** chapters {{g5}}, {{g6}}, {{g7}} and {{g8}} (server start, database, login, business rules). These are asked most.
3. **Day 3:** chapters {{g9}} to {{g14}} (listing, bidding, offers, jobs, transport, delivery failure).
4. **Day 4:** chapters {{g22}}, {{g21}} and {{g24}} to {{g30}} (the website). Open each screen on your laptop while reading.
5. **Day 5:** chapters {{g32}} to {{g34}} (journeys). Practise drawing the bidding journey on paper.
6. **Day 6:** Part {{p11}} and chapter {{g40}} (questions). Answer each question aloud without reading.
7. **Day 7:** run the project, click through every role once, and read the quick-reference table (chapter {{g42}}).

> [!TIP]
> When the board asks "show me the code for X", use the quick-reference table in chapter {{g42}} to find the file in seconds.

> [!BN]
> হাতে কয়েক সপ্তাহ থাকলে পুরো বই ক্রমানুসারে পড়ো। Defense এক সপ্তাহের মধ্যে হলে আগে FreshNest chapter-গুলো পড়ো, আর কোনো শব্দ না বুঝলে শুধু তখন "You already know" link ধরে ধারণার chapter-এ যাও। উপরের সাত দিনের পরিকল্পনা মেনে চলো; শেষ দিনে project চালিয়ে প্রতিটা role দিয়ে একবার ঘুরে দেখো।

### Where to practise

You do not need to install anything new to practise JavaScript. Every computer with Chrome already has a JavaScript playground:

1. Open Chrome (any page, for example `about:blank`).
2. Press **F12** (or right-click → *Inspect*). The **DevTools** panel opens.
3. Click the **Console** tab.
4. Type `2 + 3` and press Enter. You see `5`.

The console runs each line of JavaScript you type and shows the answer. You can also run a file with Node.js (chapter {{b3}}): save the code as `test.js` and type `node test.js` in a terminal.

> [!BN]
> JavaScript অনুশীলন করতে নতুন কিছু install করতে হবে না। Chrome খুলে **F12** চাপো, তারপর **Console** tab-এ যাও। সেখানে `2 + 3` লিখে Enter চাপলে `5` দেখাবে। Console প্রতিটা লাইন সাথে সাথে চালিয়ে উত্তর দেখায়। চাইলে code একটা `test.js` file-এ রেখে terminal-এ `node test.js` লিখেও চালাতে পারো।

> [!TRY]
> Open the console now and type these three lines, one at a time: `10 * 4`, `"Fresh" + "Nest"`, `new Date()`. Look at each answer.

## Computers, programs and the web {#b2}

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

A computer does nothing by itself. A **program** is a list of instructions that tells it exactly what to do, step by step, written in a **programming language** that both humans and the computer can read. FreshNest is written in two languages that are almost the same: **JavaScript** and **TypeScript** (TypeScript is JavaScript with extra labels; Part {{p4}}).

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

The client sends a **request** ("give me the list of listings"), and the server sends back a **response** ("here are 12 listings"). Everything on the web is requests and responses. Part {{p5}} explains them in detail.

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

The code is the same in both places. Only the **settings** (which database, which secret keys) are different. Settings come from `.env` files, explained in chapter {{b3}}.

> [!BN]
> FreshNest দুই জায়গায় চলে। **নিজের laptop-এ** (development): `npm run dev` লিখলে website, server আর database সব তোমার computer-এ চলে, শুধু তুমিই দেখতে পারো। **Internet-এ** (production): website Vercel-এ, server Render-এ, database Neon-এ, তাই যে কেউ খুলতে পারে। দুই জায়গায় code একই, শুধু setting আলাদা (কোন database, কোন secret key)।

> [!WORDS]
> **client**: the user's browser. **server**: the program that answers. **request / response**: question and answer between them. **frontend / backend**: the browser part / the server part. **database**: permanent storage. **URL**: an address. **localhost**: this computer. **port**: a number that picks the program on a computer. **development / production**: on your laptop / live on the internet.

> [!GUESS]
> Karim's phone shows his listings. Where are they **stored**: on his phone, on the website, or in the database? *(Answer: in the database. The phone only shows a copy that the server sent. That is why Karim sees the same listings on any phone he logs in with.)*

> [!INAPP]
> Next, chapter {{g2}} follows what happens, step by step, when someone opens FreshNest and logs in, and chapter {{g3}} says which technology does which job.
>
> পরের chapter {{g2}}-এ দেখবে কেউ FreshNest খুলে login করলে ধাপে ধাপে কী ঘটে, আর chapter {{g3}}-এ কোন প্রযুক্তি কোন কাজ করে।

## What happens when someone opens FreshNest {#g2}

> [!LEARNED]
> Chapter {{b2}} (programs, client and server, requests and responses).

> [!BN]
> এই chapter-এ FreshNest-এর বড় ছবিটা দেখবে: website, server আর database কোথায় চলে, আর কেউ "Log in" চাপলে browser থেকে database পর্যন্ত কী কী ঘটে। দুটো পথ মনে রাখো: request–response (জিজ্ঞেস করলে উত্তর) আর live update (server নিজে থেকে জানায়)।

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

Here is what happens, step by step, when Karim (a farmer) types his phone number and password and presses **Log in**. You will see the code of each step later in this book.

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
> The block diagram shows an **SMS gateway (BulkSMSBD)**. FreshNest uses it for two things: the **forgot password** code, and the **pickup and delivery codes** of a deal (chapters {{g7}} and {{g13}}). Real SMS go out only when the server setting `SMS_MODE` is `live`; on a laptop and in the demo they are written to the server log instead, because the demo accounts have made-up numbers.

### Two channels: requests and live updates

Most communication is **request → response**: the browser asks, the server answers. But some things happen without the user asking, for example another dealer places a higher bid, or bidding ends and a deal is created. For these, FreshNest keeps a second, always-open connection called a **WebSocket**, using the library **Socket.IO**. The server uses it to say "something changed", and the page then fetches the new data. Chapter {{g15}} explains it.

## The technologies, explained simply {#g3}

> [!LEARNED]
> Chapter {{b2}}. This chapter is only a quick map: every technology here gets its own part later (HTML and CSS in Part {{p2}}, JavaScript in Part {{p3}}, TypeScript in Part {{p4}}, HTTP, cookies and Socket.IO in Part {{p5}}, Express in Part {{p6}}, PostgreSQL and Prisma in Part {{p7}}, React and Next.js in Part {{p9}}).

> [!BN]
> এখানে FreshNest-এর প্রতিটা প্রযুক্তির (technology) এক-দুই অনুচ্ছেদের পরিচয়, যেন পুরো বইয়ের একটা মানচিত্র হাতে থাকে। এখনই সব বুঝতে হবে না: প্রতিটা প্রযুক্তি পরে নিজের part-এ গল্প, উদাহরণ আর বাংলা ব্যাখ্যা সহ আবার আসবে।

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

React is a JavaScript library for building pages out of **components**. A component is a function that returns what should appear on the screen (written in a HTML-like syntax called **JSX**). When the component's data (its **state**) changes, React redraws that part of the page automatically. FreshNest's pages and pieces (sidebar, notification bell, deal card, listing form) are all React components. Chapter {{g22}} teaches React with the login page.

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

A **database** stores data permanently in **tables**. A table is like an Excel sheet: each **row** is one thing (one user, one bid) and each **column** is one property (name, phone, price). **SQL** is the language for asking a database questions. **PostgreSQL** is a free, reliable, professional database. FreshNest has **21 tables** (chapter {{g6}}).

Why PostgreSQL? It is **relational** (tables are linked by keys, which suits users–listings–bids–deals), it supports **transactions** and **row locks** (needed so two dealers cannot win the same lot at the same moment), it has good number types for money (`Decimal`), and it is free and widely hosted (Neon).

### Prisma (ORM)

Writing raw SQL by hand is slow and error-prone. **Prisma** is an **ORM** (Object–Relational Mapper): you describe the tables once in `schema.prisma`, and Prisma gives you TypeScript functions to read and write them. For example:

@code backend/src/routes/auth.ts 51-51 | prisma.user.findUnique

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

## Files, folders and your tools {#b3}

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

Code is kept in **files**, and files are kept in **folders** (also called **directories**). A **path** is the way to a file through its folders. In this book paths are written with forward slashes, like `frontend/src/lib/units.ts`. That means: open folder `frontend`, then `src`, then `lib`, and there is the file `units.ts`.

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
| `Ctrl + G` | Go to a line number (this book gives the real line numbers) |
| `Ctrl + F` / `Ctrl + Shift + F` | Find in this file / find in the whole project |
| `F12` on a word | Jump to where that function or type is made (its **definition**) |
| Mouse over a word | Shows its type and comment |
| `` Ctrl + ` `` | Open the terminal inside VS Code |

> [!BN]
> FreshNest-এর code লেখা ও পড়া হয় **VS Code** editor-এ। `Ctrl + P` চেপে file-এর নামের অংশ লিখলে file খোলে; `Ctrl + G` দিয়ে নির্দিষ্ট line number-এ যাওয়া যায় (এই বইয়ে আসল line number দেওয়া আছে)। `Ctrl + Shift + F` দিয়ে পুরো project-এ খোঁজা যায়। কোনো শব্দের উপর `F12` চাপলে যেখানে সেটা বানানো হয়েছে সেখানে চলে যায়। কোনো শব্দের উপর mouse রাখলে তার type আর comment দেখায়।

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

Some values must not be written in the code: the database password, the secret key that signs login tokens, the SMS API key. They are different on your laptop and online, and they must stay secret. They live in a **.env** file, one `NAME=value` per line, and the code reads them through `process.env.NAME` (Part {{p6}}).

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

> [!INAPP]
> Next, chapter {{g4}} shows FreshNest's real folders, what `npm run dev` starts, and its `.env` files. The settings of the live site are in chapter {{g37}}.
>
> পরের chapter {{g4}}-এ FreshNest-এর আসল folder, `npm run dev` কী চালু করে আর `.env` file দেখবে; live site-এর setting আছে chapter {{g37}}-এ।

## The project folders and how it starts {#g4}

> [!LEARNED]
> Chapter {{b3}} (files, folders, the terminal, npm and `.env`).

> [!BN]
> এই chapter-এ FreshNest project-এর folder-গুলো চিনবে (`backend/`, `frontend/`, `docs/`), `npm run dev` চালালে server আর website দুটোই কীভাবে চালু হয়, website কীভাবে `/api` দিয়ে server-এর কাছে পৌঁছায়, আর গোপন setting (`.env`) কোথায় থাকে।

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
├── docs/                  decisions, report, prototype and this book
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
| `BULKSMS_API_KEY`, `BULKSMS_SENDER_ID` | the BulkSMSBD account that sends the SMS. The API key is secret |
| `SMS_MODE`, `SMS_ALLOW` | `live` really sends SMS; anything else only logs them. `SMS_ALLOW` can limit live SMS to a few numbers |

Online, these values are typed into the Render and Vercel dashboards instead of a file.

> [!TRY]
> Run `npm run dev`, open `http://localhost:3000`, and on the login page press the **Farmer** demo button (it fills in the phone number and the password `freshnest123`), then **Log in**. Then open `http://localhost:4000/api/health` in another tab: you are talking to the server directly and it answers `{"ok":true}`.
