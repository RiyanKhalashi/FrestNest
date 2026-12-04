# The database: PostgreSQL and Prisma

Everything FreshNest must remember lives in the database: users, listings, bids, offers, deals, vehicles, notifications. When the server restarts, its variables are gone, but the database keeps everything. This part explains how a database is organised, the basics of SQL, and **Prisma**, the tool the server uses to talk to the database in TypeScript.

## Tables, rows and keys

> [!SHORT]
> A database keeps data in tables (like khata books), and rows in different tables are linked by their ids.

> [!STORY]
> At the old haat, the ijaradar kept **khata books**: one khata listed the farmers, another the lots for sale, another every bid called out, with the bidder's name. To find "who bid on Karim's potatoes", he opened the bids khata and looked for Karim's lot number. FreshNest's database is the same set of khatas, only kept by a computer, and it can search thousands of pages in a blink.
>
> পুরোনো হাটে ইজারাদার **খাতা** রাখতেন: এক খাতায় farmer-দের নাম, আরেকটায় বিক্রির lot, আরেকটায় প্রতিটা ডাক (bid), যে ডেকেছে তার নাম সহ। "করিমের আলুতে কে কে ডেকেছে" জানতে তিনি bid-এর খাতা খুলে করিমের lot নম্বর খুঁজতেন। FreshNest-এর database ঠিক এই খাতাগুলোই, শুধু computer রাখে, আর হাজার পাতা চোখের পলকে খুঁজতে পারে।

### A table is like a spreadsheet

FreshNest uses **PostgreSQL**, a **relational database**. It stores data in **tables**. A table is like one sheet of a spreadsheet:

- each **column** is one piece of information, with a fixed type (text, whole number, decimal, date, true/false);
- each **row** is one record: one user, one listing, one bid.

The `Bid` table could look like this:

| id | listingId | dealerId | pricePerKg | createdAt |
|---|---|---|---|---|
| `cm4b1…` | `cm3x9…` (Potato FN-1001) | `cm2d7…` (Hasan) | 26.50 | 2026-12-04 10:31 |
| `cm4b2…` | `cm3x9…` (Potato FN-1001) | `cm2k4…` (Karim) | 27.00 | 2026-12-04 10:40 |
| `cm4b3…` | `cm3y2…` (Onion FN-1002) | `cm2d7…` (Hasan) | 41.00 | 2026-12-04 11:02 |

> [!BN]
> FreshNest-এর যা কিছু মনে রাখতে হয় সব থাকে database-এ। Server restart হলে variable-গুলো হারিয়ে যায়, database-এ সব থেকে যায়। FreshNest ব্যবহার করে **PostgreSQL**, একটা **relational database**: data থাকে **table**-এ, spreadsheet-এর একটা sheet-এর মতো। প্রতিটা **column** এক ধরনের তথ্য (নির্দিষ্ট type: লেখা, পূর্ণসংখ্যা, দশমিক, তারিখ), আর প্রতিটা **row** একটা রেকর্ড: একজন user, একটা listing, একটা bid।

### Keys and relations

> [!LIKE]
> The **primary key** is like a student's **roll number**: unique in the class, and it never changes. A **foreign key** is like writing that roll number **on an exam script**: the script does not copy the student's name, address and photo; the roll number is enough to find the student. A bid slip in FreshNest carries the listing's id and the dealer's id in the same way.
>
> **Primary key** হলো ছাত্রের **রোল নম্বরের** মতো: ক্লাসে অনন্য, কখনো বদলায় না। **Foreign key** হলো **খাতায় (পরীক্ষার) সেই রোল নম্বর লেখা**: খাতায় ছাত্রের নাম, ঠিকানা, ছবি আবার লিখতে হয় না, রোল নম্বর দিয়েই ছাত্রকে খুঁজে পাওয়া যায়। FreshNest-এর একটা bid-এও একইভাবে listing-এর id আর dealer-এর id লেখা থাকে।

How the database answers *"who placed the bid `cm4b2…`?"* by following ids:

| Step | Table | Look up | Finds |
|---|---|---|---|
| 1 | `Bid` | the row with id `cm4b2…` | `listingId = cm3x9…`, `dealerId = cm2k4…`, price 27.00 |
| 2 | `User` | the row with id `cm2k4…` | Rubel Hossain, Joypurhat Fresh |
| 3 | `Listing` | the row with id `cm3x9…` | Potato FN-1001, farmer `cm1a1…` |
| 4 | `User` | the row with id `cm1a1…` | Karim Uddin |

