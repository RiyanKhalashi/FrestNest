// FreshNest defense video (3 minutes): the user's own voice over a plain browser screen recording.
// No captions, title cards or slides: the frame is a maximised Chrome window (stage.html browser mode).
//   node defense.mjs                 record the 9 sections into out/defense/scene-N.mp4 (+ .json timing)
//   node defense.mjs --from 5        replay sections 1-4 quickly (to rebuild the data), record from 5 on
// Then: node defense-build.mjs (joins the sections and lays the voice under them).
// The voice: assets/defense-voice.mp3 (the user's recording), cut into one clip per sentence by defense-cuts.json.
import fs from "node:fs";
import path from "node:path";
import { Director, apiAs, dbConnect, run, sleep, FFMPEG, WEB, HERE, OUT } from "./director.mjs";
import { ensureTemplate, makeAssets, resetDatabase, startServers, stopServers } from "./prepare.mjs";

const args = process.argv.slice(2);
const FROM = args.includes("--from") ? Number(args[args.indexOf("--from") + 1]) : 1;
const PACE = 0.6;

// one Chrome window (and Chrome profile) per person
const P = {
  karim: { key: "karim", profile: "Farmer", phone: "01712345678", home: "/farmer", name: "Karim Uddin · Farmer", color: "#1E9E57", letter: "K" },
  hasan: { key: "hasan", profile: "Dealer", phone: "01811000001", home: "/dealer", name: "Hasan Traders · Dealer", color: "#E2711D", letter: "H" },
  rafiq: { key: "rafiq", profile: "Transporter", phone: "01911000001", home: "/transporter", name: "Bogura Logistics · Transporter", color: "#2B7BE4", letter: "R" },
  nusrat: { key: "nusrat", profile: "Admin", phone: "01700000001", home: "/admin", name: "Nusrat · Admin", color: "#12A594", letter: "N" },
};
const ORDER = ["karim", "hasan", "rafiq", "nusrat"]; // order of the window previews in the taskbar
const PHONES = { joypurhat: "01811000002", coldline: "01911000003" };

// ------------------------------------------------------------------ the voice: one clip per sentence
const VOICE_SRC = path.join(HERE, "assets", "defense-voice.mp3");
const VOICE_DIR = path.join(OUT, "defense", "voice");
const CLIP = {};
async function cutVoice() {
  if (!fs.existsSync(VOICE_SRC)) throw new Error("put the recording at " + VOICE_SRC);
  fs.mkdirSync(VOICE_DIR, { recursive: true });
  const { clips } = JSON.parse(fs.readFileSync(path.join(HERE, "defense-cuts.json"), "utf8"));
  for (const c of clips) {
    const file = path.join(VOICE_DIR, c.id + ".wav");
    const r = await run(FFMPEG, ["-y", "-v", "error", "-i", VOICE_SRC, "-ss", String(c.start), "-to", String(c.end), "-ac", "1", "-ar", "48000", file]);
    if (r.code) throw new Error("cut " + c.id + ": " + r.err);
    CLIP[c.id] = { file, dur: c.end - c.start };
  }
}

