// Selenium end-to-end tests: the real website in Google Chrome (needs `npm run dev`: web on :3000, API on :4000).
// One flow per main task of each role. A screenshot of each step is saved in test/e2e/screenshots/.
// Run: npm run test:e2e -w backend        (add SHOW=1 to watch the browser)
import { describe, test, expect, beforeAll, afterAll, afterEach } from "vitest";
import { Builder, By, until, type WebDriver, type WebElement } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "../../src/lib/db.js";

const WEB = process.env.WEB_URL ?? "http://localhost:3000";
const PW = "freshnest123";
const SHOTS = path.join(import.meta.dirname, "screenshots");
const MARK = "[selenium-test]";
const phones = { farmer: "01712345678", dealer: "01811000001", transporter: "01911000001", admin: "01700000002" };

let driver: WebDriver;
let shot = 0;
let listingId = "", dealId = "", pendingId = "";
let languages: { phone: string; language: string }[] = [];

// ---------------------------------------------------------------- helpers
const $ = (css: string, wait = 10_000) => driver.wait(until.elementLocated(By.css(css)), wait);
const byText = (tag: string, text: string, wait = 10_000) =>
  driver.wait(until.elementLocated(By.xpath(`//${tag}[contains(normalize-space(.), ${JSON.stringify(text)})]`)), wait);
async function visible(css: string) { const e = await $(css); await driver.wait(until.elementIsVisible(e), 10_000); return e; }
async function type(css: string, value: string) { const e = await visible(css); await e.clear(); await e.sendKeys(value); }
/** Choose the first option whose text starts with `text`. */
async function choose(css: string, text: string) {
  const sel = await visible(css);
  await driver.wait(async () => (await sel.findElements(By.xpath(`./option[starts-with(normalize-space(.), ${JSON.stringify(text)})]`))).length > 0, 10_000);
  await (await sel.findElement(By.xpath(`./option[starts-with(normalize-space(.), ${JSON.stringify(text)})]`))).click();
}
/** Tick only these districts in a district dropdown (components/common/DistrictPicker.tsx). */
async function pickDistricts(css: string, names: string[]) {
  await (await visible(css)).click();
  const inPop = (xp: string) => driver.wait(until.elementLocated(By.xpath("//div[contains(@class,'dpick-pop')]" + xp)), 10_000);
  await (await inPop("//button[normalize-space(.)='None']")).click();
  for (const n of names) await (await inPop(`//label[span[normalize-space(.)=${JSON.stringify(n)}]]`)).click();
  await (await inPop("//button[normalize-space(.)='Done']")).click();
}
/** Set a date / datetime input the way React notices it. */
async function setReactValue(el: WebElement, value: string) {
  await driver.executeScript(`
    const [el, v] = arguments;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));`, el, value);
}
async function toast(text: string | RegExp) {
  const t = await visible(".toast");
  await driver.wait(async () => { const s = await t.getText(); return typeof text === "string" ? s.includes(text) : text.test(s); }, 10_000);
  return t.getText();
}
async function screenshot(name: string) {
  shot++;
  fs.writeFileSync(path.join(SHOTS, `${String(shot).padStart(2, "0")}-${name}.png`), await driver.takeScreenshot(), "base64");
}
async function login(phone: string, password = PW) {
  await driver.get(WEB + "/login");
  await driver.manage().deleteAllCookies();
  await driver.executeScript("localStorage.clear()"); // forget the language of the last user
  await driver.navigate().refresh();
  await type("#ph", phone);
  await type("#pw", password);
  await (await visible("form button.au-btn")).click();
}
const urlHas = (part: string) => driver.wait(until.urlContains(part), 15_000);
/** Wait for a check that may run while the page reloads (elements go stale): retry until true. */
const settle = (check: () => Promise<boolean>) => driver.wait(async () => { try { return await check(); } catch { return false; } }, 15_000);
const bnPressed = async () => (await driver.findElement(By.css("header.top .lang-sw button[lang=bn]")).getAttribute("aria-pressed")) === "true";

