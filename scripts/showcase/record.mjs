// FreshNest showcase video: the storyboard.
//   node record.mjs --dry          run every scene quickly without recording (checks the script, makes the voice clips)
//   node record.mjs                record all scenes into out/scene-*.mp4 (+ .json timing)
//   node record.mjs --from 05      replay scenes before 05 quickly (to rebuild the state), record from 05 on
// Then: node build.mjs (joins scenes, adds the voice, makes the full and the short video).
import fs from "node:fs";
import path from "node:path";
import { Director, apiAs, dbConnect, chapter, sleep, WEB, HERE } from "./director.mjs";
import { ensureTemplate, makeAssets, resetDatabase, startServers, stopServers } from "./prepare.mjs";

const args = process.argv.slice(2);
const DRY = args.includes("--dry");
const FROM = args.includes("--from") ? args[args.indexOf("--from") + 1] : null;
const ONLY_TO = args.includes("--to") ? args[args.indexOf("--to") + 1] : null;

const P = {
  karim: { phone: "01712345678", home: "/farmer", badge: "Karim Uddin · Farmer", color: "#1E9E57", letter: "K" },
  hasan: { phone: "01811000001", home: "/dealer", badge: "Hasan Traders · Dealer", color: "#E2711D", letter: "H" },
  rafiq: { phone: "01911000001", home: "/transporter", badge: "Bogura Logistics · Transporter", color: "#2B7BE4", letter: "R" },
  nusrat: { phone: "01700000001", home: "/admin", badge: "Nusrat Jahan · Super Admin", color: "#12A594", letter: "N" },
};
const PHONES = { joypurhat: "01811000002", coldline: "01911000003" };
const LEAF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8"/><path d="M12 13C12 8.5 8.6 5.5 3.5 5.5 3.5 10.5 7 13 12 13zM12 10.5c0-4 3-7 8.5-7 0 4.8-3.3 7-8.5 7z"/></svg>';
const chip = (c, t) => `<span class="chip"><i style="background:${c}"></i>${t}</span>`;

const INTRO = `<div class="logo"><span class="mk">${LEAF}</span></div><div class="ch">Final year project</div><h1 class="xl">Fresh<em>Nest</em></h1>
  <p>A fresh-produce marketplace for Bangladesh: from the farm to the dealer, with transport in between.</p>
  <div class="chips">${chip("#1E9E57", "Farmers")}${chip("#E2711D", "Dealers")}${chip("#2B7BE4", "Transporters")}${chip("#12A594", "Admins")}</div>`;
const OUTRO = `<div class="logo"><span class="mk">${LEAF}</span></div><h1>Thank you</h1>
  <div class="row2">
    <div class="box"><h3>Built with</h3><ul><li>Next.js 16 · React 19 · TypeScript</li><li>Express 5 API · Socket.io live updates</li><li>PostgreSQL · Prisma · JWT sessions</li><li>Vercel · Render · Neon (Singapore)</li></ul></div>
    <div class="box"><h3>Tested with</h3><ul><li>Vitest: 81 automated tests</li><li>Postman: 119 API checks</li><li>Selenium: main flows in Chrome</li><li>English and বাংলা · phone to desktop</li></ul></div>
  </div>
  <div class="url2">Live at <span>freshnest-bd.vercel.app</span></div>`;

/** values shared between scenes */
const S = {};
let db;

