# HTML and CSS: what a page is made of {#p2}

Every web page is made of two languages working together. **HTML** says *what* is on the page (a heading, a form, a button). **CSS** says *how it looks* (colours, sizes, where things sit). JavaScript, in Part {{p3}}, then makes the page *do* things. The part ends with FreshNest's real style files and how the same site fits a phone.

HTML বলে page-এ *কী* আছে, CSS বলে সেটা *দেখতে কেমন*। দুটো শেখার পর দেখবে FreshNest-এর আসল CSS file আর phone-এ একই website কীভাবে সাজে।

## HTML: the structure of a page {#b4}

> [!SHORT]
> HTML is a list of labelled parts (a heading, a box, a button) that tells the browser *what* is on the page.

> [!STORY]
> Karim opens FreshNest and sees the login page: a big "Welcome back", a box for his phone number, a box for his password, and a green **Log in** button. Someone had to write down, part by part, "here is a heading, here is a box, here is a button". That written list is HTML.
>
> করিম FreshNest খুলে login page দেখলেন: বড় করে "Welcome back", phone number-এর একটা box, password-এর একটা box, আর সবুজ **Log in** button। কাউকে না কাউকে একটা একটা করে লিখে দিতে হয়েছে "এখানে একটা শিরোনাম, এখানে একটা box, এখানে একটা button"। এই লেখা তালিকাটাই HTML।

> [!LIKE]
> A web page is like a **house**. **HTML** is the walls, rooms, doors and windows: the structure. **CSS** is the paint, the curtains and where the furniture stands: the look. **JavaScript** is the electricity: the fan turns and the light switches on when you press something. You need all three for a nice house, but the walls come first.
>
> একটা web page হলো একটা **বাড়ির** মতো। **HTML** হলো দেয়াল, ঘর, দরজা, জানালা: কাঠামো। **CSS** হলো রং, পর্দা, আর কোন আসবাব কোথায়: চেহারা। **JavaScript** হলো বিদ্যুৎ: সুইচ টিপলে বাতি জ্বলে, ফ্যান ঘোরে। সুন্দর বাড়ির জন্য তিনটাই লাগে, কিন্তু আগে দেয়াল।

@flow HTML = walls (what is there) -> CSS = paint (how it looks) -> JavaScript = electricity (what it does)

### Tags and elements

> [!LIKE]
> Tags work like the **two ends of a parcel's string**: `<h1>` ties the start, `</h1>` ties the end, and whatever is between them is inside the parcel, labelled "big heading".

HTML (HyperText Markup Language) marks up text with **tags**. A tag is a word between `<` and `>`. Most tags come in pairs: an **opening tag** `<h1>` and a **closing tag** `</h1>` with a slash. The opening tag, the content and the closing tag together are an **element**.

```html
<h1>Welcome back</h1>
<p>Log in with your phone number.</p>
<button>Log in</button>
```

The browser reads this and draws a big heading, a paragraph and a button. Some elements have no content and no closing tag, for example `<input>` (a text box) and `<img>` (a picture).

Elements can sit **inside** other elements. This is called **nesting**, and it makes the page a tree: the `<form>` holds the inputs, the page holds the form.

```html
<form>
  <h1>Welcome back</h1>
  <input>
  <button>Log in</button>
</form>
```

> [!BN]
> HTML দিয়ে বলা হয় page-এ **কী** আছে। `<` আর `>`-এর মাঝের শব্দকে বলে **tag**। বেশিরভাগ tag জোড়ায় আসে: শুরুর tag `<h1>` আর শেষের tag `</h1>` (slash সহ)। শুরুর tag, ভেতরের লেখা আর শেষের tag মিলে একটা **element**। কিছু element-এর শেষের tag নেই, যেমন `<input>` (লেখার box) আর `<img>` (ছবি)। একটা element আরেকটার ভেতরে থাকতে পারে (**nesting**), তাই পুরো page একটা গাছের মতো সাজানো থাকে।

> [!GUESS]
> What will `<p>Bid by <b>Hasan</b>: ৳27</p>` show? *(Answer: one paragraph, "Bid by Hasan: ৳27", with "Hasan" in bold, because `<b>` means bold and it is nested inside the `<p>`.)*

### Attributes

An **attribute** gives extra information to an element. It is written inside the opening tag as `name="value"`:

```html
<input id="ph" type="tel" placeholder="01XXXXXXXXX" required>
<img src="/logo.png" alt="FreshNest logo">
<a href="/register">Create an account</a>
```

