# TypeScript: JavaScript with labels {#p4}

Every FreshNest file ends in `.ts` or `.tsx`: it is written in **TypeScript**. TypeScript is JavaScript plus **type labels** that say what kind of value each variable, parameter and property holds. This short part teaches you to read those labels, and then reads a whole small FreshNest file with you: how kg, mon and ton are converted.

FreshNest-এর প্রতিটা file TypeScript-এ লেখা: JavaScript, সাথে type label যা বলে কোন জিনিসে কী ধরনের মান থাকবে। Label পড়া শেখার পর একটা পুরো ছোট FreshNest file পড়বে: kg, মন আর টনের রূপান্তর।

## Why TypeScript {#b14}

> [!SHORT]
> TypeScript adds labels like `: number` to JavaScript, and a checker reads them while you type, so many mistakes are caught before anyone uses the site.

> [!STORY]
> Imagine a developer types `"Mon"` instead of `"MON"` in one place. In plain JavaScript nothing complains. The site goes live, Karim lists 30 mon of potatoes, and the page shows **30 kg**, because the unit was not recognised. Dealers think it is a tiny lot, and nobody bids. With TypeScript, VS Code draws a red line under `"Mon"` the moment it is typed: *this is not one of "KG", "MON", "TON"*. The bug never reaches Karim.
>
> ধরো একজন developer এক জায়গায় `"MON"`-এর বদলে `"Mon"` লিখলেন। সাধারণ JavaScript কিছুই বলে না। Site live হলো, করিম ৩০ মন আলু দিলেন, আর page দেখাল **30 kg**, কারণ একক চেনা যায়নি। Dealer-রা ভাবলেন খুব ছোট lot, কেউ bid দিলেন না। TypeScript থাকলে লেখার সাথে সাথেই VS Code `"Mon"`-এর নিচে লাল দাগ দেয়: *এটা "KG", "MON", "TON"-এর কোনোটা নয়*। ভুলটা করিম পর্যন্ত পৌঁছায়ই না।

### Labels that catch mistakes before the program runs

> [!LIKE]
> Think of the **checker at the loading point** before a truck leaves. Every carton has a label: *"Potatoes, 40 kg, keep dry"*. The checker reads every label and stops a carton that says *"Fish"* from going into a truck for dry goods, *before* the truck leaves. TypeScript is that checker for your code: it reads the labels and stops the wrong thing before the program runs. Once the truck leaves, the labels are not needed any more (they are removed).
>
> Truck ছাড়ার আগে **loading point-এর পরিদর্শক** ভাবো। প্রতিটা carton-এ label: *"আলু, ৪০ kg, শুকনো রাখুন"*। পরিদর্শক সব label পড়েন, আর truck ছাড়ার *আগেই* শুকনো মালের truck-এ *"মাছ"* লেখা carton উঠতে দেন না। TypeScript তোমার code-এর এই পরিদর্শক: label পড়ে, program চলার আগেই ভুল জিনিস আটকায়। Truck ছেড়ে দিলে আর label লাগে না (মুছে ফেলা হয়)।

In plain JavaScript, nothing stops you from passing text where a number is expected, or from misspelling a property name. The mistake shows up only when the program runs, maybe in front of a user. TypeScript reads the labels **while you write the code** and underlines mistakes in red in VS Code:

```ts
function toKg(amount: number, unitKg: number): number {
  return amount * unitKg;
}

toKg(30, 40);       // fine
toKg("30", 40);     // red underline: a string is not a number
listing.quantityKG  // red underline: the property is called quantityKg
```

Before the code runs, a tool called the **TypeScript compiler** (`tsc`) checks every label and then removes them, leaving normal JavaScript. Browsers and Node.js never see the labels. That is why the server's `npm run build` runs `tsc`, and why `npm run typecheck` (`tsc --noEmit`, "check only, write nothing") finds mistakes in the whole project in a few seconds.

