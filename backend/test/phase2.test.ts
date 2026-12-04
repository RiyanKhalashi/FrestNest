// Phase 2 rule tests against the running API (npm run test -w server).
// Uses the demo accounts; creates its own listings and cleans up afterwards.
import { describe, test, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "../src/lib/db.js";

const API = `http://localhost:${process.env.TEST_PORT ?? 4100}/api`;
const PW = "freshnest123";
const day = 86400_000, hour = 3600_000;

async function session(phone: string) {
  let cookie = "";
  const call = async (path: string, body?: unknown, method?: string) => {
    const r = await fetch(API + path, { method: method ?? (body ? "POST" : "GET"), headers: { "content-type": "application/json", cookie }, body: body ? JSON.stringify(body) : undefined });
    const set = r.headers.get("set-cookie"); if (set) cookie = set.split(";")[0];
    return { status: r.status, data: (await r.json()) as any };
  };
  const r = await call("/auth/login", { phone, password: PW });
  expect(r.status, "login " + phone).toBe(200);
  return call;
}

const created: string[] = [];
async function sweep() { await new Promise((r) => setTimeout(r, 6500)); } // jobs run every 5 s

const karim = await session("01712345678");      // farmer, Bogura Sadar
const hasan = await session("01811000001");      // dealer, Bogura Sadar
const joypurhat = await session("01811000002");  // dealer, Joypurhat Sadar (neighbouring district)
const kawran = await session("01811000003");     // dealer, Dhaka (far)
const potato = (await prisma.product.findUniqueOrThrow({ where: { nameEn: "Potato" } })).id;
const tomato = (await prisma.product.findUniqueOrThrow({ where: { nameEn: "Tomato" } })).id;
const joypurhatId = (await prisma.district.findUniqueOrThrow({ where: { name: "Joypurhat" } })).id;

const base = { category: "Vegetable", quantityKg: 1000, pricePerKg: 20, harvestDate: new Date(Date.now() + 3 * day).toISOString() };

describe("Phase 2 rules", () => {
  test("preview suggests nationwide for potato and gives a deadline window", async () => {
    const r = await karim("/listings/preview", { productId: potato, harvestDate: base.harvestDate });
    expect(r.status).toBe(200); expect(r.data.suggestion.scope).toBe("NATION");
    expect(new Date(r.data.window.min) < new Date(r.data.window.latestSafe)).toBeTruthy();
  });

  test("bidding shorter than 12 h is refused", async () => {
    const r = await karim("/listings", { ...base, productId: tomato, scope: "DISTRICT", mode: "BID", bidEndsAt: new Date(Date.now() + 2 * hour).toISOString() });
    expect(r.status).toBe(400); expect(r.data.fields.bidEndsAt).toBeTruthy();
  });

  let bidL = "";
  test("farmer creates a district bidding listing with Buy Now", async () => {
    const r = await karim("/listings", { ...base, productId: tomato, scope: "DISTRICT", targetDistrictIds: [joypurhatId], mode: "BID", bidEndsAt: new Date(Date.now() + 20 * hour).toISOString(), minIncrement: 1, buyNowPrice: 30 });
    expect(r.status, JSON.stringify(r.data)).toBe(201); bidL = r.data.listing.id; created.push(bidL);
    expect(r.data.listing.code).toMatch(/^FN-1\d{3}$/);
  });

  test("visibility: Bogura + targeted Joypurhat see it, Dhaka does not", async () => {
    const ids = async (s: typeof hasan) => (await s("/market")).data.listings.map((l: any) => l.id);
    expect((await ids(hasan)).includes(bidL)).toBeTruthy();
    expect((await ids(joypurhat)).includes(bidL)).toBeTruthy();
    expect(!(await ids(kawran)).includes(bidL)).toBeTruthy();
    expect((await kawran("/listings/" + bidL)).status).toBe(404);
  });

  test("market filter: several farmer districts at once; none chosen shows nothing", async () => {
    const bogura = (await prisma.district.findUniqueOrThrow({ where: { name: "Bogura" } })).id;
    const ids = async (q: string) => (await hasan("/market?" + q)).data.listings.map((l: any) => l.id);
    expect((await ids(`districtIds=${bogura},${joypurhatId}`)).includes(bidL)).toBeTruthy();
    expect((await ids(`districtIds=${joypurhatId}`)).includes(bidL)).toBeFalsy(); // Karim farms in Bogura
    expect(await ids("districtIds=")).toEqual([]);
  });

  test("bid below base price is refused; valid bid accepted", async () => {
    expect((await hasan(`/market/${bidL}/bid`, { pricePerKg: 19 })).status).toBe(400);
    expect((await hasan(`/market/${bidL}/bid`, { pricePerKg: 21 })).status).toBe(200);
  });

  test("next bid must beat highest + increment; leader cannot outbid self", async () => {
    expect((await joypurhat(`/market/${bidL}/bid`, { pricePerKg: 21.5 })).status).toBe(400);
    expect((await hasan(`/market/${bidL}/bid`, { pricePerKg: 25 })).status).toBe(409);
    expect((await joypurhat(`/market/${bidL}/bid`, { pricePerKg: 22 })).status).toBe(200);
  });

  test("dealers see anonymous labels, farmer sees names", async () => {
    const d = (await hasan("/listings/" + bidL)).data.listing;
    expect(d.bids.every((b: any) => b.who.startsWith("Dealer #"))).toBeTruthy();
    const f = (await karim("/listings/" + bidL)).data.listing;
    expect(f.bids.some((b: any) => b.who.includes("Joypurhat Fresh"))).toBeTruthy();
    expect(f.canEdit).toBe(false);
  });

  test("outbid dealer is notified", async () => {
    const n = (await hasan("/notifications")).data.items;
    expect(n.some((x: any) => x.title === "You were outbid")).toBeTruthy();
  });

  test("Buy Now creates an instant deal; a second Buy Now fails", async () => {
    const r = await hasan(`/market/${bidL}/buy-now`, {});
    expect(r.status, JSON.stringify(r.data)).toBe(200); expect(r.data.deal).toMatch(/^FN-/);
    expect((await joypurhat(`/market/${bidL}/buy-now`, {})).status).toBe(409);
    const l = (await karim("/listings/" + bidL)).data.listing;
    expect(l.status).toBe("SOLD"); expect(l.deals[0].source).toBe("BUY_NOW"); expect(l.deals[0].pricePerKg).toBe(30);
  });

  test("two dealers press Buy Now at the same moment → exactly one deal", async () => {
    const r = await karim("/listings", { ...base, productId: tomato, scope: "DISTRICT", targetDistrictIds: [joypurhatId], mode: "BID", bidEndsAt: new Date(Date.now() + 20 * hour).toISOString(), buyNowPrice: 30 });
    const id = r.data.listing.id; created.push(id);
    const [a, b] = await Promise.all([hasan(`/market/${id}/buy-now`, {}), joypurhat(`/market/${id}/buy-now`, {})]);
    expect([a.status, b.status].sort()).toStrictEqual([200, 409]);
    expect(await prisma.deal.count({ where: { listingId: id } })).toBe(1);
  });

  let autoL = "";
  test("bidding end → highest bid wins automatically", async () => {
    const r = await karim("/listings", { ...base, productId: potato, scope: "NATION", mode: "BID", bidEndsAt: new Date(Date.now() + 30 * hour).toISOString() });
    autoL = r.data.listing.id; created.push(autoL);
    expect((await kawran(`/market/${autoL}/bid`, { pricePerKg: 20 })).status).toBe(200);
    expect((await hasan(`/market/${autoL}/bid`, { pricePerKg: 20.5 })).status).toBe(200);
    await prisma.listing.update({ where: { id: autoL }, data: { bidEndsAt: new Date(Date.now() - 1000) } });
    await sweep();
    const l = (await karim("/listings/" + autoL)).data.listing;
    expect(l.status).toBe("SOLD"); expect(l.deals[0].dealer).toBe("Hasan Traders"); expect(l.deals[0].source).toBe("BID");
  });

  let noL = "";
  test("no bids → NO_SALE, relist once as own price", async () => {
    const r = await karim("/listings", { ...base, productId: potato, scope: "DISTRICT", mode: "BID", bidEndsAt: new Date(Date.now() + 13 * hour).toISOString() });
    noL = r.data.listing.id; created.push(noL);
    await prisma.listing.update({ where: { id: noL }, data: { bidEndsAt: new Date(Date.now() - 1000) } });
    await sweep();
    expect((await karim("/listings/" + noL)).data.listing.status).toBe("NO_SALE");
    const re = await karim(`/listings/${noL}/relist`, { mode: "OWN", minResponseHours: 6, pricePerKg: 18 });
    expect(re.status, JSON.stringify(re.data)).toBe(200); expect(re.data.listing.mode).toBe("OWN");
    await prisma.listing.update({ where: { id: noL }, data: { status: "NO_SALE" } });
    expect((await karim(`/listings/${noL}/relist`, { mode: "OWN", minResponseHours: 6 })).status).toBe(409);
    await prisma.listing.update({ where: { id: noL }, data: { status: "OPEN" } });
  });

  let ownL = "";
  test("own-price listing: offer rules (reply time, quantity, one active offer)", async () => {
    const r = await karim("/listings", { ...base, productId: potato, scope: "DISTRICT", targetDistrictIds: [joypurhatId], mode: "OWN", quantityKg: 800, pricePerKg: 22, minResponseHours: 6, minOrderKg: 100 });
    ownL = r.data.listing.id; created.push(ownL);
    expect((await hasan(`/offers/listing/${ownL}`, { quantityKg: 300, pricePerKg: 21, replyHours: 2 })).status).toBe(400); // under farmer's 6 h
    expect((await hasan(`/offers/listing/${ownL}`, { quantityKg: 50, pricePerKg: 21, replyHours: 6 })).status).toBe(400);  // under min order
    expect((await hasan(`/offers/listing/${ownL}`, { quantityKg: 900, pricePerKg: 21, replyHours: 6 })).status).toBe(400); // over quantity
    expect((await hasan(`/offers/listing/${ownL}`, { quantityKg: 500, pricePerKg: 21, replyHours: 6 })).status).toBe(201);
    expect((await hasan(`/offers/listing/${ownL}`, { quantityKg: 100, pricePerKg: 21, replyHours: 6 })).status).toBe(409);
    expect((await joypurhat(`/offers/listing/${ownL}`, { quantityKg: 400, pricePerKg: 21.5, replyHours: 12 })).status).toBe(201);
  });

  test("farmer edit is locked after the first offer", async () => {
    expect((await karim("/listings/" + ownL, { ...base, productId: potato, scope: "DISTRICT", mode: "OWN", minResponseHours: 6 }, "PUT")).status).toBe(409);
  });

  test("accept one offer → deal; conflicting offer auto-cancelled", async () => {
    const offers = (await karim("/listings/" + ownL)).data.listing.offers;
    const h = offers.find((o: any) => o.dealer.name === "Hasan Traders");
    expect((await karim(`/offers/${h.id}/accept`, {})).status).toBe(200);
    const l = (await karim("/listings/" + ownL)).data.listing;
    expect(l.remainingKg).toBe(300);
    expect(l.offers.find((o: any) => o.dealer.name === "Joypurhat Fresh").status).toBe("CANCELLED"); // wanted 400 > 300 left
  });

  test("counter-offer once; dealer accepts counter → deal; listing sold out", async () => {
    expect((await joypurhat(`/offers/listing/${ownL}`, { quantityKg: 300, pricePerKg: 20, replyHours: 6 })).status).toBe(201);
    const o = (await karim("/listings/" + ownL)).data.listing.offers.find((x: any) => x.status === "PENDING");
    expect((await karim(`/offers/${o.id}/counter`, { pricePerKg: 21 })).status).toBe(200);
    expect((await karim(`/offers/${o.id}/counter`, { pricePerKg: 21.5 })).status).toBe(409);
    expect((await joypurhat(`/offers/${o.id}/accept-counter`, {})).status).toBe(200);
    const l = (await karim("/listings/" + ownL)).data.listing;
    expect(l.status).toBe("SOLD"); expect(l.remainingKg).toBe(0);
    expect(l.deals.some((d: any) => d.pricePerKg === 21 && d.quantityKg === 300)).toBeTruthy();
  });

  test("cancel needs a reason; cancelling an own-price deal returns the quantity", async () => {
    const deals = (await joypurhat("/deals")).data.deals.filter((d: any) => d.listing.id === ownL);
    expect((await joypurhat(`/deals/${deals[0].id}/cancel`, { reason: "" })).status).toBe(400);
    expect((await joypurhat(`/deals/${deals[0].id}/cancel`, { reason: "Truck not available this week" })).status).toBe(200);
    const l = (await karim("/listings/" + ownL)).data.listing;
    expect(l.status).toBe("OPEN"); expect(l.remainingKg).toBe(300);
    expect((await karim("/notifications")).data.items.some((n: any) => n.title === "Deal cancelled")).toBeTruthy();
  });

  test("offer expiry", async () => {
    expect((await kawran(`/offers/listing/${noL}`, { quantityKg: 200, pricePerKg: 17, replyHours: 6 })).status).toBe(404); // district listing, Dhaka dealer cannot see
    expect((await hasan(`/offers/listing/${noL}`, { quantityKg: 200, pricePerKg: 17, replyHours: 6 })).status).toBe(201);
    await prisma.offer.updateMany({ where: { listingId: noL, status: "PENDING" }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await sweep();
    expect((await karim("/listings/" + noL)).data.listing.offers[0].status).toBe("EXPIRED");
  });

  test("pending dealer cannot bid", async () => {
    await prisma.user.update({ where: { phone: "01811000002" }, data: { status: "PENDING" } });
    const r = await karim("/listings", { ...base, productId: potato, scope: "NATION", mode: "BID", bidEndsAt: new Date(Date.now() + 30 * hour).toISOString() });
    created.push(r.data.listing.id);
    const b = await joypurhat(`/market/${r.data.listing.id}/bid`, { pricePerKg: 25 });
    await prisma.user.update({ where: { phone: "01811000002" }, data: { status: "ACTIVE" } });
    expect(b.status).toBe(403);
  });

  test("listing unit: stored in kg, shown in mon (listing, errors, notifications)", async () => {
    const r = await karim("/listings", { ...base, productId: potato, quantityKg: 2000, pricePerKg: 22, unit: "MON", scope: "NATION", mode: "OWN", minResponseHours: 2 });
    expect(r.status, JSON.stringify(r.data)).toBe(201); const id = r.data.listing.id; created.push(id);
    const l = (await hasan("/listings/" + id)).data.listing;
    expect(l.unit).toBe("MON"); expect(l.quantityKg).toBe(2000); expect(l.pricePerKg).toBe(22);
    const over = await hasan(`/offers/listing/${id}`, { quantityKg: 2400, pricePerKg: 21, replyHours: 2 });
    expect(over.status).toBe(400); expect(over.data.error).toMatch(/50 mon/);
    expect((await hasan(`/offers/listing/${id}`, { quantityKg: 400, pricePerKg: 21, replyHours: 2 })).status).toBe(201);
    const n = await prisma.notification.findFirst({ where: { user: { phone: "01712345678" }, title: "New offer" }, orderBy: { createdAt: "desc" } });
    expect(n!.body).toMatch(/10 mon of Potato at ৳840\/mon/);
  });

});

afterAll(async () => {
  // clean up everything this test created
  await prisma.deal.deleteMany({ where: { listingId: { in: created } } });
  await prisma.listing.deleteMany({ where: { id: { in: created } } });
  await prisma.notification.deleteMany({ where: { createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } });
  await prisma.$disconnect();
});