- `type="tel"` makes the input a phone-number box (phones show a number keypad).
- `placeholder` is the grey hint text shown while the box is empty.
- `required` means the form cannot be sent while this box is empty.
- `src` is where the picture comes from; `alt` describes it for blind users and when it fails to load.
- `href` is where a link goes.

> [!BN]
> **Attribute** একটা element-কে বাড়তি তথ্য দেয়, শুরুর tag-এর ভেতরে `name="value"` আকারে লেখা হয়। `type="tel"` box-টাকে phone number-এর box বানায়; `placeholder` হলো box খালি থাকলে দেখানো ধূসর ইঙ্গিত; `required` মানে box খালি থাকলে form পাঠানো যাবে না; `src` ছবির ঠিকানা; `href` link কোথায় যাবে।

### The tags you will see most

| Tag | Meaning |
|---|---|
| `<div>` | A box with no meaning of its own, used to group things |
| `<span>` | A small piece of text inside a line, used to style it |
| `<h1>` … `<h4>` | Headings, from biggest to smallest |
| `<p>` | A paragraph |
| `<a href="…">` | A link |
| `<button>` | A button |
| `<form>` | A form whose inputs are sent together |
| `<label>` | The name written next to an input |
| `<input>` | A box to type in, a checkbox, a radio button (depends on `type`) |
| `<select>` + `<option>` | A dropdown list |
| `<textarea>` | A box for several lines of text |
| `<table>`, `<tr>`, `<td>` | A table, a row, a cell |
| `<ul>` / `<ol>` + `<li>` | A list with dots / with numbers, and its items |
| `<img>`, `<svg>` | A picture, a drawing (icons) |

### id and class

> [!LIKE]
> `id` is like an **NID number**: one person, one number, never shared. `class` is like **"Class 8, section B"** at school: many students share it, and a student can also be in the football team and the science club at the same time (several classes: `class="btn ghost sm"`).
>
> `id` হলো **NID নম্বরের** মতো: একজন মানুষ, একটা নম্বর, কারো সাথে ভাগ হয় না। `class` হলো স্কুলের **"অষ্টম শ্রেণি, খ শাখা"**-র মতো: অনেক ছাত্র একই class-এ, আর একজন একসাথে ফুটবল দল আর বিজ্ঞান ক্লাবেও থাকতে পারে (একাধিক class)।

Two attributes are special because CSS and JavaScript use them to **find** elements:

- `id` is a unique name: only one element on the page may have it. A `<label for="ph">` uses it to point at its input (`<input id="ph">`), so clicking the label puts the cursor in the box.
- `class` is a group name: many elements can share it, and one element can have several classes separated by spaces (`class="btn ghost sm"`).

```html
<label for="ph">Phone number</label>
<input id="ph" class="field big">
```

> [!BN]
> দুটো attribute বিশেষ, কারণ CSS আর JavaScript এগুলো দিয়ে element **খুঁজে** পায়। `id` হলো অনন্য নাম, page-এ মাত্র একটা element-এর থাকতে পারে; `<label for="ph">` এটা দিয়ে নিজের input-কে চিনে নেয়। `class` হলো দলের নাম: অনেক element একই class পেতে পারে, আর একটা element-এর একাধিক class থাকতে পারে (space দিয়ে আলাদা করা, যেমন `btn ghost sm`)।

### HTML in FreshNest looks a little different

FreshNest does not have `.html` files. Its pages are written in **JSX**, which is HTML written inside JavaScript (Part {{p9}}). It looks almost the same, with a few changes: `class` is written `className`, and `for` is written `htmlFor`. Here is the real login form; read it as HTML:

@code frontend/src/app/login/page.tsx 32-35 | <form onSubmit={submit}>

You can already recognise a `<form>`, a heading `<h1>`, a paragraph `<p>`, a `<label>` that points at the input with id `ph`, and an `<input>` of type `tel` that is `required`. The parts in curly braces `{ }` are JavaScript, explained in Part {{p9}}.

> [!BN]
> FreshNest-এ আলাদা `.html` file নেই। Page-গুলো লেখা **JSX**-এ, যা আসলে JavaScript-এর ভেতরে লেখা HTML। প্রায় একই রকম দেখতে, শুধু `class`-এর জায়গায় `className` আর `for`-এর জায়গায় `htmlFor` লেখা হয়। উপরের আসল login form-এ তুমি `<form>`, `<h1>`, `<label>`, আর `required` phone `<input>` চিনতে পারবে। `{ }`-এর ভেতরের অংশ JavaScript, Part {{p9}}-এ বোঝানো হয়েছে।

