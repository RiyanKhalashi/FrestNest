// FreshNest showcase video: the storyboard (what happens on screen). The words are in lines.mjs (English + Bangla).
//   node record.mjs [--lang en|bn]            record all scenes into out/<lang>/scene-*.mp4 (+ .json timing)
//   node record.mjs --lang bn --dry           run every scene quickly without recording (checks the script, makes the voice clips)
//   node record.mjs --lang bn --from 05       replay scenes before 05 quickly (to rebuild the data), record from 05 on
// Then: node build.mjs --lang <en|bn> (joins scenes, adds the voice, makes the full and the short video).
import path from "node:path";
import { Director, apiAs, dbConnect, chapter, WEB, HERE } from "./director.mjs";
import { ensureTemplate, makeAssets, resetDatabase, startServers, stopServers } from "./prepare.mjs";
import { LINES, KICKERS, CHAPTERS, CHAPTER_WORD, DIGITS, SCENE_TITLES, BADGES, INTRO, OUTRO, VOICES, RATE } from "./lines.mjs";

const args = process.argv.slice(2);
const arg = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const DRY = args.includes("--dry");
const FROM = arg("--from");
const ONLY_TO = arg("--to");
const LANG = arg("--lang") ?? "en";
const PACE = Number(arg("--pace") ?? 0.7); // share of the normal pauses: 0.7 = about 30% quicker
if (!VOICES[LANG]) throw new Error("--lang must be en or bn");

const P = {
  karim: { phone: "01712345678", home: "/farmer", badge: BADGES.karim[LANG], color: "#1E9E57", letter: "K" },
  hasan: { phone: "01811000001", home: "/dealer", badge: BADGES.hasan[LANG], color: "#E2711D", letter: "H" },
  rafiq: { phone: "01911000001", home: "/transporter", badge: BADGES.rafiq[LANG], color: "#2B7BE4", letter: "R" },
  nusrat: { phone: "01700000001", home: "/admin", badge: BADGES.nusrat[LANG], color: "#12A594", letter: "N" },
};
const PHONES = { joypurhat: "01811000002", coldline: "01911000003" };

// words for the current language
const line = (id) => { const x = LINES[id]; if (!x) throw new Error("no line " + id); return x; };
const say = (d, id, actions, o = {}) => d.say(line(id)[LANG], actions, { short: line(id).short, voice: line(id)[LANG + "Voice"], ...o });
const K = (id) => KICKERS[id][LANG];
const card = (d, n, id, o = {}) => d.card(chapter(DIGITS[LANG](n), CHAPTERS[n][LANG][0], CHAPTERS[n][LANG][1], CHAPTER_WORD[LANG], LANG === "bn"), line(id)[LANG], { short: line(id).short, voice: line(id)[LANG + "Voice"], ...o });

/** values shared between scenes */
const S = {};
let db;

