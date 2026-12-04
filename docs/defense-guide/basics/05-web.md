# How the browser and the server talk

Part 1 said that everything on the web is requests and responses. This part shows what a request really contains, how the server answers, how it knows who you are (login), and how a page can update by itself when something changes (live updates).

## HTTP: requests and responses

### What a request and a response look like

The browser and the server talk in **HTTP** (HyperText Transfer Protocol), a set of rules for writing requests and responses as text. When a dealer places a bid of ৳27 per kg, the browser sends roughly this:

```text
POST /api/market/cm4x9k2/bid HTTP/1.1          <- method, path
Host: freshnest-bd.vercel.app                   <- headers: extra information
Content-Type: application/json
Cookie: fn_session=eyJhbGciOiJIUzI1NiJ9...

{"pricePerKg":27}                                <- body: the data sent
```

and the server answers:

```text
HTTP/1.1 200 OK                                  <- status code and its name
Content-Type: application/json

{"ok":true}                                      <- body: the answer
```

A **request** has a **method** (what kind of action), a **path** (which thing), **headers** (extra information, such as the type of the body and the login cookie), and sometimes a **body** (the data). A **response** has a **status code** (did it work?), headers, and a body.

> [!BN]
> Browser আর server কথা বলে **HTTP**-তে: request আর response লেখার একটা নিয়ম। **Request**-এ থাকে **method** (কী ধরনের কাজ), **path** (কোন জিনিস), **header** (বাড়তি তথ্য, যেমন body-র type আর login cookie), আর কখনো **body** (পাঠানো data)। **Response**-এ থাকে **status code** (কাজ হলো কিনা), header আর body। Dealer ৳২৭ bid দিলে browser পাঠায় `POST /api/market/…/bid` আর body `{"pricePerKg":27}`; server উত্তর দেয় `200 OK` আর `{"ok":true}`।

### Methods: what kind of action

| Method | Meaning | A real FreshNest example |
|---|---|---|
| `GET` | read something; changes nothing | `GET /api/market`: the listings a dealer can buy |
| `POST` | create something or start an action | `POST /api/market/:id/bid`: place a bid |
| `PUT` | replace / edit a whole thing | `PUT /api/listings/:id`: edit a listing |
| `PATCH` | change a few fields | `PATCH /api/profile`: change name or language |
| `DELETE` | remove something | `DELETE /api/profile/avatar`: remove the profile picture |

`:id` in a path is a placeholder: the real request has the listing's id in that place. A `GET` request has no body; its settings go in the **query string**.

### The query string

The query string is the part after `?`: `name=value` pairs joined by `&`. The dealer's Marketplace page builds it from its filters. These are real lines from that page:

@code frontend/src/app/dealer/market/page.tsx 187-189 | const q = new URLSearchParams(

- **187**: `URLSearchParams` is the browser's tool for building a query string. It gets the filter values that are filled in (`filter(([, v]) => v)` drops the empty ones).
- **188**: if the dealer chose some farmer districts, add them as one value, joined by commas: `districtIds=8,12`.
- **189**: send `GET /api/market?productId=3&districtIds=8,12` and wait for the listings.

On the server, Express gives these values as `req.query` (Part 6): `{ productId: "3", districtIds: "8,12" }`. Notice that they arrive as **text**; the server must check and convert them.

> [!BN]
> **Method** বলে কী ধরনের কাজ: `GET` পড়া (কিছু বদলায় না), `POST` নতুন কিছু বানানো বা কাজ শুরু (bid দেওয়া), `PUT` পুরো জিনিস বদলানো (listing edit), `PATCH` কয়েকটা field বদলানো (profile), `DELETE` মুছে ফেলা। Path-এর `:id` হলো জায়গা ধরে রাখা চিহ্ন, আসল request-এ সেখানে listing-এর id বসে। `GET`-এর body থাকে না; তার setting যায় **query string**-এ (`?`-এর পরে `name=value`, `&` দিয়ে জোড়া)। Marketplace page `URLSearchParams` দিয়ে filter থেকে query বানায়: `districtIds=8,12`। Server-এ এগুলো আসে `req.query` হিসেবে, কিন্তু **লেখা** আকারে, তাই server-কে যাচাই করে সংখ্যায় বদলাতে হয়।

### Status codes: did it work?

| Code | Name | When FreshNest sends it |
|---|---|---|
| `200` | OK | it worked; here is the answer |
| `201` | Created | a new account was registered |
| `400` | Bad Request | the input is wrong: an empty field, a bid lower than the minimum |
| `401` | Unauthorized | you are not logged in ("Please sign in.") |
| `403` | Forbidden | you are logged in, but not allowed ("Not allowed for your role.", a banned account) |
| `404` | Not Found | no such listing, or not one you are allowed to see |
| `409` | Conflict | it clashes with the current state: "Bidding is closed.", "You already have the highest bid." |
| `500` | Server Error | a bug or a crash on the server |

Codes starting with **2** mean success, **4** mean the request was wrong (the client's side), **5** mean the server failed. The `api()` helper throws an `ApiError` for every code that is not 2xx, and the page shows the server's message.

> [!BN]
> **Status code** বলে কাজটা হলো কিনা। **2** দিয়ে শুরু মানে সফল (`200` OK, `201` নতুন account তৈরি)। **4** দিয়ে শুরু মানে request-এ ভুল: `400` input ভুল (খালি field, কম bid), `401` login করা নেই, `403` login আছে কিন্তু অনুমতি নেই, `404` পাওয়া যায়নি, `409` বর্তমান অবস্থার সাথে সংঘর্ষ ("Bidding is closed.")। **5** দিয়ে শুরু মানে server-এর নিজের সমস্যা। 2xx না হলে `api()` একটা `ApiError` throw করে আর page server-এর message দেখায়।

### APIs, endpoints and REST

The FreshNest server does not send pages; it sends **data** (JSON). A server like this is called an **API** (Application Programming Interface): a set of addresses that programs, not people, call. Each method + path pair, such as `POST /api/market/:id/bid`, is one **endpoint**. The code guide's chapter 20 lists every endpoint of FreshNest.

The paths follow a common style called **REST**: the path names a *thing* (`/listings`, `/deals/:id`), and the method says what to do with it (`GET` to read, `PUT` to edit). Actions that are not simple edits get their own word at the end: `/bid`, `/buy-now`, `/accept`.

### The website and the server share one address

The browser always sends requests to `/api/…` on the **website's own address** (`freshnest-bd.vercel.app/api/market`). Next.js passes each one on to the Express server (Render, or `localhost:4000`). This is set up in `frontend/next.config.ts`:

@code frontend/next.config.ts 9-14 | async rewrites() {

The main reason is the login cookie: when the website and the API share one address, the browser treats the cookie as the site's own and sends it with every request.

> [!BN]
> FreshNest-এর server page পাঠায় না, **data** (JSON) পাঠায়। এমন server-কে বলে **API**: কিছু ঠিকানার সেট যেগুলো মানুষ নয়, program call করে। প্রতিটা method + path জোড়া (যেমন `POST /api/market/:id/bid`) একটা **endpoint**। Path সাধারণত একটা *জিনিস*-এর নাম (`/listings`), আর method বলে কী করতে হবে: এই ধরনকে বলে **REST**। Browser সবসময় website-এর নিজের ঠিকানায় `/api/…`-এ request পাঠায়, আর Next.js সেটা Express server-এ পৌঁছে দেয় (`next.config.ts`-এর `rewrites`)। এতে login cookie website-এর নিজের cookie হিসেবে গণ্য হয় আর প্রতিটা request-এর সাথে যায়।

> [!TRY]
> Open FreshNest, log in as the demo dealer, press F12 and click the **Network** tab. Change a filter on the Marketplace. A row `market?…` appears: click it to see the method, the full query string, the status code (**Headers** tab) and the JSON answer (**Response** or **Preview** tab). Every claim in this chapter can be seen there.

## Logging in: passwords, cookies and tokens

HTTP has no memory: every request arrives on its own, and the server does not remember the request before it. So how does the server know that this bid comes from the dealer Hasan, who logged in ten minutes ago? Three ideas work together.

### Passwords are never stored: hashing

The server never saves a password as it was typed. It saves a **hash**: the result of a one-way scramble. FreshNest uses **bcrypt** for this:

```text
"mypassword1"  --bcrypt-->  "$2b$10$Xk9vP2...e4Qz"   (always 60 characters)
```

- The same password always checks against its hash, so the server can test a login: `bcrypt.compare("mypassword1", hash)` → `true`.
- You **cannot** turn the hash back into the password. If the database is ever stolen, the passwords are not.
- bcrypt adds random **salt** (so two users with the same password get different hashes) and is deliberately slow (so guessing millions of passwords takes too long).

### Cookies: a note the browser carries

A **cookie** is a small piece of text that the server asks the browser to keep. The browser then sends it back **with every request to that site**, by itself, in the `Cookie` header. FreshNest's login cookie is called `fn_session`. Its settings matter for safety:

- `httpOnly`: page JavaScript cannot read it, so a malicious script injected into a page cannot steal it.
- `secure` (online): it is only sent over encrypted `https`.
- `sameSite: "lax"`: other websites cannot make your browser send it along with their own form posts.
- `maxAge`: it expires after 7 days.

### JWT: a signed ticket

What is inside the cookie? A **JWT** (JSON Web Token, said "jot"): a short text in three parts, `header.payload.signature`. The payload says who you are (`{ "sub": "the user's id" }`) and when the ticket expires. The **signature** is made from the payload and a secret key that only the server knows (`JWT_SECRET` in `.env`). Anyone can read a JWT, but nobody can **change** it or make a new one without the secret, because the signature would no longer match.

### The real login code

The server's login endpoint:

@code backend/src/routes/auth.ts 45-53 | authRouter.post("/login", async (req, res) => {

- **46–47**: check the input (a phone number and a non-empty password; Part 6 explains `z`). If it is wrong, answer `400`.
- **48**: find the user with that phone number in the database (Part 7).
- **49**: if there is no such user, or the password does not match the stored hash, answer `401` with one general message. It never says *which* one was wrong, so nobody can find out which phone numbers have accounts.
- **50**: a banned account gets `403`, with the reason.
- **51**: create the session cookie (below).
- **52**: answer with the user's public details (never the hash).

And `setSession`, which makes the ticket and puts it in the cookie:

@code backend/src/lib/auth.ts 10-13 | export function setSession

Line 11 signs a JWT that says "this is user `userId`", valid for 7 days. Line 12 tells the browser to keep it as the `fn_session` cookie with the safety settings listed above.

From now on, every request from this browser carries the cookie. Before any route runs, a small function on the server (`loadUser`, Part 6) checks the JWT's signature, finds the user and attaches it to the request as `req.user`.

```text
1. POST /api/auth/login {phone, password}
2.   server: find user, bcrypt.compare  ->  ok
3.   server: sign JWT {sub: userId}, set cookie fn_session
4. later: POST /api/market/abc/bid   (browser adds Cookie: fn_session=...)
5.   server: verify JWT signature  ->  req.user = Hasan  ->  the bid is Hasan's
```

> [!BN]
> HTTP-এর কোনো স্মৃতি নেই; প্রতিটা request আলাদা। তাহলে server কীভাবে জানে bid-টা কার? তিনটা ধারণা একসাথে কাজ করে। (১) Password কখনো যেমন লেখা তেমন রাখা হয় না, রাখা হয় **bcrypt hash**: একমুখী গোলমাল করা রূপ; hash থেকে password ফেরত পাওয়া যায় না, কিন্তু login-এর সময় মিলিয়ে দেখা যায়। (২) **Cookie** হলো ছোট একটা লেখা যা server browser-কে রাখতে বলে, আর browser নিজে থেকেই প্রতিটা request-এর সাথে সেটা ফেরত পাঠায়; `httpOnly` হওয়ায় page-এর JavaScript এটা পড়তে পারে না। (৩) Cookie-র ভেতরে থাকে একটা **JWT**: "এটা অমুক user" লেখা একটা টিকিট, server-এর গোপন key দিয়ে **sign** করা; কেউ পড়তে পারে, কিন্তু secret ছাড়া বদলাতে বা নতুন বানাতে পারে না। Login-এ ভুল হলে server একটাই সাধারণ message দেয়, যাতে কেউ বুঝতে না পারে কোন phone number-এর account আছে।

### 401 or 403?

- **401 Unauthorized** really means "unauthenticated": *I do not know who you are*. Log in first.
- **403 Forbidden** means "I know who you are, and you may not do this": a farmer calling a dealer-only endpoint, or a banned account.

**Authentication** is proving who you are (login). **Authorization** is deciding what you may do (roles and permissions). Part 6 shows the small functions that do the second.

> [!MISTAKE]
> Thinking that hiding a button is enough. A user can send any request by hand (from the console or a tool like Postman). Every rule must be checked on the **server**; hiding the button only makes the page tidier.

## Live updates: WebSockets and Socket.IO

### Why requests are not enough

In HTTP, only the browser can start a conversation. But when a dealer bids, the farmer's open My Sales page should show the new bid at once, without the farmer pressing reload. The server needs a way to **push** a message to a browser.

### An open line

A **WebSocket** is a connection that stays open after it is made. Both sides can send a message through it at any moment. **Socket.IO** is a library on top of WebSockets that FreshNest uses on both sides. It adds:

- **events**: every message has a name (`"listing"`, `"market"`, `"notification"`) and optional data;
- **rooms**: groups of connections. Each logged-in user's connection joins the room `user:<id>`; a page that shows a listing joins `listing:<id>`. The server can send to one room only.

The server's sending functions:

@code backend/src/lib/realtime.ts 34-37 | export function pingListing

- `pingListing(id)`: tell everyone watching this listing that it changed (a new bid, sold).
- `pingUser(userId, event, data)`: send an event to one user's connections (a new notification for the bell).
- `pingMarket()`: tell **every** connection that the market changed (a listing opened or closed).

FreshNest sends only short "something changed" pings, never the data itself. The page then asks for fresh data with a normal `GET` request, which checks who may see what. That way no private data can leak through the live channel. On the Marketplace page, one line connects the ping to the page's `load` function (shown earlier in this part):

@code frontend/src/app/dealer/market/page.tsx 199-199 | useLiveEvent("market", load);

"When a `market` event arrives, run `load` again." Part 8 explains how `useLiveEvent` works.

> [!BN]
> HTTP-তে শুধু browser কথা শুরু করতে পারে। কিন্তু dealer bid দিলে farmer-এর খোলা My Sales page-এ সাথে সাথে নতুন bid দেখাতে হবে, reload ছাড়াই। এজন্য **WebSocket**: একবার তৈরি হলে সংযোগটা খোলা থাকে, আর দুই দিক থেকেই যেকোনো সময় message পাঠানো যায়। **Socket.IO** এর উপর বানানো library: প্রতিটা message-এর একটা নাম (**event**) থাকে, আর সংযোগগুলোকে **room**-এ ভাগ করা যায় (`user:<id>`, `listing:<id>`)। FreshNest শুধু "কিছু বদলেছে" ধরনের ছোট ping পাঠায়, data নয়; page তারপর সাধারণ `GET` request দিয়ে নতুন data আনে, যেখানে server আবার যাচাই করে কে কী দেখতে পারে। তাই live channel দিয়ে কোনো গোপন data ফাঁস হতে পারে না।

> [!WORDS]
> **HTTP**: the rules for requests and responses. **method**: GET, POST, PUT, PATCH, DELETE. **header**: extra information on a request or response. **body**: the data sent. **query string**: `?a=1&b=2`. **status code**: 200, 400, 401, 403, 404, 409, 500. **API / endpoint**: the server's data addresses / one of them. **REST**: paths name things, methods name actions. **hash (bcrypt)**: a one-way scramble of a password. **cookie**: text the browser sends back by itself. **JWT**: a signed ticket saying who you are. **authentication / authorization**: who are you / what may you do. **WebSocket**: a connection that stays open. **event / room**: a named message / a group of connections.

### Check yourself

Q: What are the parts of an HTTP request?

A: A method, a path (with an optional query string), headers, and for POST/PUT/PATCH usually a body.

Q: What is the difference between status 401 and 403?

A: 401: the server does not know who you are (not logged in). 403: it knows who you are, but you are not allowed to do this.

Q: Why is a password stored as a bcrypt hash?

A: A hash cannot be turned back into the password, so a stolen database does not reveal passwords; the server can still check a login by comparing.

Q: Why can't a user change the JWT in their cookie to become another user?

A: The JWT is signed with a secret key that only the server knows. A changed token no longer matches its signature and is rejected.

Q: Why does FreshNest send only "something changed" pings over Socket.IO and not the data?

A: The page fetches the data again through the normal API, which checks what this user may see. So the live channel never carries private data.