> [!TRY]
> Open the FreshNest login page in Chrome, right-click the phone box and choose **Inspect**. DevTools shows the real HTML of the page, with the `<input id="ph" …>` highlighted. You can change the text there; it only changes your own copy of the page.

> [!INAPP]
> FreshNest writes its HTML as JSX inside React components: the login page in chapter {{g22}} is the first full example. Next comes CSS, and then FreshNest's real styles in chapter {{g31}}.
>
> FreshNest-এর HTML লেখা React component-এর ভেতরে JSX হিসেবে: পুরো প্রথম উদাহরণ login page, chapter {{g22}}-এ। এরপর CSS, তারপর chapter {{g31}}-এ FreshNest-এর আসল style।

## CSS: how a page looks {#b5}

> [!SHORT]
> CSS is a list of rules: "these elements" + "look like this", written once and used on every page.

> [!STORY]
> FreshNest has hundreds of buttons. The designer wants every one of them green with round corners. Writing "green, round" on each button would take days, and changing the colour later would take days again. Instead, one CSS rule says *every element with class `btn` is green and round*, and all buttons follow it at once.
>
> FreshNest-এ শত শত button। Designer চান সবগুলো সবুজ আর কোণ গোল হোক। প্রতিটা button-এ আলাদা করে লিখলে দিনের পর দিন লাগত, পরে রং বদলাতে আবার তাই। তার বদলে একটা CSS rule বলে *`btn` class-এর সব element সবুজ আর গোল*, আর সব button একসাথে সেটা মেনে নেয়।

### A CSS rule

CSS (Cascading Style Sheets) is a list of **rules**. Each rule has a **selector** (which elements) and, between `{ }`, **declarations** (what to change), each written `property: value;`.

```css
h1 {
  color: #0b3b24;        /* dark green text */
  font-size: 28px;       /* bigger letters */
  margin-bottom: 8px;    /* space under the heading */
}
```

This rule says: every `<h1>` gets dark green text, 28-pixel letters and 8 pixels of space below it.

> [!BN]
> CSS হলো কিছু **rule**-এর তালিকা। প্রতিটা rule-এ থাকে একটা **selector** (কোন element-গুলো) আর `{ }`-এর ভেতরে কিছু **declaration** (কী বদলাতে হবে), প্রতিটা `property: value;` আকারে। উপরের rule বলছে: সব `<h1>`-এর লেখা গাঢ় সবুজ, অক্ষর ২৮ pixel, আর নিচে ৮ pixel ফাঁকা।

### Selectors

| Selector | Picks |
|---|---|
| `p` | every `<p>` element |
| `.btn` | every element with class `btn` (a dot means class) |
| `#ph` | the element with id `ph` (a hash means id) |
| `.btn.sm` | elements that have **both** classes |
| `.dpick .dpick-pop` | a `.dpick-pop` somewhere **inside** a `.dpick` (a space means "inside") |
| `.btn:hover` | a `.btn` while the mouse is over it |
| `.dpick-btn[aria-expanded="true"]` | a `.dpick-btn` whose attribute has that value |

### Colours, sizes and units

- **Colours** are written as names (`white`), as hex codes (`#0b3b24`: red, green, blue in pairs of 00 to ff), or as `rgba(28, 138, 85, .12)` where the last number is how see-through it is (0 = invisible, 1 = solid).
- **Sizes**: `px` pixels (fixed); `%` a share of the parent box; `vw` a share of the window width (`100vw` = the full width); `rem` relative to the page's base letter size.
- `calc(100% + 6px)` lets CSS do simple maths; `min(600px, calc(100vw - 40px))` takes the smaller of two sizes.

> [!BN]
> **Selector** বলে কোন element-এ rule লাগবে: `p` সব paragraph, `.btn` (dot মানে class) সব `btn` class-এর element, `#ph` (hash মানে id) যার id `ph`। দুটোর মাঝে space মানে "ভেতরে": `.dpick .dpick-pop` মানে `.dpick`-এর ভেতরের `.dpick-pop`। `:hover` মানে mouse উপরে থাকলে। রং লেখা হয় নাম, hex code (`#0b3b24`) বা `rgba()` দিয়ে। মাপ: `px` স্থির pixel, `%` বাবা-box-এর অংশ, `vw` window-এর প্রস্থের অংশ। `calc()` দিয়ে CSS ছোট হিসাব করতে পারে, `min()` দুটোর মধ্যে ছোটটা নেয়।

