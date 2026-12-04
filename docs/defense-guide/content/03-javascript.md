# JavaScript: making things happen {#p3}

JavaScript is the language of FreshNest. The same language runs the pages in the browser and the server on Node.js. This part teaches the pieces you will meet in every code example: values, variables, decisions, functions, arrays and objects, modules, errors, and waiting for answers. Each chapter already shows the idea in real FreshNest code, and ends by saying where else FreshNest uses it.

Keep the browser console open (F12 → Console) while you read, and type every small example.

JavaScript-ই FreshNest-এর ভাষা: browser-এর page আর Node.js-এর server দুটোই এতে লেখা। এই part-এ প্রতিটা code উদাহরণের মূল টুকরোগুলো শিখবে, আর প্রতিটা chapter-এর শেষে দেখবে FreshNest-এ সেটা কোথায় ব্যবহার হয়েছে।

## Values, variables and operators {#b6}

> [!SHORT]
> A program works with values (numbers, text, yes/no), keeps them in named boxes called variables, and combines them with operators.

> [!STORY]
> Karim fills in the *Create listing* form. Product: **"Potato"** (text). Quantity: **30** (a number). Unit: **"MON"** (text from a fixed list). Harvest already done? **Yes** (yes/no). Buy-now price: **left empty** (nothing). Every answer he gives is a *value*, and each value has a *kind*. The website must know the kind: you can multiply 30 by 40, but you cannot multiply "Potato" by 40.
>
> করিম *Create listing* ফর্ম পূরণ করছেন। পণ্য: **"Potato"** (লেখা)। পরিমাণ: **30** (সংখ্যা)। একক: **"MON"**। ফসল তোলা হয়ে গেছে? **হ্যাঁ** (হ্যাঁ/না)। Buy-now দাম: **খালি** (কিছু নেই)। তার প্রতিটা উত্তর একটা *value*, আর প্রতিটা value-এর একটা *ধরন* আছে। Website-কে ধরনটা জানতে হয়: ৩০-কে ৪০ দিয়ে গুণ করা যায়, কিন্তু "Potato"-কে ৪০ দিয়ে গুণ করা যায় না।

### Values

A **value** is one piece of data. JavaScript has a few kinds (**types**) of values:

| Type | Examples | Used for |
|---|---|---|
| **number** | `42`, `26.5`, `-3` | quantities, prices, counts |
| **string** (text) | `"Potato"`, `'Bogura'`, `` `FN-1001` `` | names, messages, ids |
| **boolean** | `true`, `false` | yes/no answers: is it open? is it mine? |
| **null** | `null` | "no value on purpose" (a listing that has no buy-now price) |
| **undefined** | `undefined` | "no value was given at all" |
| **object** | `{ name: "Rahim", district: "Bogura" }` | a thing with named parts (explained below) |
| **array** | `[6, 26, 40]` | a list (explained below) |

A string is text between quotes. Double `"…"` and single `'…'` quotes mean the same. Backticks `` `…` `` are special (template strings, below).

> [!BN]
> **Value** হলো একটা data-র টুকরো। এর কয়েকটা ধরন (**type**) আছে: **number** (সংখ্যা: দাম, পরিমাণ), **string** (লেখা, quote-এর ভেতরে: `"Potato"`), **boolean** (হ্যাঁ/না: `true` বা `false`), **null** (ইচ্ছা করে "কোনো মান নেই"), **undefined** (কোনো মান দেওয়াই হয়নি), **object** (নাম দেওয়া অংশসহ একটা জিনিস), আর **array** (তালিকা)।

### Variables: const and let

> [!LIKE]
> A variable is a **labelled jar in the kitchen**. The label says "salt"; inside is the salt. `const` is a jar whose label is **glued on for good**: it will always be the salt jar. `let` is a jar you may **empty and refill** with something new.
>
> Variable হলো রান্নাঘরের **লেবেল লাগানো বয়াম**। লেবেলে লেখা "লবণ", ভেতরে লবণ। `const` হলো এমন বয়াম যার লেবেল **স্থায়ীভাবে আঠা দিয়ে লাগানো**: সবসময় লবণের বয়ামই থাকবে। `let` হলো এমন বয়াম যেটা **খালি করে আবার অন্য কিছু ভরা** যায়।

Here is what happens to the jars, line by line:

| Line | `pricePerKg` | `bids` |
|---|---|---|
| `const pricePerKg = 26.5;` | 26.5 | (not made yet) |
| `let bids = 3;` | 26.5 | 3 |
| `bids = bids + 1;` | 26.5 | 4 (take 3, add 1, put 4 back) |

A **variable** is a name that holds a value, like a labelled box. You make one with `const` or `let`:

```ts
const pricePerKg = 26.5;      // const: this name will never point to another value
let bids = 3;                 // let: this name can change later
bids = bids + 1;              // now bids is 4
```

- Use `const` almost always. FreshNest uses `const` for nearly every variable, because a name that never changes is easier to follow.
- Use `let` only when the value really must change (a counter, a total that grows).
- The `=` sign means **"put this value into the box"**, not "is equal to".

A name may contain letters, digits, `_` and `$`, but cannot start with a digit. By habit, names are written in **camelCase**: the first word small, every next word with a capital letter (`pricePerKg`, `minIncrement`, `bidEndsAt`).

> [!BN]
> **Variable** হলো একটা নাম যার ভেতরে একটা মান রাখা থাকে, নাম লেখা বাক্সের মতো। `const` দিয়ে বানানো নাম পরে আর অন্য মান পায় না; `let` দিয়ে বানানো নামের মান পরে বদলানো যায়। FreshNest-এ প্রায় সব জায়গায় `const`। এখানে `=` মানে "এই মানটা বাক্সে রাখো", "সমান" নয়। নাম সাধারণত **camelCase**-এ লেখা হয়: প্রথম শব্দ ছোট হাতের, পরের প্রতিটা শব্দ বড় হাতের অক্ষরে শুরু (`pricePerKg`)।

### Operators

> [!TRICK]
> **One `=` pours, three `===` weigh.** `x = 5` pours 5 into the jar `x`. `x === 5` puts `x` and 5 on a scale and answers `true` or `false`.

> [!GUESS]
> What is `"30" + 40`, and what is `30 + 40`? *(Answer: `"3040"` and `70`. With text on either side, `+` joins text; only two numbers are added. That is why the server converts form values to numbers before doing maths.)*

**Operators** combine values:

| Kind | Operators | Example → result |
|---|---|---|
| Maths | `+ - * / %` | `1200 / 40` → `30`; `7 % 3` → `1` (remainder) |
| Join text | `+` | `"FN-" + 1001` → `"FN-1001"` |
| Compare | `=== !== < > <= >=` | `3 === 3` → `true`; `"OPEN" !== "SOLD"` → `true` |
| And / or / not | `&& \|\| !` | `true && false` → `false`; `!true` → `false` |

Always compare with **three** equals signs: `===` ("is exactly equal") and `!==` ("is not equal"). The older `==` tries to convert types first (`"3" == 3` is `true`), which causes surprises; FreshNest never uses it.

`&&` and `||` do more than give `true` or `false`; they return one of their two sides:

- `a && b`: if `a` is "falsy", the answer is `a`; otherwise it is `b`. React uses this to show something only sometimes: `{error && <div>{error}</div>}` shows the box only when there is an error message.
- `a || b`: if `a` is "truthy", the answer is `a`; otherwise `b`.