- The **primary key** is a column whose value is unique in the table and never changes. It identifies one row. In FreshNest it is `id`, a random text like `cm4b1x0k20003…` (a *cuid*), made automatically when the row is created.
- A **foreign key** is a column that holds the primary key of a row in **another** table. `Bid.listingId` holds the id of a listing; `Bid.dealerId` holds the id of a user. This is how tables are linked. The database refuses a bid whose `listingId` points to no listing.
- A **relation** is such a link. Most are **one-to-many**: one listing has many bids, but each bid belongs to one listing. Some are **many-to-many**: a listing can target many districts, and a district can be targeted by many listings (the database keeps a small extra table of pairs for this).

> [!BN]
> **Primary key** হলো এমন column যার মান table-এ অনন্য আর কখনো বদলায় না; এটা দিয়ে একটা row চেনা যায় (FreshNest-এ `id`, নিজে থেকে বানানো একটা এলোমেলো লেখা)। **Foreign key** হলো এমন column যেখানে **অন্য** table-এর কোনো row-এর primary key থাকে: `Bid.listingId`-এ থাকে একটা listing-এর id। এভাবেই table-গুলো জোড়া লাগে, আর এই জোড়াকে বলে **relation**। বেশিরভাগ relation **one-to-many**: একটা listing-এর অনেক bid, কিন্তু প্রতিটা bid একটাই listing-এর। কিছু **many-to-many**: একটা listing অনেক district target করতে পারে, একটা district-কেও অনেক listing target করতে পারে।

### SQL: the database's own language

> [!TRICK]
> Read SQL as a polite sentence to the khata keeper: **SELECT** = "show me", **FROM** = "from the khata of", **WHERE** = "only those where", **ORDER BY** = "arranged by". *"Show me the dealer and price, from the khata of bids, only those where the listing is FN-1001, arranged by price, highest first."*

Databases understand **SQL** (Structured Query Language). You do not need to write SQL for FreshNest, because Prisma writes it, but you should be able to read the four basic commands:

```sql
-- read: the bids on one listing, highest first
SELECT "dealerId", "pricePerKg" FROM "Bid" WHERE "listingId" = 'cm3x9' ORDER BY "pricePerKg" DESC;

-- add a row
INSERT INTO "Bid" ("id", "listingId", "dealerId", "pricePerKg") VALUES ('cm4b4', 'cm3x9', 'cm2d7', 27.50);

-- change rows
UPDATE "Listing" SET "status" = 'SOLD' WHERE "id" = 'cm3x9';

-- remove rows
DELETE FROM "Notification" WHERE "userId" = 'cm2d7';
```

- `SELECT … FROM … WHERE … ORDER BY …`: which columns, from which table, which rows, in which order.
- A **JOIN** reads from two linked tables at once ("each bid together with its dealer's name").
- `--` starts a comment in SQL.

### Indexes: finding rows fast

> [!LIKE]
> Without an index, finding a name is like **reading a whole khata page by page**. With an index it is like your **phone's contact list**, sorted A to Z: you jump straight to "H" for Hasan.

An **index** is like the index at the back of a book: a sorted list that lets the database find rows without reading the whole table. FreshNest adds one where it searches often, for example bids by listing and price, so "the highest bid on this listing" is found at once even with thousands of bids.

> [!BN]
> Database বোঝে **SQL**। FreshNest-এ SQL হাতে লিখতে হয় না (Prisma লেখে), কিন্তু চারটা মূল command পড়তে পারা দরকার: `SELECT` (পড়া: কোন column, কোন table থেকে, `WHERE` কোন row, `ORDER BY` কোন ক্রমে), `INSERT` (নতুন row), `UPDATE` (row বদলানো), `DELETE` (row মোছা)। **JOIN** দুটো জোড়া table একসাথে পড়ে। **Index** হলো বইয়ের শেষের সূচির মতো একটা সাজানো তালিকা, যাতে পুরো table না পড়েই row খুঁজে পাওয়া যায়; যেমন listing আর দাম অনুযায়ী bid-এর index, তাই হাজার bid থাকলেও সর্বোচ্চ bid সাথে সাথে পাওয়া যায়।