### The box model

> [!LIKE]
> Think of a **framed photo on a wall**: the photo is the content, the white mount around it is the **padding**, the wooden frame is the **border**, and the empty wall between two frames is the **margin**.
>
> দেয়ালে টাঙানো **বাঁধানো ছবি** ভাবো: ছবিটা content, ছবির চারপাশের সাদা জায়গা **padding**, কাঠের ফ্রেম **border**, আর দুটো ফ্রেমের মাঝের খালি দেয়াল **margin**।

The browser draws **every element as a rectangle**. Around the content there are three layers:

```text
+--------- margin (space outside, transparent) ----------+
|  +--------------- border (the line) ----------------+  |
|  |  +---------- padding (space inside) ----------+  |  |
|  |  |          content (text, picture)           |  |  |
|  |  +--------------------------------------------+  |  |
|  +--------------------------------------------------+  |
+--------------------------------------------------------+
```

`padding: 0 13px 0 17px` gives four values in clock order: top, right, bottom, left. `border-radius: 12px` rounds the corners. `box-shadow` draws a soft shadow.

> [!BN]
> Browser **প্রতিটা element-কে একটা আয়তক্ষেত্র** হিসেবে আঁকে। ভেতরে থাকে content; তার চারপাশে **padding** (ভেতরের ফাঁকা), তারপর **border** (দাগ), তারপর **margin** (বাইরের ফাঁকা)। `padding: 0 13px 0 17px`-এ চারটা মান ঘড়ির কাঁটার দিকে: উপর, ডান, নিচ, বাম। `border-radius` কোণ গোল করে।

### Laying things out: flexbox and grid

> [!LIKE]
> **Flexbox** is people standing **in a queue**, side by side, with a gap between each. **Grid** is the **seats in a bus** or an **egg tray**: fixed columns and rows, and every item goes into a cell.

By default, block elements like `<div>` stack from top to bottom. Two tools place them side by side:

- **Flexbox** (`display: flex`) puts the children in a row. `gap: 8px` adds space between them; `align-items: center` lines them up vertically; `flex: 1` lets one child take all the free space.
- **Grid** (`display: grid`) makes columns. `grid-template-columns: 1fr 1.3fr 1fr` makes three columns; `fr` means "a share of the free space", so the middle one is 1.3 times wider. The dealer's Marketplace filter bar uses exactly this: six columns, with the district box a little wider.

```css
.row  { display: flex; gap: 8px; align-items: center; }
.bar  { display: grid; grid-template-columns: 1fr 1.3fr 1fr; gap: 12px; }
```

> [!BN]
> সাধারণভাবে `<div>`-এর মতো element উপর থেকে নিচে সাজানো হয়। পাশাপাশি সাজানোর দুটো উপায়: **Flexbox** (`display: flex`) সন্তানদের এক সারিতে রাখে, `gap` দিয়ে মাঝে ফাঁকা দেয়, `flex: 1` একটাকে বাকি সব জায়গা নিতে দেয়। **Grid** (`display: grid`) কলাম বানায়; `1fr 1.3fr 1fr` মানে তিনটা কলাম, মাঝেরটা ১.৩ গুণ চওড়া। Dealer-এর Marketplace-এর filter bar ঠিক এভাবেই ছয়টা কলামে সাজানো।

### Position: putting a box on top of others

> [!LIKE]
> `position: absolute` is a **sticky note** stuck on a page of your notebook. It floats over the writing below it, and you say where it goes by measuring from the page's corner. The page is the anchor (`position: relative`).

Normally boxes never overlap. `position` changes that:

- `position: relative` on a parent marks it as the **anchor**.
- `position: absolute` on a child takes it out of the normal flow and places it with `top`, `left`, `right` measured **from the anchor**. It floats over the content below.
- `z-index` decides which box is on top when they overlap (bigger is on top).

This is exactly how the district dropdown opens its panel. The real CSS:

@code frontend/src/app/globals.css 40-40,49-51 | .dpick { position: relative; }

Read it line by line: `.dpick` (the whole picker) is the anchor. `.dpick-pop` (the panel with the checkboxes) is `absolute`, starts 6 pixels below the bottom of the button (`top: calc(100% + 6px)`), at its left edge (`left: 0`), is 600 pixels wide but never wider than the window minus 40 pixels, and has `z-index: 40` so it covers the listings below it. Line 51 says: when the picker also has the class `full`, let the panel stretch from the left edge to the right edge of the field (`right: 0`, `width: auto`). That is the *Create listing* form's "Other targeted districts" box.