**Falsy** values are `false`, `0`, `""` (empty text), `null`, `undefined` and `NaN`. Everything else is **truthy**, including `"0"`, `[]` and `{}`.

> [!BN]
> **Operator** মান-গুলোকে জোড়া লাগায় বা তুলনা করে। গণিত: `+ - * /`, আর `%` মানে ভাগশেষ। তুলনা সবসময় **তিনটা** সমান চিহ্ন দিয়ে: `===` (ঠিক সমান) আর `!==` (সমান নয়); পুরোনো `==` আগে type বদলে নেয়, তাই ভুল হয়। `&&` মানে "এবং", `||` মানে "অথবা", `!` মানে "না"। `false`, `0`, খালি লেখা `""`, `null`, `undefined` হলো **falsy**; বাকি সব **truthy**। React-এ `{error && <div>…</div>}` মানে error থাকলে তবেই box-টা দেখাও।

### Template strings

Text between backticks can contain values inside `${ }`:

```ts
const name = "Potato";
const code = 1001;
const msg = `${name} FN-${code}: new highest bid`;   // "Potato FN-1001: new highest bid"
```

The FreshNest server writes its notifications this way, for example `` `${name} ${code(r.l.code)}: new highest bid ${priceText(price, r.l.unit)}.` `` in the bidding code.

### Safe access: `?.` and `??`

> [!LIKE]
> You ask a neighbour: "What is the name of Hasan's son's school?" If Hasan has no son, a careless neighbour gets confused and stops talking (the program crashes). `?.` is the polite neighbour who says *"He has no son, so: no answer."* `??` adds a backup: *"…so I will say 'not known'."*
>
> তুমি প্রতিবেশীকে জিজ্ঞেস করলে: "হাসানের ছেলের স্কুলের নাম কী?" হাসানের ছেলে না থাকলে অসাবধান প্রতিবেশী গুলিয়ে ফেলে চুপ হয়ে যান (program crash করে)। `?.` হলো ভদ্র প্রতিবেশী, যিনি বলেন *"ওনার তো ছেলেই নেই, তাই উত্তর নেই।"* `??` একটা বিকল্প যোগ করে: *"…তাহলে বলি 'জানা নেই'।"*

Data from a server is often missing a part: a dealer may have no district yet, a listing may have no bids yet. Reading a part of something that does not exist crashes the program (`Cannot read properties of null`). Two short operators prevent this:

- `a?.b` (**optional chaining**): "if `a` exists, give `a.b`; if `a` is `null` or `undefined`, give `undefined` instead of crashing".
- `a ?? b` (**nullish coalescing**): "use `a`, but if it is `null` or `undefined`, use `b`".

```ts
const user = { name: "Hasan", district: null };
user.district?.id            // undefined (no crash)
user.district?.id ?? null    // null
const min = l.minIncrement ?? 0.5;   // a missing minimum step counts as ৳0.50
```

You will see `?.` and `??` in almost every FreshNest file. The Marketplace page passes the dealer's own district to the district dropdown like this: `mine={user?.district?.id ?? null}`. Read it as: "the id of the district of the user; if there is no user or no district, `null`".

> [!BN]
> Backtick-এর ভেতরের লেখায় `${ }` দিয়ে মান বসানো যায়: `` `FN-${code}` ``। Server থেকে আসা data-র কোনো অংশ প্রায়ই থাকে না (dealer-এর district নেই, listing-এ এখনো bid নেই)। না-থাকা জিনিসের অংশ পড়তে গেলে program crash করে। তাই `a?.b` মানে "`a` থাকলে `a.b` দাও, না থাকলে crash না করে `undefined` দাও"; আর `a ?? b` মানে "`a` দাও, কিন্তু সেটা `null`/`undefined` হলে `b` দাও"। `user?.district?.id ?? null` পড়ো এভাবে: "user-এর district-এর id; user বা district না থাকলে `null`"।

> [!MISTAKE]
> `??` and `||` look alike but differ: `0 || 5` is `5` (because `0` is falsy) while `0 ?? 5` is `0` (because `0` is not null). For numbers that may be `0`, such as a count of bids, use `??`.

> [!TRY]
> In the console: `const a = null; a?.name` then `a ?? "nothing"` then `` `Total: ${5 * 40} kg` ``.

> [!INAPP]
> FreshNest's numbers and sums: the kg, mon and ton conversions in chapter {{g19}}, and the business rules in `rules.ts` in chapter {{g8}}.
>
> FreshNest-এর সংখ্যা আর হিসাব: kg, মন, টনের রূপান্তর chapter {{g19}}-এ, আর ব্যবসার নিয়ম (`rules.ts`) chapter {{g8}}-এ।

## Decisions and repeats {#b7}

> [!SHORT]
> `if` lets the program choose what to do, and loops let it do the same thing for every item in a list.

> [!STORY]
> Hasan types ৳26 and presses **Bid**. But Rubel's bid is already ৳27, and the minimum step is ৳0.50, so the lowest allowed bid is ৳27.50. The server must *decide*: if the bid is too low, refuse it with a message; otherwise, save it. Every rule of FreshNest is a decision like this.
>
> হাসান ৳২৬ লিখে **Bid** চাপলেন। কিন্তু রুবেলের bid ইতিমধ্যে ৳২৭, আর সর্বনিম্ন ধাপ ৳০.৫০, তাই কমপক্ষে ৳২৭.৫০ দিতে হবে। Server-কে *সিদ্ধান্ত* নিতে হয়: bid কম হলে message দিয়ে ফিরিয়ে দাও, না হলে save করো। FreshNest-এর প্রতিটা নিয়মই এমন একটা সিদ্ধান্ত।

@flow Hasan bids ৳26 -> is 26 < 27.50 ? -> yes: refuse "at least ৳27.50" -> no: save the bid

### if and else

> [!LIKE]
> `if` is the **traffic police at a junction**: *if the road is full, stop the cars; otherwise, let them go*. `else if` adds more choices: *if a VIP car comes, open the side lane*. Only one of the choices happens.

`if` runs some code only when a condition is truthy; `else` runs other code when it is not:

```ts
if (price < min) {
  return "Your bid is too low.";
} else if (top && top.dealerId === me.id) {
  return "You already have the highest bid.";
} else {
  saveTheBid();
}
```

The condition goes in round brackets `( )`; the code to run goes in curly brackets `{ }`, called a **block**. When a block has only one line, the brackets can be left out: `if (!user) return res.status(401).json(…);`. The server uses this short form for every check.

### The ternary: `condition ? a : b`

`condition ? a : b` is a one-line if/else that **gives a value**: `a` when the condition is truthy, otherwise `b`.

```ts
const label = count === 1 ? "1 bid" : `${count} bids`;
```

Ternaries can be chained, one after another. The district dropdown uses a chain to write its summary text:

@code frontend/src/components/common/DistrictPicker.tsx 37-37 | const summary = all ?

Read it from left to right, like a list of questions:

1. Are all districts chosen? → show `"All districts"`.
2. Otherwise, is the list of chosen names empty? → `"No district chosen"`.
3. Otherwise, are there 3 names or fewer? → show them joined with commas: `"Bogura, Rajshahi"`.
4. Otherwise → `"5 districts"`.

