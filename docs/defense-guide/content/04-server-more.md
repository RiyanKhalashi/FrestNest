## Notifications and live updates

FreshNest tells people what happened in two ways: a **notification** that is saved in the database (the bell), and a **live ping** that makes open pages refresh by themselves.

### The bell: notify()

@code backend/src/services/notify.ts 4-13 | /** In-app notification

`notify(userId, title, body, link)` does two things:

1. It **saves** a row in the `Notification` table, so the message is still there when the user opens FreshNest tomorrow.
2. It **pings** the user's open tabs (`pingUser(…, "notification")`), so the bell's red number goes up at once.

`link` is the page that opens when the user clicks the notification, for example `/farmer/sales?l=<listing id>`. `notifyMany` sends the same message to several people; the `Set` removes duplicates so nobody gets it twice.

@code backend/src/routes/notifications.ts 8-24 | notificationsRouter.get("/"

The bell reads the 30 newest notifications and the unread count, and can mark one or all as read. Notice `updateMany({ where: { id, userId: me } })` on line 22: a user can only mark **their own** notifications.

@shot farmer-bell The farmer's notification bell, opened: "Deal confirmed", a message from an agri company, "New bid"… Each one links to the right page.

### Live updates with Socket.IO

@code backend/src/lib/realtime.ts 15-39 | export function startRealtime

A Socket.IO server runs on the same port as the API. Each open page keeps one connection. The server puts connections into **rooms**, and can send a message to everybody in a room:

| Room / message | Who is in it | Sent when | Function |
|---|---|---|---|
| `user:<id>` | every open tab of that user (joined only after the login token is checked, lines 20–25) | a notification, or one of their deals changed | `pingUser` |
| `listing:<id>` | every page that shows that listing (the page asks to `watch` it) | a bid, an offer or an edit on that listing | `pingListing` |
| `market` (everyone) | all connections | a listing opened or closed | `pingMarket` |
| `transport` (everyone) | all connections | a deal started or stopped taking transport offers | `pingTransport` |

### Why only "something changed"?

Look at the comment on line 28: the socket only says **"something changed"** (for example `{ id: "…", kind: "changed" }`), never the data itself. The page then fetches the new data through the normal API, which checks permissions as always.

> [!WHY]
> Anybody can ask to watch a listing room (it needs no login, line 29). If the socket sent the data, a dealer from another district could watch a listing they are not allowed to see and receive its bids. Because the socket only sends a ping and the data comes from the API (which uses `visibleTo`), the socket cannot leak anything. It also keeps the code simple: there is only one way to load data.

> [!VIVA]
> "Every important event creates a Notification row, which the bell shows, and also sends a Socket.IO ping. Users join a private room after their token is checked. The ping only says that something changed; the page then re-fetches the data through the API, so all permission checks still apply."

## Uploading photos and documents

### Receiving files: multer

@code backend/src/lib/uploads.ts 11-20 | const EXT

**multer** is a library that receives files sent from a form. The settings:

- **Random file names** (line 16): 12 random bytes as 24 hex characters, plus the right extension. The user's own file name is never used, so nobody can upload a file called `../../index.ts` or guess another user's file name.
- **Limits** (line 18): at most **5 MB** per file and **4 photos** per listing.
- **Only images** (line 19): JPEG, PNG and WebP are accepted; anything else is ignored.

There are five upload kinds, each with its own settings: listing photos (up to 4), profile pictures, vehicle registration papers, ID documents (NID, trade licence, driving licence) and delivery-failure photos.

### Public and private files

@code backend/src/lib/uploads.ts 81-96 | /** Stores an uploaded file

| Kind | Who may see it | Address saved in the database |
|---|---|---|
| listing photos, profile pictures | everybody | `/uploads/listings/<name>` (online: a Cloudinary link) |
| vehicle papers, ID documents, failure photos | only the owner and admins | `/api/files/<kind>/<name>`, which checks permission first (chapter 5.3) |

- **On your laptop**, files stay in the folder `backend/uploads/`.
- **Online**, the server's own disk on Render is **wiped at every deploy**, so files go to **Cloudinary** (a picture hosting service). Private files are uploaded as `authenticated`, which means Cloudinary will not show them to anyone without a signed link. When an allowed person opens a private file, the server checks permission and then **redirects** to a Cloudinary download link that **expires in 5 minutes** (line 95).

The same routes work in both places; only `keep()` and `sendPrivate()` know where the files really are.

> [!TIP]
> Before uploading, the website makes photos smaller in the browser (at most 1600 pixels, JPEG quality 0.82; chapter 31). A 6 MB phone photo becomes a few hundred KB, which matters on slow mobile internet in villages.

## The admin office

Admins keep the marketplace safe and fair. Their routes are in `backend/src/routes/admin/` (`failures.ts`, `office.ts`, `analytics.ts`), all under `/api/admin`.

### The Super Admin and permissions

@code backend/prisma/schema.prisma 33-39 | enum AdminPermission {

There is one **Super Admin**, who can do everything, including managing the admin team and the system settings. Other admins get only the permissions they need:

| Permission | Lets the admin… | Demo admin |
|---|---|---|
| `VERIFY` | check dealers' and transporters' documents and vehicles | Tanvir Ahmed |
| `DEALS` | decide delivery failures and cancellation requests | Tanvir Ahmed |
| `REPORTS` | handle reports, warn, suspend or ban users, hide reviews | Mitu Rahman |
| `ANNOUNCE` | send announcements | Mitu Rahman |
| `ANALYTICS` | see the market reports and platform numbers | Mitu Rahman |

Each admin route uses `requirePermission("…")` (chapter 7.6). The website also hides menu items the admin cannot use, but the **server check is what really protects** the data.

### One admin per case: case locks

@code backend/src/services/locks.ts 5-22 | export const LOCK_IDLE

When an admin opens a case (a verification, a failure, a report…), `guard` takes a **lock** stored in the `CaseLock` table. If another admin tries to act on the same case, they get **423 Locked**: "Being handled by Tanvir Ahmed". The lock is released when the decision is made, or by itself after **15 minutes** without activity, so a lock is never stuck for ever. Lists show a small "being handled by" tag, so admins do not waste time on the same case.

### Verifying dealers and transporters

@shot admin-verification The **Verification** page: a new dealer (Sirajganj Sabji Ghar) with the National ID and trade licence photos, the account details, and **Approve**, **Ask for re-upload** and **Reject**.

@code backend/src/routes/admin/office.ts 117-118,133-151 | A2 verification

- Dealers must upload their **NID and trade licence**; transporters their **NID and driving licence** (line 118).
- The decision is `approve` (status `ACTIVE`), `reupload` (status `REUPLOAD`, with a reason) or `reject` (status `REJECTED`, with a reason). A reason is required unless approving.
- The user is notified, the action is written to the admin log, and the lock is released.

Each **vehicle** is also checked (its registration paper) before it can be used in offers (`/verification/vehicle/:id`, lines 152–166 of the same file).

### Cancellation requests and other cases

@code backend/src/routes/admin/office.ts 192-210 | r.post("/cases/cancel/:id"

When someone wants to cancel a deal whose transport is already booked (chapter 13), an admin with `DEALS` approves or rejects it with a note that both sides see. Approving calls the same `cancelDeal()` that users use, so the result is identical. It is refused if the produce was picked up in the meantime (line 199).

@shot admin-cases The **Cases** page with its tabs: cancellation requests, reports, reviews, and locked codes. Here a report against a dealer is open, with the dealer's history (deals, cancellations, earlier reports and warnings) on the right.

The **Locked codes** tab is for deals where the driver typed 5 wrong pickup or delivery codes: an admin can reset the counter after checking with the people (`POST /api/admin/cases/codes/:dealId/reset`).

### Warnings, suspensions and bans

@code backend/src/routes/admin/office.ts 212-227 | /** Suspend (7 / 30 days)

| Action | Effect | Can be undone by |
|---|---|---|
| **Warn** | a notification with the reason; recorded in the user's history | (just a record) |
| **Suspend 7 or 30 days** | status `SUSPENDED` until a date: active deals continue, nothing new can start | ends by itself, or an admin lifts it |
| **Ban** | status `BANNED`: cannot sign in | **only the Super Admin** |

@code backend/src/routes/admin/office.ts 285-294 | r.post("/users/:id/lift"

A **written reason** is always required, and every action goes to the **admin log**. Users can see their own warnings and suspensions with the reasons on their profile ("Account standing", chapter 18), which keeps the process fair and transparent.

### Automatic alerts

@code backend/src/routes/admin/office.ts 75-92 | /** Users with an automatic alert

The system counts, for the last **30 days**: deal cancellations, cancellation requests and cancelled trips per user, and delivery failures per driver. **3 or more** puts an alert next to the user in the admin lists. It is an **alert only**: nothing happens automatically; an admin looks and decides. This was a design decision, so that an honest transporter with bad luck is not punished by a machine.

@shot admin-users The **Users** page: search by name, shop or phone, filter by role, district, upazila and status. Each row shows the rating, the status and any automatic alert (for example "3 cancellations in 30 days").

### Announcements and sponsored offers

@code backend/src/routes/admin/office.ts 339-348,357-370 | async function audienceWhere

An admin with `ANNOUNCE` writes a message and chooses the audience: everyone, one role, one district or one upazila. Before sending, the page shows the **reach** (how many people will get it). Each person gets it as a notification.

A **sponsored** announcement comes from an agri company with an active subscription, and goes **only to farmers who switched on "Agri partner offers"** in their profile (line 346). Farmers who did not opt in never receive advertising. The title starts with "Sponsored · company name", so it is always clear that it is an advertisement.

### The business side: companies and market reports

@shot admin-business The **Business** page: the upazila market report with totals (tonnes sold, trade value, farmers selling, kg saved by emergency sales), a heat map of where each product sells, the top products, and a **Company report (CSV)** download.

@code backend/src/routes/admin/analytics.ts 42-46 | // KPIs

This is the **business model** of FreshNest: agri companies (seed, fertiliser, cold storage…) pay a **monthly subscription per upazila** (৳1,500 by default) to receive market reports for those upazilas and to send sponsored offers there. The company report contains **totals per upazila only, never farmer names**, so farmers' privacy is kept.

> [!HONEST]
> There is no payment system in FreshNest. Company subscriptions are recorded by the admin (with a trial period), not paid online. Payments between dealers, farmers and transporters also happen outside the app. Online payment (for example bKash) is future work.

### Team, settings and the admin log

@code backend/src/routes/admin/office.ts 382-396 | const PERMS

@code backend/src/routes/admin/office.ts 414-424 | const SETTINGS

Only the Super Admin can add admins (with at least one permission), change permissions, remove admins, and change the system settings. Removing an admin does **not delete** the account (line 409 of the same file): it is blocked and its permissions are removed, so its past actions stay in the log. Each setting has safe limits (for example the minimum bidding time is 1–72 hours).

@code backend/src/routes/admin/failures.ts 16-18 | export async function adminLog

Every admin decision calls `adminLog(...)`: who did what, to whom, when, and why. The Super Admin can read the whole log. This makes admins **accountable**.

@shot admin-team **Admin team & settings** (Super Admin only): the admins and their permissions, the system settings, and the activity log.

### Simple admin mode

@code backend/src/routes/admin/office.ts 21-29 | simple admin mode

For the demo, the admin menu has a **simple mode** (on by default) with 6 pages: Overview, Verification, Delivery failures, Cases, Users and Business. The Super Admin can switch to **all admin tools**: the menu then shows Products & seasons, Announcements, Analytics and Admin team & settings in place of the Business page. The choice is stored in the `Setting` table (`simpleAdmin`).

@shot admin-overview The admin **Overview**: what is waiting (verification, delivery failures, open cases), "Platform at a glance" (deals completed, active users, on-time deliveries, cancellations), what needs action now, and the automatic alerts.

> [!VIVA]
> "Admins have permissions: VERIFY, DEALS, REPORTS, ANNOUNCE and ANALYTICS, and one Super Admin manages the team and settings. A case lock stops two admins from deciding the same case. Every decision needs a reason and is written to the admin log, and users can see their own warnings and suspensions."

## Profile, documents, reports and reviews

### The profile

@code backend/src/routes/profile.ts 10-38 | const update = z.object({

`PATCH /api/profile` changes only the fields that were sent (they are all `.optional()`). The district is always taken from the chosen upazila (line 30), so they cannot disagree. The **"Agri partner offers"** switch is for farmers only (line 25). The chosen **language** (`en` or `bn`) is saved here, so the Bangla setting follows the user to any device.

@code backend/src/routes/profile.ts 40-46 | profileRouter.post("/password"

To change the password, the user must type the **current** password first. Profile pictures are uploaded with `POST /api/profile/avatar` and removed with `DELETE /api/profile/avatar`.

@shot farmer-profile The farmer's **Profile & reviews** page: account standing, personal details with the profile picture, and the reviews received.

### Verification documents

@code backend/src/routes/profile.ts 94-121 | // ---------------- verification documents

A dealer or transporter uploads each document type with `POST /api/profile/docs`. The file is stored **privately** (`keep(file, "ids")`). When all required documents are there, the admins with `VERIFY` are notified. If an admin had asked for a **re-upload**, uploading again sends the account back to `PENDING` automatically (line 115).

### Reporting a problem

@code backend/src/routes/reports.ts 11-40 | reportsRouter.post("/"

All roles use the same report form: a **reason chosen from a list** (asked for a lower price after the deal, did not come, wrong quality, rude, fake review, other) and a description of at least 10 letters. Important rules:

- You can report someone **only if you were both in the same deal** (line 31), so reports cannot be used to attack strangers.
- The report is **linked to the deal** automatically (`dealCode`), so the admin sees the facts.
- A review can be reported only by the person it is about (line 24).
- The same open report cannot be sent twice (lines 34–35).
- Admins with `REPORTS` are notified. They can dismiss it, warn, suspend, or hide a fake review.

### Account standing

@code backend/src/routes/profile.ts 50-56 | profileRouter.get("/standing"

Every user can see, privately, their **account standing**: their status, and the list of warnings and suspensions with the reasons and dates, built from the admin log. Nobody else sees it.

### Reviews on the profile

@code backend/src/routes/profile.ts 81-92 | profileRouter.get("/reviews"

The profile shows the average rating (one decimal), how many reviews of each star (5 to 1), and the latest reviews. Reviews hidden by an admin are not counted.

## Units: kg, mon and ton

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

## Every API endpoint

This table is made automatically from the route files when the guide is built, so it is complete. "Who may call it" comes from the guards on the route (and on its router).

@endpoints