> [!BN]
> সাধারণভাবে box-গুলো একটার উপর আরেকটা পড়ে না। বাবা-element-এ `position: relative` দিলে সেটা **anchor** হয়; সন্তানের `position: absolute` দিলে সেটা স্বাভাবিক সারি থেকে বেরিয়ে anchor থেকে মাপা `top`/`left`/`right` জায়গায় ভেসে থাকে। দুটো box একটার উপর আরেকটা পড়লে `z-index` বড় যার সে উপরে থাকে। District dropdown-এর panel ঠিক এভাবেই খোলে: `.dpick` anchor, `.dpick-pop` button-এর ৬ pixel নিচে ভেসে থাকে, `z-index: 40` তাই নিচের listing-গুলো ঢেকে দেয়।

### CSS variables

A **CSS variable** (custom property) is a named value written once and used many times. Its name starts with two dashes; `var( )` reads it:

```css
:root   { --forest: #0b3b24; --card: #ffffff; }
.button { background: var(--forest); }
```

FreshNest keeps its colours in variables (`--card`, `--ink`, `--line`, `--acc`), so every role can get its own accent colour by changing just one variable.

### Phones: media queries

> [!LIKE]
> A media query is like **folding a big map** when you only have a small table: same map, different layout. "If the screen is narrower than 640 pixels, put everything in one column."

A **media query** applies rules only when the screen matches a condition:

```css
@media (max-width: 640px) {
  .bar { grid-template-columns: 1fr; }   /* on a phone: one column */
}
```

FreshNest uses two widths: at 1024 pixels and below, the side menu slides in from the left; at 640 pixels and below, everything is one column.

> [!BN]
> **CSS variable** হলো নাম দেওয়া একটা মান, একবার লিখে বারবার ব্যবহার করা যায়; নাম শুরু হয় দুই dash দিয়ে (`--forest`), আর `var(--forest)` দিয়ে পড়া হয়। FreshNest-এর রংগুলো variable-এ রাখা, তাই প্রতিটা role-এর আলাদা রং একটা variable বদলেই হয়। **Media query** কিছু rule শুধু নির্দিষ্ট screen-এ চালায়: `max-width: 640px` মানে phone-এর মতো ছোট screen-এ। FreshNest-এ ১০২৪ pixel-এর নিচে menu পাশ থেকে আসে, ৬৪০-এর নিচে সব এক কলামে।

### Which rule wins

> [!LIKE]
> A school notice says *"All students wear white."* The class teacher tells Karim's son *"You wear the blue scout uniform today."* The **more specific** instruction wins. If two notices are equally specific, the **newer** one on the board wins.
>
> স্কুলের নোটিশ: *"সবাই সাদা পরবে।"* শ্রেণিশিক্ষক করিমের ছেলেকে বললেন: *"তুমি আজ নীল স্কাউট পোশাক পরবে।"* যে নির্দেশ **বেশি নির্দিষ্ট**, সেটাই জেতে। দুটো সমান নির্দিষ্ট হলে বোর্ডে **পরে** লাগানোটা জেতে।

When two rules set the same property on the same element, the browser picks one:

1. The more **specific** selector wins: an id beats a class, and a class beats a tag. `.dpick.full .dpick-pop` (three classes) beats `.dpick-pop` (one class). That is why line 51 above can change the width set on line 49.
2. If they are equally specific, the rule that comes **later** in the CSS wins.
3. A `style="…"` written on the element itself beats both.

This "falling down" of rules is the *cascade* in Cascading Style Sheets.

> [!BN]
> একই element-এ দুটো rule একই property বদলাতে চাইলে browser একটা বেছে নেয়: (১) যে selector বেশি **নির্দিষ্ট** সে জেতে: id class-কে হারায়, class tag-কে হারায়; তাই `.dpick.full .dpick-pop` (তিনটা class) `.dpick-pop`-কে হারায়। (২) সমান হলে CSS-এ **পরে** লেখা rule জেতে। (৩) element-এর নিজের `style="…"` দুটোকেই হারায়।

> [!MISTAKE]
> Forgetting the dot or the hash. `btn { … }` looks for a tag called `<btn>` (which does not exist), not for `class="btn"`. Write `.btn`.