> [!BN]
> `if` কিছু code শুধু তখনই চালায় যখন শর্ত সত্য; `else` না হলে অন্য code চালায়। শর্ত থাকে `( )`-এর ভেতরে, চালানোর code থাকে `{ }`-এর ভেতরে (**block**)। `শর্ত ? a : b` হলো এক লাইনের if/else যা একটা **মান দেয়**: শর্ত সত্য হলে `a`, না হলে `b`। এগুলো পরপর জোড়া লাগানো যায়: district dropdown-এর summary লাইন প্রশ্নের তালিকার মতো পড়ো: সব district? → "All districts"; কিছুই নেই? → "No district chosen"; ৩টা বা কম? → নামগুলো কমা দিয়ে; না হলে → "5 districts"।

### Loops: doing something for every item

> [!LIKE]
> A loop is **weighing every sack on the truck**: take the first sack, weigh it, write it down; take the next sack… until no sacks are left. You write the instruction once; the computer repeats it for each sack.

| Round | `p` | Printed |
|---|---|---|
| 1 | 25 | `Bid: ৳25` |
| 2 | 26 | `Bid: ৳26` |
| 3 | 26.5 | `Bid: ৳26.5` |
| — | (no items left) | the loop ends |

A **loop** repeats a block. The most readable loop goes through every item of a list:

```ts
const prices = [25, 26, 26.5];
for (const p of prices) {
  console.log("Bid: ৳" + p);   // runs 3 times
}
```

`console.log(…)` prints a value in the console or the terminal; developers use it to look inside a running program. FreshNest code rarely writes loops by hand. It mostly uses array methods such as `map` and `filter` (chapter "Arrays and objects"), which are loops with a name that says what they do.

> [!BN]
> **Loop** একটা block বারবার চালায়। `for (const p of prices) { … }` মানে তালিকার প্রতিটা জিনিসের জন্য block-টা একবার করে চালাও। `console.log(…)` console বা terminal-এ একটা মান ছাপায়; চলমান program-এর ভেতরে কী হচ্ছে দেখতে developer-রা এটা ব্যবহার করে। FreshNest-এ হাতে লেখা loop কম; বেশিরভাগ জায়গায় `map`, `filter`-এর মতো array method ব্যবহার করা হয়েছে।

> [!INAPP]
> Almost every rule in FreshNest is an `if`: see `rules.ts` in chapter {{g8}}, and the checks before a bid is accepted in chapter {{g10}}.
>
> FreshNest-এর প্রায় প্রতিটা নিয়মই একটা `if`: দেখো chapter {{g8}}-এর `rules.ts`, আর bid গ্রহণের আগের যাচাই chapter {{g10}}-এ।

## Functions {#b8}

> [!SHORT]
> A function is a named machine: you put values in, it gives one answer out, and you can use it again and again.

> [!STORY]
> Karim types "30 mon". The server always works in kg, so the website must turn 30 mon into 1200 kg. It has to do this on the Create listing form, on the Edit form, on the bid box and in many other places. Instead of writing `30 × 40` in twenty places, the developer writes one function, `toKg`, once, and *calls* it wherever it is needed.
>
> করিম লিখলেন "30 mon"। Server সবসময় kg-তে কাজ করে, তাই website-কে ৩০ মন-কে ১২০০ kg বানাতে হয়। এটা Create listing ফর্মে, Edit ফর্মে, bid box-এ, আরো অনেক জায়গায় করতে হয়। বিশ জায়গায় `30 × 40` লেখার বদলে developer একবার `toKg` নামের একটা function লেখেন, আর যেখানে দরকার সেখানে সেটা *call* করেন।

### What a function is

> [!LIKE]
> A function is a **rice mill**. You pour paddy in (the **input**), the machine does its work, and rice comes out (the **output**, the `return` value). The same mill works for 1 mon of paddy or 30 mon; it does not need to be rebuilt each time. The parameters are the **openings where you pour things in**.
>
> Function হলো একটা **চালের কল**। ধান ঢালো (**input**), যন্ত্র নিজের কাজ করে, চাল বেরোয় (**output**, `return` মান)। একই কল ১ মন ধানেও চলে, ৩০ মনেও চলে; প্রতিবার নতুন করে বানাতে হয় না। Parameter হলো **যে মুখ দিয়ে জিনিস ঢালা হয়**।

What happens inside `toKg(30, 40)`, step by step:

| Step | What the computer does |
|---|---|
| 1 | puts `30` into the parameter `amount` and `40` into `unitKg` |
| 2 | works out `amount * unitKg`: 30 × 40 = 1200 |
| 3 | `return` hands 1200 back to the place that called the function |
| 4 | the parameters are thrown away; the next call starts fresh |

A **function** is a named recipe: a block of code you write once and **call** (run) many times, each time with different inputs.

```ts
function toKg(amount, unitKg) {     // make the recipe: name, then the inputs
  return amount * unitKg;           // the answer it gives back
}

toKg(30, 40);    // call it: 1200
toKg(2, 1000);   // call it again: 2000
```

- The names in brackets when you make it (`amount`, `unitKg`) are **parameters**: empty boxes for the inputs.
- The values you pass when you call it (`30`, `40`) are **arguments**.
- `return` ends the function and gives back the answer. A function without `return` gives back `undefined`.
- A parameter can have a **default value**, used when the caller leaves it out: `function qty(kg, unit = "KG")`.

> [!BN]
> **Function** হলো একটা নাম দেওয়া রেসিপি: একবার লেখা code, যেটা বিভিন্ন input দিয়ে বারবার **call** (চালানো) করা যায়। বানানোর সময় bracket-এর নামগুলো (`amount`, `unitKg`) হলো **parameter**, input-এর জন্য খালি বাক্স। Call করার সময় যে মান দাও (`30`, `40`) সেগুলো **argument**। `return` function শেষ করে উত্তর ফেরত দেয়। Parameter-এর **default value** থাকতে পারে: caller না দিলে সেটাই ব্যবহার হয়।

### Arrow functions

A shorter way to write a function is the **arrow function**, with `=>`:

```ts
const toKg = (amount, unitKg) => amount * unitKg;   // same as the function above
const double = (x) => x * 2;
const hello = () => "Hello";                        // no inputs
```

When the part after `=>` is a single value (no `{ }`), it is returned automatically. With `{ }` you write `return` yourself, as in a normal function.

The real unit converters of FreshNest are arrow functions. The `: number` and `: Unit` labels are TypeScript (Part {{p4}}); for now read past them:

@code frontend/src/lib/units.ts 10-11,20-21 | /** 1200 kg → "30 mon" */

- `qty(1200, "MON")`: divide 1200 by 40 (the kg in one mon), format the number, add the label: `"30 mon"`. If no unit is given, `u` is `"KG"`.
- `toKg(30, "MON")`: multiply 30 by 40 and round: `1200`. The website uses it when a farmer types "30 mon" in the Create listing form, because the server always works in kg.
- `/** … */` above a function is a comment that describes it (a doc comment). VS Code shows it when you hover the function's name.

> [!BN]
> `=>` দিয়ে লেখা ছোট function-কে বলে **arrow function**: `const double = (x) => x * 2;`। `=>`-এর পরে শুধু একটা মান থাকলে সেটা নিজে থেকেই return হয়। FreshNest-এর একক বদলানোর function-গুলো arrow function: `qty(1200, "MON")` ১২০০-কে ৪০ দিয়ে ভাগ করে `"30 mon"` লেখা দেয়; `toKg(30, "MON")` ৩০-কে ৪০ দিয়ে গুণ করে `1200` দেয়। Farmer "30 mon" লিখলে website এটা দিয়েই kg বানায়, কারণ server সবসময় kg-তে কাজ করে।

