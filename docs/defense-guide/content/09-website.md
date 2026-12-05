# The website: React and Next.js {#p9}

The website (`frontend/`) is built with **React**, a library for building pages out of small reusable pieces, and **Next.js**, a framework around React that turns folders into pages and runs the site. This part explains components, JSX, props, state and hooks, shows them in FreshNest's login page, then explains how Next.js organises the pages and walks through every screen of every role with the code behind it.

Website বানানো React (ছোট ছোট component দিয়ে page) আর Next.js (folder থেকে page) দিয়ে। Component, props, state আর hook শিখে login page-এ দেখবে, তারপর Next.js-এর গঠন আর প্রতিটা role-এর প্রতিটা screen, পেছনের code সহ।

## The page as a tree, and events {#b25}

> [!SHORT]
> The browser turns HTML into a tree of objects (the DOM) and draws it; events like clicks let code react and change that tree.

> [!LIKE]
> The DOM is like a **family tree (বংশতালিকা)**: `<html>` is the grandfather, `<body>` his son, a `<form>` the grandson, and the inputs and the button are the great-grandchildren. An **event** is like a **doorbell**: when it rings (a click), whoever is listening goes to the door (your function runs).

### The DOM

When the browser reads HTML, it builds a tree of objects in memory, one object per element. This tree is the **DOM** (Document Object Model). What you see on the screen is always a drawing of the DOM. JavaScript can change the DOM, and the browser redraws the page:

```ts
const box = document.getElementById("msg");   // find an element by its id
box.textContent = "Bid placed!";               // change its text: the screen changes
```

### Events

An **event** is something that happens on the page: a click, a key press, typing in a box, sending a form. JavaScript can **listen** for an event and run a function (a callback, Part {{p3}}) when it happens:

```ts
button.addEventListener("click", () => { box.textContent = "Clicked"; });
```

Changing the DOM by hand like this works for small pages, but in a big application it becomes a mess: every change must update the right elements in the right places. React solves that.

> [!BN]
> Browser HTML পড়ে memory-তে প্রতিটা element-এর জন্য একটা object দিয়ে একটা গাছ বানায়: এটাই **DOM**। Screen-এ যা দেখো তা সবসময় DOM-এর ছবি; JavaScript DOM বদলালে browser page আবার আঁকে। **Event** হলো page-এ যা ঘটে: click, key চাপা, box-এ লেখা, form পাঠানো। JavaScript একটা event-এর জন্য **listen** করে একটা function চালাতে পারে। ছোট page-এ হাতে DOM বদলানো চলে, কিন্তু বড় application-এ সেটা জটিল হয়ে যায়; React এই সমস্যার সমাধান করে।

> [!INAPP]
> Chapter {{g22}} shows the events of the real login form: typing in the boxes and sending the form.
>
> Chapter {{g22}}-এ আসল login form-এর event: box-এ লেখা আর form পাঠানো।

## React: components, JSX and props {#b26}

> [!SHORT]
> In React you write components: functions that describe a piece of the page for the current data, and React keeps the screen matching the data.

> [!STORY]
> On the Marketplace, Hasan types "Bog" in the district search box. With every letter, the list of districts shrinks: *Bogura*. He ticks it, and the listings below change to Bogura only. Nobody wrote code that says "remove card 3, remove card 7, move card 9 up". The code only says "show the listings in this list"; React works out what to change on the screen.
>
> Marketplace-এ হাসান district খোঁজার box-এ লিখলেন "Bog"। প্রতিটা অক্ষরের সাথে district-এর তালিকা ছোট হতে হতে রইল শুধু *Bogura*। তিনি tick দিলেন, নিচের listing-গুলো বদলে শুধু বগুড়ার হলো। কেউ এমন code লেখেনি যে "৩ নম্বর card সরাও, ৭ নম্বর সরাও, ৯ নম্বর উপরে তোলো"। Code শুধু বলে "এই তালিকার listing-গুলো দেখাও"; screen-এ কী বদলাতে হবে React নিজে বের করে।

> [!LIKE]
> React is like the **operator of a cricket scoreboard**. You do not repaint the whole board after every ball; you just say *"the score is now 145 for 3"*, and the operator changes only the digits that differ. Your component describes the board for the current score; React changes only what is different.
>
> React হলো **ক্রিকেট scoreboard-এর অপারেটরের** মতো। প্রতি বলের পর পুরো board নতুন করে রং করা হয় না; তুমি শুধু বলো *"এখন স্কোর ১৪৫/৩"*, আর অপারেটর শুধু যে সংখ্যাগুলো বদলেছে সেগুলো বদলান। তোমার component বর্তমান স্কোরের জন্য board কেমন হবে তা বর্ণনা করে; React শুধু আলাদা অংশটুকু বদলায়।

### The big idea

In React you do not change the page step by step. You write a function that **describes what the page should look like for the current data**. When the data changes, React calls the function again and updates only the parts of the DOM that are different. You think about *what*, React handles *how*.

### Components

> [!LIKE]
> Components are **bricks**. A builder makes one good brick shape and uses it in every wall. FreshNest makes the district dropdown once and uses it on three pages, just as the same brick goes into the kitchen wall and the bedroom wall.

A **component** is a function that returns a piece of page. Its name starts with a capital letter. Components are used like HTML tags, and can contain other components:

```tsx
function Badge({ text }: { text: string }) {
  return <span className="badge">{text}</span>;
}

function ListingCard() {
  return (
    <div className="card">
      <h3>Potato FN-1001</h3>
      <Badge text="Open" />
    </div>
  );
}
```

A whole FreshNest page is a component; it is built from smaller ones (the side menu, the bell, the district dropdown, icons), which are built from smaller ones again. The shared ones live in `frontend/src/components/`.

> [!BN]
> React-এ page ধাপে ধাপে বদলানো হয় না। একটা function লেখা হয় যা **বর্তমান data অনুযায়ী page কেমন দেখাবে তা বর্ণনা করে**। Data বদলালে React function-টা আবার call করে আর DOM-এর শুধু বদলানো অংশগুলো update করে। **Component** হলো এমন একটা function যা page-এর একটা অংশ ফেরত দেয়; নাম বড় হাতের অক্ষরে শুরু হয়, আর HTML tag-এর মতো ব্যবহার হয় (`<Badge />`)। পুরো একটা FreshNest page একটা component, যা ছোট ছোট component (menu, bell, district dropdown, icon) দিয়ে বানানো; শেয়ার করা component-গুলো থাকে `frontend/src/components/`-এ।

### JSX: HTML inside JavaScript

The HTML-like code in a component is **JSX**. The `.tsx` file extension means "TypeScript with JSX". The rules that differ from HTML:

- Curly braces `{ }` put a JavaScript **value** into the page: `<h3>{listing.name}</h3>`, `<p>{qty(1200, "MON")}</p>`.
- Attributes can be values too: `disabled={busy}`, `className={"item" + (on ? " on" : "")}`.
- `className` instead of `class`, `htmlFor` instead of `for`; `onClick`, `onChange`, `onSubmit` instead of `onclick` (camelCase).
- `style` takes an object: `style={{ marginBottom: 14 }}` (the outer braces mean "a value", the inner ones are the object).
- Every tag must be closed: `<input … />`, `<Badge />`.
- A component returns **one** root element. When you need several side by side without a wrapper, use an empty tag `<> … </>` (a **fragment**).
- Comments in JSX are written `{/* … */}`.