> [!WORDS]
> **tag / element**: `<p>…</p>`. **attribute**: `name="value"` inside a tag. **id**: a unique name; **class**: a group name. **JSX**: HTML written inside JavaScript (`className`, `htmlFor`). **selector**: which elements a CSS rule changes. **box model**: content, padding, border, margin. **flex / grid**: side-by-side layout / columns. **absolute / relative**: float a box over others / be its anchor. **media query**: rules for small screens. **specificity**: which rule wins.

> [!TRY]
> In DevTools (**Inspect** on any FreshNest button), the right side shows the CSS rules for that element. Untick a declaration's checkbox to switch it off and watch the page change. Crossed-out declarations are ones that lost to a more specific rule.

> [!TRICK]
> **Dot = class, hash = id**: `.btn` (many, like a crowd of dots), `#ph` (one, like a single hash-tagged item).

> [!FRIEND]
> "HTML says what is on the page: headings, inputs, buttons, written as tags like `<button>`. CSS says how it looks, with rules like `.btn { color: green; }` that pick elements by tag, class or id. Every element is a box with padding, border and margin, and flexbox or grid puts boxes side by side. In FreshNest the HTML is written as JSX inside the React files."
>
> "HTML বলে page-এ কী আছে: শিরোনাম, input, button, `<button>`-এর মতো tag দিয়ে লেখা। CSS বলে সেটা কেমন দেখাবে, `.btn { color: green; }`-এর মতো rule দিয়ে, যা tag, class বা id দিয়ে element বেছে নেয়। প্রতিটা element একটা box (padding, border, margin সহ), আর flexbox বা grid box-গুলো পাশাপাশি সাজায়। FreshNest-এ HTML লেখা হয় React file-এর ভেতরে JSX হিসেবে।"

### Check yourself

Q: What is the difference between `id` and `class`?

A: An `id` is unique on the page (one element); a `class` can be shared by many elements, and one element can have several classes.

Q: In CSS, what do `.dpick-pop` and `#ph` select?

A: `.dpick-pop` selects every element with class `dpick-pop`; `#ph` selects the one element with id `ph`.

Q: How does the district dropdown's panel float over the listings below it?

A: The picker has `position: relative` (the anchor) and the panel has `position: absolute` with `top`, `left` and a `z-index`, so it is taken out of the normal flow and drawn on top.

Q: What does `grid-template-columns: 1fr 1.3fr 1fr` do?

A: It makes three columns that share the free width; the middle column is 1.3 times as wide as each of the others.

> [!INAPP]
> Next, chapter {{g31}} opens FreshNest's real CSS files and the phone layout.
>
> পরের chapter {{g31}}-এ FreshNest-এর আসল CSS file আর phone-এর layout।

## Design, CSS and phones {#g31}

> [!LEARNED]
> Chapters {{b4}} (HTML) and {{b5}} (CSS). The pages themselves are written in JSX, which Part {{p9}} explains; here you only look at the styles.

> [!BN]
> এই chapter-এ FreshNest-এর আসল CSS file-গুলো দেখবে: কোন file-এ কোন রং আর নকশা, আর একই website phone-এ কীভাবে এক column হয়ে যায় (media query দিয়ে)। যে CSS শিখলে, তা এখানে সত্যিকারের project-এ কাজ করছে।

### The CSS files

| File | What it styles |
|---|---|
| `styles/base.css` | the shared building blocks from the prototype: layout, sidebar, panels, tables, buttons, forms, tags, and the rules for tablets and phones |
| `styles/theme.css` | the colours and the "premium" design; one accent colour per role, switched by the body class |
| `styles/landing.css`, `home.css` | the landing page, login/register, and the home dashboards |
| `styles/transporter.css`, `admin.css` | extra styles for those roles |

### The same website on a phone

FreshNest is **responsive**: the same pages rearrange themselves for smaller screens using CSS **media queries** ("if the screen is at most … pixels wide, use these rules").

@code frontend/src/styles/base.css 298-315 | /* tablet

At **1,024 pixels or less** (tablets), the sidebar becomes a **slide-in menu**: it is moved off the screen (`translateX(-100%)`) and slides in when the menu button is pressed (`.nav-open`), with a dark layer behind it (`.scrim`) that closes it when tapped. Wide layouts with two columns become one column.

@code frontend/src/styles/base.css 317-330 | /* phone

At **640 pixels or less** (phones), every grid becomes **one column**, paddings get smaller, and less important details are hidden.

@phones phone-farmer phone-menu The farmer's home page on a phone (390 pixels wide), and the same page with the slide-in menu open.