### Functions are values too

> [!LIKE]
> A callback is like **leaving your phone number at a shop**: "call me when the new stock arrives." You do not stand at the counter waiting. When the stock comes, the shopkeeper calls you back. In code you leave a function, and someone else calls it at the right moment: when the button is clicked, when the request arrives, when the timer ends.
>
> Callback হলো **দোকানে নিজের phone নম্বর রেখে আসার** মতো: "নতুন মাল এলে ফোন দিও।" তুমি counter-এ দাঁড়িয়ে থাকো না; মাল এলে দোকানদার তোমাকে ফোন করেন। Code-এ তুমি একটা function রেখে আসো, আর ঠিক সময়ে (button click হলে, request এলে, timer শেষ হলে) অন্য কেউ সেটা call করে।

A function can be stored in a variable, passed to another function, and returned from a function, just like a number. A function that you pass to another function is called a **callback**: "call this back when you need it".

```ts
button.addEventListener("click", () => alert("Clicked!"));   // run this when clicked
setTimeout(() => console.log("2 seconds later"), 2000);       // run this after 2000 ms
```

This idea is everywhere: `onClick={() => setOpen(!open)}` in a React page, `(req, res) => { … }` in an Express route, `(l) => l.status === "OPEN"` in a `filter`. In each case you hand over a function, and someone else calls it at the right moment.

> [!BN]
> Function-ও একটা মান: variable-এ রাখা যায়, অন্য function-কে দেওয়া যায়। অন্য function-কে দেওয়া function-কে বলে **callback**: "দরকারের সময় এটা call করো"। `onClick={() => …}` (click হলে চালাও), Express-এর `(req, res) => { … }` (request এলে চালাও), `filter`-এর `(l) => …` (প্রতিটা listing-এর জন্য চালাও) সবই callback: তুমি একটা function দিয়ে দাও, আর ঠিক সময়ে অন্য কেউ সেটা চালায়।

> [!INAPP]
> Chapter {{g19}} reads two whole FreshNest files made of small functions (the unit converters), and `rules.ts` in chapter {{g8}} is a file of functions too.
>
> Chapter {{g19}}-এ ছোট ছোট function দিয়ে লেখা দুটো পুরো FreshNest file পড়বে (unit রূপান্তর); chapter {{g8}}-এর `rules.ts`-ও function-এরই file।

## Arrays and objects {#b9}

> [!SHORT]
> An object is one thing with named parts (like a form), an array is a list of things, and most data in FreshNest is a list of objects.

> [!STORY]
> Hasan opens the Marketplace and sees 12 cards. Each card is one listing: product, quantity, price, farmer, place. In the code, each card is an **object** (one thing with named parts), and the 12 cards together are an **array** (a list). When Hasan picks a filter, the website keeps some cards and hides others: that is an array method called `filter`.
>
> হাসান Marketplace খুলে ১২টা card দেখলেন। প্রতিটা card একটা listing: পণ্য, পরিমাণ, দাম, farmer, জায়গা। Code-এ প্রতিটা card একটা **object** (নাম দেওয়া অংশসহ একটা জিনিস), আর ১২টা মিলে একটা **array** (তালিকা)। Filter বাছলে website কিছু card রাখে, বাকিগুলো লুকায়: এটা `filter` নামের একটা array method।

### Objects: one thing with named parts

> [!LIKE]
> An object is a **filled-in form**, like an NID card: *Name: Karim Uddin. District: Bogura. Phone: 01712345678.* Each field has a name (the **property**) and a value. `karim.district` means "read the District field of Karim's form".

An **object** groups values under names, called **properties** (or **keys**). It is written in curly brackets:

```ts
const listing = {
  code: 1001,
  product: "Potato",
  quantityKg: 1200,
  status: "OPEN",
  farmer: { name: "Rahim", district: "Bogura" },   // an object inside an object
};

listing.product            // "Potato"   (dot to read a property)
listing.farmer.district    // "Bogura"
listing["status"]          // "OPEN"     (brackets: the name can be in a variable)
listing.status = "SOLD";   // change a property
```

FreshNest uses objects as small lookup tables too. This one answers "how many kg are in one unit?":

@code frontend/src/lib/units.ts 4-4 | export const UNIT_KG

`UNIT_KG["MON"]` is `40`; `UNIT_KG[u]` reads the entry for whatever unit is in the variable `u`.

> [!BN]
> **Object** কয়েকটা মানকে নাম দিয়ে একসাথে রাখে; নামগুলোকে বলে **property** বা **key**। `{ }` দিয়ে লেখা হয়। Property পড়া হয় dot দিয়ে (`listing.product`) বা bracket দিয়ে (`listing["status"]`); bracket-এ নামটা variable-এও থাকতে পারে। FreshNest-এ `UNIT_KG` object একটা ছোট lookup table: `UNIT_KG["MON"]` হলো `40`, মানে এক মন-এ ৪০ kg।

### Arrays: a list

> [!LIKE]
> In a Bangladeshi building the lift shows **G, 1, 2, 3**: the ground floor comes before the "first" floor. Arrays count the same way: the first item is number **0**, the second is number 1. `districts[0]` is the ground floor.
>
> বাংলাদেশের ভবনের lift-এ লেখা থাকে **G, 1, 2, 3**: "প্রথম তলার" আগে নিচতলা। Array-ও এভাবে গোনে: প্রথম জিনিসের নম্বর **0**, দ্বিতীয়টার 1। `districts[0]` হলো নিচতলা।

An **array** is an ordered list in square brackets. Each item has a position number, the **index**, which starts at **0**:

```ts
const districts = ["Bogura", "Rajshahi", "Dhaka"];
districts[0]          // "Bogura"   (the first item is number 0)
districts.length      // 3
districts.includes("Dhaka")   // true
```

Data from the server is mostly arrays of objects: a list of listings, each listing an object.

### Array methods: map, filter, find, some

> [!LIKE]
> Think of a heap of potato sacks at the haat:
>
> - `filter` is **sorting**: keep only the good sacks, put the rotten ones aside.
> - `map` is **doing the same job to every sack**: write the weight on each one. You get as many results as sacks.
> - `find` is **searching for the first sack** with Karim's name on it.
> - `some` is asking **"is there at least one wet sack?"** (yes or no).
> - `reduce` (next section) is **putting every sack on the scale** and reading one total.
>
> হাটের আলুর বস্তার স্তূপ ভাবো: `filter` হলো **বাছাই** (ভালো বস্তা রাখো, পচা সরাও); `map` হলো **প্রতিটা বস্তায় একই কাজ** (প্রতিটার গায়ে ওজন লেখো); `find` হলো **করিমের নাম লেখা প্রথম বস্তাটা খোঁজা**; `some` হলো **"অন্তত একটা ভেজা বস্তা আছে কি?"** (হ্যাঁ/না); আর `reduce` হলো **সব বস্তা দাঁড়িপাল্লায় তুলে একটা মোট ওজন পড়া**।

@flow [25, 27, 26.5] -> filter(p > 25.5) -> [27, 26.5] -> map(p × 40) -> [1080, 1060]

Arrays have built-in functions (**methods**) that take a callback and run it for every item:

| Method | What it gives back | Example |
|---|---|---|
| `filter(fn)` | a new array with only the items where `fn` is truthy | `ls.filter((l) => l.status === "OPEN")` → open listings |
| `map(fn)` | a new array with `fn`'s answer for each item | `ds.map((d) => d.name)` → `["Bogura", "Dhaka"]` |
| `find(fn)` | the **first** item where `fn` is truthy, or `undefined` | `users.find((u) => u.phone === p)` |
| `some(fn)` | `true` if **at least one** item passes | `bids.some((b) => b.mine)` |
| `includes(x)` | `true` if `x` is in the list | `[6, 26].includes(6)` → `true` |
| `join(sep)` | all items as one text | `["Bogura", "Dhaka"].join(", ")` → `"Bogura, Dhaka"` |
| `flatMap(fn)` | like `map`, but lists returned by `fn` are joined into one list | all offers of all listings |

None of these change the original array; they make a new one. Methods can be **chained**: `ds.filter(…).map(…)` first keeps some items, then turns each into something else.

> [!BN]
> **Array** হলো `[ ]`-এর ভেতরে সাজানো তালিকা। প্রতিটা জিনিসের একটা অবস্থান নম্বর (**index**) আছে, যা **0** থেকে শুরু হয়, তাই প্রথম জিনিস `districts[0]`। Array-র নিজস্ব function (**method**) আছে যারা প্রতিটা জিনিসের জন্য একটা callback চালায়: `filter` শুধু শর্ত মেলা জিনিসগুলো রাখে, `map` প্রতিটাকে অন্য কিছুতে বদলায়, `find` প্রথম মেলা জিনিসটা দেয়, `some` বলে অন্তত একটা মেলে কিনা। এগুলো আসল array বদলায় না, নতুন array বানায়, আর পরপর জোড়া লাগানো (**chain**) যায়।

### reduce and sort

How `[100, 250, 50].reduce((sum, x) => sum + x, 0)` gets to 400:

| Round | `sum` (total so far) | `x` (next item) | `sum + x` |
|---|---|---|---|
| start | 0 (the starting value) | — | — |
| 1 | 0 | 100 | 100 |
| 2 | 100 | 250 | 350 |
| 3 | 350 | 50 | **400** (the answer) |

- `reduce(fn, start)` walks through the list and builds **one** value, such as a total. `fn` receives the total so far and the next item: `[100, 250, 50].reduce((sum, x) => sum + x, 0)` → `400`.
- `sort(compare)` puts the items in order. `compare(a, b)` must return a **negative** number if `a` should come first, a **positive** number if `b` should come first, and `0` if it does not matter. `[3, 1, 2].sort((a, b) => a - b)` → `[1, 2, 3]`; `b - a` gives the reverse order.

`sort` is the one method above that **changes** the array itself. That is why FreshNest's sort helper copies the list first with `[...xs]` (next section) and sorts the copy.

> [!BN]
> `reduce` পুরো তালিকা ঘুরে **একটা** মান বানায়, যেমন যোগফল: callback পায় এখন পর্যন্ত যোগফল আর পরের জিনিস। `sort` তালিকা সাজায়: তুলনার function `a` আগে যাবে হলে ঋণাত্মক সংখ্যা, `b` আগে যাবে হলে ধনাত্মক সংখ্যা দেয়; `(a, b) => a - b` ছোট থেকে বড়, `b - a` বড় থেকে ছোট। `sort` আসল array-টাই বদলে ফেলে, তাই FreshNest আগে `[...xs]` দিয়ে কপি বানিয়ে কপিটা সাজায়।

### Spread and destructuring

> [!LIKE]
> Spread is a **photocopy with one change**: copy Karim's form, then write a new phone number on the copy. The original form stays as it was. Destructuring is **taking out only what you need** from a bag: from the server's answer, take out just the `user`.

Three dots `...` (**spread**) unpack an array or object into a new one:

```ts
const chosen = [6, 26];
const more = [...chosen, 40];            // [6, 26, 40]  (a new array; chosen is unchanged)
const f = { product: "1", mode: "" };
const f2 = { ...f, mode: "BID" };         // copy f, then change one property
```

The second pattern, *copy and change one property*, is how every React page updates its form state (Part {{p9}}): `setF({ ...f, upazilaId: "" })`.

**Destructuring** does the opposite: it takes parts out into variables:

```ts
const { user } = await api(…);             // same as: const user = (…).user
const [open, setOpen] = useState(false);   // first item → open, second → setOpen
```

> [!BN]
> তিনটা dot `...` (**spread**) একটা array বা object খুলে নতুনটার ভেতরে ঢেলে দেয়: `[...chosen, 40]` পুরোনোগুলো রেখে নতুন একটা যোগ করে; `{ ...f, mode: "BID" }` f-এর কপি বানিয়ে একটা property বদলায়, React page-এর form এভাবেই update হয়। **Destructuring** উল্টো কাজ করে: অংশগুলো বের করে variable-এ রাখে: `const { user } = …` মানে উত্তরের `user` অংশটা নাও; `const [open, setOpen] = …` মানে তালিকার প্রথমটা `open`, দ্বিতীয়টা `setOpen`।

### The real thing: the farmer's dashboard

Now read six real lines from the farmer's dashboard page. They turn the farmer's listings (`ls`) and deals (`deals`) into the numbers on the dashboard cards:

@code frontend/src/app/farmer/page.tsx 26-31 | const open = ls?.filter

1. `open`: the listings whose status is `"OPEN"`. `ls?.` because the list is still `null` while the page is loading; `?? []` makes it an empty list in that case.
2. `offers`: for every open listing, keep its offers that are still `"PENDING"`, and turn each into a pair `{ l, o }` (the listing and the offer). `flatMap` joins the small lists into one list for the "offers waiting for you" box.
3. `noSale`: listings that ended without a sale and may be relisted.
4. `urgent`: open listings marked urgent (close to their expiry).
5. `active`: deals that are neither completed nor cancelled.
6. `month`: keep the deals that are not cancelled and were made in this calendar month, then add up their totals with `reduce`, starting from `0`. This is the "this month" earnings card.

> [!BN]
> Farmer dashboard-এর এই ছয় লাইন listing আর deal-এর তালিকা থেকে card-এর সংখ্যাগুলো বানায়। `open`: যে listing-এর status `"OPEN"` (page load হওয়ার সময় তালিকা `null`, তাই `?.` আর `?? []`)। `offers`: প্রতিটা খোলা listing-এর এখনো `"PENDING"` offer-গুলো, listing সহ জোড়া করে (`flatMap` ছোট তালিকাগুলো এক তালিকায় জোড়ে)। `noSale`: বিক্রি ছাড়া শেষ হওয়া listing। `urgent`: মেয়াদ শেষের কাছাকাছি listing। `active`: শেষ বা বাতিল হয়নি এমন deal। `month`: এই মাসের বাতিল-না-হওয়া deal-গুলোর total `reduce` দিয়ে যোগ করা।

> [!TRY]
> In the console: `const ps = [25, 27, 26.5];` then `ps.filter((p) => p > 25.5)`, `ps.map((p) => p * 40)`, `ps.reduce((s, p) => s + p, 0)` and `[...ps].sort((a, b) => b - a)`.

