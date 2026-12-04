# The website (frontend)

The website is what people see and click. It is built with **Next.js** and **React** in the folder `frontend/`. This part explains how a page is made, how it talks to the server, how it updates live, and then walks through every screen of every role with the code behind it.

## Pages, folders and layouts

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
- **Line 30:** a tiny script that runs before the page is drawn (it avoids a flash of English in Bangla mode, chapter 30).
- **Line 31:** the page (`children`), plus two helpers present on every page: `WakeNotice` (chapter 23) and `Translator` (chapter 30).

`children` is a special React prop: "whatever is inside me". Next.js puts the current page there.

### Role layouts

@code frontend/src/app/farmer/layout.tsx 1-5 | import { Shell }

Each role folder has its own small layout that wraps all its pages in the **Shell** (sidebar, top bar, bell; chapter 24) with the right role. So `/farmer/sales` is drawn as: root layout → farmer layout (Shell) → the My Sales page.

### Client components

Most FreshNest files start with the line `"use client"`. In Next.js, a component is normally drawn on the server; `"use client"` means it **runs in the browser**, where it can keep state, react to clicks, and keep the live connection open. FreshNest's dashboards are client components because everything on them depends on the signed-in user and changes while the user looks at it. The data itself always comes from the Express API.

@shot landing The public **landing page** (`/`): what FreshNest is, how it works for each role, and buttons to start selling or log in.

## React basics, using the login page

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