> [!BN]
> FreshNest-এর প্রতিটা file `.ts` বা `.tsx`, মানে **TypeScript**-এ লেখা। TypeScript হলো JavaScript আর সাথে **type label**: প্রতিটা variable, parameter, property কী ধরনের মান রাখে তা লেখা থাকে। সাধারণ JavaScript-এ number-এর জায়গায় লেখা দিলে বা property-র বানান ভুল করলে ভুলটা program চলার সময় ধরা পড়ে। TypeScript **code লেখার সময়েই** label মিলিয়ে দেখে আর VS Code-এ লাল দাগ দেয়। চালানোর আগে **TypeScript compiler** (`tsc`) সব label যাচাই করে মুছে ফেলে সাধারণ JavaScript বানায়; browser বা Node.js label কখনো দেখে না।

> [!KEY]
> Types change nothing about what the program does. They are labels for the developer and for the checker. If you remove every type label, you get working JavaScript.

> [!INAPP]
> Every FreshNest file is TypeScript. The next chapter teaches you to read its labels, and chapter {{g19}} puts them to work in a real file.
>
> FreshNest-এর প্রতিটা file TypeScript। পরের chapter-এ label পড়া শিখবে, আর chapter {{g19}}-এ সেগুলো একটা আসল file-এ কাজ করছে।

## Reading the labels {#b15}

### Basic labels

A label is written after a colon:

```ts
let name: string = "Rahim";
let price: number = 26.5;
let open: boolean = true;
let photos: string[] = [];                 // an array of strings
let ids: number[] | null = null;           // an array of numbers, or null
function money(n: number): string { … }    // takes a number, returns a string
const qty = (kg: number, u: Unit = "KG") => …;   // a parameter with a type and a default
```

Most of the time TypeScript **works out** the type by itself (this is called **type inference**): `const price = 26.5` is a `number` without any label. Labels are written where it cannot guess, mostly on function parameters.

### Union types: "one of these"

> [!LIKE]
> A union type is a **multiple-choice question**: the answer must be (a), (b) or (c). Writing "(d)" is simply wrong, and TypeScript marks it wrong at once.

The bar `|` means **or**. A **union type** allows several types or several exact values:

@code frontend/src/lib/units.ts 2-2 | export type Unit

This creates a new type name, `Unit`, that allows exactly three strings. Anywhere a `Unit` is expected, `"KG"`, `"MON"` or `"TON"` is accepted, and anything else (a typing mistake like `"Mon"`) is a red underline. The same pattern lists the roles and the account states:

@code frontend/src/lib/api.ts 2-3 | export type Role

> [!BN]
> Label লেখা হয় colon-এর পরে: `name: string`, `price: number`, `photos: string[]` (string-এর array)। বেশিরভাগ সময় TypeScript নিজেই type বুঝে নেয় (**type inference**), তাই label লাগে মূলত function-এর parameter-এ। `|` মানে **অথবা**: **union type** কয়েকটা type বা কয়েকটা নির্দিষ্ট মান অনুমতি দেয়। `type Unit = "KG" | "MON" | "TON"` মানে শুধু এই তিনটা লেখাই চলবে; `"Mon"` লিখলে লাল দাগ। Role আর account-এর অবস্থাও এভাবেই লেখা।

### Interfaces: the shape of an object

> [!LIKE]
> An interface is a **blank form**: it says which fields exist and what goes in each ("Phone: 11 digits"). An object is a **filled-in copy** of that form. TypeScript checks every filled-in copy against the blank form.
>
> Interface হলো **খালি ফর্ম**: কোন কোন ঘর আছে আর প্রতিটায় কী লিখতে হবে ("Phone: ১১ সংখ্যা")। Object হলো সেই ফর্মের **পূরণ করা কপি**। TypeScript প্রতিটা পূরণ করা কপি খালি ফর্মের সাথে মিলিয়ে দেখে।