> [!WORDS]
> **value / type**: one piece of data / its kind. **variable**: a named box (`const`, `let`). **operator**: `+`, `===`, `&&` … **truthy / falsy**. **template string**: `` `…${x}…` ``. `?.` / `??`: safe read / fallback value. **function, parameter, argument, return**. **arrow function**: `(x) => …`. **callback**: a function you hand over to be called later. **object / property**: `{ name: … }`. **array / index**: `[…]`, starting at 0. **method**: a function that belongs to a value (`ls.filter`). **spread**: `...`. **destructuring**: `const { a } = obj`.

> [!INAPP]
> Every Prisma query is an object (chapter {{g6}}), the Marketplace filters are objects and arrays (chapter {{g27}}), and every list of listings, bids or deals is an array.
>
> প্রতিটা Prisma query একটা object (chapter {{g6}}), Marketplace-এর filter-গুলো object আর array (chapter {{g27}}), আর listing, bid বা deal-এর প্রতিটা তালিকা একটা array।

## Modules: import and export {#b10}

> [!SHORT]
> Each file keeps its code to itself unless it exports it; other files import what they need.

> [!LIKE]
> A **shomiti (cooperative)** keeps a shared tool shed. A farmer who owns a good sprayer may **put it in the shed** for others (`export`). Another farmer **borrows** it from the shed (`import`) instead of buying his own. What a farmer keeps at home (not exported) nobody else can use.
>
> একটা **সমিতির** সবার জন্য একটা যন্ত্রপাতির ঘর আছে। কোনো farmer-এর ভালো একটা spray যন্ত্র থাকলে তিনি সেটা **ঘরে রেখে দেন** অন্যদের জন্য (`export`)। আরেকজন নিজে না কিনে সেখান থেকে **ধার নেন** (`import`)। যা নিজের বাড়িতে রাখা (export করা নয়), সেটা আর কেউ ব্যবহার করতে পারে না।

### One file, one module

A big program is split into many files. Each file is a **module**: its variables are private to it, unless it **exports** them. Another file **imports** what it needs:

```ts
// units.ts
export const UNIT_KG = { KG: 1, MON: 40, TON: 1000 };
export const toKg = (v, u) => Math.round(v * UNIT_KG[u]);

// another file
import { toKg } from "@/lib/units";
toKg(30, "MON");   // 1200
```

- `export const …` (a **named export**) is imported with curly brackets and the same name: `import { toKg } from …`.
- `export default …` (the **default export**, one per file) is imported without brackets, under any name: `import Link from "next/link"`. Every Next.js page file has `export default function …`.
- `from "react"` or `from "express"` (no dot or slash at the start) means a **package** from `node_modules`.
- `from "./x"` or `from "../lib/db.js"` means a file of the project, found from the current file's folder.
- `from "@/lib/api"` is a shortcut used in the frontend: `@/` means `frontend/src/`.

The real top of the login page:

@code frontend/src/app/login/page.tsx 2-6 | import Link from "next/link";

Line 2 takes the default export of a Next.js package. Line 3 takes `useState` from React. Line 4 takes four things from the project's own `frontend/src/lib/api.ts` (`type User` is only a TypeScript label, Part {{p4}}).

> [!BN]
> বড় program অনেক file-এ ভাগ করা থাকে; প্রতিটা file একটা **module**। একটা file-এর variable সেই file-এরই নিজস্ব, যদি না সেটা **export** করা হয়। অন্য file **import** দিয়ে সেটা নেয়। `export const` (named export) আনতে হয় `{ }` দিয়ে একই নামে; `export default` (প্রতি file-এ একটা) আনা হয় `{ }` ছাড়া। `from "react"` মানে `node_modules`-এর package; `from "./x"` বা `"../lib/db.js"` মানে project-এর নিজের file; frontend-এ `@/` মানে `frontend/src/`।

> [!TIP]
> In VS Code, hold `Ctrl` and click a name in an `import` line to open the file it comes from. This is the fastest way to follow code you do not know.

> [!INAPP]
> Chapter {{g5}} shows how `index.ts` imports every router of the server; chapter {{g4}} shows the folders the imports point to.
>
> Chapter {{g5}}-এ দেখবে `index.ts` কীভাবে server-এর সব router import করে; import-গুলো যে folder-এ যায় সেগুলো chapter {{g4}}-এ।

## Errors: throw, try and catch {#b11}

> [!SHORT]
> When something fails, the code *throws* an error; `try … catch` *catches* it and shows a friendly message instead of crashing.

> [!STORY]
> Hasan is on a bus to Dhaka. He presses **Bid** just as the bus enters an area with no mobile signal. The request never reaches the server. The page must not freeze or go blank; it should calmly say *"Could not reach the server."* and let him try again. That calm message is the work of `try … catch`.
>
> হাসান বাসে ঢাকা যাচ্ছেন। নেটওয়ার্ক নেই এমন জায়গায় ঢোকার মুহূর্তেই তিনি **Bid** চাপলেন। Request server-এ পৌঁছায়নি। Page জমে গেলে বা ফাঁকা হয়ে গেলে চলবে না; শান্তভাবে বলবে *"Could not reach the server."* আর আবার চেষ্টা করতে দেবে। এই শান্ত message হলো `try … catch`-এর কাজ।

### When something goes wrong

> [!LIKE]
> `try … catch` is the **safety net under a circus rope-walker**. The walker tries the rope (`try`). If he slips (an error is **thrown**), he falls into the net (`catch`), climbs down and the show goes on. Without a net, one slip ends the whole show: the program stops.
>
> `try … catch` হলো **সার্কাসের দড়ির উপর হাঁটা লোকের নিচের জাল**। তিনি দড়িতে হাঁটার চেষ্টা করেন (`try`)। পা ফসকালে (error **throw** হলে) জালে পড়েন (`catch`), নেমে আসেন, খেলা চলতে থাকে। জাল না থাকলে একবার পা ফসকালেই পুরো খেলা শেষ: program থেমে যায়।

Some things fail: the server is offline, the user typed a wrong password, the listing was sold a second ago. JavaScript reports a failure by **throwing an error**. A thrown error jumps out of every function, until some code **catches** it:

```ts
try {
  const result = riskyWork();        // if this throws, the next line is skipped
  console.log("It worked", result);
} catch (err) {
  console.log("It failed:", err.message);   // we land here instead
}
```

If nobody catches an error, the program stops (on a page, the console shows it in red). Code throws its own errors with `throw new Error("message")`.

An **Error** is an object with a `message`. A program can make its own kinds of error with extra information. FreshNest's website has one for answers from its server:

@code frontend/src/lib/api.ts 28-30 | export class ApiError extends Error {

Read it as: "`ApiError` is a kind of `Error` (`extends Error`). Besides the message, it carries the HTTP status number (`404`, `409` …, Part {{p5}}) and, for forms, which fields were wrong." A `class` is a template for making objects; `new ApiError(…)` makes one. You do not need to write classes for this project; reading this one is enough.

> [!BN]
> কিছু কাজ ব্যর্থ হয়: server বন্ধ, password ভুল, listing এক সেকেন্ড আগে বিক্রি হয়ে গেছে। JavaScript ব্যর্থতা জানায় **error throw** করে। Throw হওয়া error সব function থেকে লাফিয়ে বেরিয়ে যায়, যতক্ষণ না কোনো code সেটা **catch** করে। `try { … }`-এর ভেতরে error হলে বাকি লাইন বাদ দিয়ে `catch (err) { … }`-এ চলে আসে। কেউ catch না করলে program থেমে যায়। FreshNest-এর `ApiError` হলো `Error`-এরই একটা ধরন, যা message-এর সাথে HTTP status নম্বর আর form-এর কোন field ভুল সেটাও বহন করে।

> [!INAPP]
> `ApiError` and how a page shows the server's message: chapter {{g23}}. The server's own error handler: chapter {{g5}}.
>
> `ApiError` আর page কীভাবে server-এর বার্তা দেখায়: chapter {{g23}}। Server-এর নিজের error handler: chapter {{g5}}।

## Waiting: async, Promise and await {#b12}

> [!SHORT]
> Slow work (asking the server, reading the database) gives a Promise at once; `await` waits for the real answer without freezing the page.

> [!STORY]
> Hasan presses **Bid**. His bid travels to the server, the server checks the rules and writes to the database, and the answer comes back: maybe in a tenth of a second, maybe in three seconds on a slow network. During that time Hasan can still scroll the page and the timer keeps counting down. The page did not stop to wait; it *went on*, and continued the bid code when the answer arrived.
>
> হাসান **Bid** চাপলেন। Bid server-এ গেল, server নিয়ম মিলিয়ে database-এ লিখল, উত্তর ফিরে এল: হয়তো এক সেকেন্ডের দশ ভাগের এক ভাগে, হয়তো ধীর network-এ তিন সেকেন্ডে। এর মধ্যেও হাসান page scroll করতে পারছেন, timer গুনে চলেছে। Page থেমে অপেক্ষা করেনি; *চলতে থেকেছে*, আর উত্তর আসার পর bid-এর বাকি code চালিয়েছে।

### Why waiting is needed

Asking the server takes time: maybe 50 milliseconds, maybe 3 seconds. Reading the database takes time too. If the program stood still until the answer came, the whole page would freeze. Instead, slow work is **asynchronous**: you start it, the program goes on with other things, and you continue when the answer arrives.

### Promise: a receipt for a future answer

> [!LIKE]
> A Promise is the **receipt from a tailor**. You give the cloth, and he gives you a slip: *"Shirt ready on Thursday."* The slip is not the shirt, but it promises one. You go home and do other work. On Thursday, either you get the shirt (**fulfilled**) or he says "sorry, the cloth was damaged" (**rejected**). `await` is **standing at the tailor's counter with the slip** until the shirt is handed over; but only *this* errand waits, the rest of your day goes on.
>
> Promise হলো **দর্জির রসিদ**। তুমি কাপড় দিলে, দর্জি একটা slip দিলেন: *"বৃহস্পতিবার শার্ট তৈরি।"* Slip-টা শার্ট নয়, কিন্তু শার্টের প্রতিশ্রুতি। তুমি বাড়ি গিয়ে অন্য কাজ করো। বৃহস্পতিবার হয় শার্ট পাবে (**fulfilled**), নয়তো দর্জি বলবেন "দুঃখিত, কাপড় নষ্ট হয়ে গেছে" (**rejected**)। `await` হলো **slip হাতে দর্জির counter-এ দাঁড়িয়ে থাকা** যতক্ষণ না শার্ট হাতে আসে; কিন্তু শুধু *এই* কাজটাই অপেক্ষা করে, তোমার দিনের বাকি সব চলতে থাকে।

@flow api(…) called -> Promise (the slip) at once -> page keeps working -> answer arrives -> await gives the data (or throws the error)

A slow function does not give back the answer at once. It gives back a **Promise**: a receipt that says "the answer will come later". A promise ends in one of two ways: **fulfilled** (here is the answer) or **rejected** (it failed, here is the error).

### async and await

`await` waits for a promise and gives you its answer, as if it were not slow at all. `await` may only be used inside a function marked `async`:

```ts
async function loadListings() {
  const res = await fetch("/api/listings/mine");   // wait for the server's answer
  const data = await res.json();                   // wait while the body is read
  return data.listings;
}
```

- If the promise is rejected, `await` **throws** the error, so you catch it with `try … catch` as before.
- An `async` function always returns a promise itself. Whoever calls it must `await` it too.
- `await Promise.all([a(), b()])` starts several slow tasks together and waits until all are done, which is faster than one after the other.

> [!BN]
> Server-কে জিজ্ঞেস করতে বা database পড়তে সময় লাগে। উত্তর আসা পর্যন্ত program থেমে থাকলে page জমে যেত। তাই ধীর কাজ হয় **asynchronous**: কাজ শুরু করে program অন্য কাজ চালিয়ে যায়, উত্তর এলে আবার এগোয়। ধীর function সাথে সাথে উত্তর না দিয়ে একটা **Promise** দেয়: "উত্তর পরে আসবে" এমন একটা রসিদ। `await` সেই promise-এর জন্য অপেক্ষা করে উত্তরটা দেয়; এটা শুধু `async` function-এর ভেতরে লেখা যায়। Promise ব্যর্থ হলে `await` error throw করে, তাই `try … catch` দিয়ে ধরা হয়। `Promise.all` কয়েকটা কাজ একসাথে শুরু করে সবগুলোর শেষ হওয়ার অপেক্ষা করে।

> [!GUESS]
> In what order do these three lines print? `console.log("A"); setTimeout(() => console.log("B"), 1000); console.log("C");` *(Answer: A, C, then B one second later. `setTimeout` only leaves a callback for later; the program does not stop and wait for it.)*

### fetch, and FreshNest's own `api()` helper

> [!LIKE]
> `api()` is the shop's **trusted delivery boy**. Every page gives him an order ("bring the market listings"). He always goes the same way, always shows the gate pass (the login cookie), comes back with the goods, and if something went wrong he reports *what* went wrong ("Bidding is closed") instead of coming back empty-handed and silent.

`fetch(url, options)` is the browser's built-in function to send a request to a server. FreshNest wraps it in one small helper, so that no page has to repeat the details. This is the function every page uses to talk to the server:

@code frontend/src/lib/api.ts 39-50 | export async function api<T>(

Line by line:

- **39**: an `async` function with two parameters: the `path` (like `"/market"`) and an options object with an optional `method` and `body`. `= {}` makes the options empty when none are given. (`<T>` and `Promise<T>` are TypeScript, Part {{p4}}: "the caller says what kind of answer to expect".)
- **40**: start a small timer that shows a "server is waking up" message if the answer is slow (the free online server sleeps when unused).
- **41–46**: send the request to `"/api" + path`. The method is the one given, or `POST` when there is a body, otherwise `GET` (Part {{p5}}). If there is a body, it is turned into JSON text (`JSON.stringify`) and labelled as JSON. `credentials: "include"` sends the login cookie. `.finally(done)` stops the timer whether it worked or not.
- **47**: wait for the body and read it as JSON. If the body is not JSON, `.catch(() => ({}))` uses an empty object instead of crashing.
- **48**: if the status is not OK (not 200–299), **throw** an `ApiError` with the server's message (or a general one).
- **49**: otherwise return the data.

And this is how a page uses it, in the login form. Notice `async`, `await`, `try` and `catch` working together:

@code frontend/src/app/login/page.tsx 17-28 | async function submit(e: React.FormEvent) {

- **18**: stop the browser's default form behaviour (reloading the page).
- **19**: show "Logging in…" and clear any old error.
- **21**: send the phone and password to `/auth/login` and wait. Destructuring takes `user` out of the answer.
- **22–23**: go to the page asked for in the `?next=` query if it belongs to this role, otherwise to the role's home page.
- **24–26**: if anything threw, show the server's message (an `ApiError`), or "Could not reach the server." for any other failure (no internet), and enable the button again.

> [!BN]
> `fetch` হলো server-এ request পাঠানোর জন্য browser-এর নিজস্ব function। FreshNest এটাকে `api()` নামের ছোট একটা helper-এ মুড়ে রেখেছে, যাতে প্রতিটা page-কে খুঁটিনাটি আবার লিখতে না হয়। `api()` request পাঠায় (body থাকলে JSON বানিয়ে), cookie সাথে দেয়, উত্তর JSON হিসেবে পড়ে, status ঠিক না হলে `ApiError` throw করে, না হলে data ফেরত দেয়। Login form-এর `submit` function-এ `async`, `await`, `try`, `catch` একসাথে কাজ করছে: phone আর password পাঠাও, অপেক্ষা করো, ঠিক হলে role-এর home page-এ যাও, error হলে message দেখাও।

> [!MISTAKE]
> Forgetting `await`. `const data = api("/listings/mine")` does not give the data; it gives a promise (a receipt). Printing it shows `Promise {<pending>}`. Write `const data = await api(…)`, inside an `async` function.

> [!INAPP]
> `api()` in chapter {{g23}} is the `async` function every page uses to call the server; the timed jobs in chapter {{g12}} use `await` on every database step.
>
> Chapter {{g23}}-এর `api()` হলো সেই `async` function যা দিয়ে প্রতিটা page server ডাকে; chapter {{g12}}-এর timed job-ও প্রতিটা database ধাপে `await` করে।

## Dates and JSON {#b13}

### Dates and times

`new Date()` is "now". `new Date("2026-12-04T10:30:00.000Z")` is a fixed moment. The text form `2026-12-04T10:30:00.000Z` is called **ISO format**: year-month-day, `T`, the time, and `Z` for UTC (world time; Bangladesh time is UTC + 6 hours). The server always sends times in this format.

Inside, a date is a number: the milliseconds since 1 January 1970. `+new Date(s)` (a plus in front) turns a date into that number, so two dates can be subtracted. FreshNest's sort helper does exactly this:

@code frontend/src/lib/sort.ts 8-8 | const time = (s: string) => +new Date(s);

`time(b.at) - time(a.at)` is then a positive number when `b` is newer, which is just what `sort` needs to put the newest first. Useful numbers: 1 second = `1000` ms; 1 hour = `3600 * 1000`; 1 day = `24 * 3600 * 1000`.

### JSON: data as text

> [!LIKE]
> JSON is like a **standard printed form** that two offices both understand, for example a bank's deposit slip. The browser fills in the form to send (`JSON.stringify`), and the server reads the form back into its own records (`JSON.parse`). Because both sides follow the same form, nothing is misunderstood.

**JSON** (JavaScript Object Notation) is the text format that the browser and the server use to send objects and arrays to each other. It looks like a JavaScript object, but every name is in double quotes:

```json
{ "listing": { "code": 1001, "product": "Potato", "quantityKg": 1200, "open": true, "photos": [] } }
```

- `JSON.stringify(obj)` turns an object into JSON text (to send it).
- `JSON.parse(text)` turns JSON text back into an object (to use it). `res.json()` does this for a server's answer.

> [!BN]
> `new Date()` মানে "এখন"। Server সময় পাঠায় **ISO** আকারে: `2026-12-04T10:30:00.000Z` (বছর-মাস-দিন, `T`, সময়, আর `Z` মানে UTC; বাংলাদেশের সময় UTC + ৬ ঘণ্টা)। ভেতরে একটা date আসলে একটা সংখ্যা: ১ জানুয়ারি ১৯৭০ থেকে কত millisecond। `+new Date(s)` date-কে সেই সংখ্যায় বদলায়, তাই দুটো date বিয়োগ করা যায়। **JSON** হলো browser আর server-এর মধ্যে object ও array পাঠানোর লেখার format; দেখতে object-এর মতো, কিন্তু প্রতিটা নাম double quote-এর ভেতরে। `JSON.stringify` object থেকে লেখা বানায় (পাঠানোর জন্য), `JSON.parse` লেখা থেকে object বানায় (ব্যবহারের জন্য)।

> [!WORDS]
> **module**: one file. **import / export**: take from / offer to other files. **default export**: the file's main thing. **package**: code from `node_modules`. `@/`: `frontend/src/`. **throw / try / catch**: report / attempt / handle a failure. **Error**: an object with a `message`. **class**: a template for objects (`new`). **asynchronous**: slow work that does not freeze the program. **Promise**: a receipt for a later answer. **async / await**: wait for a promise. **fetch**: send a request. **ISO date**: `2026-12-04T10:30:00.000Z`. **milliseconds**: 1000 per second. **JSON**: objects as text.

> [!FRIEND]
> "JavaScript keeps values like numbers and text in variables (`const`, `let`). It makes decisions with `if`, repeats work with loops or array methods like `filter` and `map`, and packs reusable steps into functions. Data is mostly arrays of objects, like a list of listing cards. Slow work like asking the server returns a Promise, and `await` waits for the real answer; if it fails, `try … catch` shows a message instead of crashing."
>
> "JavaScript সংখ্যা আর লেখার মতো মান variable-এ (`const`, `let`) রাখে। `if` দিয়ে সিদ্ধান্ত নেয়, loop বা `filter`, `map`-এর মতো array method দিয়ে একই কাজ বারবার করে, আর বারবার লাগা ধাপগুলো function-এ রাখে। Data বেশিরভাগ সময় object-এর array, যেমন listing card-এর তালিকা। Server-কে জিজ্ঞেস করার মতো ধীর কাজ একটা Promise দেয়, আর `await` আসল উত্তরের অপেক্ষা করে; ব্যর্থ হলে `try … catch` crash না করে message দেখায়।"

### Check yourself

Q: What is the difference between `const` and `let`?

A: A `const` name always keeps the same value; a `let` name can be given a new value later. FreshNest uses `const` almost everywhere.

Q: What does `user?.district?.id ?? null` give when the user has no district?

A: `null`. `?.` stops safely at the missing district and gives `undefined`, and `??` replaces `undefined` with `null`.

Q: What do `filter`, `map` and `reduce` do?

A: `filter` keeps only the items that pass a test; `map` turns every item into something else; `reduce` combines all items into one value, such as a total.

Q: Why does the sort helper write `[...xs].sort(…)` instead of `xs.sort(…)`?

A: `sort` changes the array it is called on. `[...xs]` makes a copy first, so the original list (which React is still showing) is not changed.

Q: What happens if a page calls `api()` and the server answers with status 409?

A: `api()` throws an `ApiError` with the server's message and status 409. The page catches it in `catch` and shows the message.

Q: Why is `await` needed in front of `api(…)`?

A: `api` is slow, so it returns a promise at once. `await` waits until the promise is fulfilled and gives the real data (or throws the error).

> [!INAPP]
> Bidding deadlines are dates (chapters {{g8}} and {{g12}}); every answer of the server is JSON (chapter {{g23}}).
>
> Bidding-এর শেষ সময় হলো date (chapter {{g8}} আর {{g12}}); server-এর প্রতিটা উত্তর JSON (chapter {{g23}})।
