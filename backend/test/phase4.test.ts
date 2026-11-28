// Phase 4 rule tests (delivery failure → admin → emergency sale) against the running API.
import { describe, test, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "../src/lib/db.js";

const API = `http://localhost:${process.env.TEST_PORT ?? 4100}/api`;
const H = 3600_000, D = 24 * H;
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

async function session(phone: string) {
  let cookie = "";
  const call = async (path: string, body?: unknown, method?: string) => {
    const isForm = body instanceof FormData;
    const r = await fetch(API + path, { method: method ?? (body ? "POST" : "GET"), headers: { ...(isForm ? {} : { "content-type": "application/json" }), cookie }, body: isForm ? body : body ? JSON.stringify(body) : undefined });
    const set = r.headers.get("set-cookie"); if (set) cookie = set.split(";")[0];
    return { status: r.status, data: (await r.json().catch(() => ({}))) as any };
  };
  expect((await call("/auth/login", { phone, password: "freshnest123" })).status).toBe(200);
  return Object.assign(call, { cookie: () => cookie });
}
const sweep = () => new Promise((r) => setTimeout(r, 6500));

const karim = await session("01712345678"), hasan = await session("01811000001"), joyp = await session("01811000002"), kawran = await session("01811000003");
const driver = await session("01911000001"), tanvir = await session("01700000002"), mitu = await session("01700000003");
const upa = async (n: string) => (await prisma.upazila.findFirstOrThrow({ where: { name: n } })).id;
const created: string[] = [];

/** Karim → Hasan, Bogura Logistics truck, already picked up. */
async function onTheRoad(qty = 1000) {
  const r = await karim("/listings", { productId: (await prisma.product.findUniqueOrThrow({ where: { nameEn: "Tomato" } })).id, category: "Vegetable", quantityKg: qty, pricePerKg: 30, harvestDate: new Date(Date.now() - 6 * H).toISOString(), scope: "DISTRICT", mode: "BID", bidEndsAt: new Date(Date.now() + 13 * H).toISOString(), buyNowPrice: 36 });
  expect(r.status, JSON.stringify(r.data)).toBe(201); created.push(r.data.listing.id);
  await hasan(`/market/${r.data.listing.id}/buy-now`, {});
  const deal = await prisma.deal.findFirstOrThrow({ where: { listingId: r.data.listing.id } });
  const truck = await prisma.vehicle.findUniqueOrThrow({ where: { regNo: "Bogura-Ta 14-1177" } });
  await prisma.transportOffer.create({ data: { dealId: deal.id, transporterId: truck.ownerId, vehicleId: truck.id, price: 3000, pickupAt: new Date(Date.now() - H), deliverBy: new Date(Date.now() + 5 * H), status: "ACCEPTED" } });
  await prisma.deal.update({ where: { id: deal.id }, data: { status: "IN_TRANSIT", pickedUpAt: new Date(), deliveryCode: "5555" } });
  return deal.id;
}
function report(fields: Record<string, unknown>, photo = true) {
  const fd = new FormData();
  fd.append("data", JSON.stringify(fields));
  if (photo) fd.append("photo", new Blob([PNG], { type: "image/png" }), "proof.png");
  return fd;
}

describe("Phase 4 rules", () => {
  let d1: any;
  beforeAll(async () => { d1 = await onTheRoad(); });
  let base: any;
  beforeAll(async () => { base = { upazilaId: await upa("Joypurhat Sadar"), locationNote: "Bogura–Joypurhat road", reason: "BREAKDOWN", condition: "GOOD", usableKg: 950, canMove: true }; });

  test("driver report: photo required, usable ≤ quantity, then FAILURE_REQUESTED", async () => {
    expect((await driver(`/transport/trips/${d1}/failure`, report(base, false))).status).toBe(400);
    expect((await driver(`/transport/trips/${d1}/failure`, report({ ...base, usableKg: 1200 }))).status).toBe(400);
    expect((await driver(`/transport/trips/${d1}/failure`, report(base))).status).toBe(201);
    expect((await prisma.deal.findUniqueOrThrow({ where: { id: d1 } })).status).toBe("FAILURE_REQUESTED");
    expect((await driver(`/transport/trips/${d1}/failure`, report(base))).status).toBe(409);
  });

  test("only admins with the 'deals' permission see the queue", async () => {
    expect((await mitu("/admin/failures")).status).toBe(403);
    expect((await karim("/admin/failures")).status).toBe(403);
    const q = (await tanvir("/admin/failures")).data;
    expect(q.waiting.some((f: any) => f.deal.id === d1)).toBeTruthy();
    expect((await tanvir("/notifications")).data.items.some((n: any) => n.title === "Delivery failure")).toBeTruthy();
  });

  test("photo proof is private to the deal and admins", async () => {
    const f = await prisma.deliveryFailure.findFirstOrThrow({ where: { dealId: d1 } });
    const get = (s: typeof karim) => fetch(API.replace("/api", "") + f.photo!, { headers: { cookie: s.cookie() } }).then((r) => r.status);
    expect(await get(karim)).toBe(200); expect(await get(tanvir)).toBe(200); expect(await get(kawran)).toBe(404);
  });

  test("farmer cannot start an emergency sale before approval", async () => {
    expect((await karim(`/emergency/deal/${d1}/start`, { hours: 3, drop: 25 })).status).toBe(404);
  });

  test("admin rejects with a reason → trip continues; driver can report again", async () => {
    const f = (await tanvir("/admin/failures")).data.waiting.find((x: any) => x.deal.id === d1);
    expect((await tanvir(`/admin/failures/${f.id}/reject`, { reason: "" })).status).toBe(400);
    expect((await tanvir(`/admin/failures/${f.id}/reject`, { reason: "Photo does not show the problem" })).status).toBe(200);
    expect((await prisma.deal.findUniqueOrThrow({ where: { id: d1 } })).status).toBe("IN_TRANSIT");
    expect((await driver(`/transport/trips/${d1}/failure`, report(base))).status).toBe(201);
  });

  test("admin approves → deal FAILED, farmer gets suggested values", async () => {
    const f = (await tanvir("/admin/failures")).data.waiting.find((x: any) => x.deal.id === d1);
    expect((await tanvir(`/admin/failures/${f.id}/approve`, {})).status).toBe(200);
    expect((await tanvir(`/admin/failures/${f.id}/approve`, {})).status).toBe(409);
    expect((await prisma.deal.findUniqueOrThrow({ where: { id: d1 } })).status).toBe("FAILED");
    const e = (await karim(`/emergency/deal/${d1}`)).data;
    expect(e.suggestion.drop > 0 && e.suggestion.hours > 0).toBeTruthy();
    expect((await hasan("/notifications")).data.items.some((n: any) => n.title === "Delivery failed")).toBeTruthy();
    expect(await prisma.adminLog.findFirst({ where: { action: "Approved delivery failure" } })).toBeTruthy();
  });

  let em = "";
  test("emergency sale: tier 1 = only dealers in the stuck upazila", async () => {
    const r = await karim(`/emergency/deal/${d1}/start`, { hours: 3, drop: 25, buyNow: 29 });
    expect(r.status, JSON.stringify(r.data)).toBe(201); em = r.data.listingId; created.push(em);
    const l = (await joyp("/listings/" + em)).data.listing;
    expect(l.emergency.tier).toBe(1); expect(l.pricePerKg).toBe(27); // original ৳36 (Buy Now) − 25%
    expect(l.quantityKg).toBe(950);
    expect((await hasan("/listings/" + em)).status).toBe(404);
    expect((await joyp("/notifications")).data.items.some((n: any) => n.title === "Emergency sale near you")).toBeTruthy();
  });

  test("widening: district, then neighbouring districts (Bogura dealer sees it at tier 3)", async () => {
    expect((await karim(`/emergency/listing/${em}/widen`, {})).status).toBe(200);
    expect((await hasan("/listings/" + em)).status).toBe(404);
    expect((await karim(`/emergency/listing/${em}/widen`, {})).status).toBe(200);
    expect((await hasan("/listings/" + em)).status).toBe(200);
    expect((await karim(`/emergency/listing/${em}/widen`, {})).status).toBe(409);
    expect((await kawran("/listings/" + em)).status).toBe(404);
  });

  test("highest bid wins → EMERGENCY deal; vehicle can move → same truck delivers", async () => {
    const start = (await joyp("/listings/" + em)).data.listing.pricePerKg;
    expect((await joyp(`/market/${em}/bid`, { pricePerKg: start + 1 })).status).toBe(200);
    await prisma.listing.update({ where: { id: em }, data: { bidEndsAt: new Date(Date.now() - 1000) } });
    await sweep();
    const nd = await prisma.deal.findFirstOrThrow({ where: { listingId: em }, include: { transportOffers: true } });
    expect(nd.source).toBe("EMERGENCY"); expect(nd.status).toBe("IN_TRANSIT"); expect(nd.quantityKg).toBe(950);
    expect(nd.transportOffers[0].status).toBe("ACCEPTED");
    expect((await driver(`/transport/trips/${nd.id}/deliver`, { code: nd.deliveryCode! })).status).toBe(200);
    expect((await prisma.deal.findUniqueOrThrow({ where: { id: nd.id } })).status).toBe("COMPLETED");
  });

  test("vehicle cannot move + farmer chose auto → sale starts by itself; Buy Now → local transport + handover code", async () => {
    const d2 = await onTheRoad(600);
    expect((await driver(`/transport/trips/${d2}/failure`, report({ ...base, canMove: false, usableKg: 600, reason: "ACCIDENT" }))).status).toBe(201);
    const f = (await tanvir("/admin/failures")).data.waiting.find((x: any) => x.deal.id === d2);
    expect((await tanvir(`/admin/failures/${f.id}/approve`, {})).status).toBe(200);
    await prisma.deliveryFailure.update({ where: { id: f.id }, data: { decidedAt: new Date(Date.now() - 31 * 60_000) } });
    await sweep();
    const l = await prisma.listing.findFirstOrThrow({ where: { failureId: f.id } }); created.push(l.id);
    expect((await karim("/notifications")).data.items.some((n: any) => n.title === "Emergency sale started automatically")).toBeTruthy();
    expect((await joyp(`/market/${l.id}/buy-now`, {})).status).toBe(200);
    const nd = await prisma.deal.findFirstOrThrow({ where: { listingId: l.id } });
    expect(nd.status).toBe("AWAITING_TRANSPORT"); expect(nd.pickupCode!).toMatch(/^\d{4}$/);
    const trip = (await driver("/transport/trips")).data.trips.find((t: any) => t.id === nd.id);
    expect(trip.handover).toBe(true);
    expect(trip.route.from.upazila).toBe("Joypurhat Sadar");
  });

  test("a failure waiting 30 min alerts admins as urgent", async () => {
    const d3 = await onTheRoad(500);
    expect((await driver(`/transport/trips/${d3}/failure`, report({ ...base, usableKg: 500 }))).status).toBe(201);
    await prisma.deliveryFailure.updateMany({ where: { dealId: d3 }, data: { createdAt: new Date(Date.now() - 31 * 60_000) } });
    await sweep();
    expect((await tanvir("/notifications")).data.items.some((n: any) => n.title.startsWith("URGENT"))).toBeTruthy();
    expect((await tanvir("/admin/failures")).data.waiting.find((x: any) => x.deal.id === d3).escalated).toBeTruthy();
  });

});

afterAll(async () => {
  const deals = await prisma.deal.findMany({ where: { listingId: { in: created } }, select: { id: true } });
  await prisma.deliveryFailure.deleteMany({ where: { dealId: { in: deals.map((d) => d.id) } } });
  await prisma.listing.updateMany({ where: { id: { in: created } }, data: { failureId: null } });
  await prisma.deal.deleteMany({ where: { listingId: { in: created } } });
  await prisma.listing.deleteMany({ where: { id: { in: created } } });
  await prisma.adminLog.deleteMany({ where: { createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } });
  await prisma.notification.deleteMany({ where: { createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } });
  await prisma.$disconnect();
});