const SCENES = [
  // ------------------------------------------------------------------ 00 intro
  { id: "00", title: "Introduction", async before(d) {
      await d.st((h) => { const c = document.getElementById("card"); c.style.transition = "none"; window.stage.card(h); c.offsetWidth; c.style.transition = ""; window.stage.win(false); }, INTRO);
      await d.f.goto(WEB + "/");
    },
    async run(d) {
      d.kicker = "FreshNest";
      await d.wait(600);
      await d.say("This is FreshNest: a web marketplace that connects farmers, dealers and transport providers across Bangladesh, with an admin team that keeps it safe and fair.", null, { short: true });
      await d.st(() => window.stage.win(true));
      await d.uncard();
      d.kicker = "The idea";
      await d.say("Farmers sell fresh produce straight to verified dealers, by open bidding or at their own price. Transporters compete to carry each deal, and every step updates live.", async () => {
        await d.scroll(620, 2600); await d.scroll(700, 2600);
      }, { short: true });
      await d.say("In this video we follow one harvest from listing to delivery, see what happens when a truck breaks down, and finish in the admin office.", async () => {
        await d.scroll(700, 2600); await d.scrollTop();
      });
      d.kicker = "Sign up";
      await d.say("New users choose their role when they sign up. Dealers and transporters also upload documents, which an admin checks before they can trade.", async () => {
        await d.goto("/register");
        for (const r of ["Dealer", "Transporter", "Farmer"]) { await d.click(d.f.locator(".au-seg button", { hasText: r })); await d.wait(700); }
      });
      d.kicker = "Log in";
      await d.say("Everyone logs in with a phone number and a password.", async () => {
        await d.goto("/login");
        await d.type(d.f.locator("#ph"), P.karim.phone, { delay: 45 });
        await d.type(d.f.locator("#pw"), "freshnest123", { delay: 45 });
        await d.click(d.f.locator("form button.au-btn"));
        await d.f.waitForURL(/\/farmer$/, { timeout: 20000 });
        await d.settle();
        await d.st(([n, c, l]) => window.stage.who(n, c, l), [P.karim.badge, P.karim.color, P.karim.letter]);
      });
    } },

  // ------------------------------------------------------------------ 01 farmer lists a harvest
  { id: "01", title: "The farmer lists a harvest", async run(d) {
      await d.card(chapter(1, "Listing a harvest", "Karim Uddin · farmer · Bogura"), "Chapter one. Karim Uddin grows vegetables in Bogura, and today he wants to sell his tomato harvest.", { short: true });
      d.kicker = "Farmer · Home";
      await d.say("His home screen shows his open listings, offers waiting for an answer, active deals, and what he sold this month.", async () => {
        await d.spot(d.f.locator(".stats").first()); await d.wait(2200); await d.unspot();
      });
      d.kicker = "Farmer · Create a listing";
      await d.say("He opens Create listing and picks tomato from the product list.", async () => {
        await d.nav("Create listing");
        await d.select(d.f.locator("#prod"), "Tomato");
      }, { short: true });
      await d.say("FreshNest already knows that tomatoes keep about seven days, and which vehicle they need for short and long trips.", async () => {
        await d.spot(d.f.locator(".step").first().locator(".note")); await d.wait(2600); await d.unspot();
      });
      await d.say("He sells by the kilogram. He could also pick mon or ton, and dealers would bid in that unit.", async () => {
        await d.point(d.f.locator(".unit-pick button").nth(1)); await d.wait(900);
        await d.point(d.f.locator(".unit-pick button").nth(2)); await d.wait(700);
        await d.point(d.f.locator(".unit-pick button").nth(0));
      });
      await d.say("He enters twelve hundred kilos at a base price of twenty-five taka per kilo, his harvest date, and a short description.", async () => {
        await d.type(d.f.locator("#q"), "1200");
        await d.type(d.f.locator("#p"), "25");
        const h = d.f.locator("#h");
        await d.click(h, { fx: 0.3 });
        await h.evaluate((el, days) => {
          const t = new Date(Date.now() + days * 86400000); const v = t.toISOString().slice(0, 10);
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v);
          el.dispatchEvent(new Event("input", { bubbles: true })); el.blur();
        }, 3);
        await d.type(d.f.locator("#d"), "BARI Tomato-15, hand-picked and packed in 25 kg crates.", { delay: 28 });
      });
      await d.say("Next: who can see it. Tomatoes spoil quickly, so the system suggests dealers in his own district. Karim also ticks neighbouring Joypurhat.", async () => {
        await d.spot(d.f.locator(".step").nth(2).locator(".note.good")); await d.wait(2400); await d.unspot();
        await d.click(d.f.locator(".checks label", { hasText: "Joypurhat" }));
      }, { short: true });
      await d.say("He chooses open bidding. The safe window keeps the deadline early enough for the tomatoes to reach the dealer fresh.", async () => {
        await d.click(d.f.locator("label[for=m-bid]"));
        await d.spot(d.f.locator(".step").nth(3).locator(".note").last()); await d.wait(2600); await d.unspot();
      });
      await d.say("An optional Buy Now price lets a dealer take the whole lot at once.", async () => {
        await d.type(d.f.locator("#bn"), "32");
      });
      await d.say("The summary shows everything at a glance. One click publishes the listing, and dealers who can see it are notified.", async () => {
        await d.spot(d.f.locator(".panel").filter({ hasText: "Summary" }).last(), { block: "start" }); await d.wait(2000); await d.unspot();
        await d.click(d.f.locator("button.btn", { hasText: "Publish listing" }));
        await d.toast(/is live/);
        await d.f.waitForURL(/\/farmer\/sales\?l=/);
        await d.settle();
        S.tomatoId = new URL(d.f.url()).searchParams.get("l");
      }, { short: true });
      await d.say("It now waits in My Sales, with a bidding countdown. Karim can still edit or withdraw it until the first bid arrives.", async () => {
        await d.spot(d.f.locator(".btns", { hasText: "Withdraw" }).first()); await d.wait(2000); await d.unspot();
      });
    } },

  // ------------------------------------------------------------------ 02 dealer bids
  { id: "02", title: "Bidding", async run(d) {
      await d.card(chapter(2, "Bidding", "Hasan Traders · dealer · Bogura"), "Chapter two. Hasan Ali runs Hasan Traders, a verified dealer in Bogura.", { short: true, during: () => swap(d, P.hasan) });
      d.kicker = "Dealer · Home";
      await d.say("His home screen shows the nearest listings, his bids and his deals. He opens the marketplace.", async () => {
        await d.wait(1500); await d.nav("Marketplace");
      });
      d.kicker = "Dealer · Marketplace";
      await d.say("He only sees listings that are open to his area, nearest first. Every filter shows how many listings it has, down to the upazila.", async () => {
        await d.spot(d.f.locator(".panel").first()); await d.wait(1800); await d.unspot();
        await d.select(d.f.locator("#fp"), "Tomato");
      });
      await d.say("Here is Karim's tomato: pickup in Bogura Sadar, harvest in three days, a normal vehicle, and the buyer pays for transport.", async () => {
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Tomato" }).first());
        await d.settle();
        await d.spot(d.f.locator(".md .panel dl.kv").first()); await d.wait(2600); await d.unspot();
      });
      await d.say("He bids twenty-six taka per kilo. Bids are anonymous, so other dealers only see a number, not his name.", async () => {
        await d.type(d.f.locator("#bp"), "26");
        await d.click(d.f.locator("button.btn", { hasText: "Place bid" }));
        await d.toast(/Bid placed/);
        await d.spot(d.f.locator("table.ledger").last()); await d.wait(1500); await d.unspot();
      }, { short: true });
      await d.say("Moments later, another dealer bids higher. Hasan's screen updates live: he has been outbid.", async () => {
        const joy = await apiAs(PHONES.joypurhat);
        await joy(`/market/${S.tomatoId}/bid`, { pricePerKg: 27 });
        await d.f.locator(".tag.red", { hasText: "Outbid" }).first().waitFor({ timeout: 15000 });
        await d.spot(d.f.locator(".grid.g3").first()); await d.wait(2200); await d.unspot();
      });
      await d.say("He raises his bid to twenty-eight taka and takes the lead again.", async () => {
        await d.type(d.f.locator("#bp"), "28");
        await d.click(d.f.locator("button.btn", { hasText: "Place bid" }));
        await d.toast(/Bid placed/);
      });
      // jump to the end of bidding: the deadline is moved to a few seconds from now (off camera)
      d.pause();
      // (columns hold UTC without a time zone, so compare in UTC)
      await db.query(`UPDATE "Listing" SET "bidEndsAt" = (now() at time zone 'utc') + interval '11 seconds' WHERE id = $1`, [S.tomatoId]);
      await d.goto(`/dealer/market?l=${S.tomatoId}`);
      d.resume();
      d.kicker = "Dealer · Bidding ends";
      await d.say("Let's jump to the end of the bidding. When the time runs out, the highest bid wins automatically.", async () => {
        await d.spot(d.f.locator("p.small.muted", { hasText: "The highest bid wins automatically" }).first());
        await d.f.locator(".note", { hasText: "Bidding is closed" }).waitFor({ timeout: 40000 });
        await d.unspot();
        // the server closes the bidding within a few seconds and sends "You won the bidding" live
        await d.f.locator(".toast", { hasText: "You won" }).waitFor({ timeout: 20000 }).catch(() => console.warn("  no 'You won' message"));
      }, { short: true });
      await d.say("The deal is created, and both Hasan and Karim are notified at once.", async () => {
        await d.wait(700);
        await d.open(d.f.locator("button.bell"), d.f.locator(".drop"));
        await d.wait(2800);
        await d.click(d.f.locator("button.bell"));
      }, { short: true });
    } },

  // ------------------------------------------------------------------ 03 own price + offers
  { id: "03", title: "Own price and offers", async run(d) {
      await d.card(chapter(3, "Own price and offers", "Negotiation with one counter-offer"), "Chapter three. Farmers can also set their own price, and dealers make offers for the quantity they need.");
      d.kicker = "Dealer · Make an offer";
      await d.say("Karim sells potatoes at his own price, by the mon. Hasan offers ten mon at eight hundred and sixty taka per mon, and gives Karim twelve hours to reply.", async () => {
        await d.select(d.f.locator("#fp"), "Potato");
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Karim" }).first());
        await d.settle();
        await d.type(d.f.locator("#oq"), "10");
        await d.type(d.f.locator("#op"), "860");
        await d.select(d.f.locator("#oh"), "12 hours");
        await d.type(d.f.locator("#on"), "We can collect on harvest day.", { delay: 30 });
        await d.click(d.f.locator("button.btn", { hasText: "Send offer" }));
        await d.toast(/Offer sent/);
      });
      await d.as(P.karim, "/farmer");
      d.kicker = "Farmer · Answer an offer";
      await d.say("Karim sees the offer on his home screen, with the dealer's real name and a reply timer.", async () => {
        const row = d.f.locator("table.ledger tr", { hasText: "Hasan Traders" }).first();
        await d.spot(row); await d.wait(1600); await d.unspot();
        await d.click(row.locator("a", { hasText: "Answer" }));
        await d.settle();
      });
      await d.say("He can accept, reject, or send one counter-offer. He counters at his asking price, eight hundred and eighty taka.", async () => {
        const offer = d.f.locator(".offer", { hasText: "Hasan Traders" }).first();
        await d.open(offer.locator("button", { hasText: "Counter" }), offer.locator(".counter input"));
        await d.type(offer.locator(".counter input"), "880");
        await d.click(offer.locator("button", { hasText: "Send counter-offer" }));
        await d.toast(/Counter-offer sent/);
      });
      await d.as(P.hasan, "/dealer");
      d.kicker = "Dealer · Counter-offer";
      await d.say("Hasan accepts the counter. A second deal is created, and the rest of the potatoes stay on sale for other dealers.", async () => {
        const row = d.f.locator("table.ledger tr", { hasText: "Counter" }).first();
        await d.click(row.locator("a", { hasText: "Answer" }));
        await d.settle();
        await d.click(d.f.locator("button.btn", { hasText: "Accept counter" }));
        await d.toast(/Deal created/);
      });
    } },

  // ------------------------------------------------------------------ 04 transport + delivery
  { id: "04", title: "Transport and delivery", async run(d) {
      await d.card(chapter(4, "Transport and delivery", "Transporters compete, the dealer chooses"), "Chapter four. Every deal needs a vehicle. Transporters compete for the trip, and the dealer, who pays, chooses.", { short: true, during: () => d.goto("/dealer/purchases") });
      const r = await db.query(`SELECT id, "pickupCode", "deliveryCode" FROM "Deal" WHERE "listingId" = $1`, [S.tomatoId]);
      S.deal = r.rows[0];
      const card = () => d.f.locator(".panel", { has: d.f.locator("h2", { hasText: "Tomato" }) }).first();
      d.kicker = "Dealer · My Purchases";
      await d.say("Hasan's tomato deal is waiting for transport. He can choose how long transporters have to send offers; the suggestion depends on the shelf life.", async () => {
        await d.spot(card().locator(".field").first()); await d.wait(2600); await d.unspot();
      });
      await d.as(P.rafiq, "/transporter/deals");
      d.kicker = "Transporter · Find deals";
      await d.say("Rafiq Islam runs Bogura Logistics. He only sees deals that one of his approved vehicles can carry, matched by facility and capacity.", async () => {
        // (the filter panel above lists every pickup district; skip past it to the explanation and the deals)
        await d.spot(d.f.locator("p.small.muted", { hasText: "Matching uses facility and capacity" }).first()); await d.wait(2200); await d.unspot();
        await d.spot(d.f.locator(".panel.list").first()); await d.wait(1600); await d.unspot();
      });
      await d.say("He opens the tomato deal and offers a truck for four thousand five hundred taka, with pickup on harvest morning.", async () => {
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Tomato" }).first());
        await d.settle();
        await d.type(d.f.locator("#op"), "4500");
        await d.type(d.f.locator("#on"), "Tarpaulin and two loaders included.", { delay: 30 });
      }, { short: true });
      await d.say("It is winter, so a normal vehicle is safe and cheaper, and his offer is tagged Cost-saving. He sends it.", async () => {
        await d.spot(d.f.locator(".note.good").last()); await d.wait(2000); await d.unspot();
        await d.click(d.f.locator("button.btn.rust", { hasText: "Send offer" }));
        await d.toast(/Offer sent/);
      });
      // another transporter offers a refrigerated truck (off camera)
      try {
        const cold = await apiAs(PHONES.coldline);
        const v = (await cold("/vehicles")).vehicles.find((x) => x.status === "APPROVED" || x.approved || true);
        const t = await db.query(`SELECT "harvestDate" FROM "Listing" WHERE id = $1`, [S.tomatoId]);
        const pickup = new Date(t.rows[0].harvestDate); pickup.setHours(8, 0, 0, 0);
        await cold(`/transport/deals/${S.deal.id}/offers`, { vehicleId: v.id, price: 7800, pickupAt: pickup.toISOString(), deliverBy: new Date(pickup.getTime() + 5 * 3600_000).toISOString(), note: "Refrigerated, door to door." });
      } catch (e) { console.warn("  second transport offer skipped: " + e.message); }
      await d.as(P.hasan, "/dealer/purchases");
      d.kicker = "Dealer · Choose transport";
      await d.say("Back with Hasan, the offers sit side by side: rating, vehicle, price per kilo, and season tags.", async () => {
        await d.spot(card().locator(".sec", { hasText: "Transport offers" })); await d.wait(2600); await d.unspot();
      }, { short: true });
      await d.say("He sends Rafiq one counter-offer of four thousand taka. Only the price can change.", async () => {
        await d.open(card().locator(".offer", { hasText: "Bogura Logistics" }).locator("button", { hasText: "Counter" }));
        await d.type(d.f.locator(".modal input[type=number]"), "4000");
        await d.type(d.f.locator(".modal input:not([type])"), "Short route, only 12 km.", { delay: 30 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send counter" }));
        await d.toast(/Counter sent/);
      });
      await d.as(P.rafiq, "/transporter/trips");
      d.kicker = "Transporter · Counter-offer";
      await d.say("Rafiq sees the counter in My trips. He accepts, and the trip is booked straight away.", async () => {
        await d.click(d.f.locator(".tabbar button", { hasText: "Offers" }));
        await d.open(d.f.locator(".waybill", { hasText: "Tomato" }).locator("button", { hasText: "Accept" }).first());
        await d.click(d.f.locator(".modal button.btn", { hasText: "Accept and book the trip" }));
        await d.toast(/Trip booked/);
      });
      await d.as(P.karim, "/farmer/sales?l=" + S.tomatoId);
      d.kicker = "Farmer · Pickup code";
      await d.say("Karim now has a four-digit pickup code. He gives it to the driver only after the tomatoes are loaded and weighed.", async () => {
        await d.zoom(d.f.locator(".otp").first(), 1.7); await d.wait(2600); await d.unzoom();
      }, { short: true });
      await d.say("He also decides now what happens if delivery fails while he cannot answer: start an emergency sale automatically, or wait for him.", async () => {
        await d.spot(d.f.locator(".sec", { hasText: "If delivery fails and I" }).first()); await d.wait(2600); await d.unspot();
      });
      // the codes are created when the trip is booked
      S.deal = (await db.query(`SELECT id, "pickupCode", "deliveryCode" FROM "Deal" WHERE id = $1`, [S.deal.id])).rows[0];
      await d.as(P.rafiq, "/transporter/trips");
      d.kicker = "Transporter · Pickup and delivery";
      await d.say("At the farm, Rafiq types Karim's pickup code. The tomatoes are now on the road.", async () => {
        await d.type(d.f.locator(`#code-${S.deal.id}`), S.deal.pickupCode, { delay: 160 });
        await d.click(d.f.locator(".waybill", { has: d.f.locator(`#code-${S.deal.id}`) }).locator("button", { hasText: "Confirm pickup" }));
        await d.toast(/Pickup confirmed/);
      });
      await d.say("At the shop, Hasan checks the tomatoes and gives his delivery code. Entering it completes the deal.", async () => {
        await d.click(d.f.locator(".tabbar button", { hasText: "On the road" }));
        await d.type(d.f.locator(`#code-${S.deal.id}`), S.deal.deliveryCode, { delay: 160 });
        await d.click(d.f.locator(".waybill", { has: d.f.locator(`#code-${S.deal.id}`) }).locator("button", { hasText: "Confirm delivery" }));
        await d.toast(/Delivered/);
      }, { short: true });
      await d.as(P.karim, "/farmer/sales?l=" + S.tomatoId);
      d.kicker = "Farmer · Reviews";
      await d.say("Finally, everyone rates each other with stars and a short comment. The reviews appear on their profiles.", async () => {
        const form = d.f.locator(".offer", { hasText: "Rate Hasan" }).first();
        await d.reveal(form);
        await d.click(form.locator("button[aria-label='5 stars']"));
        await d.type(form.locator("textarea"), "Fair price and paid on time. Thank you!", { delay: 30 });
        await d.click(form.locator("button", { hasText: "Publish review" }));
        await d.toast(/review is published/);
      });
    } },

  // ------------------------------------------------------------------ 05 delivery failure + emergency sale
  { id: "05", title: "Delivery failure and emergency sale", async run(d) {
      await d.card(chapter(5, "When a truck breaks down", "Delivery failure and emergency sale"), "Chapter five. Fresh produce cannot wait. If a vehicle breaks down on the way, FreshNest saves the load with an emergency sale.", { short: true, during: () => swap(d, P.rafiq, "/transporter/trips") });
      const bill = () => d.f.locator(".waybill", { hasText: "Green chili" }).first();
      d.kicker = "Transporter · Report a failure";
      await d.say("Rafiq's van, carrying Karim's green chillies to Dhaka, has broken down near Hatikumrul. He reports it from My trips.", async () => {
        await d.click(d.f.locator(".tabbar button", { hasText: "On the road" }));
        await d.open(bill().locator("button", { hasText: "Report delivery failure" }));
      });
      await d.say("He gives the place, the reason, how much is still usable, whether the van can move, and a photo as proof.", async () => {
        await d.select(d.f.locator(".modal #dist"), "Sirajganj");
        await d.select(d.f.locator(".modal #upa"), "Shahjadpur");
        await d.type(d.f.locator(".modal #fl"), "Dhaka–Bogura highway near Hatikumrul", { delay: 25 });
        await d.type(d.f.locator(".modal #fd"), "Gearbox failed. The part takes two days.", { delay: 25 });
        await d.type(d.f.locator(".modal #fu"), "380");
        await d.click(d.f.locator(".modal .checks label", { hasText: /^\s*No\s*$/ }).first());
        await d.f.locator(".modal #fp").setInputFiles(path.join(HERE, "assets/van.jpg"));
        await d.wait(600);
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send to admin" }));
        await d.toast(/Report sent/);
      }, { short: true });
      // open this report by its id, so the page stays on it after approval (older demo reports are listed too)
      const fr = await db.query(`SELECT f.id FROM "DeliveryFailure" f JOIN "Deal" x ON x.id = f."dealId" WHERE x."farmerId" = (SELECT id FROM "User" WHERE phone = $1) ORDER BY f."createdAt" DESC LIMIT 1`, [P.karim.phone]);
      await d.as(P.nusrat, "/admin/failures?f=" + fr.rows[0].id);
      d.kicker = "Admin · Delivery failures";
      await d.say("The report reaches the admin office at once, most urgent first, with the photo, the shelf life left, and the transporter's history.", async () => {
        await d.spot(d.f.locator(".md > .panel").last()); await d.wait(2800); await d.unspot();
      });
      await d.say("Nusrat approves it. The deal is marked failed, the Dhaka dealer is told, and Karim is asked to start an emergency sale.", async () => {
        await d.click(d.f.locator("button.btn", { hasText: /^Approve$/ }));
        await d.toast(/Approved/);
      }, { short: true });
      await d.as(P.karim, "/farmer");
      d.kicker = "Farmer · Emergency sale";
      await d.say("Karim sees it straight away on his home screen.", async () => {
        const row = d.f.locator("table.ledger tr", { hasText: "Delivery failed" }).first();
        await d.spot(row); await d.wait(1400); await d.unspot();
        await d.click(row.locator("a", { hasText: "Set up sale" }));
        await d.settle();
      });
      await d.say("The system suggests a price drop and a short bidding time for the shelf life left. Karim starts the emergency sale.", async () => {
        const btn = d.f.locator("button.btn", { hasText: "Start emergency sale" });
        await d.reveal(btn);
        await d.spot(d.f.locator(".note", { hasText: "Suggested for" }).first()); await d.wait(2200); await d.unspot();
        await d.click(btn);
        await d.toast(/Emergency sale is live/);
      });
      await d.say("Dealers near the stuck van are told first. Without bids it widens to the whole district, then to neighbouring districts such as Bogura. Karim can also widen it himself.", async () => {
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
      d.kicker = "Dealer · Emergency listing";
      await d.say("In Bogura, Hasan sees the chillies with a red Emergency tag. If he wins, a local transporter collects them from the van.", async () => {
        await d.spot(d.f.locator(".note.warn", { hasText: "Emergency sale" }).first()); await d.wait(2600); await d.unspot();
      }, { short: true });
      await d.say("He places a bid, and produce that would have rotted by the roadside is sold instead.", async () => {
        await d.click(d.f.locator("button.btn", { hasText: "Place bid" }));
        await d.toast(/Bid placed/);
      });
    } },

  // ------------------------------------------------------------------ 06 cancellations + reports
  { id: "06", title: "Cancellations and reports", async run(d) {
      await d.card(chapter(6, "Cancellations and reports", "Clear rules keep everyone honest"), "Chapter six. Clear rules keep everyone honest.", { during: () => d.goto("/dealer/purchases") });
      const brinjal = () => d.f.locator(".panel", { has: d.f.locator("h2", { hasText: "Brinjal" }) }).first();
      d.kicker = "Dealer · Cancel a deal";
      await d.say("Hasan wants to cancel Karim's brinjal deal, but transport is already booked. So he can only send a request with a reason, and an admin decides.", async () => {
        await d.open(brinjal().locator("button", { hasText: "Request cancellation" }));
        await d.type(d.f.locator(".modal textarea"), "Flood water damaged our cold store, so we cannot receive produce this week.", { delay: 22 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send request" }));
        await d.toast(/Request sent/);
      });
      const c = await db.query(`SELECT "listingId" FROM "Deal" WHERE "cancelReason" = 'Market price dropped' LIMIT 1`);
      await d.as(P.karim, "/farmer/sales?l=" + c.rows[0].listingId);
      d.kicker = "Farmer · Report a problem";
      await d.say("Joypurhat Fresh cancelled one of Karim's deals because the market price dropped. Karim reports it, picking a reason from a fixed list; the deal is attached automatically.", async () => {
        await d.spot(d.f.locator(".sec.small", { hasText: "Cancelled by the dealer" }).first()); await d.wait(1800); await d.unspot();
        await d.open(d.f.locator("button", { hasText: "Report a problem" }).first());
        await d.select(d.f.locator(".modal #rk"), "Asked for a lower price");
        await d.type(d.f.locator(".modal #rd"), "They cancelled two days before pickup because the market price dropped.", { delay: 22 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Send report" }));
        await d.toast(/Report sent/);
      });
    } },

  // ------------------------------------------------------------------ 07 admin office
  { id: "07", title: "The admin office", async run(d) {
      await d.card(chapter(7, "The admin office", "Nusrat Jahan · Super Admin"), "Chapter seven. Admins keep the marketplace safe. Nusrat Jahan is the Super Admin.", { during: () => swap(d, P.nusrat) });
      d.kicker = "Admin · Overview";
      await d.say("The overview shows what needs action now, the platform at a glance, and automatic alerts, such as a dealer with three cancellations in thirty days.", async () => {
        await d.spot(d.f.locator(".panel", { hasText: "Platform at a glance" }).first()); await d.wait(2200); await d.unspot();
        await d.spot(d.f.locator(".panel", { hasText: "Automatic alerts" }).first()); await d.wait(2200); await d.unspot();
      }, { short: true });
      d.kicker = "Admin · Verification";
      await d.say("A new dealer from Sirajganj has uploaded a national ID and a trade licence. Nusrat checks them next to the account history, and approves. The dealer now gets a Verified badge.", async () => {
        await d.nav("Verification");
        await d.spot(d.f.locator(".panel.case .grid.g2").first()); await d.wait(2600); await d.unspot();
        await d.click(d.f.locator("button.btn.slate", { hasText: "Approve" }));
        await d.toast(/Approved/);
      });
      d.kicker = "Admin · Cases";
      await d.say("In Cases she finds Hasan's cancellation request. Every decision needs a written reason. The damage is not confirmed, so she rejects it and the deal continues.", async () => {
        await d.nav("Cases");
        await d.open(d.f.locator("button.btn.warn", { hasText: "Reject" }).first());
        await d.type(d.f.locator(".modal #cn"), "Please send a photo of the damage. Until then the deal continues.", { delay: 22 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Confirm" }));
        await d.toast(/rejected/);
      });
      await d.say("Karim's report is under Reports. Nusrat warns Joypurhat Fresh, and the warning is kept in their private account standing.", async () => {
        await d.click(d.f.locator(".tabbar button", { hasText: "Reports" }));
        await d.click(d.f.locator(".panel.list button.item", { hasText: "Joypurhat Fresh" }).first());
        await d.open(d.f.locator("button.btn.slate", { hasText: /^Warn$/ }));
        await d.type(d.f.locator(".modal #cn"), "Cancelling after a deal because prices changed is not allowed.", { delay: 22 });
        await d.click(d.f.locator(".modal button.btn", { hasText: "Confirm" }));
        await d.toast(/Done/);
      });
      d.kicker = "Admin · Business model";
      await d.say("The Business page shows how FreshNest earns money: agricultural companies pay for upazila market reports, and can send sponsored offers to farmers who agree to receive them.", async () => {
        await d.nav("Business");
        await d.wait(1200);
        await d.scroll(520, 2200);
        await d.scroll(520, 2200);
        await d.scrollTop();
        await d.click(d.f.locator(".tabbar button", { hasText: "Company subscriptions" }));
      }, { short: true });
      d.kicker = "Admin · All tools";
      await d.say("Outside simple mode, every tool appears: products and seasons, announcements, analytics, and the admin team with permissions and an activity log.", async () => {
        await d.click(d.f.locator(".season button", { hasText: "Show all admin tools" }));
        await d.settle();
        await d.nav("Products & seasons");
        await d.spot(d.f.locator(".panel", { hasText: "Suggested by farmers" }).first()); await d.wait(1800); await d.unspot();
        await d.nav("Analytics");
        await d.wait(800);
        await d.scroll(560, 2000);
      });
      d.pause();
      await d.click(d.f.locator(".season button", { hasText: "Back to simple mode" })).catch(() => {});
      d.resume();
    } },

  // ------------------------------------------------------------------ 08 Bangla + phone
  { id: "08", title: "Bangla and phones", async run(d) {
      await d.card(chapter(8, "Bangla and phones", "Made for real farmers"), "Chapter eight. FreshNest is made for real farmers, in their own language and on their own phones.", { during: () => swap(d, P.karim) });
      d.kicker = "Language";
      await d.say("With one click, farmers, dealers and transporters can switch the whole interface to Bangla.", async () => {
        await d.click(d.f.locator("header.top .lang-sw button[lang=bn]"));
        // the page reloads in Bangla
        await d.f.locator("header.top .lang-sw button[lang=bn][aria-pressed=true]").waitFor({ timeout: 20000 });
        await d.settle(); await d.wait(1500);
        await d.nav("/farmer/create");
        await d.wait(1800);
      }, { short: true });
      await d.say("And back to English with the same switch.", async () => {
        await d.click(d.f.locator("header.top .lang-sw button:not([lang])"));
        await d.f.locator("header.top .lang-sw button:not([lang])[aria-pressed=true]").waitFor({ timeout: 20000 });
        await d.settle();
        await d.nav("/farmer");
      });
      d.kicker = "Mobile";
      await d.say("The website is fully responsive, so it works on any phone, with a slide-in menu.", async () => {
        await d.cursor(false);
        await d.st(() => window.stage.phone(true));
        await d.wait(1500);
        await d.click(d.f.locator("header.top .menu-btn"));
        await d.wait(900);
        await d.click(d.f.locator("aside.side nav a[href='/farmer/sales']"));
        await d.settle(); await d.wait(600);
        await d.scroll(420, 1600);
      }, { short: true });
      await d.cursor(false);
      await d.st(() => window.stage.phone(false));
      await d.wait(1200);
    } },

  // ------------------------------------------------------------------ 09 outro
  { id: "09", title: "Thank you", async run(d) {
      d.kicker = "FreshNest";
      await d.card(OUTRO, "FreshNest is built with Next.js, an Express API, PostgreSQL and Socket.io. It is tested with Vitest, Postman and Selenium, and it is live at freshnest-bd dot vercel dot app. Thank you for watching.", { short: true, keep: true, wait: 2500 });
    } },
];

/** Change who is logged in while a title card covers the window. */
async function swap(d, user, p) {
  await d.login(user.phone);
  await d.goto(p ?? user.home);
  await d.st(([n, c, l]) => window.stage.who(n, c, l), [user.badge, user.color, user.letter]);
}

// ------------------------------------------------------------------ main
const d = new Director({ fast: DRY });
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
    await d.scene(s.id, s.title, () => s.run(d));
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
