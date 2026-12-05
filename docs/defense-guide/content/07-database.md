# The database: PostgreSQL and Prisma {#p7}

Everything FreshNest must remember lives in the database: users, listings, bids, offers, deals, vehicles, notifications. This part explains how a database is organised, the basics of SQL, and **Prisma**, the tool the server uses to talk to the database in TypeScript. Then three FreshNest chapters use it: the real tables, accounts and login, and the business rules.

FreshNest যা কিছু মনে রাখে, সব database-এ থাকে। Table, key, SQL আর Prisma শেখার পর দেখবে FreshNest-এর আসল table, login আর role, আর ব্যবসার নিয়মের file।

## Tables, rows and keys {#b23}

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

> [!INAPP]
> Chapter {{g6}} shows all FreshNest tables in `schema.prisma`, with their keys and relations.
>
> Chapter {{g6}}-এ `schema.prisma`-তে FreshNest-এর সব table, তাদের key আর relation সহ।

## Prisma: the database from TypeScript {#b24}

> [!SHORT]
> Prisma reads one schema file that describes every table, creates the tables, and gives the server easy functions like `prisma.bid.create(…)` instead of hand-written SQL.

> [!LIKE]
> The server speaks TypeScript; PostgreSQL speaks SQL. Prisma is the **interpreter** standing between them. The server says `prisma.listing.findMany({ where: { status: "OPEN" } })`, and Prisma tells PostgreSQL `SELECT * FROM "Listing" WHERE "status" = 'OPEN'`, then translates the answer back into TypeScript objects.
>
> Server কথা বলে TypeScript-এ, PostgreSQL বোঝে SQL। Prisma হলো মাঝখানে দাঁড়ানো **দোভাষী**। Server বলে `prisma.listing.findMany(…)`, Prisma সেটা PostgreSQL-কে SQL-এ বলে, তারপর উত্তরটা আবার TypeScript object-এ অনুবাদ করে ফেরত দেয়।

@flow server: prisma.listing.findMany({…}) -> Prisma writes SQL -> PostgreSQL finds the rows -> Prisma turns rows into objects -> server gets an array of listings

### The schema: one file describes every table

**Prisma** is the tool between the server and PostgreSQL. You describe the tables once, in `backend/prisma/schema.prisma`, and Prisma makes the SQL tables and a TypeScript **client** to use them. Each `model` becomes a table. Here is the whole `Bid` model:

@code backend/prisma/schema.prisma 278-288 | model Bid {

Read each line as *name, type, extras*:

- **279** `id String @id @default(cuid())`: the primary key (`@id`), text, filled in automatically with a new cuid.
- **280** `listingId String`: the foreign key column.
- **281** `listing Listing @relation(…)`: not a column but the **relation**: "`listingId` points at a `Listing`'s `id`". `onDelete: Cascade` means: when a listing is deleted, delete its bids too.
- **282–283**: the same for the dealer (a `User`).
- **284** `Decimal @db.Decimal(10, 2)`: an exact decimal number with 2 digits after the point. Money is never kept as an ordinary floating-point number, because those can be off by tiny fractions (0.1 + 0.2 is 0.30000000000000004 in JavaScript).
- **285** `@default(now())`: the time the row was made, filled in automatically.
- **287** `@@index([listingId, pricePerKg])`: the index described above.

The bigger `Listing` model, shortened. Notice the relation fields at the bottom: a listing **has** many bids, offers and deals:

@code backend/prisma/schema.prisma 219-223,235-241,259-259,267-272 | model Listing {

A `?` after a type (`String?`, `DateTime?`) means the column may be empty (`null`). `[]` (`String[]`, `Bid[]`) means a list.

> [!BN]
> **Prisma** হলো server আর PostgreSQL-এর মাঝের tool। `backend/prisma/schema.prisma` file-এ একবার table-গুলোর বর্ণনা লেখা হয়; প্রতিটা `model` একটা table হয়। প্রতিটা লাইন পড়ো *নাম, type, বাড়তি তথ্য* হিসেবে: `@id` primary key, `@default(cuid())` নিজে থেকে নতুন id, `@relation(…)` বলে কোন foreign key কোন table-এর দিকে নির্দেশ করে (`onDelete: Cascade` মানে listing মুছলে তার bid-ও মুছবে), `Decimal(10, 2)` দশমিকের পরে ২ ঘর পর্যন্ত নির্ভুল সংখ্যা: টাকা কখনো সাধারণ দশমিক সংখ্যায় রাখা হয় না, কারণ সেগুলোতে খুব ছোট ভুল থাকে। Type-এর পরে `?` মানে column খালি (`null`) থাকতে পারে; `[]` মানে তালিকা।

### Enums: a fixed list of states

> [!LIKE]
> An enum is like a **traffic light**: red, yellow or green, and nothing else. A listing is `OPEN`, `SOLD`, `NO_SALE`, `WITHDRAWN` or `EXPIRED`, and nothing else.

An **enum** is a column type that allows only a fixed list of words. The life of a listing:

@code backend/prisma/schema.prisma 211-217 | enum ListingStatus {

A listing starts `OPEN` (`@default(OPEN)` on line 259 above). It becomes `SOLD` when a sale is made, `NO_SALE` when bidding ends without any bid, `WITHDRAWN` when the farmer takes it back, and `EXPIRED` when its shelf life has passed. The database itself refuses any other word. On the website, the same list appears as a TypeScript union type (Part {{p4}}).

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

> [!INAPP]
> The schema, `db.ts`, the common queries and the migrations: chapter {{g6}}. The bid lock in real code: chapter {{g10}}. Accepting an offer uses the same lock: chapter {{g11}}.
>
> Schema, `db.ts`, সাধারণ query আর migration: chapter {{g6}}। আসল code-এ bid-এর lock: chapter {{g10}}। Offer accept করাতেও একই lock: chapter {{g11}}।

## The database: tables, Prisma and migrations {#g6}

> [!LEARNED]
> Chapters {{b15}} (type labels), {{b23}} (tables, keys and SQL) and {{b24}} (Prisma, migrations, transactions).

> [!BN]
> এই chapter-এ FreshNest-এর পুরো database: কোন কোন table আছে, `schema.prisma` কীভাবে পড়তে হয়, table-গুলো কীভাবে একে অপরের সাথে জোড়া (relation), Listing আর Deal table-এ কী থাকে, আর migration দিয়ে database নিরাপদে কীভাবে বদলানো হয়।

### What is stored

FreshNest's PostgreSQL database has **22 tables**. Each table is described once, as a **model**, in `backend/prisma/schema.prisma`.

| Area | Tables | What they hold |
|---|---|---|
| People and places | `User`, `PasswordReset`, `District`, `Upazila` | every account (all four roles in one table, with a `role` column); one-time "forgot password" codes; all 64 districts and 496 upazilas of Bangladesh with Bangla names and neighbours |
| Products | `Product` | the product list (68 products) with Bangla name, shelf life in days and storage need |
| Selling | `Listing`, `Bid`, `Offer` | what farmers sell; dealers' bids on bidding lots; dealers' offers on own-price lots |
| Deals | `Deal`, `Review`, `CancelRequest` | a confirmed sale between one farmer and one dealer; star ratings; cancellations that need an admin |
| Transport | `Vehicle`, `TransportOffer` | transporters' vehicles; their price offers to carry a deal |
| Problems | `DeliveryFailure`, `Report` | a stuck vehicle; complaints against a user |
| Admin | `VerificationDoc`, `AdminLog`, `CaseLock`, `Setting`, `Announcement`, `Company`, `Notification` | uploaded ID documents; a record of every admin action; "being handled by" locks; adjustable rules; messages; agri companies; the bell messages |

Prisma also creates **4 small hidden link tables** for the many-to-many lists (for example "which extra districts can see this listing").

@fig docs/report/diagrams/er-diagram.png The entity–relationship (ER) diagram of the database, from the project report. Boxes are tables; lines are relations between them.

### How to read schema.prisma

@code backend/prisma/schema.prisma 74-105,125-129 | model User {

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

@code backend/prisma/schema.prisma 219-260 | model Listing {

Things worth noticing (examiners like these):

- **Quantities are stored in kg** (`quantityKg`, `remainingKg`) and prices **per kg**, whatever unit the farmer chose (`unit` only changes how it is shown; chapter {{g19}}).
- **Money uses `Decimal(10, 2)`**: exact numbers with 2 decimal places. Normal computer numbers (floating point) cannot store 0.1 exactly (in JavaScript `0.1 + 0.2` is `0.30000000000000004`), which is not acceptable for money.
- One table holds **both selling modes**. The `BID` columns (`bidEndsAt`, `minIncrement`, `buyNowPrice`) are empty for `OWN` listings and the other way round.
- `productId` is optional (`Int?`): when the product is not in the list, the farmer gives `customName`, `customShelfLife` and `customStorage` instead.
- `remainingKg` is needed because an own-price listing can be sold in parts to several dealers.

### The Deal table

@code backend/prisma/schema.prisma 338-356 | model Deal {

A **deal** is created when a sale is agreed: the highest bid wins, a dealer uses Buy Now, or the farmer accepts an offer (`source` says which). The deal keeps its own copy of the quantity and price, so later changes to the listing cannot change an agreed deal. Its `status` moves through the delivery stages (chapter {{g13}}).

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

## Accounts, login and roles {#g7}

> [!LEARNED]
> Chapters {{b17}} (bcrypt, cookies and JWT), {{b21}} (middleware), {{b22}} (zod) and {{b24}} (Prisma).

> [!BN]
> Register, login আর role-এর পুরো code এখানে। দেখবে password কীভাবে bcrypt দিয়ে hash হয়, login হলে JWT কীভাবে একটা httpOnly cookie-তে যায়, প্রতিটা request-এ `loadUser` কীভাবে user খুঁজে বের করে, আর `requireRole`-এর মতো guard কীভাবে ঠিক করে কে কোন route ব্যবহার করতে পারবে।

### Registering an account

@code backend/src/routes/auth.ts 13-24 | // Bangladesh mobile

This is **validation with zod**: a description of what a correct form looks like. Line 14 cleans the phone number first (removes spaces and dashes, turns `+880` into `0`) and then checks it with a regular expression: `^01[3-9]\d{8}$` means "starts with 01, then a digit from 3 to 9, then exactly 8 more digits", which is the shape of every Bangladeshi mobile number. Line 24 adds a rule across fields: dealers and transporters must give a business name; farmers need not.

@code backend/src/routes/auth.ts 28-46 | authRouter.post("/register"

Step by step:

1. **Line 29–30:** check the form. If it is wrong, answer **400** with the error of each field, so the form can show the message under the right box.
2. **Line 32:** if the phone is already registered, answer **409 Conflict**.
3. **Line 33–34:** the upazila must exist. The district is taken from the upazila, so they can never disagree.
4. **Line 37:** the password is **hashed** with bcrypt (cost 10) and only the hash is saved.
5. **Line 39:** farmers are `ACTIVE` at once. Dealers and transporters start as `PENDING`: they can sign in and look around, but cannot bid, make offers or carry produce until an admin checks their documents (chapter {{g17}}).
6. **Line 44–45:** sign the new user in (set the cookie) and answer **201 Created**.

@fig docs/report/diagrams/seq-registration.png Registration as a sequence diagram (from the report).

> [!WHY]
> Farmers are not verified because the project wants to make selling as easy as possible for them, and a fake farmer cannot do much harm: dealers inspect the produce, and a pickup only happens with the farmer's own code. Dealers and transporters handle money and goods, so they are checked.

### Passwords: hashing with bcrypt

FreshNest never stores a password. `bcrypt.hash("mypassword1", 10)` turns it into something like `$2b$10$Q9…` (60 characters). This is a **one-way** function: there is no way to turn the hash back into the password. Each hash also contains a random **salt**, so two users with the same password get different hashes. The **cost** of 10 means the calculation is repeated 2¹⁰ = 1,024 times, which makes guessing millions of passwords very slow for an attacker who steals the database.

### Logging in

@code backend/src/routes/auth.ts 48-56 | authRouter.post("/login"

`bcrypt.compare` hashes the typed password with the salt stored in the hash and compares the results. Notice line 52: **the same message** is used whether the phone does not exist or the password is wrong. A different message would tell an attacker which phone numbers have accounts. A banned user gets **403** with the reason.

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

### Forgot password: a code by SMS

A farmer who forgets the password cannot walk into an office for help. So FreshNest sends a one-time code by SMS to the phone number of the account. The link **Forgot password?** under the password box opens `/forgot-password`, which has two steps: the phone number, then the code and a new password.

@code backend/src/routes/auth.ts 58-85 | // ------

- **Line 61:** the agreed rules in one place: a code works for **5 minutes**, allows **5 wrong tries**, a new code can be asked for after **60 seconds**, and at most **3 codes an hour** go to one number. The wait and the hourly limit keep the SMS bill small and stop anyone from flooding a phone with codes.
- **Line 63:** the code is never stored as it is, only a **hash** of it (mixed with the user id and the server secret), just like the password. Someone who reads the database cannot use the codes.
- **Lines 69–72:** the answer is the same whether or not the number has an account (and banned accounts get no SMS), so the form cannot be used to find out who is registered.
- **Lines 73–76:** the 60-second wait and the 3-an-hour limit, counted from the codes of the last hour. Too soon gives **429 Too Many Requests** with the seconds to wait, which the page shows as a countdown.
- **Line 77:** `randomInt` gives a cryptographically random 6-digit number.
- **Lines 79–83:** the SMS goes out through `sendSms` (next section). If the gateway refuses it, the code is deleted and the user is asked to try again: a code nobody received must not count.

@code backend/src/routes/auth.ts 87-109 | authRouter.post("/reset"

- **Lines 93–95:** only the **newest** code counts, and it must be unused, not expired, and under 5 wrong tries.
- **Lines 96–99:** a wrong code adds 1 to `attempts` and says how many tries are left. A 6-digit code has a million possibilities; with 5 tries per code and 3 codes an hour, guessing is hopeless.
- **Line 103:** `usedAt: null` in the `where` makes using the code a single, safe step: if the same code arrives twice at the same moment, only one request can mark it used.
- **Lines 105–108:** the new password is hashed with bcrypt, the user gets a "Password changed" notification (so a reset they did not make does not go unnoticed), and they are signed in straight away.

The table behind it is `PasswordReset` (one row per code: the user, the code's hash, `expiresAt`, `attempts`, `usedAt`), added by the migration `20261205120000_password_reset`.

### Sending an SMS: sms.ts

Every SMS of FreshNest goes through one function, `sendSms`, in `backend/src/services/sms.ts`. It talks to **BulkSMSBD**, a Bangladeshi SMS gateway: the server sends the API key, the approved sender ID, the number and the text, and BulkSMSBD delivers the SMS.

@code backend/src/services/sms.ts 30-57 | export function smsMode

- **Line 31:** SMS are really sent only when `SMS_MODE=live` **and** the API key and sender ID are set, and never in tests (`VITEST`).
- **Lines 39–43:** otherwise the SMS is written to the server log and kept in `outbox`. The tests read the codes from `outbox`; on a laptop you read them from the terminal.
- **Line 39:** `SMS_ALLOW` can limit live SMS to a few numbers, for example your own phone for a first try.
- **Lines 46–47:** the request to BulkSMSBD. `toIntl` turns `01712345678` into `8801712345678`, the format the gateway expects. A 10-second timeout means a slow gateway cannot hang the server.
- **Lines 48–55:** BulkSMSBD answers `202` when it accepts the SMS. Any other answer (wrong sender ID, no balance, IP not allowed…) is logged with its meaning, and the function returns `sent: false` instead of throwing.

> [!WHY]
> **Why is sending off unless `SMS_MODE=live`?** The demo accounts (Karim, Hasan, Rafiq…) have made-up phone numbers that may belong to real people. Sending real SMS from demo deals would disturb strangers and cost money. So a laptop, the tests and the demo only log SMS; the live site sends them once the setting is switched on.

> [!VIVA]
> "Forgot password works with a 6-digit code by SMS through BulkSMSBD. The code is stored only as a hash, works for 5 minutes, allows 5 wrong tries, and a number gets at most one code a minute and three an hour. The answer never reveals whether a number is registered. All SMS go through one function, `sendSms`, which only really sends when `SMS_MODE` is `live`."

### The other account routes

@code backend/src/routes/auth.ts 111-122 | /** Short-lived ticket

- `GET /api/auth/me`: "who am I?" Every page calls it when it opens, to get the user and the number of unread notifications.
- `POST /api/auth/logout`: deletes the cookie.
- `GET /api/auth/socket-token`: a **2-minute ticket** for the live-updates connection. Online, the website (`vercel.app`) and the API (`onrender.com`) are on different domains, and the live connection goes straight to the API, so the website's cookie is not sent with it. The page therefore asks for this short ticket through the normal `/api` path (which has the cookie) and hands it to Socket.IO. `purpose: "socket"` makes sure this ticket cannot be used as a login.

### Never sending the password hash

@code backend/src/lib/auth.ts 80-84 | /** Safe public shape

Every route that returns a user passes it through `publicUser`, which removes `passwordHash`. The `...rest` syntax copies all the other fields.

> [!VIVA]
> "Passwords are hashed with bcrypt and never stored. On login the server signs a JWT with the user id and puts it in an httpOnly, sameSite cookie for 7 days. On every request, loadUser verifies the token and loads the user, and guard middleware like requireRole, requireActive and requirePermission decide what that user may do. Because the user is loaded from the database each time, a ban takes effect immediately."

## The business rules: rules.ts {#g8}

> [!LEARNED]
> Chapters {{b7}} (if and loops), {{b8}} (functions), {{b9}} (arrays and objects) and {{b24}} (Prisma `where` objects).

> [!BN]
> Design-এর সময় ঠিক হওয়া ব্যবসার নিয়মগুলো (shelf life, কোন গাড়ি লাগবে, কোন dealer কোন listing দেখবে, bidding-এর সময়সীমা, মৌসুমি আবহাওয়ার সতর্কতা) সব এক file-এ: `rules.ts`। এক জায়গায় থাকায় listing, market, transport সব feature একই নিয়ম মানে।

`backend/src/services/rules.ts` holds the rules that were agreed in the design phase (they are recorded in `docs/decisions/`). Keeping them in one file means listings, the market, offers, transport and the timed jobs all use exactly the same rule. Most of these functions also have unit tests (chapter {{g36}}).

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
