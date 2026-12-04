# The website: React and Next.js

The website (`frontend/`) is built with **React**, a library for building pages out of small reusable pieces, and **Next.js**, a framework around React that turns folders into pages and runs the site. This part explains components, JSX, props, state and hooks, and how Next.js organises the pages.

## The page as a tree, and events

### The DOM

When the browser reads HTML, it builds a tree of objects in memory, one object per element. This tree is the **DOM** (Document Object Model). What you see on the screen is always a drawing of the DOM. JavaScript can change the DOM, and the browser redraws the page:

```ts
const box = document.getElementById("msg");   // find an element by its id
box.textContent = "Bid placed!";               // change its text: the screen changes
```

### Events

An **event** is something that happens on the page: a click, a key press, typing in a box, sending a form. JavaScript can **listen** for an event and run a function (a callback, Part 3) when it happens:

```ts
button.addEventListener("click", () => { box.textContent = "Clicked"; });
```

Changing the DOM by hand like this works for small pages, but in a big application it becomes a mess: every change must update the right elements in the right places. React solves that.

> [!BN]
> Browser HTML পড়ে memory-তে প্রতিটা element-এর জন্য একটা object দিয়ে একটা গাছ বানায়: এটাই **DOM**। Screen-এ যা দেখো তা সবসময় DOM-এর ছবি; JavaScript DOM বদলালে browser page আবার আঁকে। **Event** হলো page-এ যা ঘটে: click, key চাপা, box-এ লেখা, form পাঠানো। JavaScript একটা event-এর জন্য **listen** করে একটা function চালাতে পারে। ছোট page-এ হাতে DOM বদলানো চলে, কিন্তু বড় application-এ সেটা জটিল হয়ে যায়; React এই সমস্যার সমাধান করে।

## React: components, JSX and props

### The big idea

In React you do not change the page step by step. You write a function that **describes what the page should look like for the current data**. When the data changes, React calls the function again and updates only the parts of the DOM that are different. You think about *what*, React handles *how*.

### Components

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

**Props** (properties) are the inputs of a component, written like HTML attributes. The component receives them as **one object**, usually destructured right in the brackets. This is the real start of the district dropdown component:

@code frontend/src/components/common/DistrictPicker.tsx 10-12 | export function DistrictPicker({

Its props: an `id`, a `label` (default `"Districts"`), the list of `districts`, the chosen ids (`value`, or `null` for all), the user's own district (`mine`), whether to show an **All** button, whether the panel is `full` width, and `onChange`, a function to call with the new choice. Line 11 is the TypeScript type of the props object (Part 4).

The Marketplace page uses it like this (shortened):

```tsx
<DistrictPicker id="fd" label="Farmer's districts" districts={opts.districts}
  value={dists} mine={user?.district?.id ?? null} onChange={pickDists} />
```

The same component is used on three pages with different props: Find deals (transporter), Marketplace (dealer) and Create listing (farmer). Write once, use everywhere.

> [!BN]
> Component-এর HTML-এর মতো code-কে বলে **JSX** (`.tsx` মানে TypeScript আর JSX)। `{ }` দিয়ে page-এ JavaScript-এর **মান** বসানো হয়: `{listing.name}`। `class`-এর জায়গায় `className`, `onclick`-এর জায়গায় `onClick`; `style`-এ একটা object দিতে হয়; প্রতিটা tag বন্ধ করতে হয় (`<input />`)। **Props** হলো component-এর input, HTML attribute-এর মতো লেখা; component এগুলো **একটা object** হিসেবে পায়। District dropdown-এর props: `districts` তালিকা, বাছাই করা id (`value`), নিজের district (`mine`), আর `onChange` (নতুন বাছাই হলে যে function call হবে)। একই component তিনটা page-এ আলাদা props দিয়ে ব্যবহার হয়েছে: একবার লেখো, সব জায়গায় ব্যবহার করো।

### Lists and keys

To show a list, `map` the data to JSX elements (Part 3). Each element in a list needs a **key**: a value that is unique in that list and stays the same for the same item, usually its id. React uses keys to know which item is which when the list changes. The district checkboxes:

@code frontend/src/components/common/DistrictPicker.tsx 55-62 | <div className="dpick-list">

For every district in `shown` (the districts that match the search box), draw a `<label>` with `key={d.id}`, a checkbox that is ticked when the district is chosen, the name, and the listing count if there is one. Line 62: when no district matches the search, show a short message instead.

### Showing something only sometimes

There is no `if` inside JSX, so two short forms from Part 3 are used:

- `{cond && <X />}`: show `<X />` only when `cond` is truthy. `{error && <div className="note bad">{error}</div>}` on the login page.
- `{cond ? <A /> : <B />}`: show one or the other. `{busy ? "Logging in…" : "Log in"}` on the login button.

Line 59 above uses the first form with a class chosen by a ternary: `className={d.count ? "" : "zero"}` greys out a count of 0.

> [!BN]
> তালিকা দেখাতে data-কে `map` করে JSX বানানো হয়। তালিকার প্রতিটা element-এর একটা **key** লাগে: তালিকায় অনন্য আর একই জিনিসের জন্য সবসময় একই একটা মান, সাধারণত id; তালিকা বদলালে কোনটা কোন জিনিস React এটা দিয়েই চেনে। JSX-এর ভেতরে `if` লেখা যায় না, তাই দুটো ছোট রূপ ব্যবহার হয়: `{cond && <X />}` মানে cond সত্য হলে তবেই X দেখাও (login page-এর error box); `{cond ? <A /> : <B />}` মানে একটা অথবা অন্যটা (`busy` হলে "Logging in…", না হলে "Log in")।

## State and hooks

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

Now everything comes together in the way a FreshNest page loads its data:

@code frontend/src/app/dealer/market/page.tsx 186-191,197-199 | const load = useCallback(async () => {

- **186–191**: `load` builds the query from the filters (Part 5), asks the server, and puts the answer into state with `setListings` and `setOpts`. `useCallback(…, [f, dists])` keeps the same function until the filters or the chosen districts change; then it becomes a new function.
- **197**: an effect that depends on `load`: it runs after the first drawing, **and every time `load` changes**, which is every time a filter changes. So choosing a district → `setDists` → re-render → new `load` → the effect runs → new listings → re-render with the new list. Nobody had to write "reload when the filter changes"; it follows from the dependencies.
- **199**: `useLiveEvent("market", load)`: also run `load` when the server pings "market" (Part 5).

`useLiveEvent` is a **custom hook**: a hook FreshNest made out of React's hooks, so every page can listen to a live event in one line:

@code frontend/src/lib/live.ts 37-47 | /** Calls fn on any socket event name

A ref keeps the newest version of `fn` (lines 39–40), and an effect starts listening for the event on the shared socket connection, and stops when the page closes (lines 41–46).

> [!BN]
> Marketplace page-এ সব একসাথে: `load` filter থেকে query বানায়, server-কে জিজ্ঞেস করে, উত্তর `setListings` দিয়ে state-এ রাখে; `useCallback(…, [f, dists])` filter বা district না বদলানো পর্যন্ত একই function রাখে। `useEffect(() => { load(); }, [load])` প্রথমবার আঁকার পরে চলে, **আর প্রতিবার `load` বদলালে**, মানে প্রতিবার filter বদলালে। তাই district বাছাই → `setDists` → re-render → নতুন `load` → effect চলে → নতুন listing → নতুন তালিকা আঁকা। "Filter বদলালে reload করো" আলাদা করে লিখতে হয়নি, dependency থেকেই হয়ে যায়। `useLiveEvent` FreshNest-এর নিজের বানানো **custom hook**: server "market" ping পাঠালে `load` আবার চালায়।

## Next.js: pages, layouts and the server side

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