@code frontend/src/app/login/page.tsx 30-49 | return (

The part after `return` looks like HTML but is **JSX**:

| JSX | Meaning |
|---|---|
| `value={phone} onChange={(e) => setPhone(e.target.value)}` | the box always shows the state, and every key press updates the state (a *controlled input*) |
| `{error && <div …>{error}</div>}` | draw the error box **only if** there is an error |
| `{busy ? "Logging in…" : "Log in"}` | choose between two texts (`? :` means "if … then … else") |
| `type={show ? "text" : "password"}` | the eye button switches between hidden and visible password |
| `{DEMO.map(([l, p]) => <button key={p} …>)}` | make one button per demo account; `key` helps React keep track of list items |
| `className="au-btn"` | the CSS class (`class` is a reserved word in JavaScript, so React says `className`) |

Line 43: the **demo buttons** are shown only when `NODE_ENV` is not `production`. On your laptop they fill in a demo phone and the password `freshnest123`; on the live website they do not exist.

@shot login The login page. Below the form, the demo buttons (only on the developer's computer) fill in a demo account.

### Effects: doing something when the page opens

@code frontend/src/components/marketplace/ListingForm.tsx 53-56 | useEffect(() => {

`useEffect(fn, [])` runs `fn` **after** the component appears. The empty list `[]` means "only once". Here the Create listing form loads the product list and the farmer's neighbouring upazilas from the API when it opens. With values in the list (for example `[productBody, harvest]`), the effect runs again whenever one of them changes (chapter 26).

> [!VIVA]
> "Each screen is a React component. User input is kept in state with useState; when state changes React redraws the screen. Effects with useEffect load data from our API when the page opens or when an input changes. Next.js turns the folders in app/ into the website's addresses, and layouts wrap pages with the shared frame."

## Talking to the server: api.ts

All pages use one small helper to call the API, in `frontend/src/lib/api.ts`.

@code frontend/src/lib/api.ts 28-50 | export class ApiError

- **Line 41:** `fetch` is the browser's built-in way to send an HTTP request. The address starts with `/api`, which Next.js forwards to Express (chapter 4.3).
- **Line 42:** the method is `POST` when there is a body, otherwise `GET`, unless the caller says otherwise (`PUT`, `PATCH`, `DELETE`).
- **Lines 43–45:** the body is turned into JSON text, and `credentials: "include"` sends the login cookie along.
- **Line 48:** if the server answered with an error status, the helper **throws** an `ApiError` with the server's message, the status code and the **field errors**. Forms catch it and show each message under the right box, for example "At least 8 characters" under the password.

A typical call, from the dealer's bid box:

```ts
await api(`/market/${l.id}/bid`, { body: { pricePerKg: toPerKg(+price, u) } });
```

### When the free server is asleep

The free Render server **goes to sleep** after about 15 minutes without visitors and needs roughly a minute to wake up. Lines 32–37 start a 4-second timer for every request. If a request is still running after 4 seconds, a small notice appears at the bottom of the page: "Starting the server… this can take up to a minute the first time." (`WakeNotice.tsx`). So the user knows the site is not broken. The sleeping is a limit of the **free** hosting plan, not of the code: a paid plan keeps the server always on.

## The frame of every dashboard: session, menu and bell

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

## Live pages: lib/live.ts

@code frontend/src/lib/live.ts 7-18 | let socket: Socket | null = null;

There is **one** Socket.IO connection per browser tab (`socket` is created once, line 9). Line 10: online, the address comes from `NEXT_PUBLIC_SOCKET_URL` (the Render API address); on your laptop it is port 4000. Line 14: on every connect or reconnect, it first fetches a fresh 2-minute **socket ticket** from `/api/auth/socket-token` (chapter 7.7) and sends it with the connection, so the server can put this tab into the user's private room.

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

## The farmer's screens

@shot farmer-home **F1 Home** for the farmer: a greeting, four numbers (open listings, offers waiting, active deals, sold this month), what needs attention now (here an offer to answer), and the farmer's live listings.

### F2 Create listing: the live form

@code frontend/src/components/marketplace/ListingForm.tsx 62-74 | // live suggestion + deadline window

This effect runs whenever the product, harvest date, visibility or category changes. It waits **250 milliseconds** (`setTimeout`) so that it does not call the server on every key press; if the farmer changes something again in that time, the old timer is cancelled (line 73, the clean-up) and a new one starts. This technique is called **debouncing**. The server's answer then fills in the suggested visibility (unless the farmer already chose one, line 69) and the recommended bidding end time (line 70).

@code frontend/src/components/marketplace/ListingForm.tsx 77-84 | /** switch unit and convert

When the farmer switches between kg, mon and ton, the numbers already typed are **converted**, so the real amount stays the same (30 mon becomes 1,200 kg, ৳880 per mon becomes ৳22 per kg). Some products suggest a unit: potato starts in mon.

@code frontend/src/components/marketplace/ListingForm.tsx 101-128 | async function submit()

- **Line 105–107:** everything is converted to **kg and price per kg** before sending (`toKg`, `toPerKg`).
- **Line 113–116:** a new listing is sent as `FormData` (because of the photos): the form as JSON text in `data`, and each photo, **made smaller first** with `shrink()` (chapter 31).
- **Line 121–122:** on success, a toast "Listing FN-1023 is live." (plus any warning) and the browser goes to My Sales with the new listing open.
- **Line 124:** on failure, the error and the field errors are shown, and the page scrolls to the top.

**Who can see it, "Within district":** the nearby districts are ticks, and **Other targeted districts** is one dropdown with a search box (the same `DistrictPicker` as the dealer's Marketplace, below). The farmer can pick several far districts at once; both lists are sent together as `targetDistrictIds`.

### F3 My Sales: answering offers and following deals

@code frontend/src/app/farmer/sales/page.tsx 15-40 | function OfferRow

One `OfferRow` component draws one offer. The `act` helper (lines 20–23) is shared by the three buttons: it calls `/api/offers/<id>/accept`, `/reject` or `/counter`, shows a toast, and calls `onDone()` so the page reloads its data. Buttons are only drawn while the offer is waiting (line 34), and disabled while a request is running (`busy`).

**Sort:** the top of the list has a **Sort** dropdown: Newest first, Oldest first, Ending soon, Most bids and offers, Highest value. The listings are already in the browser, so sorting needs no server call:

@code frontend/src/lib/sort.ts 10-23 | /** Returns a sorted copy.

`sortBy` is one function for every list. The page tells it how to read a row: `at` (when it was made), `ends` (when it closes, or `null` once it is closed), `value` (taka) and `most` (number of bids and offers). **Ending soon** puts the open ones first, the one that closes soonest on top (line 18). Every rule falls back to newest first when two rows are equal (`|| newest(a, b)`). `[...xs]` makes a copy, so the original list is not changed. My Sales sorts inside each group (Needs your decision, Open, Sold, Closed).

The same page shows the farmer's **deals** with a `DealCard` (below), the bids of a bidding lot (chapter 10), the pickup code when transport is booked (chapter 13), and the emergency-sale form after a delivery failure (chapter 14).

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

The card also has the **Report a problem** button and the review form after completion (chapter 18).

### F4 Profile & reviews

The profile page shows the account standing, lets the user change their details, picture, password and the "Agri partner offers" switch, and lists the reviews they received (see the screenshot in chapter 18).

## The dealer's screens

@shot dealer-home **D1 Home** for the dealer: listings in their area, leading bids, active deals, counter-offers waiting, what needs attention (here: outbid on a brinjal lot) and the nearest listings.

### D2 Marketplace

The Marketplace (screenshot in chapter 10) is a list with filters on the left and the selected listing on the right. Two small pieces of its code:

@code frontend/src/app/dealer/market/page.tsx 16-26 | function tagFor

`tagFor` chooses the little coloured tag on each card, in order of importance: Emergency, You lead, Outbid, Countered, Your offer, days left, New, or simply Bidding / Own price.

@code frontend/src/app/dealer/market/page.tsx 28-48 | function BidBox

`BidBox` is the bidding panel. It starts the price box at the **minimum allowed bid** in the farmer's unit (`nextMin` from the server, rounded **up** so it still meets the minimum after converting back to per kg). `bid()` and `buyNow()` call the API; on an error (for example someone else bid first) the server's message is shown and the data is reloaded, so the dealer always sees the true state.

If the dealer is not yet verified, the bid and offer forms are replaced by a note ("Your account is waiting for admin verification…"); the server would refuse anyway.

**Farmer's districts** is one dropdown instead of a long select: a search box, **All**, **None**, **Only my district**, and a tick box for each district with the number of open listings there (districts with listings come first). It is the shared component `components/common/DistrictPicker.tsx`, also used by the transporter's Find deals and the farmer's Create listing. Its value is `null` for "all districts" or the list of ticked ids. The upazila filter then offers the upazilas of the ticked districts only.

### D3 My Purchases

My Purchases lists the dealer's offers, bids and deals. Each deal uses the `DealCard`: the dealer sees the transport offers, chooses one or counters (screenshots in chapter 13), and, once transport is confirmed, sees the **delivery code**.

Under the tabs, one **Sort** dropdown (Newest first, Oldest first, Ending soon, Highest value) orders all three tabs with the same `sortBy` as My Sales. **Ending soon** means: deals by the end of the transport window, bids by the bidding end, offers by when they expire. Each bid row carries the time of the dealer's latest bid (`at`) for Newest first.

## The transporter's screens

@shot transporter-home **T1 Home** for the transport provider: trips on the road, confirmed pickups, offers waiting, earnings this month, the next trips, and the **season tip** (winter: normal vehicles are fine and cheaper).

### T2 Find deals

The board (screenshot in chapter 13) lists deals that fit the transporter's vehicles, with filters for district (the same district dropdown as the dealer's Marketplace), upazila and vehicle need. The offer form:

@code frontend/src/app/transporter/deals/page.tsx 43-53 | async function send()

The same `send()` either creates a new offer (`POST /api/transport/deals/:id/offers`) or edits the existing one (`PUT /api/transport/offers/:id`). Times typed in the form are converted to ISO text (`toISOString()`), the standard way to send dates. If the server refuses (for example "Truck 31 is already booked for FN-1003 at this time"), the message appears under the right field.

### T3 My trips

@shot transporter-trips **T3 My trips › Offers**: an offer sent for a potato deal; the dealer is choosing, the offer window closes in 17 h 54 min, and the offer can still be edited.

@code frontend/src/app/transporter/trips/page.tsx 95-100 | const confirmed

The trips are sorted into four tabs: **Offers**, **Confirmed** (waiting for pickup), **On the road** (including trips with a failure report waiting), and **Completed & closed**.

@code frontend/src/app/transporter/trips/page.tsx 14-33 | function CodeEntry

`CodeEntry` is the 4-digit code box (screenshots in chapter 13). It accepts only digits (`replace(/\D/g, "")` removes anything that is not a digit), enables the button only when 4 digits are typed, and calls `/api/transport/trips/:id/pickup` or `/deliver`. A wrong code shows the server's message with the tries left.

### T4 My vehicles

@shot transporter-vehicles **T4 My vehicles**: each vehicle with its type, number plate, facility, capacity, approval status, bookings and trips done. A vehicle can be switched off, and new ones are added with a photo of the registration paper (checked by an admin).

### Reporting a delivery failure

@code frontend/src/components/transport/Emergency.tsx 89-100 | async function send()

The failure form (screenshot in chapter 14) sends `FormData`: the answers as JSON in `data`, and the **shrunk** proof photo. The server returns field errors if something is missing, which appear in the form.

## The admin screens

The admin pages are in `app/admin/`. Each one calls the matching `/api/admin/…` routes from chapter 17.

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

The other admin screenshots are in chapter 17.

## English | বাংলা: the language switch

Farmers, dealers and transporters can switch the whole interface to **Bangla** with the `English | বাংলা` switch in the top bar. Admin pages always stay in English.

> [!NOTE]
> The project report does not describe the language switch (you decided to leave it out). It is in the code and visible on every screen, so be ready to explain it if the board sees it.

@shot farmer-bangla The farmer's home page in Bangla mode: the menu, greeting, numbers and product names are all in Bangla, with Bangla digits.

### How the choice is stored

@code frontend/src/lib/i18n/lang.ts 1-22 | // Interface language

The choice is stored in **two places**: in the browser (`localStorage`, so it works even before signing in) and on the account (`User.language`, saved with `PATCH /api/profile`, so it follows the user to the Android app and other devices). The Shell keeps both in step after sign-in (chapter 24).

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

## Design, CSS and phones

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

### Smaller photos before upload

@code frontend/src/lib/image.ts 7-19 | export async function shrink

Before a photo is uploaded, the browser draws it on a hidden **canvas** at most **1,600 pixels** on its long side and saves it as JPEG at quality 0.82. A 3–5 MB phone photo becomes about 200–400 KB. If anything goes wrong, or the result is not smaller, the original file is used (lines 16 and 18), so an upload never fails because of this step.

> [!VIVA]
> "The website is built with Next.js and React. Each page is a client component that loads data through a small api() helper and shows the server's error messages under the right fields. A session context shares the signed-in user, the Shell gives every dashboard its menu, bell and role colour, and a Socket.IO hook reloads data when the server pings. The layout is responsive with media queries: a slide-in menu on tablets and one column on phones."