## Prisma: the database from TypeScript

> [!SHORT]
> Prisma reads one schema file that describes every table, creates the tables, and gives the server easy functions like `prisma.bid.create(…)` instead of hand-written SQL.

> [!LIKE]
> The server speaks TypeScript; PostgreSQL speaks SQL. Prisma is the **interpreter** standing between them. The server says `prisma.listing.findMany({ where: { status: "OPEN" } })`, and Prisma tells PostgreSQL `SELECT * FROM "Listing" WHERE "status" = 'OPEN'`, then translates the answer back into TypeScript objects.
>
> Server কথা বলে TypeScript-এ, PostgreSQL বোঝে SQL। Prisma হলো মাঝখানে দাঁড়ানো **দোভাষী**। Server বলে `prisma.listing.findMany(…)`, Prisma সেটা PostgreSQL-কে SQL-এ বলে, তারপর উত্তরটা আবার TypeScript object-এ অনুবাদ করে ফেরত দেয়।

@flow server: prisma.listing.findMany({…}) -> Prisma writes SQL -> PostgreSQL finds the rows -> Prisma turns rows into objects -> server gets an array of listings

### The schema: one file describes every table

**Prisma** is the tool between the server and PostgreSQL. You describe the tables once, in `backend/prisma/schema.prisma`, and Prisma makes the SQL tables and a TypeScript **client** to use them. Each `model` becomes a table. Here is the whole `Bid` model:

@code backend/prisma/schema.prisma 263-273 | model Bid {

Read each line as *name, type, extras*:

- **264** `id String @id @default(cuid())`: the primary key (`@id`), text, filled in automatically with a new cuid.
- **265** `listingId String`: the foreign key column.
- **266** `listing Listing @relation(…)`: not a column but the **relation**: "`listingId` points at a `Listing`'s `id`". `onDelete: Cascade` means: when a listing is deleted, delete its bids too.
- **267–268**: the same for the dealer (a `User`).
- **269** `Decimal @db.Decimal(10, 2)`: an exact decimal number with 2 digits after the point. Money is never kept as an ordinary floating-point number, because those can be off by tiny fractions (0.1 + 0.2 is 0.30000000000000004 in JavaScript).
- **270** `@default(now())`: the time the row was made, filled in automatically.
- **272** `@@index([listingId, pricePerKg])`: the index described above.

The bigger `Listing` model, shortened. Notice the relation fields at the bottom: a listing **has** many bids, offers and deals:

@code backend/prisma/schema.prisma 204-208,220-226,244-244,252-257 | model Listing {

A `?` after a type (`String?`, `DateTime?`) means the column may be empty (`null`). `[]` (`String[]`, `Bid[]`) means a list.

> [!BN]
> **Prisma** হলো server আর PostgreSQL-এর মাঝের tool। `backend/prisma/schema.prisma` file-এ একবার table-গুলোর বর্ণনা লেখা হয়; প্রতিটা `model` একটা table হয়। প্রতিটা লাইন পড়ো *নাম, type, বাড়তি তথ্য* হিসেবে: `@id` primary key, `@default(cuid())` নিজে থেকে নতুন id, `@relation(…)` বলে কোন foreign key কোন table-এর দিকে নির্দেশ করে (`onDelete: Cascade` মানে listing মুছলে তার bid-ও মুছবে), `Decimal(10, 2)` দশমিকের পরে ২ ঘর পর্যন্ত নির্ভুল সংখ্যা: টাকা কখনো সাধারণ দশমিক সংখ্যায় রাখা হয় না, কারণ সেগুলোতে খুব ছোট ভুল থাকে। Type-এর পরে `?` মানে column খালি (`null`) থাকতে পারে; `[]` মানে তালিকা।

### Enums: a fixed list of states

> [!LIKE]
> An enum is like a **traffic light**: red, yellow or green, and nothing else. A listing is `OPEN`, `SOLD`, `NO_SALE`, `WITHDRAWN` or `EXPIRED`, and nothing else.

An **enum** is a column type that allows only a fixed list of words. The life of a listing:

@code backend/prisma/schema.prisma 196-202 | enum ListingStatus {

A listing starts `OPEN` (`@default(OPEN)` on line 244 above). It becomes `SOLD` when a sale is made, `NO_SALE` when bidding ends without any bid, `WITHDRAWN` when the farmer takes it back, and `EXPIRED` when its shelf life has passed. The database itself refuses any other word. On the website, the same list appears as a TypeScript union type (Part 4).

### Migrations: changing tables safely

> [!LIKE]
> A migration is one page of a **house renovation log**: *"12 Nov: built the kitchen. 25 Nov: added a veranda."* A builder visiting a copy of the house (the live database) reads the log, sees which steps that copy has not had yet, and does only those, in order. No step is ever done twice.

The schema changes as the project grows: a new column, a new table. A **migration** is a small SQL file that changes the real database from the old shape to the new one. `npx prisma migrate dev --name add_units` compares the schema with the database, writes the SQL into a new folder in `backend/prisma/migrations/`, and runs it. FreshNest has 14 migrations, in date order. This is part of the one that made the `Bid` table:

@code backend/prisma/migrations/20261117173106_listings_bids_offers_deals/migration.sql 53-61 | CREATE TABLE "Bid" (

Online, Render runs `prisma migrate deploy` each time the server starts. It applies every migration the live database does not have yet, in order, so the live database always matches the code.

> [!BN]
> **Enum** হলো এমন column type যেখানে শুধু নির্দিষ্ট কয়েকটা শব্দ চলে। একটা listing শুরু হয় `OPEN`, বিক্রি হলে `SOLD`, কোনো bid ছাড়া bidding শেষ হলে `NO_SALE`, farmer তুলে নিলে `WITHDRAWN`, মেয়াদ শেষ হলে `EXPIRED`; অন্য কোনো শব্দ database নিজেই নেয় না। Project বড় হলে schema বদলায়; **migration** হলো ছোট একটা SQL file যা আসল database-কে পুরোনো আকার থেকে নতুন আকারে আনে। `prisma migrate dev` নতুন migration বানিয়ে চালায়; online-এ server চালু হওয়ার সময় `prisma migrate deploy` বাকি migration-গুলো ক্রমানুসারে চালায়, তাই live database সবসময় code-এর সাথে মেলে।

### Queries: asking Prisma

> [!TRICK]
> **findMany** = find all that match. **findUnique** = find exactly this one. **create** = write a new row. **update** = change a row. **delete** = remove. **include** = bring the linked rows too.

After `import { prisma } from "../lib/db.js"`, every model is a property of `prisma` with methods. They all return promises, so they are always used with `await`:

| Prisma | Does | SQL it becomes |
|---|---|---|
| `prisma.listing.findMany({ where, orderBy, take })` | read many rows | `SELECT … WHERE … ORDER BY … LIMIT` |
| `prisma.user.findUnique({ where: { phone } })` | read one row by a unique column, or `null` | `SELECT … WHERE "phone" = … ` |
| `prisma.listing.findFirst({ where })` | the first row that matches, or `null` | `SELECT … LIMIT 1` |
| `prisma.bid.create({ data: { … } })` | add a row, return it | `INSERT` |
| `prisma.listing.update({ where: { id }, data: { status: "SOLD" } })` | change one row | `UPDATE` |
| `prisma.notification.deleteMany({ where })` | remove rows | `DELETE` |
| `prisma.bid.count({ where })` | how many rows | `SELECT COUNT(*)` |

The options are objects:

- `where: { status: "OPEN", farmerId: me.id }`: rows where **all** of these are true. `{ in: [8, 12] }` means "one of these"; `{ gt: x }`, `{ lte: x }` mean greater than / at most; `AND: [ … ]`, `OR: [ … ]` combine conditions.
- `orderBy: { createdAt: "desc" }`: newest first (`"asc"` for oldest first).
- `include: { bids: true, farmer: true }`: also bring the linked rows (Prisma makes the JOIN).
- `select: { id: true, name: true }`: bring only these columns.
- `take: 200`: at most 200 rows.

Now the real line from the farmer's My Sales route reads easily:

@code backend/src/routes/listings.ts 153-153 | const ls = await prisma.listing.findMany(

"Find many listings where the farmer is me, with the linked rows the page needs (`listingInclude`: product, place, bids, offers…), newest first." And in the Marketplace route, the district filter is `{ upazila: { districtId: { in: dists } } }`: "listings whose upazila's district is one of the chosen districts". Prisma follows the relation from listing to upazila by itself.

> [!BN]
> `prisma`-র প্রতিটা model-এর method আছে, আর সবগুলো promise দেয়, তাই সবসময় `await` দিয়ে ব্যবহার হয়: `findMany` অনেক row পড়ে, `findUnique` একটা নির্দিষ্ট row (না পেলে `null`), `create` নতুন row, `update` বদলানো, `deleteMany` মোছা, `count` গোনা। Option-গুলো object: `where` কোন row (`{ in: [8, 12] }` মানে এগুলোর একটা), `orderBy` কোন ক্রমে (`"desc"` মানে নতুন আগে), `include` জোড়া table-এর row-ও আনো, `take` সর্বোচ্চ কয়টা। My Sales route-এর লাইন: "যে listing-গুলোর farmer আমি, দরকারি জোড়া row সহ, নতুনগুলো আগে"।

### Transactions and locks: two dealers at the same second

> [!STORY]
> 10:40:00 in the morning. In Bogura, Hasan presses **Bid ৳27**. In Joypurhat, at the very same second, Rubel presses **Bid ৳27**. Both requests reach the server together. If both read "the highest bid is ৳26.50" before either has saved, both bids are accepted, and the listing has two "highest" bids of ৳27. Which one wins? The database must never get into this state.
>
> সকাল ১০:৪০:০০। বগুড়ায় হাসান চাপলেন **Bid ৳২৭**, জয়পুরহাটে ঠিক একই সেকেন্ডে রুবেলও চাপলেন **Bid ৳২৭**। দুটো request একসাথে server-এ পৌঁছাল। কেউ save করার আগেই দুটোই যদি পড়ে "সর্বোচ্চ bid ৳২৬.৫০", তাহলে দুটো bid-ই গৃহীত হবে, আর listing-এ ৳২৭-এর দুটো "সর্বোচ্চ" bid থাকবে। কে জিতবে? Database-কে কখনো এই অবস্থায় যেতে দেওয়া যায় না।

> [!LIKE]
> A **transaction** is like a **bKash transfer**: the money leaves your wallet *only if* it arrives in the other wallet. Half a transfer never happens. A **row lock** is like the **single weighing scale at the haat**: only one sack on it at a time; the next farmer waits in line until the first sack is weighed and written down.
>
> **Transaction** হলো **bKash-এ টাকা পাঠানোর** মতো: টাকা তোমার wallet থেকে বের হয় *শুধু তখনই* যখন অন্য wallet-এ পৌঁছায়; অর্ধেক পাঠানো কখনো হয় না। **Row lock** হলো **হাটের একমাত্র দাঁড়িপাল্লার** মতো: একবারে একটাই বস্তা ওঠে; প্রথম বস্তা মাপা আর লেখা শেষ না হওয়া পর্যন্ত পরের farmer লাইনে অপেক্ষা করেন।

This kind of bug, two requests getting in each other's way at the same moment, is called a **race condition**.

Two database tools prevent it:

- A **transaction** is a group of steps that happen **all together or not at all**. If any step fails, every change in the group is undone.
- A **row lock** (`SELECT … FOR UPDATE`) inside a transaction makes every other transaction that wants the same row **wait** until this one is finished.

The real bid route uses both:

@code backend/src/routes/market.ts 63-80 | const lock = (tx: Prisma.TransactionClient, id: string)

- **63**: `lock` runs one line of hand-written SQL that locks the listing's row.
- **69**: `prisma.$transaction(async (tx) => { … })` runs everything inside as one transaction; `tx` is used instead of `prisma` inside it.
- **70**: lock the listing first. A second dealer's request now waits here.
- **71–77**: read the listing with its highest bid, and check all the rules: visible to this dealer, still open, the price at least the highest bid plus the minimum step, not already the top bidder. Each failed check returns a status and a message.
- **78**: save the bid. When the transaction ends, the lock is released and the waiting request continues: it now sees ৳27 as the highest bid and must bid more.

> [!BN]
> ধরো দুজন dealer একই মুহূর্তে একই listing-এ **Bid** চাপল। দুটো request-ই পড়ল "সর্বোচ্চ bid ৳২৬.৫০", দুটোই ৳২৭ ঠিক ভাবল, আর দুটোই ৳২৭ bid save করল: এখন দুটো "সর্বোচ্চ" bid। এই ধরনের ভুলকে বলে **race condition**। **Transaction** হলো কয়েকটা ধাপের একটা দল যা **হয় সব একসাথে হয়, নয় কোনোটাই না**। **Row lock** (`FOR UPDATE`) transaction-এর ভেতরে একটা row আটকে রাখে, ফলে একই row চাওয়া অন্য transaction অপেক্ষা করে। Bid route আগে listing-এর row lock করে, তারপর সব নিয়ম যাচাই করে bid save করে; transaction শেষ হলে lock খোলে, আর অপেক্ষায় থাকা দ্বিতীয় request তখন ৳২৭-কে সর্বোচ্চ দেখে।

The same second again, now with the lock:

| Time | Hasan's request | Rubel's request |
|---|---|---|
| 10:40:00.000 | starts a transaction, **locks** the listing row | starts a transaction, tries to lock: **waits** |
| 10:40:00.010 | reads the highest bid: ৳26.50; ৳27 is allowed | (still waiting) |
| 10:40:00.015 | saves the bid ৳27; the transaction ends, the lock is released | gets the lock now |
| 10:40:00.020 | answer: 200 OK | reads the highest bid: **৳27** (Hasan's) |
| 10:40:00.025 | | ৳27 is less than ৳27 + ৳0.50: answer **400** "Your bid must be at least ৳27.50" |

> [!MISTAKE]
> Using `prisma` instead of `tx` inside a transaction. A query made through `prisma` runs outside the transaction: it is not undone on failure and does not respect the lock order.

> [!WORDS]
> **relational database**: data in linked tables. **table / column / row**. **primary key**: a row's unique id. **foreign key**: a column holding another table's id. **relation**: one-to-many, many-to-many. **SQL**: SELECT, INSERT, UPDATE, DELETE, WHERE, ORDER BY, JOIN. **index**: a sorted list for fast search. **Prisma schema / model**: the table descriptions / one table. **enum**: a fixed list of allowed words. **migration**: a SQL file that changes the tables. **where / include / orderBy / take**: query options. **transaction**: all steps or none. **row lock**: others wait. **race condition**: two requests interfering at the same moment.

> [!FRIEND]
> "FreshNest keeps its data in PostgreSQL tables, like khata books: users, listings, bids, deals. Each row has a unique id (the primary key), and rows point to rows in other tables by storing their ids (foreign keys). The tables are described in one Prisma schema file, changed safely with migrations, and the server reads and writes them with Prisma functions like `findMany` and `create`. A bid is saved inside a transaction that locks the listing, so two dealers can never both win at the same second."
>
> "FreshNest তার data খাতার মতো PostgreSQL table-এ রাখে: user, listing, bid, deal। প্রতিটা row-এর একটা অনন্য id (primary key), আর অন্য table-এর row-এর id রেখে row-গুলো একে অপরের সাথে জোড়া (foreign key)। Table-গুলোর বর্ণনা একটা Prisma schema file-এ, বদলানো হয় migration দিয়ে, আর server `findMany`, `create`-এর মতো Prisma function দিয়ে পড়ে-লেখে। Bid save হয় একটা transaction-এর ভেতরে যা listing-কে lock করে, তাই একই সেকেন্ডে দুজন dealer কখনো একসাথে জিততে পারেন না।"

### Check yourself

Q: What is a foreign key? Give a FreshNest example.

A: A column that holds the primary key of a row in another table. `Bid.listingId` holds the id of the listing the bid is for.

Q: Why is money stored as `Decimal(10, 2)` and not as an ordinary number?

A: Ordinary floating-point numbers can be off by tiny fractions; a decimal keeps exact cents (paisa).

Q: What is a migration, and when does the live database get it?

A: A SQL file that changes the database's tables to match a new schema. The live server runs `prisma migrate deploy` when it starts, which applies any migration it does not have yet.

Q: What does `include` do in a Prisma query?

A: It also loads linked rows (for example a listing's bids and farmer) in the same answer.

Q: How does FreshNest stop two dealers from both becoming the highest bidder at the same moment?

A: The bid is saved inside a transaction that first locks the listing's row. The second request waits, then sees the new highest bid and has to bid higher.