// ---------------------------------------------------------------- setup
beforeAll(async () => {
  fs.rmSync(SHOTS, { recursive: true, force: true });
  fs.mkdirSync(SHOTS, { recursive: true });
  const opts = new chrome.Options().windowSize({ width: 1440, height: 900 }).addArguments("--lang=en-GB");
  if (!process.env.SHOW) opts.addArguments("--headless=new");
  driver = await new Builder().forBrowser("chrome").setChromeOptions(opts).build();
  // the flows read English labels: switch the demo accounts to English for the run (restored afterwards)
  languages = await prisma.user.findMany({ where: { phone: { in: Object.values(phones) } }, select: { phone: true, language: true } });
  await prisma.user.updateMany({ where: { phone: { in: Object.values(phones) } }, data: { language: "en" } });
  // a dealer waiting for verification, with both documents uploaded
  const bogura = await prisma.district.findUniqueOrThrow({ where: { name: "Bogura" }, include: { upazilas: { take: 1 } } });
  const u = await prisma.user.create({ data: {
    role: "DEALER", status: "PENDING", name: "Selenium Test Dealer", phone: "0186" + String(Date.now()).slice(-7), passwordHash: "x",
    businessName: "Selenium Traders", districtId: bogura.id, upazilaId: bogura.upazilas[0].id,
    docs: { create: [{ kind: "NID", file: "/api/files/ids/" + "a".repeat(24) + ".png" }, { kind: "TRADE_LICENSE", file: "/api/files/ids/" + "b".repeat(24) + ".png" }] },
  } });
  pendingId = u.id;
}, 60_000);

afterAll(async () => {
  await driver?.quit();
  const ls = await prisma.listing.findMany({ where: { description: MARK }, select: { id: true } });
  const ids = ls.map((l) => l.id);
  const deals = await prisma.deal.findMany({ where: { listingId: { in: ids } }, select: { id: true } });
  const dealIds = deals.map((d) => d.id);
  await prisma.transportOffer.deleteMany({ where: { dealId: { in: dealIds } } });
  await prisma.deal.deleteMany({ where: { id: { in: dealIds } } });
  await prisma.listing.deleteMany({ where: { id: { in: ids } } });
  const keys = [...ids, ...dealIds, ...(pendingId ? [pendingId] : [])];
  if (keys.length) await prisma.notification.deleteMany({ where: { OR: keys.map((k) => ({ link: { contains: k } })) } });
  if (pendingId) {
    await prisma.caseLock.deleteMany({ where: { key: { contains: pendingId } } });
    await prisma.adminLog.deleteMany({ where: { targetUserId: pendingId } });
    await prisma.notification.deleteMany({ where: { userId: pendingId } });
    await prisma.user.delete({ where: { id: pendingId } }).catch(() => {});
  }
  for (const u of languages) await prisma.user.update({ where: { phone: u.phone }, data: { language: u.language } });
  await prisma.$disconnect();
}, 60_000);

