// Takes the screenshots for the FreshNest code guide from the app running on this computer.
// It opens pages and clicks things that only open panels or forms; it never submits a form.
// Run the API on a separate database first (see README.md in this folder), then:
//   node shots.mjs                 all screenshots
//   node shots.mjs farmer-home     only the named ones
// Playwright comes from docs/report/node_modules (installed there for the report).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "../report/node_modules/playwright-core/index.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, "screenshots");
const SITE = process.env.SITE ?? "http://localhost:3000";
const PASSWORD = "freshnest123"; // demo accounts
const ACCOUNTS = { farmer: "01712345678", dealer: "01811000001", transporter: "01911000001", admin: "01700000001" };
const only = process.argv.slice(2);

/** Farmer F2: choose Potato so the live help (shelf life, visibility, safe bidding window) appears. */
async function createForm(page) {
  await page.selectOption("#cat", "Vegetable");
  const v = await page.$eval("#prod", (s) => [...s.options].find((o) => o.text.startsWith("Potato"))?.value);
  await page.selectOption("#prod", v);
  await page.fill("#q", "30");
  await page.fill("#p", "880");
  await page.waitForTimeout(1800);
}

// [file name, account or null, page path or async (api) => path, options]
const SHOTS = [
  ["landing", null, "/"],
  ["login", null, "/login"],
  ["register", null, "/register", { click: /^Dealer/ }],

  ["farmer-home", "farmer", "/farmer"],
  ["farmer-create", "farmer", "/farmer/create", { act: createForm }],
  ["farmer-create-bidding", "farmer", "/farmer/create", { act: async (page) => {
    await createForm(page);
    const note = page.getByText(/^Safe window/).first();
    await note.waitFor({ timeout: 15000 });
    await page.waitForTimeout(1500); // the form grows when the live suggestion arrives
    await note.evaluate((el) => el.scrollIntoView({ block: "center" }));
  } }],
  ["farmer-sales-bids", "farmer", async (api) => {
    const { listings } = await api("/api/listings/mine");
    const l = listings.find((x) => x.status === "OPEN" && x.mode === "BID" && x.bidding?.count > 0) ?? listings.find((x) => x.mode === "BID");
    return `/farmer/sales?l=${l.id}`;
  }, { scrollTo: { text: /^Bids/ }, offset: 330 }],
  ["farmer-sales-offers", "farmer", async (api) => {
    const { listings } = await api("/api/listings/mine");
    const l = listings.find((x) => x.status === "OPEN" && x.mode === "OWN" && x.offers.some((o) => o.status === "PENDING")) ?? listings.find((x) => x.mode === "OWN");
    return `/farmer/sales?l=${l.id}`;
  }, { scrollTo: { role: "button", name: /^Accept$/ }, offset: 330 }],
  ["farmer-deal-pickup", "farmer", async (api) => {
    const { deals } = await api("/api/deals");
    const d = deals.find((x) => x.status === "TRANSPORT_CONFIRMED") ?? deals[0];
    return `/farmer/sales?l=${d.listing.id}`;
  }, { scrollTo: { text: /pickup code/i }, offset: 300 }],
  ["farmer-bell", "farmer", "/farmer", { clickSel: "button.bell" }],
  ["farmer-profile", "farmer", "/farmer/profile"],
  ["farmer-bangla", "farmer", "/farmer", { bangla: true }],

  ["dealer-home", "dealer", "/dealer"],
  ["dealer-market-bid", "dealer", async (api) => {
    const { listings } = await api("/api/market");
    const l = listings.find((x) => x.mode === "BID" && x.bidding?.count > 0 && !x.emergency) ?? listings.find((x) => x.mode === "BID");
    return `/dealer/market?l=${l.id}`;
  }],
  ["dealer-market-own", "dealer", async (api) => {
    const { listings } = await api("/api/market");
    const l = listings.find((x) => x.mode === "OWN");
    return `/dealer/market?l=${l.id}`;
  }, { scrollTo: { css: "#oq" }, offset: 360 }],
  ["dealer-transport-offers", "dealer", "/dealer/purchases", { scrollTo: { role: "button", name: /^Choose/ }, offset: 430 }],
  ["dealer-counter", "dealer", "/dealer/purchases", { scrollTo: { role: "button", name: /^Choose/ }, offset: 430, then: { role: "button", name: /^Counter$/ } }],
  ["dealer-delivery-code", "dealer", "/dealer/purchases", { scrollTo: { text: /delivery code/i }, offset: 300 }],

  ["transporter-home", "transporter", "/transporter"],
  ["transporter-deals", "transporter", async (api) => {
    const board = await api("/api/transport/deals?");
    const d = (board.deals ?? []).find((x) => !x.transport.offers.some((o) => o.mine)) ?? (board.deals ?? [])[0];
    return d ? `/transporter/deals?d=${d.id}` : "/transporter/deals";
  }, { scrollTo: { text: /Send a transport offer|Your offer/ }, offset: 260 }],
  ["transporter-trips", "transporter", "/transporter/trips", { click: /^Offers/ }],
  ["transporter-trips-confirmed", "transporter", "/transporter/trips", { click: /^Confirmed/ }],
  ["transporter-trips-road", "transporter", "/transporter/trips", { click: /^On the road/ }],
  ["transporter-failure-form", "transporter", "/transporter/trips", { click: /^On the road/, then: { role: "button", name: /^Report delivery failure/ } }],
  ["transporter-vehicles", "transporter", "/transporter/vehicles"],

  ["admin-overview", "admin", "/admin"],
  ["admin-verification", "admin", "/admin/verification"],
  ["admin-failures", "admin", "/admin/failures"],
  ["admin-cases", "admin", "/admin/cases?tab=reports"],
  ["admin-users", "admin", "/admin/users"],
  ["admin-business", "admin", "/admin/business"],
  ["admin-products", "admin", "/admin/products"],
  ["admin-team", "admin", "/admin/team"],

  ["phone-farmer", "farmer", "/farmer", { phone: true }],
  ["phone-menu", "farmer", "/farmer", { phone: true, clickSel: "button.menu-btn" }],
];