// ------------------------------------------------------------------ director for the browser look
class Screen extends Director {
  async launch() {
    await super.launch();
    await this.st(() => window.stage.browser(true));
  }
  /** Play one voice clip and run the screen actions with it; waits for whichever is longer. */
  async line(id, actions) {
    const c = CLIP[id];
    if (!c) throw new Error("no voice clip " + id);
    const start = this.elapsed();
    if (!this.fast) this.sc.events.push({ t: start, dur: c.dur, file: c.file, text: id });
    if (actions) await actions();
    if (!this.fast) while (this.elapsed() < start + c.dur) await sleep(12);
  }
  /** Remember how this person's window looks now (its preview in the taskbar). */
  async snapshot() {
    await this.st(() => window.stage.cursorVis(false));
    const buf = await this.page.screenshot({ clip: { x: 0, y: 0, width: 1920, height: 1025 }, type: "jpeg", quality: 55 });
    await this.st(() => window.stage.cursorVis(true));
    this.thumbs[this.role] = "data:image/jpeg;base64," + buf.toString("base64");
  }
  /** Show one person's window: log in and open the page (off camera). */
  async showWindow(user, p) {
    await this.login(user.phone);
    await this.goto(p ?? user.home);
    await this.st(([n, c, l]) => window.stage.who(n, c, l), [user.name, user.color, user.letter]);
    this.role = user.key;
  }
  /** Before recording: every person has their own Chrome window, already logged in on their home page. */
  async openWindows() {
    this.thumbs = {};
    for (const k of ["hasan", "rafiq", "nusrat", "karim"]) { await this.showWindow(P[k]); await this.snapshot(); }
    await this.f.evaluate(() => fetch("/api/auth/logout", { method: "POST" }));
  }
  /** Switch to another person's Chrome window: click Chrome in the taskbar, then that window's preview. */
  async cut(user, p) {
    if (user.key === this.role) { await this.nav(p ?? user.home); return; }
    if (this.fast) { await this.showWindow(user, p); return; }
    this.pause(); await this.snapshot(); this.resume();
    const btn = await this.st(() => window.stage.chromeBtn());
    await this.moveTo(btn.x, btn.y);
    await this.st(([x, y]) => window.stage.ripple(x, y), [btn.x, btn.y]);
    await this.wait(150);
    const cards = ORDER.map((k) => ({ title: `FreshNest - ${P[k].profile} - Google Chrome`, img: this.thumbs[k] }));
    const pos = await this.st((c) => window.stage.thumbs(c), cards);
    await this.wait(450);
    const i = ORDER.indexOf(user.key);
    await this.moveTo(pos[i].x, pos[i].y);
    await this.st((k) => window.stage.thumbHover(k), i);
    await this.wait(330);
    await this.st(([x, y]) => window.stage.ripple(x, y), [pos[i].x, pos[i].y]);
    await sleep(110);
    this.pause();
    await this.showWindow(user, p);
    await this.st(() => window.stage.thumbsHide());
    this.resume();
    await this.wait(250);
  }
  /** Off camera: run something while the recording is paused (a jump cut). */
  async offCamera(fn) { this.pause(); try { await fn(); } finally { this.resume(); } }
}

const S = {};
let db;