An **interface** describes an object: which properties it has, and the type of each. Here is the shape of an offer (a dealer's offer on a fixed-price listing) as the website receives it from the server:

@code frontend/src/lib/types.ts 29-33 | export interface Offer {

Read it as a form with fields: an offer has an `id` (text), a `status` (one of the offer states), a quantity, a price and a total (numbers), a counter-offer quantity and price that are **either a number or `null`** (there may be no counter-offer), an expiry time and a creation time (ISO date text), a note that may be `null`, the dealer's name and place (an object inside the object), and `mine` (is this my own offer?).

With this interface, VS Code knows every property: type `offer.` and it lists them. If the server's answer changes, the interface is updated once, and TypeScript shows every page that must change.

`type` can describe objects too (`type Point = { x: number; y: number }`). For objects, `interface` and `type` do almost the same thing; FreshNest uses `interface` for data from the server and `type` for unions.

> [!BN]
> **Interface** একটা object-এর আকার বর্ণনা করে: কোন কোন property আছে আর প্রতিটার type কী। `Offer` interface পড়ো একটা ফর্মের মতো: `id` লেখা, `status` offer-এর অবস্থাগুলোর একটা, দাম-পরিমাণ সংখ্যা, counter-offer-এর দাম **সংখ্যা অথবা `null`** (counter-offer নাও থাকতে পারে), dealer-এর নাম আর জায়গা (object-এর ভেতরে object), আর `mine` (এটা কি আমার offer?)। এর ফলে VS Code-এ `offer.` লিখলেই সব property-র তালিকা দেখায়। Server-এর উত্তর বদলালে interface একবার বদলাও, TypeScript দেখিয়ে দেবে কোন কোন page বদলাতে হবে।

### Optional and null

- `note?: string` (a question mark **before** the colon): the property may be **left out** completely.
- `note: string | null`: the property is always there, but its value may be `null`.
- In function parameters, `x?: number` means the caller may leave it out.

FreshNest's server always sends every property and uses `null` for "nothing", so you mostly see `| null`.

### Record: a lookup table

`Record<Key, Value>` is the type of an object used as a lookup table: every key of type `Key` maps to a value of type `Value`:

@code frontend/src/lib/units.ts 4-5 | export const UNIT_KG

`Record<Unit, number>` says: for each of `"KG"`, `"MON"` and `"TON"` there must be a number. If someone later adds a fourth unit to `Unit` and forgets to add it here, TypeScript complains. That is a typical way TypeScript prevents a bug.

> [!BN]
> `note?: string` (colon-এর **আগে** প্রশ্নবোধক) মানে property-টা একদম না-ও থাকতে পারে; `note: string | null` মানে property সবসময় আছে কিন্তু মান `null` হতে পারে। FreshNest-এর server সব property পাঠায় আর "কিছু নেই" বোঝাতে `null` দেয়। `Record<Unit, number>` হলো lookup table-এর type: `"KG"`, `"MON"`, `"TON"` প্রতিটার জন্য একটা সংখ্যা থাকতেই হবে। পরে কেউ নতুন unit যোগ করে এখানে ভুলে গেলে TypeScript সাথে সাথে ধরে ফেলে।

### Generics: a type that is filled in later

> [!LIKE]
> A generic is a **sack with an empty label**: *"This sack holds: ______"*. The same sack is used for potatoes one day and onions the next; whoever fills it writes on the label what is inside. `api<T>` is the sack; `api<{ listings: Listing[] }>` writes "listings" on the label, so everyone who opens it knows what to expect.
>
> Generic হলো **খালি label লাগানো বস্তা**: *"এই বস্তায় আছে: ______"*। একই বস্তা একদিন আলুর জন্য, পরদিন পেঁয়াজের জন্য; যে ভরবে সে label-এ লিখে দেবে ভেতরে কী। `api<T>` হলো বস্তা; `api<{ listings: Listing[] }>` label-এ "listings" লিখে দেয়, তাই যে খুলবে সে জানে কী পাবে।

Some functions work with many kinds of data. The `api()` helper fetches listings on one page and deals on another. A **generic** lets the caller say which type to expect. The `<T>` after the name is a **type parameter**: a blank to be filled in, like a normal parameter but for a type.

```ts
async function api<T>(path: string): Promise<T> { … }   // returns a promise of "T"

const r = await api<{ listings: Listing[] }>("/listings/mine");
r.listings   // TypeScript knows: an array of Listing
```

Read `<{ listings: Listing[] }>` as "this time, T is an object with a `listings` array". `Promise<T>` means "a promise that will give a T". In the same way, `useState<number[] | null>(null)` (Part {{p9}}) says what the state will hold.

The sort helper is generic too, so the same code sorts listings and deals:

@code frontend/src/lib/sort.ts 10-12 | /** Returns a sorted copy.

It takes a list of `T` (`xs: T[]`), a sort key, and an object of small functions that tell it how to read the creation time, the closing time, the value and the count of any `T`; it returns a sorted list of `T` (`): T[]`). When the farmer's My Sales page calls it with listings, `T` is `Listing`; when My Purchases calls it with deals, `T` is `Deal`.

> [!BN]
> কিছু function অনেক ধরনের data নিয়ে কাজ করে: `api()` এক page-এ listing আনে, আরেক page-এ deal। **Generic** দিয়ে caller বলে দেয় কোন type আশা করছে। নামের পরের `<T>` হলো **type parameter**: type-এর জন্য একটা খালি জায়গা, পরে পূরণ হবে। `api<{ listings: Listing[] }>(…)` মানে "এবার T হলো `listings` array-ওয়ালা একটা object"; `Promise<T>` মানে "এমন একটা promise যেটা T দেবে"। Sort helper-ও generic: My Sales থেকে call করলে T হয় `Listing`, My Purchases থেকে হয় `Deal`, কিন্তু code একটাই।

### Three small signs: `as`, `!` and `import type`

> [!TRICK]
> **`as` = "trust me"**, **`!` = "surely not empty"**. Both switch the checker off for one spot, so each one is a small promise by the developer.

- `value as Type` tells TypeScript "trust me, this value is of this type". `api()` ends with `return data as T;`, because the checker cannot know what the server sent. Use it rarely: it switches the check off.
- `value!` (an exclamation mark **after** a value) says "this is surely not `null` or `undefined`". The server writes `req.user!` after a guard has already made sure that a user is logged in.
- `import type { User } from …` (or `import { type User }`) imports only a label. It disappears completely when the labels are removed.

> [!BN]
> `value as Type` মানে TypeScript-কে বলা "বিশ্বাস করো, এটা এই type-এর"; যেমন `api()`-এর শেষে `data as T`, কারণ server কী পাঠিয়েছে checker জানতে পারে না। এটা যাচাই বন্ধ করে দেয়, তাই কম ব্যবহার করতে হয়। কোনো মানের **পরে** `!` মানে "এটা নিশ্চয়ই `null` নয়": server `req.user!` লেখে, কারণ আগেই একটা guard নিশ্চিত করেছে যে user login করা আছে। `import type` শুধু label আনে, চালানোর সময় এটা পুরোপুরি মুছে যায়।

### Reading a type error

A TypeScript error in VS Code (hover the red line) or from `npm run typecheck` reads like this:

```text
src/app/farmer/sales/page.tsx(42,18): error TS2322:
  Type 'string' is not assignable to type 'number'.
```

- `page.tsx(42,18)`: the file, line 42, column 18.
- `Type 'string' is not assignable to type 'number'`: you put text where a number was expected.

Other common ones: `Property 'x' does not exist on type 'Y'` (a misspelled or missing property), `Object is possibly 'null'` (you need `?.` or a check first), `Argument of type … is not assignable to parameter of type …` (a function was called with the wrong kind of value).

> [!MISTAKE]
> Silencing a red line with `as any` or `!` instead of fixing the cause. The error usually points at a real case, such as data that is still `null` while the page loads.

> [!WORDS]
> **TypeScript**: JavaScript with type labels. **type label**: `: string` after a name. **tsc / typecheck**: the checker. **type inference**: TypeScript guesses the type itself. **union**: `A | B`. **literal type**: an exact value like `"KG"`. **interface**: the shape of an object. **optional**: `x?:`. **Record**: a lookup-table type. **generic / type parameter**: `<T>`, a type filled in by the caller. **`as`**: "trust me". **`!`**: "not null".

> [!GUESS]
> `const units: Unit[] = ["KG", "MON", "TONS"];` Where is the mistake? *(Answer: `"TONS"`. The type `Unit` allows only `"KG"`, `"MON"` and `"TON"`, so VS Code underlines `"TONS"` in red.)*

> [!FRIEND]
> "TypeScript is JavaScript with labels that say what kind of value each thing holds, like `price: number` or `unit: "KG" | "MON" | "TON"`. An interface describes the fields of an object, and a generic like `api<T>` lets the caller say what kind of answer to expect. The checker finds mistakes while you type, and the labels are removed before the code runs, so the browser only sees JavaScript."
>
> "TypeScript হলো label লাগানো JavaScript: প্রতিটা জিনিস কী ধরনের মান রাখে তা লেখা থাকে, যেমন `price: number` বা `unit: "KG" | "MON" | "TON"`। Interface একটা object-এর ঘরগুলো বর্ণনা করে, আর `api<T>`-এর মতো generic দিয়ে caller বলে দেয় কী ধরনের উত্তর আশা করছে। লেখার সময়েই checker ভুল ধরে, আর চালানোর আগে label মুছে ফেলা হয়, তাই browser শুধু JavaScript দেখে।"

### Check yourself

Q: What does `type Unit = "KG" | "MON" | "TON"` allow?

A: Exactly one of the three strings `"KG"`, `"MON"` or `"TON"`; any other value is an error before the program runs.

Q: What is the difference between `counterPrice: number | null` and `note?: string`?

A: `counterPrice` is always present but may be `null`; `note` may be missing from the object altogether.

Q: In `api<{ deals: Deal[] }>("/deals")`, what is `T`?

A: An object with a `deals` property that is an array of `Deal`. The function returns a promise of that object.

Q: Do browsers run TypeScript?

A: No. The compiler checks the labels and removes them; the browser and Node.js run the plain JavaScript that is left.

> [!INAPP]
> Next, chapter {{g19}} is a short, complete FreshNest file to practise on. The types of the database tables come from Prisma (chapter {{g6}}).
>
> পরের chapter {{g19}} অনুশীলনের জন্য একটা ছোট, পুরো FreshNest file। Database table-গুলোর type আসে Prisma থেকে (chapter {{g6}})।

## Units: kg, mon and ton {#g19}

> [!LEARNED]
> Chapters {{b8}} (functions), {{b14}} and {{b15}} (type labels).

> [!BN]
> Farmer kg, মন বা টন-এ বিক্রি করতে পারেন, কিন্তু database সবসময় kg আর প্রতি kg-এর দাম রাখে। এই ছোট chapter-এ দুটো আসল file দেখবে যা শুধু function আর type label দিয়ে লেখা: এক unit থেকে আরেক unit-এ রূপান্তর, আর ৩০ মন আলু কীভাবে ১২০০ kg হয়ে save হয়।

Bangladeshi farmers often sell by the **mon** (maund, here 40 kg). FreshNest lets the farmer choose **kg, mon or ton** for each listing, and dealers then see and bid in that unit. But the database always stores **kg** and **price per kg**.

@code backend/src/services/units.ts 1-17 | // Listing display units

@code frontend/src/lib/units.ts 19-24 | /** user input in the unit

| Step | Example: 30 mon of potato at ৳880 per mon |
|---|---|
| The farmer types | quantity `30`, unit **mon**, price `880` |
| The website converts (`toKg`, `toPerKg`) and sends | `quantityKg: 1200`, `pricePerKg: 22`, `unit: "MON"` |
| The database stores | `1200` kg at `22.00` per kg, `unit = MON` |
| Everyone sees (`qtyText`, `priceText`) | "30 mon", "৳880/mon" |

> [!WHY]
> Storing one unit (kg) means all the rules, comparisons and totals work the same way for every listing: the minimum bid raise, the 300 kg small-pickup limit, vehicle capacity, and the admin reports that add up tonnes. Only the display changes.