const DESKTOP = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.25 };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const JPEG = { type: "jpeg", quality: 82 };
// hides the small Next.js development badge so the pictures look like the live site
const HIDE_DEV = () => {
  const add = () => { const s = document.createElement("style"); s.textContent = "nextjs-portal{display:none!important}"; document.head.appendChild(s); };
  if (document.head) add(); else document.addEventListener("DOMContentLoaded", add);
};

/** Scrolls so that the target sits near the top of the screen (offset = room left above it). */
async function scrollTo(page, target, offset = 100) {
  const loc = target.css ? page.locator(target.css).first()
    : target.role ? page.getByRole(target.role, { name: target.name }).first()
    : page.getByText(target.text).first();
  await loc.waitFor({ timeout: 15000 });
  await loc.evaluate((el, off) => {
    el.scrollIntoView({ block: "start" });
    let p = el.parentElement;
    while (p && !(p.scrollHeight > p.clientHeight && /(auto|scroll)/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
    (p ?? window).scrollBy(0, -off);
  }, offset);
}

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const contexts = new Map();
async function contextFor(account, phone, bangla) {
  const key = `${account ?? "public"}:${phone ? "phone" : "desktop"}:${bangla ? "bn" : "en"}`;
  if (contexts.has(key)) return contexts.get(key);
  const ctx = await browser.newContext({ ...(phone ? PHONE : DESKTOP), colorScheme: "light", reducedMotion: "reduce", locale: "en-GB", timezoneId: "Asia/Dhaka" });
  await ctx.addInitScript(HIDE_DEV);
  if (bangla) {
    // Bangla view without changing the account: the browser choice is Bangla, and the /me answer says so too
    await ctx.addInitScript(() => { try { localStorage.setItem("fn-lang", "bn"); localStorage.removeItem("fn-lang-pending"); } catch { /* ignore */ } });
    await ctx.route("**/api/auth/me", async (route) => {
      const r = await route.fetch();
      const j = await r.json();
      if (j.user) j.user.language = "bn";
      await route.fulfill({ response: r, json: j });
    });
  }
  if (account) {
    const r = await ctx.request.post(SITE + "/api/auth/login", { data: { phone: ACCOUNTS[account], password: PASSWORD } });
    if (!r.ok()) throw new Error(`login failed for ${account}: ${r.status()}`);
  }
  const api = async (p) => (await ctx.request.get(SITE + p)).json();
  contexts.set(key, { ctx, api });
  return contexts.get(key);
}

try {
  for (const [name, account, target, opts = {}] of SHOTS) {
    if (only.length && !only.includes(name)) continue;
    try {
      const { ctx, api } = await contextFor(account, opts.phone, opts.bangla);
      const url = SITE + (typeof target === "function" ? await target(api) : target);
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
      await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(1200);
      if (opts.act) await opts.act(page);
      if (opts.click) await page.getByRole("button", { name: opts.click }).or(page.getByRole("tab", { name: opts.click })).first().click();
      if (opts.clickSel) await page.locator(opts.clickSel).first().click();
      if (opts.scrollTo) await scrollTo(page, opts.scrollTo, opts.offset);
      if (opts.then) { await page.waitForTimeout(600); await page.getByRole(opts.then.role, { name: opts.then.name }).first().click(); }
      await page.waitForTimeout(opts.bangla ? 2500 : 1500);
      await page.screenshot({ path: path.join(OUT, name + ".jpg"), ...JPEG });
      console.log("saved", name + ".jpg", "←", url.replace(SITE, ""));
      await page.close();
    } catch (e) {
      console.log("FAILED", name, e.message.split("\n")[0]);
    }
  }
} finally {
  await browser.close();
}