const SCENES = [
  // ------------------------------------------------------------------ 1 intro: the home page
  { id: 1, async before(d) { await d.f.goto(WEB + "/"); await d.settle(); },
    async run(d) {
      await d.line("i1", async () => {
        await d.wait(1200);
        await d.point(d.f.locator("a[href='/register']", { hasText: "Join free" }).first());
        await d.scroll(560, 3400); await d.scroll(620, 3400); await d.scroll(620, 3200);
        await d.scrollTop();
      });
    } },

  // ------------------------------------------------------------------ 2 accounts: roles, documents, SMS password reset
  { id: 2, async run(d) {
      await d.line("a1", async () => {
        await d.click(d.f.locator("a[href='/register']", { hasText: "Join free" }).first());
        await d.settle();
        await d.click(d.f.locator(".au-seg button", { hasText: "Dealer" }));
      });
      await d.line("a2", async () => {
        await d.point(d.f.locator(".note", { hasText: "upload your documents" }).first(), { fx: 0.3 });
        await d.wait(900);
        await d.click(d.f.locator(".au-seg button", { hasText: "Transporter" }));
        await d.point(d.f.locator(".note", { hasText: "upload your documents" }).first(), { fx: 0.6 });
      });
      await d.line("a3", async () => {
        await d.click(d.f.locator("a[href='/login']", { hasText: "Log in" }).last());
        await d.settle();
        await d.click(d.f.locator(".au-forgot a"));
        await d.settle();
        await d.type(d.f.locator("#ph"), P.karim.phone, { delay: 45 });
        await d.click(d.f.locator("button.au-btn", { hasText: "Send code" }));
        await d.f.locator("#code").waitFor({ timeout: 15000 });
        await d.point(d.f.locator("#code"));
      });
    } },

  // ------------------------------------------------------------------ 3 farmer: create a listing
  { id: 3, async run(d) {
      // back to the login page with the browser's Back button, and Karim logs in on camera
      await d.moveTo(21, 54);
      await d.st(() => window.stage.ripple(21, 54));
      await d.f.evaluate(() => history.back());
      await d.f.waitForURL(/\/login$/, { timeout: 15000 });
      await d.settle();
      await d.type(d.f.locator("#ph"), P.karim.phone, { delay: 40 });
      await d.type(d.f.locator("#pw"), "freshnest123", { delay: 40 });
      await d.click(d.f.locator("form button.au-btn"));
      await d.f.waitForURL(/\/farmer$/, { timeout: 20000 });
      await d.settle();
      await d.line("f1", async () => { await d.wait(300); await d.nav("Create listing"); });
      await d.line("f2", async () => {
        await d.select(d.f.locator("#prod"), "Tomato");
        await d.point(d.f.locator(".step").first().locator(".note").first(), { fx: 0.35 });
      });
      await d.line("f3", async () => {
        const units = d.f.locator(".unit-pick button");
        await d.point(units.nth(1)); await d.wait(350); await d.point(units.nth(2)); await d.wait(350);
        await d.type(d.f.locator("#q"), "1200", { delay: 70 });
        await d.type(d.f.locator("#p"), "25", { delay: 70 });
        await d.point(d.f.locator(".step").nth(2).locator(".note.good").first(), { fx: 0.3 });
        await d.click(d.f.locator(".checks label", { hasText: "Joypurhat" }));
      });
      await d.line("f4", async () => {
        await d.point(d.f.locator("label[for=m-own]")); await d.wait(400);
        await d.click(d.f.locator("label[for=m-bid]"));
        await d.click(d.f.locator("button.btn", { hasText: "Publish listing" }));
        await d.toast(/is live/);
        await d.f.waitForURL(/\/farmer\/sales\?l=/);
        S.tomatoId = new URL(d.f.url()).searchParams.get("l");
        await d.settle();
      });
    } },

  // ------------------------------------------------------------------ 4 dealer: filter, bid, win; offer on an own-price listing
  { id: 4, async run(d) {
      await d.cut(P.hasan, "/dealer/market");
      await d.line("d1", async () => {
        await d.click(d.f.locator("#fd"));
        await d.click(d.f.locator(".dpick-pop button", { hasText: "Only my district" }));
        await d.click(d.f.locator(".dpick-foot button", { hasText: "Done" }));
        await d.select(d.f.locator("#fp"), "Tomato");
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Tomato" }).first());
        await d.settle();
      });
      await d.line("d23", async () => {
        await d.type(d.f.locator("#bp"), "26");
        await d.click(d.f.locator("button.btn", { hasText: "Place bid" }));
        await d.toast(/Bid placed/);
        // another dealer bids higher: Hasan's screen shows "Outbid" live
        const joy = await apiAs(PHONES.joypurhat);
        await joy(`/market/${S.tomatoId}/bid`, { pricePerKg: 27 });
        await d.f.locator(".tag.red", { hasText: "Outbid" }).first().waitFor({ timeout: 15000 });
        await d.type(d.f.locator("#bp"), "28");
        await d.click(d.f.locator("button.btn", { hasText: "Place bid" }));
        await d.toast(/Bid placed/);
        // time runs out (jump cut): the deadline is moved to now, the server closes the bidding and Hasan wins
        await d.offCamera(async () => {
          await db.query(`UPDATE "Listing" SET "bidEndsAt" = (now() at time zone 'utc') + interval '2 seconds' WHERE id = $1`, [S.tomatoId]);
          await d.goto(`/dealer/market?l=${S.tomatoId}`);
          await d.f.locator(".toast", { hasText: "You won" }).waitFor({ timeout: 40000 }).catch(() => console.warn("  no 'You won' message"));
        });
        await d.point(d.f.locator(".toast", { hasText: "You won" }).first()).catch(() => {});
      });
      await d.line("d4", async () => {
        await d.select(d.f.locator("#fp"), "Potato");
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Potato" }).filter({ hasText: "Karim" }).first());
        await d.f.locator("#oq").waitFor({ timeout: 15000 });
        await d.settle();
        await d.type(d.f.locator("#oq"), "10", { delay: 70 });
        await d.type(d.f.locator("#op"), "860", { delay: 70 });
        await d.click(d.f.locator("button.btn", { hasText: "Send offer" }));
        await d.toast(/Offer sent/);
        await d.cut(P.karim);
        const row = d.f.locator("table.ledger tr", { hasText: "Hasan Traders" }).first();
        await d.click(row.locator("a", { hasText: "Answer" }));
        await d.settle();
        const offer = d.f.locator(".offer", { hasText: "Hasan Traders" }).first();
        for (const b of ["Accept", "Reject", "Counter"]) { await d.point(offer.locator("button", { hasText: b }).first()); await d.wait(250); }
      });
    } },

  // ------------------------------------------------------------------ 5 transport: offers, season tags, choose, codes, ratings
  { id: 5, async run(d) {
      await d.cut(P.hasan, "/dealer/purchases");
      S.deal = (await db.query(`SELECT id FROM "Deal" WHERE "listingId" = $1`, [S.tomatoId])).rows[0];
      const dealCard = () => d.f.locator(".panel", { has: d.f.locator("h2", { hasText: "Tomato" }) }).first();
      await d.line("t1", async () => { await d.point(dealCard().locator(".field").first(), { fx: 0.3 }); });
      await d.cut(P.rafiq, "/transporter/deals");
      await d.line("t2", async () => {
        await d.point(d.f.locator(".panel.list").first(), { fy: 0.2 });
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Tomato" }).first());
        await d.settle();
        await d.type(d.f.locator("#op"), "4500", { delay: 70 });
        await d.point(d.f.locator(".note.good").last(), { fx: 0.3 }); await d.wait(1600);
        await d.click(d.f.locator("button.btn.rust", { hasText: "Send offer" }));
        await d.toast(/Offer sent/);
      });
      // another transporter offers a refrigerated truck (off camera)
      try {
        const cold = await apiAs(PHONES.coldline);
        const v = (await cold("/vehicles")).vehicles[0];
        const t = await db.query(`SELECT "harvestDate" FROM "Listing" WHERE id = $1`, [S.tomatoId]);
        const pickup = new Date(t.rows[0].harvestDate); pickup.setHours(8, 0, 0, 0);
        await cold(`/transport/deals/${S.deal.id}/offers`, { vehicleId: v.id, price: 7800, pickupAt: pickup.toISOString(), deliverBy: new Date(pickup.getTime() + 5 * 3600_000).toISOString(), note: "Refrigerated, door to door." });
      } catch (e) { console.warn("  second transport offer skipped: " + e.message); }
      await d.cut(P.hasan, "/dealer/purchases");
      const rafiqOffer = () => dealCard().locator(".offer", { hasText: "Bogura Logistics" }).first();
      await d.line("t3", async () => {
        const sec = dealCard().locator(".sec", { hasText: "Transport offers" }).first();
        await d.reveal(sec);
        await d.point(dealCard().locator(".offer").nth(1), { fx: 0.3 }); await d.wait(500);
        await d.point(rafiqOffer(), { fx: 0.3 }); await d.wait(500);
        await d.point(rafiqOffer().locator("button", { hasText: "Counter" }));
      });
      await d.line("t4", async () => {
        await d.open(rafiqOffer().locator("button", { hasText: "Choose" }));
        await d.click(d.f.locator(".modal button.btn", { hasText: "Confirm transport" }));
        await d.toast(/Transport confirmed/);
      });
      S.deal = (await db.query(`SELECT id, "pickupCode", "deliveryCode" FROM "Deal" WHERE id = $1`, [S.deal.id])).rows[0];
      await d.cut(P.karim, "/farmer/sales?l=" + S.tomatoId);
      await d.line("t5", async () => { await d.point(d.f.locator(".otp").first()); });
      await d.cut(P.rafiq, "/transporter/trips");
      const code = () => d.f.locator(`#code-${S.deal.id}`);
      const bill = () => d.f.locator(".waybill", { has: code() });
      await d.line("t6", async () => {
        await d.type(code(), S.deal.pickupCode, { delay: 110 });
        await d.click(bill().locator("button", { hasText: "Confirm pickup" }));
        await d.toast(/Pickup confirmed/);
      });
      await d.line("t7", async () => {
        await d.click(d.f.locator(".tabbar button", { hasText: "On the road" }));
        await d.type(code(), S.deal.deliveryCode, { delay: 110 });
        await d.click(bill().locator("button", { hasText: "Confirm delivery" }));
        await d.toast(/Delivered/);
      });
      await d.cut(P.karim, "/farmer/sales?l=" + S.tomatoId);
      await d.line("t8", async () => {
        const form = d.f.locator(".offer", { hasText: "Rate Hasan" }).first();
        await d.reveal(form);
        await d.click(form.locator("button[aria-label='5 stars']"));
        await d.type(form.locator("textarea"), "Fair price, paid on time.", { delay: 30 });
        await d.click(form.locator("button", { hasText: "Publish review" }));
        await d.toast(/review is published/);
      });
    } },

  // ------------------------------------------------------------------ 6 breakdown: report, admin approval, emergency sale
  { id: 6, async run(d) {
      await d.cut(P.rafiq, "/transporter/trips");
      await d.offCamera(async () => { await d.click(d.f.locator(".tabbar button", { hasText: "On the road" })); await d.settle(); });
      await d.line("e1", async () => {
        await d.open(d.f.locator(".waybill", { hasText: "Green chili" }).first().locator("button", { hasText: "Report delivery failure" }));
        await d.select(d.f.locator(".modal #dist"), "Sirajganj");
        await d.select(d.f.locator(".modal #upa"), "Shahjadpur");
        await d.type(d.f.locator(".modal #fl"), "Hatikumrul, Dhaka–Bogura highway", { delay: 14 });
        await d.type(d.f.locator(".modal #fd"), "Gearbox failed.", { delay: 18 });
        await d.type(d.f.locator(".modal #fu"), "380", { delay: 60 });
        await d.click(d.f.locator(".modal .checks label", { hasText: /^\s*No\s*$/ }).first());
        await d.f.locator(".modal #fp").setInputFiles(path.join(HERE, "assets/van.jpg"));
        await d.wait(400);
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send to admin" }));
        await d.toast(/Report sent/);
      });
      const fr = await db.query(`SELECT f.id FROM "DeliveryFailure" f JOIN "Deal" x ON x.id = f."dealId" WHERE x."farmerId" = (SELECT id FROM "User" WHERE phone = $1) ORDER BY f."createdAt" DESC LIMIT 1`, [P.karim.phone]);
      await d.cut(P.nusrat, "/admin/failures?f=" + fr.rows[0].id);
      await d.line("e2", async () => {
        await d.click(d.f.locator("button.btn", { hasText: /^Approve$/ }));
        await d.toast(/Approved/);
        await d.cut(P.karim);
        await d.click(d.f.locator("table.ledger tr", { hasText: "Delivery failed" }).first().locator("a", { hasText: "Set up sale" }));
        await d.settle();
        const btn = d.f.locator("button.btn", { hasText: "Start emergency sale" });
        await d.reveal(btn);
        await d.point(d.f.locator(".note", { hasText: "Suggested for" }).first(), { fx: 0.3 });
        await d.click(btn);
        await d.toast(/Emergency sale is live/);
      });
      // widen twice off camera, so dealers in Bogura see it too
      const em = await db.query(`SELECT l.id FROM "Listing" l WHERE l."isEmergency" AND l."farmerId" = (SELECT id FROM "User" WHERE phone = $1) AND l.status = 'OPEN' ORDER BY l."createdAt" DESC LIMIT 1`, [P.karim.phone]);
      S.emergencyId = em.rows[0]?.id;
      for (let i = 0; i < 2; i++) {
        try { const k = await apiAs(P.karim.phone); await k(`/emergency/listing/${S.emergencyId}/widen`, {}, "POST"); } catch (e) { console.warn("  widen: " + e.message); }
      }
      await d.cut(P.hasan, "/dealer/market?l=" + S.emergencyId);
      await d.line("e3", async () => {
        await d.point(d.f.locator(".note.warn", { hasText: "Emergency sale" }).first(), { fx: 0.3 }); await d.wait(900);
        await d.click(d.f.locator("button.btn", { hasText: "Place bid" }));
        await d.toast(/Bid placed/);
      });
    } },

  // ------------------------------------------------------------------ 7 rules: cancellation request, report
  { id: 7, async run(d) {
      await d.cut(P.hasan, "/dealer/purchases");
      await d.line("r1", async () => {
        const brinjal = d.f.locator(".panel", { has: d.f.locator("h2", { hasText: "Brinjal" }) }).first();
        await d.open(brinjal.locator("button", { hasText: "Request cancellation" }));
        await d.type(d.f.locator(".modal textarea"), "Flood water damaged our cold store.", { delay: 16 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send request" }));
        await d.toast(/Request sent/);
      });
      const c = await db.query(`SELECT "listingId" FROM "Deal" WHERE "cancelReason" = 'Market price dropped' LIMIT 1`);
      await d.cut(P.karim, "/farmer/sales?l=" + c.rows[0].listingId);
      await d.line("r2", async () => {
        await d.open(d.f.locator("button", { hasText: "Report a problem" }).first());
        await d.select(d.f.locator(".modal #rk"), "Asked for a lower price");
        await d.type(d.f.locator(".modal #rd"), "Cancelled when prices fell.", { delay: 16 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send report" }));
        await d.toast(/Report sent/);
      });
    } },

  // ------------------------------------------------------------------ 8 admin: overview, approve, warn, business
  { id: 8, async run(d) {
      await d.cut(P.nusrat);
      await d.line("m1", async () => {
        await d.point(d.f.locator(".panel").first(), { fx: 0.3, fy: 0.3 }); await d.wait(600);
        await d.point(d.f.locator(".panel", { hasText: "Platform at a glance" }).first(), { fx: 0.3, fy: 0.3 }); await d.wait(600);
        await d.point(d.f.locator(".panel", { hasText: "Automatic alerts" }).first(), { fx: 0.3, fy: 0.3 });
      });
      await d.line("m2", async () => {
        await d.nav("Verification");
        await d.click(d.f.locator("button.btn.slate", { hasText: "Approve" }));
        await d.toast(/Approved/);
        await d.nav("Cases");
        await d.click(d.f.locator(".tabbar button", { hasText: "Reports" }));
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Joypurhat Fresh" }).first());
        await d.open(d.f.locator("button.btn.slate", { hasText: /^Warn$/ }));
        await d.type(d.f.locator(".modal #cn"), "Cancelling because prices changed is not allowed.", { delay: 12 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Confirm" }));
        await d.toast(/Done/);
      });
      await d.line("m3", async () => {
        await d.nav("Business");
        await d.wait(700);
        await d.scroll(480, 1700);
        await d.scroll(480, 1700);
      });
    } },

  // ------------------------------------------------------------------ 9 close: phone, Bangla, live address
  { id: 9, async run(d) {
      await d.cut(P.karim);
      await d.line("c1", async () => {
        await d.cursor(false);
        await d.st(() => window.stage.phone(true));
        await d.wait(700);
        await d.click(d.f.locator("header.top .menu-btn"));
        await d.wait(900);
        await d.click(d.f.locator("header.top .menu-btn")).catch(() => {});
        await d.cursor(false);
        await d.st(() => window.stage.phone(false));
        await d.wait(300);
        await d.click(d.f.locator("header.top .lang-sw button[lang=bn]"));
        await d.f.locator("header.top .lang-sw button[lang=bn][aria-pressed=true]").waitFor({ timeout: 20000 });
        await d.settle();
      });
      await d.line("c2", async () => {
        await d.wait(1200);
        await d.nav("/farmer/create");
        await d.wait(1400);
        await d.click(d.f.locator("header.top .lang-sw button:not([lang])"));
        await d.f.locator("header.top .lang-sw button:not([lang])[aria-pressed=true]").waitFor({ timeout: 20000 });
        await d.settle();
        await d.wait(600);
        await d.goto("/");
        await d.wait(900);
        await d.scroll(400, 2600);
      });
      await d.wait(900);
    } },
];

// ------------------------------------------------------------------ main
const d = new Screen({ lang: "defense", pace: PACE });
try {
  await cutVoice();
  await ensureTemplate();
  await makeAssets();
  await resetDatabase();
  await startServers();
  db = await dbConnect();
  await d.launch();
  await d.openWindows();
  for (const s of SCENES) {
    d.fast = s.id < FROM;
    if (s.before) await s.before(d);
    await d.scene(String(s.id), "section " + s.id, () => s.run(d));
  }
  console.log("done");
} catch (e) {
  console.error("FAILED:", e);
  try { await d.page?.screenshot({ path: path.join(OUT, "failure.png") }); console.error("screenshot: out/failure.png"); } catch { /* ignore */ }
  process.exitCode = 1;
} finally {
  await d.close().catch(() => {});
  await db?.end().catch(() => {});
  stopServers();
}