// ---------------------------------------------------------------- flows
describe("Selenium: main user flows in Chrome", () => {
  afterEach(async (ctx) => { if (ctx.task.result?.state === "fail") await screenshot("FAILED-" + ctx.task.name.slice(0, 2).replace(/\W/g, "")).catch(() => {}); });

  test("1. login: wrong password shows an error; each role lands on its own dashboard", async () => {
    await login(phones.farmer, "wrong-password");
    expect(await (await visible(".note.bad")).getText()).toMatch(/Wrong phone number or password/);
    await screenshot("login-wrong-password");
    for (const [role, phone, home] of [["farmer", phones.farmer, "/farmer"], ["dealer", phones.dealer, "/dealer"], ["transporter", phones.transporter, "/transporter"], ["admin", phones.admin, "/admin"]]) {
      await login(phone);
      await urlHas(home);
      await visible("header.top");
      await screenshot(`login-${role}-dashboard`);
    }
  });

  test("2. farmer creates a bidding listing", async () => {
    await login(phones.farmer); await urlHas("/farmer");
    await driver.get(WEB + "/farmer/create");
    await choose("#cat", "Vegetable");
    await choose("#prod", "Tomato");
    await type("#q", "1000");
    await type("#p", "20");
    const harvest = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
    await setReactValue(await visible("#h"), harvest);
    await type("#d", MARK);
    if (!(await (await $("#m-bid")).isSelected())) await (await visible("label[for=m-bid]")).click(); // the radio itself is hidden behind its card
    await type("#bn", "30");
    await byText("div", "Safe window"); // the suggestion has loaded and filled the bidding end
    await screenshot("farmer-listing-form");
    const publish = await byText("button", "Publish listing");
    await driver.wait(until.elementIsEnabled(publish), 10_000);
    await publish.click();
    await urlHas("/farmer/sales?l=");
    listingId = new URL(await driver.getCurrentUrl()).searchParams.get("l")!;
    await screenshot("farmer-listing-published");
    const l = await prisma.listing.findUniqueOrThrow({ where: { id: listingId }, include: { product: true } });
    expect(l).toMatchObject({ status: "OPEN", mode: "BID", quantityKg: 1000, description: MARK });
    expect(l.product?.nameEn).toBe("Tomato");
  });

  test("3. dealer filters the Market and places a bid", async () => {
    await login(phones.dealer); await urlHas("/dealer");
    await driver.get(WEB + "/dealer/market");
    await choose("#fp", "Tomato");
    await pickDistricts("#fd", ["Bogura"]);
    const item = await driver.wait(until.elementLocated(By.xpath(`//button[contains(@class,'item')][contains(., 'Karim')][contains(., 'Tomato')]`)), 10_000);
    await screenshot("dealer-market-filtered");
    await driver.get(WEB + "/dealer/market?l=" + listingId);
    await type("#bp", "21");
    await (await byText("button", "Place bid")).click();
    await toast("Bid placed");
    await screenshot("dealer-bid-placed");
    expect(item).toBeTruthy();
    const bid = await prisma.bid.findFirstOrThrow({ where: { listingId }, include: { dealer: true } });
    expect(bid.dealer.phone).toBe(phones.dealer);
    expect(Number(bid.pricePerKg)).toBe(21);
  });

  test("4. dealer uses Buy Now → a deal is created", async () => {
    await (await byText("button", "Buy Now at")).click();
    await (await byText("button", "Confirm Buy Now")).click();
    const t = await toast(/Deal FN-\d+ created/);
    await screenshot("dealer-buy-now-deal");
    const deal = await prisma.deal.findFirstOrThrow({ where: { listingId } });
    dealId = deal.id;
    expect(t).toContain("FN-" + deal.code);
    expect(deal.status).toBe("AWAITING_TRANSPORT");
    expect((await prisma.listing.findUniqueOrThrow({ where: { id: listingId } })).status).not.toBe("OPEN");
  });

  test("5. transport provider sees the request and sends an offer", async () => {
    await login(phones.transporter); await urlHas("/transporter");
    await driver.get(WEB + "/transporter/deals?d=" + dealId);
    await visible("#ov");
    await type("#op", "3000");
    await screenshot("transporter-offer-form");
    await (await byText("button", "Send offer")).click();
    await toast(/offer/i);
    await screenshot("transporter-offer-sent");
    const offer = await prisma.transportOffer.findFirstOrThrow({ where: { dealId } });
    expect(Number(offer.price)).toBe(3000);
    expect(offer.status).toBe("PENDING");
  });

  test("6. admin verifies a pending dealer", async () => {
    await login(phones.admin); await urlHas("/admin");
    await driver.get(WEB + "/admin/verification");
    await (await byText("button", "Selenium Traders")).click();
    await byText("div", "Selenium Test Dealer");
    await screenshot("admin-verification");
    const approve = await byText("button", "Approve");
    await driver.wait(until.elementIsEnabled(approve), 10_000);
    await approve.click();
    await toast("Approved");
    await screenshot("admin-approved");
    expect((await prisma.user.findUniqueOrThrow({ where: { id: pendingId } })).status).toBe("ACTIVE");
  });

  test("7. English ↔ বাংলা switch", async () => {
    await login(phones.farmer); await urlHas("/farmer");
    await settle(async () => { await driver.findElement(By.css("header.top .lang-sw button[lang=bn]")).click(); return true; });
    await settle(bnPressed);
    await settle(async () => /[\u0980-\u09FF]/.test(await driver.findElement(By.css("main h1, main h2")).getText()));
    await screenshot("language-bangla");
    expect((await prisma.user.findUniqueOrThrow({ where: { phone: phones.farmer } })).language).toBe("bn");
    await settle(async () => { await driver.findElement(By.css("header.top .lang-sw button:not([lang=bn])")).click(); return true; });
    await settle(async () => !(await bnPressed()) && !/[\u0980-\u09FF]/.test(await driver.findElement(By.css("main h1, main h2")).getText()));
    await screenshot("language-english");
  });

  test("8. phone width (375 px): the side menu slides in from the menu button", async () => {
    await driver.sendDevToolsCommand("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
    await driver.navigate().refresh();
    const btn = await visible("button.menu-btn");
    expect(await btn.getAttribute("aria-expanded")).toBe("false");
    const side = await $("#side-nav");
    const hidden = (await side.getRect()).x + (await side.getRect()).width;
    expect(hidden).toBeLessThanOrEqual(1); // off-screen to the left
    await screenshot("phone-menu-closed");
    await btn.click();
    await driver.wait(async () => (await side.getRect()).x >= 0, 5_000);
    expect(await btn.getAttribute("aria-expanded")).toBe("true");
    await driver.sleep(400); // let the slide animation finish for the screenshot
    await screenshot("phone-menu-open");
    await driver.sendDevToolsCommand("Emulation.clearDeviceMetricsOverride", {});
  });
});