const SCENES = [
  // ------------------------------------------------------------------ 00 intro
  { id: "00", async before(d) {
      await d.st((h) => { const c = document.getElementById("card"); c.style.transition = "none"; window.stage.card(h); c.offsetWidth; c.style.transition = ""; window.stage.win(false); }, INTRO[LANG]);
      await d.f.goto(WEB + "/");
    },
    async run(d) {
      d.kicker = K("brand");
      await d.wait(500);
      await say(d, "intro.card");
      await d.st(() => window.stage.win(true));
      await d.uncard();
      d.kicker = K("idea");
      await say(d, "intro.idea", async () => { await d.scroll(620, 2400); await d.scroll(700, 2400); });
      await say(d, "intro.plan", async () => { await d.scroll(700, 2000); await d.scrollTop(); });
      d.kicker = K("signup");
      await say(d, "intro.signup", async () => {
        await d.goto("/register");
        for (const r of ["Dealer", "Farmer"]) { await d.click(d.f.locator(".au-seg button", { hasText: r })); await d.wait(600); }
      });
      d.kicker = K("login");
      await say(d, "intro.login", async () => {
        await d.goto("/login");
        await d.type(d.f.locator("#ph"), P.karim.phone, { delay: 40 });
        await d.type(d.f.locator("#pw"), "freshnest123", { delay: 40 });
        await d.click(d.f.locator("form button.au-btn"));
        await d.f.waitForURL(/\/farmer$/, { timeout: 20000 });
        await d.settle();
        await d.st(([n, c, l]) => window.stage.who(n, c, l), [P.karim.badge, P.karim.color, P.karim.letter]);
      });
    } },

  // ------------------------------------------------------------------ 01 farmer lists a harvest
  { id: "01", async run(d) {
      await card(d, 1, "f.card");
      d.kicker = K("fHome");
      await say(d, "f.home", async () => { await d.spot(d.f.locator(".stats").first()); await d.wait(2000); await d.unspot(); });
      d.kicker = K("fCreate");
      await say(d, "f.pick", async () => { await d.nav("Create listing"); await d.select(d.f.locator("#prod"), "Tomato"); });
      await say(d, "f.shelf", async () => { await d.spot(d.f.locator(".step").first().locator(".note")); await d.wait(2400); await d.unspot(); });
      await say(d, "f.unit", async () => {
        await d.point(d.f.locator(".unit-pick button").nth(1)); await d.wait(800);
        await d.point(d.f.locator(".unit-pick button").nth(0));
      });
      await say(d, "f.qty", async () => {
        await d.type(d.f.locator("#q"), "1200");
        await d.type(d.f.locator("#p"), "25");
        const h = d.f.locator("#h");
        await d.click(h, { fx: 0.3 });
        await h.evaluate((el, days) => {
          const t = new Date(Date.now() + days * 86400000); const v = t.toISOString().slice(0, 10);
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v);
          el.dispatchEvent(new Event("input", { bubbles: true })); el.blur();
        }, 3);
        await d.type(d.f.locator("#d"), "BARI Tomato-15, hand-picked and packed in 25 kg crates.", { delay: 26 });
      });
      await say(d, "f.scope", async () => {
        await d.spot(d.f.locator(".step").nth(2).locator(".note.good")); await d.wait(2200); await d.unspot();
        await d.click(d.f.locator(".checks label", { hasText: "Joypurhat" }));
      });
      await say(d, "f.bid", async () => {
        await d.click(d.f.locator("label[for=m-bid]"));
        await d.spot(d.f.locator(".step").nth(3).locator(".note").last()); await d.wait(2400); await d.unspot();
      });
      await say(d, "f.buynow", async () => { await d.type(d.f.locator("#bn"), "32"); });
      await say(d, "f.publish", async () => {
        await d.spot(d.f.locator(".panel").filter({ hasText: "Summary" }).last(), { block: "start" }); await d.wait(1600); await d.unspot();
        await d.click(d.f.locator("button.btn", { hasText: "Publish listing" }));
        await d.toast(/is live/);
        await d.f.waitForURL(/\/farmer\/sales\?l=/);
        await d.settle();
        S.tomatoId = new URL(d.f.url()).searchParams.get("l");
      });
      await say(d, "f.sales", async () => { await d.spot(d.f.locator(".btns", { hasText: "Withdraw" }).first()); await d.wait(1800); await d.unspot(); });
    } },

  // ------------------------------------------------------------------ 02 dealer bids
  { id: "02", async run(d) {
      await card(d, 2, "d.card", { during: () => swap(d, P.hasan) });
      d.kicker = K("dHome");
      await say(d, "d.home", async () => { await d.wait(1000); await d.nav("Marketplace"); });
      d.kicker = K("dMarket");
      await say(d, "d.market", async () => {
        await d.spot(d.f.locator(".panel").first()); await d.wait(1600); await d.unspot();
        await d.select(d.f.locator("#fp"), "Tomato");
      });
      await say(d, "d.detail", async () => {
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Tomato" }).first());
        await d.settle();
        await d.spot(d.f.locator(".md .panel dl.kv").first()); await d.wait(2200); await d.unspot();
      });
      await say(d, "d.bid26", async () => {
        await d.type(d.f.locator("#bp"), "26");
        await d.click(d.f.locator("button.btn", { hasText: "Place bid" }));
        await d.toast(/Bid placed/);
        await d.spot(d.f.locator("table.ledger").last()); await d.wait(1400); await d.unspot();
      });
      await say(d, "d.outbid", async () => {
        const joy = await apiAs(PHONES.joypurhat);
        await joy(`/market/${S.tomatoId}/bid`, { pricePerKg: 27 });
        await d.f.locator(".tag.red", { hasText: "Outbid" }).first().waitFor({ timeout: 15000 });
        await d.spot(d.f.locator(".grid.g3").first()); await d.wait(1800); await d.unspot();
      });
      await say(d, "d.raise", async () => {
        await d.type(d.f.locator("#bp"), "28");
        await d.click(d.f.locator("button.btn", { hasText: "Place bid" }));
        await d.toast(/Bid placed/);
      });
      // jump to the end of bidding: the deadline is moved to a few seconds from now (off camera)
      d.pause();
      // (columns hold UTC without a time zone, so compare in UTC)
      await db.query(`UPDATE "Listing" SET "bidEndsAt" = (now() at time zone 'utc') + interval '6 seconds' WHERE id = $1`, [S.tomatoId]);
      await d.goto(`/dealer/market?l=${S.tomatoId}`);
      d.resume();
      d.kicker = K("dEnd");
      await say(d, "d.end", async () => {
        await d.spot(d.f.locator("p.small.muted", { hasText: "The highest bid wins automatically" }).first());
        await d.f.locator(".note", { hasText: "Bidding is closed" }).waitFor({ timeout: 40000 });
        await d.unspot();
        // the server closes the bidding within a few seconds and sends "You won the bidding" live
        await d.f.locator(".toast", { hasText: "You won" }).waitFor({ timeout: 20000 }).catch(() => console.warn("  no 'You won' message"));
      });
      await say(d, "d.won", async () => {
        await d.wait(500);
        await d.open(d.f.locator("button.bell"), d.f.locator(".drop"));
        await d.wait(2600);
        await d.click(d.f.locator("button.bell"));
      });
    } },

  // ------------------------------------------------------------------ 03 own price + offers
  { id: "03", async run(d) {
      await card(d, 3, "o.card");
      d.kicker = K("dOffer");
      await say(d, "o.offer", async () => {
        await d.select(d.f.locator("#fp"), "Potato");
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Karim" }).first());
        await d.settle();
        await d.type(d.f.locator("#oq"), "10");
        await d.type(d.f.locator("#op"), "860");
        await d.select(d.f.locator("#oh"), "12 hours");
        await d.type(d.f.locator("#on"), "We can collect on harvest day.", { delay: 28 });
        await d.click(d.f.locator("button.btn", { hasText: "Send offer" }));
        await d.toast(/Offer sent/);
      });
      await d.as(P.karim, "/farmer");
      d.kicker = K("fAnswer");
      await say(d, "o.sees", async () => {
        const row = d.f.locator("table.ledger tr", { hasText: "Hasan Traders" }).first();
        await d.spot(row); await d.wait(1400); await d.unspot();
        await d.click(row.locator("a", { hasText: "Answer" }));
        await d.settle();
      });
      await say(d, "o.counter", async () => {
        const offer = d.f.locator(".offer", { hasText: "Hasan Traders" }).first();
        await d.open(offer.locator("button", { hasText: "Counter" }), offer.locator(".counter input"));
        await d.type(offer.locator(".counter input"), "880");
        await d.click(offer.locator("button", { hasText: "Send counter-offer" }));
        await d.toast(/Counter-offer sent/);
      });
      await d.as(P.hasan, "/dealer");
      d.kicker = K("dCounter");
      await say(d, "o.accept", async () => {
        const row = d.f.locator("table.ledger tr", { hasText: "Counter" }).first();
        await d.click(row.locator("a", { hasText: "Answer" }));
        await d.settle();
        await d.click(d.f.locator("button.btn", { hasText: "Accept counter" }));
        await d.toast(/Deal created/);
      });
    } },

  // ------------------------------------------------------------------ 04 transport + delivery
  { id: "04", async run(d) {
      await card(d, 4, "t.card", { during: () => d.goto("/dealer/purchases") });
      const r = await db.query(`SELECT id, "pickupCode", "deliveryCode" FROM "Deal" WHERE "listingId" = $1`, [S.tomatoId]);
      S.deal = r.rows[0];
      const dealCard = () => d.f.locator(".panel", { has: d.f.locator("h2", { hasText: "Tomato" }) }).first();
      d.kicker = K("dPurchases");
      await say(d, "t.wait", async () => { await d.spot(dealCard().locator(".field").first()); await d.wait(2200); await d.unspot(); });
      await d.as(P.rafiq, "/transporter/deals");
      d.kicker = K("tFind");
      await say(d, "t.rafiq", async () => {
        // (the filter panel above lists every pickup district; skip past it to the explanation and the deals)
        await d.spot(d.f.locator("p.small.muted", { hasText: "Matching uses facility and capacity" }).first()); await d.wait(2000); await d.unspot();
        await d.spot(d.f.locator(".panel.list").first()); await d.wait(1400); await d.unspot();
      });
      await say(d, "t.offer", async () => {
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Tomato" }).first());
        await d.settle();
        await d.type(d.f.locator("#op"), "4500");
        await d.type(d.f.locator("#on"), "Tarpaulin and two loaders included.", { delay: 28 });
      });
      await say(d, "t.saving", async () => {
        await d.spot(d.f.locator(".note.good").last()); await d.wait(1800); await d.unspot();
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
      await d.as(P.hasan, "/dealer/purchases");
      d.kicker = K("dChoose");
      await say(d, "t.compare", async () => { await d.spot(dealCard().locator(".sec", { hasText: "Transport offers" })); await d.wait(2400); await d.unspot(); });
      await say(d, "t.counter", async () => {
        await d.open(dealCard().locator(".offer", { hasText: "Bogura Logistics" }).locator("button", { hasText: "Counter" }));
        await d.type(d.f.locator(".modal input[type=number]"), "4000");
        await d.type(d.f.locator(".modal input:not([type])"), "Short route, only 12 km.", { delay: 28 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send counter" }));
        await d.toast(/Counter sent/);
      });
      await d.as(P.rafiq, "/transporter/trips");
      d.kicker = K("tCounter");
      await say(d, "t.accept", async () => {
        await d.click(d.f.locator(".tabbar button", { hasText: "Offers" }));
        await d.open(d.f.locator(".waybill", { hasText: "Tomato" }).locator("button", { hasText: "Accept" }).first());
        await d.click(d.f.locator(".modal button.btn", { hasText: "Accept and book the trip" }));
        await d.toast(/Trip booked/);
      });
      await d.as(P.karim, "/farmer/sales?l=" + S.tomatoId);
      d.kicker = K("fCode");
      await say(d, "t.code", async () => { await d.zoom(d.f.locator(".otp").first(), 1.7); await d.wait(2400); await d.unzoom(); });
      await say(d, "t.auto", async () => { await d.spot(d.f.locator(".sec", { hasText: "If delivery fails and I" }).first()); await d.wait(2200); await d.unspot(); });
      // the codes are created when the trip is booked
      S.deal = (await db.query(`SELECT id, "pickupCode", "deliveryCode" FROM "Deal" WHERE id = $1`, [S.deal.id])).rows[0];
      await d.as(P.rafiq, "/transporter/trips");
      d.kicker = K("tTrip");
      await say(d, "t.pickup", async () => {
        await d.type(d.f.locator(`#code-${S.deal.id}`), S.deal.pickupCode, { delay: 140 });
        await d.click(d.f.locator(".waybill", { has: d.f.locator(`#code-${S.deal.id}`) }).locator("button", { hasText: "Confirm pickup" }));
        await d.toast(/Pickup confirmed/);
      });
      await say(d, "t.deliver", async () => {
        await d.click(d.f.locator(".tabbar button", { hasText: "On the road" }));
        await d.type(d.f.locator(`#code-${S.deal.id}`), S.deal.deliveryCode, { delay: 140 });
        await d.click(d.f.locator(".waybill", { has: d.f.locator(`#code-${S.deal.id}`) }).locator("button", { hasText: "Confirm delivery" }));
        await d.toast(/Delivered/);
      });
      await d.as(P.karim, "/farmer/sales?l=" + S.tomatoId);
      d.kicker = K("fReview");
      await say(d, "t.review", async () => {
        const form = d.f.locator(".offer", { hasText: "Rate Hasan" }).first();
        await d.reveal(form);
        await d.click(form.locator("button[aria-label='5 stars']"));
        await d.type(form.locator("textarea"), "Fair price and paid on time. Thank you!", { delay: 28 });
        await d.click(form.locator("button", { hasText: "Publish review" }));
        await d.toast(/review is published/);
      });
    } },

  // ------------------------------------------------------------------ 05 delivery failure + emergency sale
  { id: "05", async run(d) {
      await card(d, 5, "e.card", { during: () => swap(d, P.rafiq, "/transporter/trips") });
      const bill = () => d.f.locator(".waybill", { hasText: "Green chili" }).first();
      d.kicker = K("tFail");
      await say(d, "e.report", async () => {
        await d.click(d.f.locator(".tabbar button", { hasText: "On the road" }));
        await d.open(bill().locator("button", { hasText: "Report delivery failure" }));
      });
      await say(d, "e.form", async () => {
        await d.select(d.f.locator(".modal #dist"), "Sirajganj");
        await d.select(d.f.locator(".modal #upa"), "Shahjadpur");
        await d.type(d.f.locator(".modal #fl"), "Dhaka–Bogura highway near Hatikumrul", { delay: 22 });
        await d.type(d.f.locator(".modal #fd"), "Gearbox failed. The part takes two days.", { delay: 22 });
        await d.type(d.f.locator(".modal #fu"), "380");
        await d.click(d.f.locator(".modal .checks label", { hasText: /^\s*No\s*$/ }).first());
        await d.f.locator(".modal #fp").setInputFiles(path.join(HERE, "assets/van.jpg"));
        await d.wait(500);
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send to admin" }));
        await d.toast(/Report sent/);
      });
      // open this report by its id, so the page stays on it after approval (older demo reports are listed too)
      const fr = await db.query(`SELECT f.id FROM "DeliveryFailure" f JOIN "Deal" x ON x.id = f."dealId" WHERE x."farmerId" = (SELECT id FROM "User" WHERE phone = $1) ORDER BY f."createdAt" DESC LIMIT 1`, [P.karim.phone]);
      await d.as(P.nusrat, "/admin/failures?f=" + fr.rows[0].id);
      d.kicker = K("aFail");
      await say(d, "e.admin", async () => { await d.spot(d.f.locator(".md > .panel").last()); await d.wait(2400); await d.unspot(); });
      await say(d, "e.approve", async () => {
        await d.click(d.f.locator("button.btn", { hasText: /^Approve$/ }));
        await d.toast(/Approved/);
      });
      await d.as(P.karim, "/farmer");
      d.kicker = K("fEmergency");
      await say(d, "e.home", async () => {
        const row = d.f.locator("table.ledger tr", { hasText: "Delivery failed" }).first();
        await d.spot(row); await d.wait(1200); await d.unspot();
        await d.click(row.locator("a", { hasText: "Set up sale" }));
        await d.settle();
      });
      await say(d, "e.start", async () => {
        const btn = d.f.locator("button.btn", { hasText: "Start emergency sale" });
        await d.reveal(btn);
        await d.spot(d.f.locator(".note", { hasText: "Suggested for" }).first()); await d.wait(2000); await d.unspot();
        await d.click(btn);
        await d.toast(/Emergency sale is live/);
      });
      await say(d, "e.widen", async () => {
        const widen = d.f.locator("button", { hasText: "Widen now" }).first();
        await d.reveal(widen);
        await d.click(widen);
        await d.toast(/Widened/);
      });
      // widen once more off camera, so dealers in Bogura see it
      const em = await db.query(`SELECT l.id FROM "Listing" l WHERE l."isEmergency" AND l."farmerId" = (SELECT id FROM "User" WHERE phone = $1) AND l.status = 'OPEN' ORDER BY l."createdAt" DESC LIMIT 1`, [P.karim.phone]);
      S.emergencyId = em.rows[0]?.id;
      try { const k = await apiAs(P.karim.phone); await k(`/emergency/listing/${S.emergencyId}/widen`, {}, "POST"); } catch (e) { console.warn("  widen: " + e.message); }
      await d.as(P.hasan, "/dealer/market?l=" + S.emergencyId);
      d.kicker = K("dEmergency");
      await say(d, "e.hasan", async () => { await d.spot(d.f.locator(".note.warn", { hasText: "Emergency sale" }).first()); await d.wait(2400); await d.unspot(); });
      await say(d, "e.bid", async () => {
        await d.click(d.f.locator("button.btn", { hasText: "Place bid" }));
        await d.toast(/Bid placed/);
      });
    } },

  // ------------------------------------------------------------------ 06 cancellations + reports
  { id: "06", async run(d) {
      await card(d, 6, "c.card", { during: () => d.goto("/dealer/purchases") });
      const brinjal = () => d.f.locator(".panel", { has: d.f.locator("h2", { hasText: "Brinjal" }) }).first();
      d.kicker = K("dCancel");
      await say(d, "c.request", async () => {
        await d.open(brinjal().locator("button", { hasText: "Request cancellation" }));
        await d.type(d.f.locator(".modal textarea"), "Flood water damaged our cold store, so we cannot receive produce this week.", { delay: 20 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send request" }));
        await d.toast(/Request sent/);
      });
      const c = await db.query(`SELECT "listingId" FROM "Deal" WHERE "cancelReason" = 'Market price dropped' LIMIT 1`);
      await d.as(P.karim, "/farmer/sales?l=" + c.rows[0].listingId);
      d.kicker = K("fReport");
      await say(d, "c.report", async () => {
        await d.spot(d.f.locator(".sec.small", { hasText: "Cancelled by the dealer" }).first()); await d.wait(1500); await d.unspot();
        await d.open(d.f.locator("button", { hasText: "Report a problem" }).first());
        await d.select(d.f.locator(".modal #rk"), "Asked for a lower price");
        await d.type(d.f.locator(".modal #rd"), "They cancelled two days before pickup because the market price dropped.", { delay: 20 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send report" }));
        await d.toast(/Report sent/);
      });
    } },

  // ------------------------------------------------------------------ 07 admin office
  { id: "07", async run(d) {
      await card(d, 7, "a.card", { during: () => swap(d, P.nusrat) });
      d.kicker = K("aOverview");
      await say(d, "a.overview", async () => {
        await d.spot(d.f.locator(".panel", { hasText: "Platform at a glance" }).first()); await d.wait(1800); await d.unspot();
        await d.spot(d.f.locator(".panel", { hasText: "Automatic alerts" }).first()); await d.wait(1800); await d.unspot();
      });
      d.kicker = K("aVerify");
      await say(d, "a.verify", async () => {
        await d.nav("Verification");
        await d.spot(d.f.locator(".panel.case .grid.g2").first()); await d.wait(2200); await d.unspot();
        await d.click(d.f.locator("button.btn.slate", { hasText: "Approve" }));
        await d.toast(/Approved/);
      });
      d.kicker = K("aCases");
      await say(d, "a.cases", async () => {
        await d.nav("Cases");
        await d.open(d.f.locator("button.btn.warn", { hasText: "Reject" }).first());
        await d.type(d.f.locator(".modal #cn"), "Please send a photo of the damage. Until then the deal continues.", { delay: 20 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Confirm" }));
        await d.toast(/rejected/);
      });
      await say(d, "a.warn", async () => {
        await d.click(d.f.locator(".tabbar button", { hasText: "Reports" }));
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Joypurhat Fresh" }).first());
        await d.open(d.f.locator("button.btn.slate", { hasText: /^Warn$/ }));
        await d.type(d.f.locator(".modal #cn"), "Cancelling after a deal because prices changed is not allowed.", { delay: 20 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Confirm" }));
        await d.toast(/Done/);
      });
      d.kicker = K("aBusiness");
      await say(d, "a.business", async () => {
        await d.nav("Business");
        await d.wait(1000);
        await d.scroll(520, 1900);
        await d.scroll(520, 1900);
        await d.scrollTop();
        await d.click(d.f.locator(".tabbar button", { hasText: "Company subscriptions" }));
      });
      d.kicker = K("aAll");
      await say(d, "a.full", async () => {
        await d.click(d.f.locator(".season button", { hasText: "Show all admin tools" }));
        await d.settle();
        await d.nav("Products & seasons");
        await d.spot(d.f.locator(".panel", { hasText: "Suggested by farmers" }).first()); await d.wait(1600); await d.unspot();
        await d.nav("Analytics");
        await d.wait(700);
        await d.scroll(560, 1800);
      });
      d.pause();
      await d.click(d.f.locator(".season button", { hasText: "Back to simple mode" })).catch(() => {});
      d.resume();
    } },

  // ------------------------------------------------------------------ 08 Bangla + phone
  { id: "08", async run(d) {
      await card(d, 8, "b.card", { during: () => swap(d, P.karim) });
      d.kicker = K("language");
      await say(d, "b.bangla", async () => {
        await d.click(d.f.locator("header.top .lang-sw button[lang=bn]"));
        // the page reloads in Bangla
        await d.f.locator("header.top .lang-sw button[lang=bn][aria-pressed=true]").waitFor({ timeout: 20000 });
        await d.settle(); await d.wait(1300);
        await d.nav("/farmer/create");
        await d.wait(1600);
      });
      await say(d, "b.english", async () => {
        await d.click(d.f.locator("header.top .lang-sw button:not([lang])"));
        await d.f.locator("header.top .lang-sw button:not([lang])[aria-pressed=true]").waitFor({ timeout: 20000 });
        await d.settle();
        await d.nav("/farmer");
      });
      d.kicker = K("mobile");
      await say(d, "b.phone", async () => {
        await d.cursor(false);
        await d.st(() => window.stage.phone(true));
        await d.wait(1500);
        await d.click(d.f.locator("header.top .menu-btn"));
        await d.wait(900);
        await d.click(d.f.locator("aside.side nav a[href='/farmer/sales']"));
        await d.settle(); await d.wait(500);
        await d.scroll(420, 1500);
      });
      await d.cursor(false);
      await d.st(() => window.stage.phone(false));
      await d.wait(1200);
    } },

  // ------------------------------------------------------------------ 09 outro
  { id: "09", async run(d) {
      d.kicker = K("brand");
      await d.card(OUTRO[LANG], line("end")[LANG], { short: line("end").short, voice: line("end")[LANG + "Voice"], keep: true, wait: 2500 });
    } },
];

/** Change who is logged in while a title card covers the window. */
async function swap(d, user, p) {
  await d.login(user.phone);
  await d.goto(p ?? user.home);
  await d.st(([n, c, l]) => window.stage.who(n, c, l), [user.badge, user.color, user.letter]);
}

// ------------------------------------------------------------------ main
const d = new Director({ fast: DRY, lang: LANG, voice: VOICES[LANG], rate: RATE, pace: PACE });
try {
  await ensureTemplate();
  await makeAssets();
  await resetDatabase();
  await startServers();
  db = await dbConnect();
  await d.launch();
  const startAt = FROM ? SCENES.findIndex((s) => s.id === FROM) : 0;
  for (const [i, s] of SCENES.entries()) {
    if (ONLY_TO && s.id > ONLY_TO) break;
    d.fast = DRY || i < startAt;
    if (s.before) await s.before(d);
    await d.scene(s.id, SCENE_TITLES[s.id][LANG], () => s.run(d));
  }
  if (d.voiceJobs.length) { console.log(`waiting for ${d.voiceJobs.length} voice clips…`); await Promise.all(d.voiceJobs); }
  console.log("done");
} catch (e) {
  console.error("FAILED:", e);
  try { await d.page?.screenshot({ path: path.join(HERE, "out", "failure.png") }); console.error("screenshot: out/failure.png"); } catch { /* ignore */ }
  process.exitCode = 1;
} finally {
  await d.close().catch(() => {});
  await db?.end().catch(() => {});
  stopServers();
}