### Props: a component's inputs

> [!LIKE]
> Props are the **order slip you give a tailor**: *"shirt, size L, blue, full sleeves"*. The tailor (the component) is the same; different slips give different shirts. `<DistrictPicker label="Farmer's districts" … />` is one slip; `<DistrictPicker label="Pickup districts" … />` is another.
>
> Props হলো **দর্জিকে দেওয়া order slip**: *"শার্ট, L size, নীল, ফুল হাতা"*। দর্জি (component) একই, slip আলাদা হলে শার্টও আলাদা। `label="Farmer's districts"` একটা slip, `label="Pickup districts"` আরেকটা।

**Props** (properties) are the inputs of a component, written like HTML attributes. The component receives them as **one object**, usually destructured right in the brackets. This is the real start of the district dropdown component:

@code frontend/src/components/common/DistrictPicker.tsx 10-12 | export function DistrictPicker({

Its props: an `id`, a `label` (default `"Districts"`), the list of `districts`, the chosen ids (`value`, or `null` for all), the user's own district (`mine`), whether to show an **All** button, whether the panel is `full` width, and `onChange`, a function to call with the new choice. Line 11 is the TypeScript type of the props object (Part {{p4}}).

The Marketplace page uses it like this (shortened):

```tsx
<DistrictPicker id="fd" label="Farmer's districts" districts={opts.districts}
  value={dists} mine={user?.district?.id ?? null} onChange={pickDists} />
```

The same component is used on three pages with different props: Find deals (transporter), Marketplace (dealer) and Create listing (farmer). Write once, use everywhere.

> [!BN]
> Component-এর HTML-এর মতো code-কে বলে **JSX** (`.tsx` মানে TypeScript আর JSX)। `{ }` দিয়ে page-এ JavaScript-এর **মান** বসানো হয়: `{listing.name}`। `class`-এর জায়গায় `className`, `onclick`-এর জায়গায় `onClick`; `style`-এ একটা object দিতে হয়; প্রতিটা tag বন্ধ করতে হয় (`<input />`)। **Props** হলো component-এর input, HTML attribute-এর মতো লেখা; component এগুলো **একটা object** হিসেবে পায়। District dropdown-এর props: `districts` তালিকা, বাছাই করা id (`value`), নিজের district (`mine`), আর `onChange` (নতুন বাছাই হলে যে function call হবে)। একই component তিনটা page-এ আলাদা props দিয়ে ব্যবহার হয়েছে: একবার লেখো, সব জায়গায় ব্যবহার করো।

### Lists and keys

> [!LIKE]
> Keys are like **roll numbers in a class photo**. If the students change seats between two photos, the teacher still knows who is who by their roll numbers. Without keys, React would have to guess which card moved where.

To show a list, `map` the data to JSX elements (Part {{p3}}). Each element in a list needs a **key**: a value that is unique in that list and stays the same for the same item, usually its id. React uses keys to know which item is which when the list changes. The district checkboxes:

@code frontend/src/components/common/DistrictPicker.tsx 55-62 | <div className="dpick-list">

For every district in `shown` (the districts that match the search box), draw a `<label>` with `key={d.id}`, a checkbox that is ticked when the district is chosen, the name, and the listing count if there is one. Line 62: when no district matches the search, show a short message instead.

### Showing something only sometimes

There is no `if` inside JSX, so two short forms from Part {{p3}} are used:

- `{cond && <X />}`: show `<X />` only when `cond` is truthy. `{error && <div className="note bad">{error}</div>}` on the login page.
- `{cond ? <A /> : <B />}`: show one or the other. `{busy ? "Logging in…" : "Log in"}` on the login button.

Line 59 above uses the first form with a class chosen by a ternary: `className={d.count ? "" : "zero"}` greys out a count of 0.

> [!BN]
> তালিকা দেখাতে data-কে `map` করে JSX বানানো হয়। তালিকার প্রতিটা element-এর একটা **key** লাগে: তালিকায় অনন্য আর একই জিনিসের জন্য সবসময় একই একটা মান, সাধারণত id; তালিকা বদলালে কোনটা কোন জিনিস React এটা দিয়েই চেনে। JSX-এর ভেতরে `if` লেখা যায় না, তাই দুটো ছোট রূপ ব্যবহার হয়: `{cond && <X />}` মানে cond সত্য হলে তবেই X দেখাও (login page-এর error box); `{cond ? <A /> : <B />}` মানে একটা অথবা অন্যটা (`busy` হলে "Logging in…", না হলে "Log in")।

> [!INAPP]
> Real components: the login page (chapter {{g22}}), the dashboard frame (chapter {{g24}}), the `DealCard` (chapter {{g26}}) and the district dropdown on the Marketplace (chapter {{g27}}).
>
> আসল component: login page (chapter {{g22}}), dashboard-এর ফ্রেম (chapter {{g24}}), `DealCard` (chapter {{g26}}), আর Marketplace-এর district dropdown (chapter {{g27}})।

## State and hooks {#b27}

> [!SHORT]
> State is the component's memory; changing it with its setter makes React draw the component again, and hooks like `useEffect` do extra jobs after drawing.

> [!LIKE]
> State is a **whiteboard in the room**. The page is always drawn from what is written on the whiteboard. To change the page, you do not scribble on the page itself; you **rewrite the whiteboard with the setter**, and React redraws the page from it.
>
> State হলো **ঘরের একটা whiteboard**। Page সবসময় whiteboard-এ যা লেখা তা দেখে আঁকা হয়। Page বদলাতে চাইলে page-এর উপর হিজিবিজি নয়, **setter দিয়ে whiteboard নতুন করে লেখো**, আর React সেটা দেখে page আবার আঁকে।

### State: data that changes the page

**State** is data that belongs to a component and can change while the page is open: what the user typed, whether a panel is open, the listings loaded from the server. You make state with `useState`:

```tsx
const [open, setOpen] = useState(false);   // starts as false
// open     = the current value
// setOpen  = the function to change it
<button onClick={() => setOpen(!open)}>Districts</button>
{open && <div className="dpick-pop">…</div>}
```

The rule that makes React work: **never change state directly; always call its setter**. `setOpen(true)` stores the new value **and** tells React to call the component function again (to **re-render**). The new drawing has the panel; React adds it to the DOM.

The login page keeps five pieces of state:

@code frontend/src/app/login/page.tsx 10-15 | export default function LoginPage() {

`phone` and `password` hold what is typed, `show` says whether the password is visible, `error` is the message to show, and `busy` is true while waiting for the server. Every input is connected to its state in both directions: `value={phone}` shows the state, and `onChange={(e) => setPhone(e.target.value)}` updates it on every key press (`e.target.value` is the text now in the box). This is called a **controlled input**.

> [!BN]
> **State** হলো component-এর নিজের data যা page খোলা থাকা অবস্থায় বদলায়: কী লেখা হয়েছে, panel খোলা কিনা, server থেকে আনা listing। `useState` দিয়ে বানানো হয়: `const [open, setOpen] = useState(false)`: `open` বর্তমান মান, `setOpen` বদলানোর function। নিয়ম: **state কখনো সরাসরি বদলাবে না, সবসময় setter call করবে**। `setOpen(true)` নতুন মান রাখে **আর** React-কে component function আবার call করতে (**re-render**) বলে। Login page-এ পাঁচটা state: phone, password, show, error, busy। প্রতিটা input দুই দিক থেকে state-এর সাথে জোড়া: `value={phone}` state দেখায়, `onChange` প্রতিটা key চাপায় state update করে (**controlled input**)।

> [!MISTAKE]
> Changing state in place: `dists.push(6)` or `f.mode = "BID"`. React does not notice, so the page does not update. Make a new value instead: `setDists([...dists, 6])`, `setF({ ...f, mode: "BID" })`.

What happens when Hasan clicks the district button, step by step:

| Step | `open` | What you see |
|---|---|---|
| 1. The page is drawn | `false` | only the button "All districts" |
| 2. Hasan clicks; `onClick` runs `setOpen(!open)` | becomes `true` | (nothing yet) |
| 3. React calls the component again (re-render) | `true` | `{open && …}` is now true: the panel with checkboxes appears |
| 4. He clicks **Done**; `setOpen(false)` | `false` | re-render: the panel disappears |

### Hooks

Functions whose names start with `use` (`useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`, and FreshNest's own `useLiveEvent`) are **hooks**: React's tools for giving a component memory and side jobs. Two rules: call hooks only at the **top level** of a component (never inside an `if` or a loop), and only in components or other hooks.

| Hook | What it gives |
|---|---|
| `useState(start)` | a value that survives re-renders, and a setter that re-renders |
| `useEffect(fn, [deps])` | run `fn` **after** drawing, and again whenever a value in `deps` changes |
| `useRef(start)` | a box (`.current`) that survives re-renders **without** re-rendering; often holds a DOM element |
| `useMemo(fn, [deps])` | remember a calculated value until `deps` change |
| `useCallback(fn, [deps])` | remember a function until `deps` change |

### useEffect: doing things after drawing

> [!LIKE]
> `useEffect` is like telling your son: **"after you reach home, phone me"** (the side job happens *after* the main job of drawing). The dependency list is **"…and phone me again whenever your address changes"**. The clean-up function is **hanging up the phone** before the next call.
>
> `useEffect` হলো ছেলেকে বলা: **"বাড়ি পৌঁছে আমাকে ফোন দিও"** (মূল কাজ, মানে আঁকা, শেষ হওয়ার *পরে* পার্শ্ব-কাজ)। Dependency তালিকা হলো **"…আর ঠিকানা বদলালে আবার ফোন দিও"**। Clean-up function হলো পরের call-এর আগে **ফোন রেখে দেওয়া**।

Some work does not draw anything: loading data from the server, listening for key presses, starting a timer. Such work is a **side effect**, and it goes in `useEffect`:

```tsx
useEffect(() => {
  load();                  // runs after the first drawing...
}, [load]);                // ...and again whenever "load" changes
```

The array at the end is the list of **dependencies**. `[]` means "only once, after the first drawing". If the effect sets something up (a listener, a timer), it **returns a clean-up function** that React runs before the next effect and when the component disappears.

The district dropdown uses this to close itself on a click outside or the Escape key:

@code frontend/src/components/common/DistrictPicker.tsx 13-29 | const [open, setOpen] = useState(false);

- **13–14**: state: is the panel open; the text in the search box.
- **15–16**: refs that will point at the whole picker and at the search box in the DOM (`ref={box}` in the JSX).
- **17–18**: the chosen ids (all of them when `value` is `null`), and a `Set` of them for quick "is it chosen?" checks.
- **21–29**: an effect that depends on `open`. When the panel is closed it does nothing (line 22). When it opens, it starts listening for mouse presses and keys on the whole document: a press outside the picker or the Escape key closes the panel. Line 27 puts the cursor in the search box. Line 28 returns the clean-up, which stops listening when the panel closes.

> [!BN]
> `use` দিয়ে শুরু হওয়া function-গুলো **hook**: component-কে স্মৃতি আর পার্শ্ব-কাজ দেওয়ার React-এর tool। Hook শুধু component-এর **একদম উপরের স্তরে** call করা যায় (`if` বা loop-এর ভেতরে নয়)। যে কাজ কিছু আঁকে না (server থেকে data আনা, key চাপার জন্য listen করা, timer) তাকে বলে **side effect**, আর সেটা যায় `useEffect`-এ: আঁকার **পরে** চলে, আর শেষের array-র (**dependency**) কোনো মান বদলালে আবার চলে; `[]` মানে শুধু একবার। Effect কিছু চালু করলে একটা clean-up function ফেরত দেয়, যা পরের বার বা component সরে গেলে চলে। District dropdown panel খোলা থাকলে বাইরে click বা Escape চাপলে নিজেকে বন্ধ করে, আর বন্ধ হলে listen করা থামায়। `useRef` এমন একটা বাক্স যা re-render ছাড়াই মান ধরে রাখে, প্রায়ই একটা DOM element।

### Loading data: the Marketplace page

@flow Hasan ticks Bogura -> setDists([6]) -> re-render -> load is a new function -> useEffect runs load() -> api("/market?districtIds=6") -> setListings(…) -> re-render: Bogura listings

Now everything comes together in the way a FreshNest page loads its data:

@code frontend/src/app/dealer/market/page.tsx 186-191,197-199 | const load = useCallback(async () => {

- **186–191**: `load` builds the query from the filters (Part {{p5}}), asks the server, and puts the answer into state with `setListings` and `setOpts`. `useCallback(…, [f, dists])` keeps the same function until the filters or the chosen districts change; then it becomes a new function.
- **197**: an effect that depends on `load`: it runs after the first drawing, **and every time `load` changes**, which is every time a filter changes. So choosing a district → `setDists` → re-render → new `load` → the effect runs → new listings → re-render with the new list. Nobody had to write "reload when the filter changes"; it follows from the dependencies.
- **199**: `useLiveEvent("market", load)`: also run `load` when the server pings "market" (Part {{p5}}).

`useLiveEvent` is a **custom hook**: a hook FreshNest made out of React's hooks, so every page can listen to a live event in one line:

@code frontend/src/lib/live.ts 37-47 | /** Calls fn on any socket event name

A ref keeps the newest version of `fn` (lines 39–40), and an effect starts listening for the event on the shared socket connection, and stops when the page closes (lines 41–46).

> [!BN]
> Marketplace page-এ সব একসাথে: `load` filter থেকে query বানায়, server-কে জিজ্ঞেস করে, উত্তর `setListings` দিয়ে state-এ রাখে; `useCallback(…, [f, dists])` filter বা district না বদলানো পর্যন্ত একই function রাখে। `useEffect(() => { load(); }, [load])` প্রথমবার আঁকার পরে চলে, **আর প্রতিবার `load` বদলালে**, মানে প্রতিবার filter বদলালে। তাই district বাছাই → `setDists` → re-render → নতুন `load` → effect চলে → নতুন listing → নতুন তালিকা আঁকা। "Filter বদলালে reload করো" আলাদা করে লিখতে হয়নি, dependency থেকেই হয়ে যায়। `useLiveEvent` FreshNest-এর নিজের বানানো **custom hook**: server "market" ping পাঠালে `load` আবার চালায়।

> [!INAPP]
> State and `useEffect` at work: the login page (chapter {{g22}}), live pages (chapter {{g25}}), and the farmer's live listing form (chapter {{g26}}).
>
> State আর `useEffect` কাজ করছে: login page (chapter {{g22}}), live page (chapter {{g25}}), আর farmer-এর live listing form (chapter {{g26}})।

## React basics, using the login page {#g22}

> [!LEARNED]
> Chapters {{b25}} (the DOM and events), {{b26}} (components, JSX and props) and {{b27}} (state and hooks).

> [!BN]
> যা শিখলে (component, state, event, `useEffect`), তা এখানে একটা আসল page-এ: login page। দেখবে phone আর password কীভাবে state-এ থাকে, form submit হলে কী হয়, ভুল হলে বার্তা কীভাবে দেখায়, আর page খুললেই data আনা কীভাবে হয়।

React is easiest to learn from one real component. Here is the whole login page.

@code frontend/src/app/login/page.tsx 8-28 | const DEMO

### Components and state

- **A component is a function** that returns what should be on screen. `LoginPage` (line 10) is one. `export default` tells Next.js "this is the page".
- **State** is data that can change while the page is open. `useState("")` (lines 11–15) creates one piece of state and gives back two things: the current value (`phone`) and a function to change it (`setPhone`). When state changes, React **draws the component again** with the new value. That is the core idea of React.
- Here the state is: what was typed (`phone`, `password`), whether the password is visible (`show`), the error message (`error`), and whether the request is running (`busy`, to disable the button and avoid double clicks).

### Handling the form

`submit` (lines 17–28) runs when the form is sent:

1. `e.preventDefault()` stops the browser's old-fashioned page reload.
2. `await api(...)` sends the phone and password to `POST /api/auth/login` and **waits** for the answer (`async`/`await`).
3. On success, it goes to the user's home page (`HOME[user.role]`), or back to the page they wanted before (`?next=`), but only if that page belongs to their role.
4. On failure (`catch`), the server's message ("Wrong phone number or password.") is put into the `error` state, so it appears on screen.

### JSX: HTML inside JavaScript

@code frontend/src/app/login/page.tsx 30-50 | return (

The part after `return` looks like HTML but is **JSX**:

| JSX | Meaning |
|---|---|
| `value={phone} onChange={(e) => setPhone(e.target.value)}` | the box always shows the state, and every key press updates the state (a *controlled input*) |
| `{error && <div …>{error}</div>}` | draw the error box **only if** there is an error |
| `{busy ? "Logging in…" : "Log in"}` | choose between two texts (`? :` means "if … then … else") |
| `type={show ? "text" : "password"}` | the eye button switches between hidden and visible password |
| `{DEMO.map(([l, p]) => <button key={p} …>)}` | make one button per demo account; `key` helps React keep track of list items |
| `className="au-btn"` | the CSS class (`class` is a reserved word in JavaScript, so React says `className`) |

Line 44: the **demo buttons** are shown only when `NODE_ENV` is not `production`. On your laptop they fill in a demo phone and the password `freshnest123`; on the live website they do not exist.

@shot login The login page. Below the form, the demo buttons (only on the developer's computer) fill in a demo account.

### Effects: doing something when the page opens

@code frontend/src/components/marketplace/ListingForm.tsx 53-56 | useEffect(() => {

`useEffect(fn, [])` runs `fn` **after** the component appears. The empty list `[]` means "only once". Here the Create listing form loads the product list and the farmer's neighbouring upazilas from the API when it opens. With values in the list (for example `[productBody, harvest]`), the effect runs again whenever one of them changes (chapter {{g26}}).

> [!VIVA]
> "Each screen is a React component. User input is kept in state with useState; when state changes React redraws the screen. Effects with useEffect load data from our API when the page opens or when an input changes. Next.js turns the folders in app/ into the website's addresses, and layouts wrap pages with the shared frame."

## Next.js: pages, layouts and the server side {#b28}

> [!SHORT]
> In Next.js every folder with a `page.tsx` is a page whose URL is the folder's path, and `layout.tsx` files put a shared frame around the pages below them.

> [!LIKE]
> Next.js is like a **building with a floor plan**. Each folder is a **room**, and the URL is the **room number**: `/dealer/market` is the Market room on the Dealer floor. A `layout.tsx` is the **corridor and walls** shared by every room on that floor: the dealer's side menu, top bar and bell are there whichever dealer room you enter.
>
> Next.js হলো **নকশা অনুযায়ী বানানো একটা ভবন**। প্রতিটা folder একটা **ঘর**, আর URL হলো **ঘরের নম্বর**: `/dealer/market` মানে Dealer তলার Market ঘর। `layout.tsx` হলো সেই তলার সব ঘরের **বারান্দা আর দেয়াল**: dealer-এর যে ঘরেই ঢোকো, পাশের menu, উপরের bar আর ঘণ্টা সেখানে থাকে।

### Folders are pages

Next.js uses the **App Router**: every folder inside `frontend/src/app/` that has a `page.tsx` file is a page, and the folder path is the URL:

| File | URL |
|---|---|
| `app/page.tsx` | `/` (the landing page) |
| `app/login/page.tsx` | `/login` |
| `app/farmer/page.tsx` | `/farmer` (farmer dashboard) |
| `app/farmer/sales/page.tsx` | `/farmer/sales` (My Sales) |
| `app/dealer/market/page.tsx` | `/dealer/market` (Marketplace) |

The page file's **default export** is the page component. To find the code of any screen, look at its URL and open the same folder.

### Layouts: the frame around pages

A `layout.tsx` file wraps every page in its folder and all folders below it. The page arrives as the `children` prop. The root layout wraps the whole site (fonts, the Bangla translator):

@code frontend/src/app/layout.tsx 27-34 | export default function RootLayout

and the dealer layout puts every dealer page inside the dashboard frame (side menu, top bar, bell):

@code frontend/src/app/dealer/layout.tsx 3-5 | export default function Layout

So `/dealer/market` is drawn as: root layout → dealer layout (`Shell`) → the Marketplace page.

> [!BN]
> Next.js-এর **App Router**-এ `frontend/src/app/`-এর ভেতরের যে folder-এ `page.tsx` আছে সেটাই একটা page, আর folder-এর path-ই URL: `app/dealer/market/page.tsx` হলো `/dealer/market`। তাই কোনো screen-এর code খুঁজতে তার URL দেখে একই folder খোলো। `layout.tsx` তার folder আর নিচের সব folder-এর page-কে ঘিরে রাখে; page আসে `children` prop হিসেবে। Root layout পুরো site ঘিরে রাখে (font, বাংলা translator); dealer layout প্রতিটা dealer page-কে dashboard frame-এ (menu, top bar, bell) রাখে।

### "use client"

Next.js can run a component in two places: on the **server** (to send ready HTML) or in the **browser**. Components that use state, effects or events must run in the browser, so their file starts with the line `"use client";`. Every FreshNest dashboard page starts with it, because they all load data after login and react to clicks.

### Moving between pages

- `<Link href="/register">Create an account</Link>` is a link that changes the page **without reloading** the whole site (faster than a plain `<a>`).
- `const router = useRouter();` then `router.push("/farmer/sales")` or `router.replace("/dealer/market?l=" + id)` changes the URL from code. `replace` does not add a step to the browser's Back history.
- `const params = useSearchParams();` then `params.get("l")` reads the query string. The Marketplace page uses `?l=<id>` to know which listing to show on the right side, so a link in a notification can open a listing directly.

### Running the site

`npm run dev` (from the project root) starts Next.js in development mode on port 3000, next to the Express server on port 4000. Next.js rebuilds a page as soon as you save a file, and the browser updates by itself. For the live site, Vercel runs `next build`, which checks all TypeScript and prepares optimised files.

> [!BN]
> Next.js একটা component দুই জায়গায় চালাতে পারে: **server**-এ (তৈরি HTML পাঠাতে) বা **browser**-এ। State, effect বা event থাকলে component-কে browser-এ চলতে হয়, তাই file-এর শুরুতে `"use client";` লেখা থাকে; FreshNest-এর সব dashboard page এভাবেই শুরু। `<Link href="…">` পুরো site reload না করেই page বদলায়। `router.push(…)` / `router.replace(…)` code থেকে URL বদলায়; `useSearchParams()` দিয়ে query string পড়া হয়: Marketplace `?l=<id>` দেখে বোঝে ডান দিকে কোন listing দেখাতে হবে, তাই notification-এর link সরাসরি একটা listing খুলতে পারে।

> [!WORDS]
> **DOM**: the page as a tree of objects. **event / listener**: something that happens / code that reacts. **React**: draws the page from data. **component**: a function that returns a piece of page. **JSX / .tsx**: HTML inside TypeScript. **props**: a component's inputs. **key**: an item's unique id in a list. **fragment**: `<>…</>`. **state / setter**: data that changes the page / the function that changes it. **re-render**: React calls the component again. **controlled input**: `value` + `onChange`. **hook**: `useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`. **side effect / dependencies / clean-up**. **custom hook**: your own `useSomething`. **App Router**: folders are pages. **layout / children**: the frame / the page inside it. **"use client"**: run this component in the browser. **Link / router / useSearchParams**: change page / change URL from code / read the query.

> [!GUESS]
> You want to change the text of the **Done** button in the district dropdown. Which file do you open? *(Answer: `frontend/src/components/common/DistrictPicker.tsx`, because the dropdown is a shared component in `components/common`. Search for `Done` with `Ctrl + Shift + F` to find the line.)*

> [!FRIEND]
> "The FreshNest website is built from React components: functions that return JSX, which looks like HTML. Components get inputs called props, and keep their own memory called state; calling a state setter makes React redraw the component, and `useEffect` runs jobs like loading data after drawing and again when its dependencies change. Next.js turns folders into pages: `app/dealer/market/page.tsx` is the page at `/dealer/market`, and `layout.tsx` files add the shared frame."
>
> "FreshNest website React component দিয়ে বানানো: এমন function যা HTML-এর মতো দেখতে JSX ফেরত দেয়। Component input পায় (props), আর নিজের স্মৃতি রাখে (state); state-এর setter call করলে React component আবার আঁকে, আর `useEffect` আঁকার পরে data আনার মতো কাজ চালায়, dependency বদলালে আবার চালায়। Next.js folder-কে page বানায়: `app/dealer/market/page.tsx` হলো `/dealer/market` page, আর `layout.tsx` সবার জন্য একই ফ্রেম যোগ করে।"

### Check yourself

Q: What is a React component?

A: A function, with a capitalised name, that returns JSX: a description of a piece of the page for the current data.

Q: What happens when you call a state setter such as `setOpen(true)`?

A: React stores the new value and calls the component function again (re-renders); the DOM is updated where the result differs.

Q: Why must a list item in JSX have a `key`?

A: So React can tell which item is which when the list changes, and update, add or remove the right elements.

Q: How does the Marketplace reload when a dealer picks a district?

A: `setDists` changes state, so `load` (a `useCallback` that depends on `dists`) becomes a new function, and the `useEffect` that depends on `load` runs it again.

Q: Which file draws the page at `/farmer/sales`?

A: `frontend/src/app/farmer/sales/page.tsx`, inside `app/farmer/layout.tsx` and the root `app/layout.tsx`.

Q: Why do FreshNest's dashboard pages start with `"use client"`?

A: They use state, effects and click handlers, which only work in the browser.

> [!INAPP]
> Next, chapter {{g21}} opens the real `app/` folder, the root layout and the role layouts.
>
> পরের chapter {{g21}}-এ আসল `app/` folder, root layout আর role-এর layout।

## Pages, folders and layouts {#g21}

> [!LEARNED]
> Chapter {{b28}} (Next.js: folders become pages; layouts), and the React page in chapter {{g22}}.

> [!BN]
> `frontend/src/app` folder-এর কোন file কোন page, root layout সব page-এ কী যোগ করে, প্রতিটা role-এর layout কীভাবে Shell (menu, top bar, bell) পরায়, আর "use client" কেন লেখা থাকে।

### A page is a file

Next.js uses the **App Router**: the folders inside `frontend/src/app/` become the addresses of the website. A file called `page.tsx` is the page itself.

| Address | File | Screen code |
|---|---|---|
| `/` | `app/page.tsx` | landing page |
| `/login`, `/register` | `app/login/page.tsx`, `app/register/page.tsx` | sign in, create account |
| `/farmer` | `app/farmer/page.tsx` | F1 Home |
| `/farmer/create` | `app/farmer/create/page.tsx` | F2 Create listing |
| `/farmer/sales` | `app/farmer/sales/page.tsx` | F3 My Sales |
| `/farmer/profile` | `app/farmer/profile/page.tsx` | F4 Profile & reviews |
| `/dealer`, `/dealer/market`, `/dealer/purchases`, `/dealer/profile` | `app/dealer/…` | D1 Home, D2 Marketplace, D3 My Purchases, D4 Profile |
| `/transporter`, `/transporter/deals`, `/transporter/trips`, `/transporter/vehicles`, `/transporter/profile` | `app/transporter/…` | T1 Home, T2 Find deals, T3 My trips, T4 My vehicles, T5 Profile |
| `/admin`, `/admin/verification`, … | `app/admin/…` | A1 Overview … A10 Business |

The screen codes (F1, D2, T3…) are the same as in the clickable prototype made during the design phase (`docs/prototype/`), so every real screen can be traced back to its design.

The part after `?` in an address is a **query string**. For example `/farmer/sales?l=<listing id>` opens My Sales with that listing selected. Notifications use such links to open exactly the right thing.

### The root layout: what every page shares

@code frontend/src/app/layout.tsx 1-34 | import type { Metadata, Viewport }

`layout.tsx` in the `app` folder wraps **every** page:

- **Lines 3 and 14–17:** three fonts loaded by Next.js: *Plus Jakarta Sans* for text, *IBM Plex Mono* for codes and number plates, and *Hind Siliguri* for Bangla letters.
- **Lines 5–11:** the CSS files, loaded once for the whole site.
- **Lines 19–25:** the page title, description and icons (used by browsers and phones).
- **Line 30:** a tiny script that runs before the page is drawn (it avoids a flash of English in Bangla mode, chapter {{g30}}).
- **Line 31:** the page (`children`), plus two helpers present on every page: `WakeNotice` (chapter {{g23}}) and `Translator` (chapter {{g30}}).

`children` is a special React prop: "whatever is inside me". Next.js puts the current page there.

### Role layouts

@code frontend/src/app/farmer/layout.tsx 1-5 | import { Shell }

Each role folder has its own small layout that wraps all its pages in the **Shell** (sidebar, top bar, bell; chapter {{g24}}) with the right role. So `/farmer/sales` is drawn as: root layout → farmer layout (Shell) → the My Sales page.

### Client components

Most FreshNest files start with the line `"use client"`. In Next.js, a component is normally drawn on the server; `"use client"` means it **runs in the browser**, where it can keep state, react to clicks, and keep the live connection open. FreshNest's dashboards are client components because everything on them depends on the signed-in user and changes while the user looks at it. The data itself always comes from the Express API.

@shot landing The public **landing page** (`/`): what FreshNest is, how it works for each role, and buttons to start selling or log in.

## The frame of every dashboard: session, menu and bell {#g24}

> [!LEARNED]
> Chapters {{b17}} (the login cookie), {{b26}} (components) and {{b27}} (state and hooks).

> [!BN]
> সব dashboard-এর চারপাশের ফ্রেম: কে sign in করেছে তা session context কীভাবে জানে, Shell কীভাবে পাশের menu আর উপরের bar আঁকে আর ভুল role-কে অন্য page-এ পাঠায়, আর ঘণ্টা (bell) কীভাবে নতুন notification দেখায়।

### Who is signed in: the session context

@code frontend/src/components/layout/Session.tsx 8-25 | export function SessionProvider

Many parts of a page need to know the user: the sidebar shows the name, the menu depends on the role, pages check the status. Instead of asking the server in every component, `SessionProvider` asks **once** (`GET /api/auth/me`, line 13) and shares the answer through a **React context**. Any component inside it calls `useSession()` and gets `{ user, unread, loading, refresh }`. `refresh()` asks again, for example after the profile was changed.

### The Shell: sidebar, top bar, redirects

@code frontend/src/components/layout/Shell.tsx 35-47 | function Frame

- **Lines 43–47:** when the session is loaded: nobody signed in → go to the login page (remembering where they wanted to go, `?next=`); signed in with **another role** → go to their own home. So a farmer who types `/dealer/market` is sent back to `/farmer`.
- **Line 40:** for admins, whether the simple admin mode is on.

@code frontend/src/components/layout/Shell.tsx 16-33 | function canSee

- `canSee` hides menu items the admin has no permission for (the Super Admin sees everything).
- `StatusBanner` shows a coloured note at the top of every page when the account is not active: waiting for verification, asked to re-upload, rejected, or suspended (with the date and reason).

@code frontend/src/components/layout/Shell.tsx 64-72 | useEffect(() => {

- **Lines 64–68:** the role's CSS class is put on the page body (`fm`, `dl`, `tp`, `ad`). That one class changes the accent colour of the whole site: green for farmers, orange for dealers, blue for transporters, teal for admins.
- **Line 72:** the menu = the role's items from `lib/nav.ts`, minus the ones the user cannot see, minus the ones that belong to the other admin mode.

> [!KEY]
> Hiding a menu item or redirecting a page is for **convenience only**. The real protection is on the server: even if someone opens a page by force, every API call it makes is checked by `requireRole`, `requireActive` and `requirePermission`.

### The notification bell

@code frontend/src/components/layout/Bell.tsx 19-36 | async function load()

- **Line 20:** `useLiveEvent("notification", …)` listens for the server's live ping. When one arrives: the red number goes up by one, and a short **toast** message appears at the bottom of the screen.
- **Line 27–30:** opening the bell loads the 30 newest notifications.
- **Line 31–35:** clicking one marks it as read and opens its link.
- **Line 36:** "Mark all read".

## Live pages: lib/live.ts {#g25}

> [!LEARNED]
> Chapters {{b18}} (Socket.IO) and {{b27}} (`useEffect`), and the server side in chapter {{g15}}.

> [!BN]
> Page কীভাবে নিজে থেকে নতুন হয়: `lib/live.ts`-এর `useLiveEvent` server-এর "কিছু বদলেছে" ping শুনে page-এর `load` আবার চালায়। পুরো browser tab-এ একটাই Socket.IO connection।

@code frontend/src/lib/live.ts 7-18 | let socket: Socket | null = null;

There is **one** Socket.IO connection per browser tab (`socket` is created once, line 9). Line 10: online, the address comes from `NEXT_PUBLIC_SOCKET_URL` (the Render API address); on your laptop it is port 4000. Line 14: on every connect or reconnect, it first fetches a fresh 2-minute **socket ticket** from `/api/auth/socket-token` (chapter {{g7}}.7) and sends it with the connection, so the server can put this tab into the user's private room.

@code frontend/src/lib/live.ts 20-47 | /** Calls fn when a watched listing changes

Two **custom hooks** (a hook is a reusable function that uses React features; their names start with `use`):

- `useListingLive(ids, fn)`: tells the server "I am watching these listings" (`emit("watch", id)`) and calls `fn` when one of them changes. When the page closes, it stops watching (the `return` function of `useEffect` is the clean-up).
- `useLiveEvent(event, fn)`: calls `fn` for any event, for example `"market"`, `"transport"`, `"deal"` or `"notification"`.

The `useRef` trick (lines 22–23, 39–40) always keeps the newest version of `fn`, so the connection does not have to be rebuilt every time the page redraws.

How the dealer's Marketplace uses them:

@code frontend/src/app/dealer/market/page.tsx 186-200 | const load = useCallback

`load` fetches the list with the chosen filters (the ticked farmer's districts go as one list, `districtIds=6,26`, line 188); `loadDetail` fetches the open listing. Line 199: any `"market"` ping (a listing opened or closed anywhere) reloads the list. Line 200: a ping for the open listing (a new bid) reloads it and the list. This is why a dealer sees another dealer's bid appear **without pressing refresh**.

> [!TRY]
> Open the dealer Marketplace in two browser windows signed in as two different dealers (for example a normal window and a private window). Place a bid in one: the other window shows the new highest bid within a second.

## The farmer's screens {#g26}

> [!LEARNED]
> Chapters {{b27}} (state and hooks) and {{g22}} (a page in React), and the server side in chapters {{g9}} and {{g11}}.

> [!BN]
> করিমের screen-গুলো আর তাদের code: live form দিয়ে listing তৈরি, My Sales-এ offer-এর উত্তর আর deal অনুসরণ, farmer আর dealer দুজনের ব্যবহার করা DealCard, আর profile ও review।

@shot farmer-home **F1 Home** for the farmer: a greeting, four numbers (open listings, offers waiting, active deals, sold this month), what needs attention now (here an offer to answer), and the farmer's live listings.

### F2 Create listing: the live form

@code frontend/src/components/marketplace/ListingForm.tsx 62-74 | // live suggestion + deadline window

This effect runs whenever the product, harvest date, visibility or category changes. It waits **250 milliseconds** (`setTimeout`) so that it does not call the server on every key press; if the farmer changes something again in that time, the old timer is cancelled (line 73, the clean-up) and a new one starts. This technique is called **debouncing**. The server's answer then fills in the suggested visibility (unless the farmer already chose one, line 69) and the recommended bidding end time (line 70).

@code frontend/src/components/marketplace/ListingForm.tsx 77-84 | /** switch unit and convert

When the farmer switches between kg, mon and ton, the numbers already typed are **converted**, so the real amount stays the same (30 mon becomes 1,200 kg, ৳880 per mon becomes ৳22 per kg). Some products suggest a unit: potato starts in mon.

@code frontend/src/components/marketplace/ListingForm.tsx 101-128 | async function submit()

- **Line 105–107:** everything is converted to **kg and price per kg** before sending (`toKg`, `toPerKg`).
- **Line 113–116:** a new listing is sent as `FormData` (because of the photos): the form as JSON text in `data`, and each photo, **made smaller first** with `shrink()` (chapter {{g16}}).
- **Line 121–122:** on success, a toast "Listing FN-1023 is live." (plus any warning) and the browser goes to My Sales with the new listing open.
- **Line 124:** on failure, the error and the field errors are shown, and the page scrolls to the top.

**Who can see it, "Within district":** the nearby districts are ticks, and **Other targeted districts** is one dropdown with a search box (the same `DistrictPicker` as the dealer's Marketplace, below). The farmer can pick several far districts at once; both lists are sent together as `targetDistrictIds`.

### F3 My Sales: answering offers and following deals

@code frontend/src/app/farmer/sales/page.tsx 15-40 | function OfferRow

One `OfferRow` component draws one offer. The `act` helper (lines 20–23) is shared by the three buttons: it calls `/api/offers/<id>/accept`, `/reject` or `/counter`, shows a toast, and calls `onDone()` so the page reloads its data. Buttons are only drawn while the offer is waiting (line 34), and disabled while a request is running (`busy`).

**Sort:** the top of the list has a **Sort** dropdown: Newest first, Oldest first, Ending soon, Most bids and offers, Highest value. The listings are already in the browser, so sorting needs no server call:

@code frontend/src/lib/sort.ts 10-23 | /** Returns a sorted copy.

`sortBy` is one function for every list. The page tells it how to read a row: `at` (when it was made), `ends` (when it closes, or `null` once it is closed), `value` (taka) and `most` (number of bids and offers). **Ending soon** puts the open ones first, the one that closes soonest on top (line 18). Every rule falls back to newest first when two rows are equal (`|| newest(a, b)`). `[...xs]` makes a copy, so the original list is not changed. My Sales sorts inside each group (Needs your decision, Open, Sold, Closed).

The same page shows the farmer's **deals** with a `DealCard` (below), the bids of a bidding lot (chapter {{g10}}), the pickup code when transport is booked (chapter {{g13}}), and the emergency-sale form after a delivery failure (chapter {{g14}}).

### The deal card (shared by farmers and dealers)

@code frontend/src/components/marketplace/DealCard.tsx 82-113 | async function doCancel()

`DealCard.tsx` draws one deal with its progress bar (transport confirmed → picked up → in transit → delivered → completed) and the actions allowed at that moment:

| Function | API call | Who |
|---|---|---|
| `doCancel` | `POST /api/deals/:id/cancel` with the reason; the toast says whether it was cancelled or sent to an admin | farmer, dealer |
| `confirmTransport` | `POST /api/deals/:id/transport/:offerId/accept` | dealer |
| `sendCounter` | `POST /api/deals/:id/transport/:offerId/counter` | dealer |
| `setWindow` | `POST /api/deals/:id/window` (3, 6, 12 or 24 h) | dealer |
| `extend` | `POST /api/deals/:id/extend` | dealer |

The card also has the **Report a problem** button and the review form after completion (chapter {{g18}}).

### F4 Profile & reviews

The profile page shows the account standing, lets the user change their details, picture, password and the "Agri partner offers" switch, and lists the reviews they received (see the screenshot in chapter {{g18}}).

## The dealer's screens {#g27}

> [!LEARNED]
> Chapters {{b26}} (props: the district dropdown) and {{b27}} (state and hooks), and the server side in chapters {{g10}} and {{g11}}.

> [!BN]
> হাসানের screen: Marketplace (বাঁয়ে filter, ডানে বেছে নেওয়া listing) আর My Purchases (offer, bid, deal আর transport বেছে নেওয়া)। Filter বদলালে state বদলায়, আর page নতুন data আনে।

@shot dealer-home **D1 Home** for the dealer: listings in their area, leading bids, active deals, counter-offers waiting, what needs attention (here: outbid on a brinjal lot) and the nearest listings.

### D2 Marketplace

The Marketplace (screenshot in chapter {{g10}}) is a list with filters on the left and the selected listing on the right. Two small pieces of its code:

@code frontend/src/app/dealer/market/page.tsx 16-26 | function tagFor

`tagFor` chooses the little coloured tag on each card, in order of importance: Emergency, You lead, Outbid, Countered, Your offer, days left, New, or simply Bidding / Own price.

@code frontend/src/app/dealer/market/page.tsx 28-48 | function BidBox

`BidBox` is the bidding panel. It starts the price box at the **minimum allowed bid** in the farmer's unit (`nextMin` from the server, rounded **up** so it still meets the minimum after converting back to per kg). `bid()` and `buyNow()` call the API; on an error (for example someone else bid first) the server's message is shown and the data is reloaded, so the dealer always sees the true state.

If the dealer is not yet verified, the bid and offer forms are replaced by a note ("Your account is waiting for admin verification…"); the server would refuse anyway.

**Farmer's districts** is one dropdown instead of a long select: a search box, **All**, **None**, **Only my district**, and a tick box for each district with the number of open listings there (districts with listings come first). It is the shared component `components/common/DistrictPicker.tsx`, also used by the transporter's Find deals and the farmer's Create listing. Its value is `null` for "all districts" or the list of ticked ids. The upazila filter then offers the upazilas of the ticked districts only.

### D3 My Purchases

My Purchases lists the dealer's offers, bids and deals. Each deal uses the `DealCard`: the dealer sees the transport offers, chooses one or counters (screenshots in chapter {{g13}}), and, once transport is confirmed, sees the **delivery code**.

Under the tabs, one **Sort** dropdown (Newest first, Oldest first, Ending soon, Highest value) orders all three tabs with the same `sortBy` as My Sales. **Ending soon** means: deals by the end of the transport window, bids by the bidding end, offers by when they expire. Each bid row carries the time of the dealer's latest bid (`at`) for Newest first.

## The transporter's screens {#g28}

> [!LEARNED]
> Chapter {{b27}} (state and hooks), and the server side in chapters {{g13}} and {{g14}}.

> [!BN]
> রফিকের screen: বহন করার মতো deal খোঁজা, নিজের trip, গাড়ির তালিকা, pickup আর delivery code বসানো, আর পথে সমস্যা হলে delivery failure report।

@shot transporter-home **T1 Home** for the transport provider: trips on the road, confirmed pickups, offers waiting, earnings this month, the next trips, and the **season tip** (winter: normal vehicles are fine and cheaper).

### T2 Find deals

The board (screenshot in chapter {{g13}}) lists deals that fit the transporter's vehicles, with filters for district (the same district dropdown as the dealer's Marketplace), upazila and vehicle need. The offer form:

@code frontend/src/app/transporter/deals/page.tsx 43-53 | async function send()

The same `send()` either creates a new offer (`POST /api/transport/deals/:id/offers`) or edits the existing one (`PUT /api/transport/offers/:id`). Times typed in the form are converted to ISO text (`toISOString()`), the standard way to send dates. If the server refuses (for example "Truck 31 is already booked for FN-1003 at this time"), the message appears under the right field.

### T3 My trips

@shot transporter-trips **T3 My trips › Offers**: an offer sent for a potato deal; the dealer is choosing, the offer window closes in 17 h 54 min, and the offer can still be edited.

@code frontend/src/app/transporter/trips/page.tsx 95-100 | const confirmed

The trips are sorted into four tabs: **Offers**, **Confirmed** (waiting for pickup), **On the road** (including trips with a failure report waiting), and **Completed & closed**.

@code frontend/src/app/transporter/trips/page.tsx 14-33 | function CodeEntry

`CodeEntry` is the 4-digit code box (screenshots in chapter {{g13}}). It accepts only digits (`replace(/\D/g, "")` removes anything that is not a digit), enables the button only when 4 digits are typed, and calls `/api/transport/trips/:id/pickup` or `/deliver`. A wrong code shows the server's message with the tries left.

### T4 My vehicles

@shot transporter-vehicles **T4 My vehicles**: each vehicle with its type, number plate, facility, capacity, approval status, bookings and trips done. A vehicle can be switched off, and new ones are added with a photo of the registration paper (checked by an admin).

### Reporting a delivery failure

@code frontend/src/components/transport/Emergency.tsx 89-100 | async function send()

The failure form (screenshot in chapter {{g14}}) sends `FormData`: the answers as JSON in `data`, and the **shrunk** proof photo. The server returns field errors if something is missing, which appear in the form.

## The admin screens {#g29}

> [!LEARNED]
> The server side of the admin office, in chapter {{g17}}.

> [!BN]
> নুসরাতের admin page-গুলো `app/admin/`-এ; প্রতিটা page chapter {{g17}}-এর `/api/admin/…` route ডাকে। এখানে সেগুলোর ছোট পরিচয়।

The admin pages are in `app/admin/`. Each one calls the matching `/api/admin/…` routes from chapter {{g17}}.

| Page | What the admin does there | Main API routes | Permission |
|---|---|---|---|
| A1 Overview | sees what is waiting, platform numbers, automatic alerts | `/admin/overview` | any admin |
| A2 Verification | checks documents of new dealers and transporters, and vehicle papers | `/admin/verification…` | `VERIFY` |
| A3 Delivery failures | approves or rejects stuck-vehicle reports, most urgent first | `/admin/failures…` | `DEALS` |
| A4 Cases | cancellation requests, reports, reviews, locked codes | `/admin/cases…` | any admin can look; `DEALS` or `REPORTS` to decide |
| A5 Users | search users, see history, warn, suspend, ban, lift | `/admin/users…` | any admin can look; `REPORTS` to act |
| A6 Products & seasons | edits the product list, adds farmers' suggested products, edits the season months | `/admin/products…`, `/admin/seasons` | Super Admin |
| A7 Announcements | sends announcements and sponsored offers | `/admin/announcements…` | `ANNOUNCE` |
| A8 Analytics / A10 Business | market report by upazila, CSV, platform numbers, companies | `/admin/analytics…`, `/admin/companies` | `ANALYTICS` |
| A9 Team & settings | admins, permissions, settings, activity log | `/admin/team…`, `/admin/settings`, `/admin/log` | Super Admin |

@shot admin-products **A6 Products & seasons**: products that farmers typed in themselves (here "Kochur loti", used by 2 farmers) can be added to the official list with one click; below is the product list with Bangla names, category, shelf life and vehicle need.

The other admin screenshots are in chapter {{g17}}.

## English | বাংলা: the language switch {#g30}

> [!LEARNED]
> Chapters {{b27}} (state) and {{b28}} (layouts).

> [!BN]
> English | বাংলা switch: পছন্দটা দুই জায়গায় রাখা হয় (browser-এর `localStorage` আর account-এর `User.language`), আর page-এর লেখা কীভাবে বাংলায় বদলায়। Admin page English-ই থাকে।

Farmers, dealers and transporters can switch the whole interface to **Bangla** with the `English | বাংলা` switch in the top bar. Admin pages always stay in English.

> [!NOTE]
> The project report does not describe the language switch (you decided to leave it out). It is in the code and visible on every screen, so be ready to explain it if the board sees it.

@shot farmer-bangla The farmer's home page in Bangla mode: the menu, greeting, numbers and product names are all in Bangla, with Bangla digits.

### How the choice is stored

@code frontend/src/lib/i18n/lang.ts 1-22 | // Interface language

The choice is stored in **two places**: in the browser (`localStorage`, so it works even before signing in) and on the account (`User.language`, saved with `PATCH /api/profile`, so it follows the user to the Android app and other devices). The Shell keeps both in step after sign-in (chapter {{g24}}).

### How the translation works

The pages are written in English only. In Bangla mode, the `Translator` component translates the text **that is on the screen**:

@code frontend/src/components/layout/Translator.tsx 105-136 | export function Translator()

- **Line 109:** do nothing in English mode or on admin pages.
- **Line 113:** a **MutationObserver** is a browser feature that reports every change to the page. React constantly writes new English text (a new bid, a countdown); the observer sees each change and translates the new text straight away.
- **Line 129:** translate the whole page once at the start.
- **Line 132:** load the Bangla names of products, districts and upazilas from the database (`nameBn`).

@code frontend/src/lib/i18n/translate.ts 1-10 | // English → Bangla

The dictionary (`lib/i18n/bn.ts`, about 1,250 entries) is looked up in this order: the **exact phrase**, then **patterns** for sentences with names and numbers in them (like "Deal FN-1003 is waiting for transport offers"), then product and place names, then units, months and **digits** (`0–9` become `০–৯`, except inside words such as a password).

`PRE_PAINT` (the small script in the root layout) hides the page for a moment in Bangla mode, so the user never sees English flash before the translation.

> [!WHY]
> Translating the visible text, instead of putting every sentence of every page through a translation function, meant the Bangla mode could be added **without changing the pages**. The cost is that it depends on the dictionary: an English sentence that is not in the dictionary stays in English.

> [!VIVA]
> "The website is built with Next.js and React. Each page is a client component that loads data through a small api() helper and shows the server's error messages under the right fields. A session context shares the signed-in user, the Shell gives every dashboard its menu, bell and role colour, and a Socket.IO hook reloads data when the server pings. The layout is responsive with media queries: a slide-in menu on tablets and one column on phones."
