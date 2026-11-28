// Phase 5 rule tests (admin office) against the running API.
import { describe, test, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "../src/lib/db.js";

const API = `http://localhost:${process.env.TEST_PORT ?? 4100}/api`;
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
async function session(phone: string, password = "freshnest123") {
  let cookie = "";
  const call = async (path: string, body?: unknown, method?: string) => {
    const isForm = body instanceof FormData;
    const r = await fetch(API + path, { method: method ?? (body ? "POST" : "GET"), headers: { ...(isForm ? {} : { "content-type": "application/json" }), cookie }, body: isForm ? body : body ? JSON.stringify(body) : undefined });
    const set = r.headers.get("set-cookie"); if (set) cookie = set.split(";")[0];
    return { status: r.status, data: (await r.json().catch(() => ({}))) as any };
  };
  const l = await call("/auth/login", { phone, password });
  return Object.assign(call, { ok: l.status === 200 });
}
const doc = (kind: string) => { const fd = new FormData(); fd.append("kind", kind); fd.append("file", new Blob([PNG], { type: "image/png" }), "id.png"); return fd; };

const nusrat = await session("01700000001"), tanvir = await session("01700000002"), mitu = await session("01700000003");
const karim = await session("01712345678"), hasan = await session("01811000001"), joyp = await session("01811000002");
const phone = "0187" + String(Date.now()).slice(-7);
const cleanupUsers: string[] = [];
const created: string[] = [];

describe("Phase 5 rules", () => {
  let newDealer = "";
  test("verification: new dealer uploads NID + trade licence → appears in A2; re-upload → pending again → approve", async () => {
    const anon = await session("00000000000", "x");
    const reg = await anon("/auth/register", { role: "DEALER", name: "New Dealer", phone, password: "password123", upazilaId: (await prisma.upazila.findFirstOrThrow({ where: { name: "Sherpur" } })).id, businessName: "Sherpur Traders" });
    expect(reg.status).toBe(201); newDealer = reg.data.user.id; cleanupUsers.push(newDealer);
    const nd = await session(phone, "password123");
    expect((await nd("/profile/docs", doc("DRIVING_LICENSE"))).status).toBe(400); // not for dealers
    expect((await nd("/profile/docs", doc("NID"))).status).toBe(201);
    expect((await nd("/profile/docs", doc("TRADE_LICENSE"))).data.complete).toBe(true);
    expect((await mitu("/admin/verification")).status).toBe(403);
    const q = (await tanvir("/admin/verification")).data.users.find((u: any) => u.id === newDealer);
    expect(q.complete).toBe(true);
    expect((await tanvir(`/admin/verification/user/${newDealer}`, { action: "reupload" })).status).toBe(400); // reason needed
    expect((await tanvir(`/admin/verification/user/${newDealer}`, { action: "reupload", reason: "Blurry photo" })).status).toBe(200);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: newDealer } })).status).toBe("REUPLOAD");
    await nd("/profile/docs", doc("NID"));
    expect((await prisma.user.findUniqueOrThrow({ where: { id: newDealer } })).status).toBe("PENDING");
    expect((await tanvir(`/admin/verification/user/${newDealer}`, { action: "approve" })).status).toBe(200);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: newDealer } })).status).toBe("ACTIVE");
  });

  test("ID documents are private (owner + admins)", async () => {
    const d = await prisma.verificationDoc.findFirstOrThrow({ where: { userId: newDealer } });
    const get = async (ph: string, pw = "freshnest123") => {
      const r = await fetch(API + "/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone: ph, password: pw }) });
      return (await fetch(API.replace("/api", "") + d.file, { headers: { cookie: r.headers.get("set-cookie")!.split(";")[0] } })).status;
    };
    expect(await get(phone, "password123")).toBe(200); // owner
    expect(await get("01700000002")).toBe(200);         // admin
    expect(await get("01712345678")).toBe(404);         // anyone else
  });

  test("case lock: a second admin is blocked while the first works; Super Admin can unlock", async () => {
    const v = await prisma.vehicle.create({ data: { ownerId: (await prisma.user.findUniqueOrThrow({ where: { phone: "01911000002" } })).id, type: "PICKUP", regNo: "TEST-" + Date.now(), capacityKg: 800, facility: "NORMAL" } });
    created.push(v.id);
    expect((await tanvir(`/admin/locks/vehicle:${v.id}/take`, {})).status).toBe(200);
    const blocked = await nusrat(`/admin/verification/vehicle/${v.id}`, { action: "approve" });
    expect(blocked.status).toBe(423); expect(blocked.data.error).toMatch(/Being handled by Tanvir/);
    expect((await mitu(`/admin/locks/vehicle:${v.id}/release`, {})).status).toBe(403);
    expect((await nusrat(`/admin/locks/vehicle:${v.id}/release`, {})).status).toBe(200);
    expect((await nusrat(`/admin/verification/vehicle/${v.id}`, { action: "approve" })).status).toBe(200);
  });

  let reportId = "";
  test("reports: only people who traded together; admin warns with a written reason", async () => {
    const deal = await prisma.deal.findFirstOrThrow({ where: { farmerId: (await prisma.user.findUniqueOrThrow({ where: { phone: "01712345678" } })).id, dealerId: (await prisma.user.findUniqueOrThrow({ where: { phone: "01811000002" } })).id } });
    expect((await karim("/reports", { dealId: deal.id, againstId: (await prisma.user.findUniqueOrThrow({ where: { phone: "01811000001" } })).id, kind: "RUDE", details: "Hasan was not even in this deal" })).status).toBe(404);
    const r = await karim("/reports", { dealId: deal.id, againstId: deal.dealerId, kind: "PRICE_CHANGED", details: "Asked for a lower price after the deal was made." });
    expect(r.status).toBe(201);
    expect((await karim("/reports", { dealId: deal.id, againstId: deal.dealerId, kind: "PRICE_CHANGED", details: "Again the same complaint here." })).status).toBe(409);
    expect((await tanvir("/admin/cases")).data.reports.length).toBe(0); // no REPORTS permission
    reportId = (await mitu("/admin/cases")).data.reports.find((x: any) => x.against.id === deal.dealerId && x.status === "OPEN").id;
    expect((await mitu(`/admin/cases/report/${reportId}`, { action: "warn" })).status).toBe(400);
    expect((await mitu(`/admin/cases/report/${reportId}`, { action: "warn", reason: "Do not change the price after a deal" })).status).toBe(200);
    const h = (await mitu(`/admin/users/${deal.dealerId}/history`)).data;
    expect(h.warnings >= 1).toBeTruthy();
  });

  test("review report → admin hides the review; it disappears from the profile", async () => {
    const rv = await prisma.review.findFirstOrThrow({ where: { to: { phone: "01712345678" } } });
    expect((await karim("/reports", { reviewId: rv.id, kind: "FAKE_REVIEW", details: "This review is about a different lot." })).status).toBe(201);
    const x = (await mitu("/admin/cases")).data.reports.find((r: any) => r.review?.id === rv.id && r.status === "OPEN");
    expect((await mitu(`/admin/cases/report/${x.id}`, { action: "hide", reason: "Review does not match the deal" })).status).toBe(200);
    expect(!(await karim("/profile/reviews")).data.reviews.some((r: any) => r.id === rv.id)).toBeTruthy();
    await prisma.review.update({ where: { id: rv.id }, data: { hidden: false } });
  });

  test("suspend 7 days blocks new bids; ban needs the Super Admin to lift", async () => {
    const id = (await prisma.user.findUniqueOrThrow({ where: { phone: "01811000002" } })).id;
    expect((await mitu(`/admin/users/${id}/suspend`, { days: 7, reason: "Three reports in a month" })).status).toBe(200);
    // its own open nationwide bidding listing, so the test does not depend on the age of the demo data
    const l = await karim("/listings", { productId: (await prisma.product.findUniqueOrThrow({ where: { nameEn: "Potato" } })).id, category: "Vegetable", quantityKg: 1000, pricePerKg: 20, harvestDate: new Date(Date.now() + 3 * 86400_000).toISOString(), scope: "NATION", mode: "BID", bidEndsAt: new Date(Date.now() + 30 * 3600_000).toISOString() });
    expect(l.status, JSON.stringify(l.data)).toBe(201); created.push(l.data.listing.id);
    expect((await joyp(`/market/${l.data.listing.id}/bid`, { pricePerKg: 99 })).status).toBe(403);
    expect((await mitu(`/admin/users/${id}/lift`, {})).status).toBe(200);
    expect((await mitu(`/admin/users/${id}/suspend`, { days: 0, reason: "Fraud confirmed by police" })).status).toBe(200);
    expect((await joyp("/auth/me")).status).toBe(403); // banned accounts are blocked
    expect((await mitu(`/admin/users/${id}/lift`, {})).status).toBe(403);
    expect((await nusrat(`/admin/users/${id}/lift`, {})).status).toBe(200);
  });

  test("cancel request (transport booked) → admin approves → deal cancelled, produce back on sale", async () => {
    // own deal: Karim → Hasan, truck booked
    const k = await prisma.user.findUniqueOrThrow({ where: { phone: "01712345678" } }), h = await prisma.user.findUniqueOrThrow({ where: { phone: "01811000001" } });
    const l = await prisma.listing.create({ data: { farmerId: k.id, productId: (await prisma.product.findUniqueOrThrow({ where: { nameEn: "Potato" } })).id, category: "Vegetable", quantityKg: 700, remainingKg: 0, pricePerKg: 20, harvestDate: new Date(), upazilaId: k.upazilaId!, scope: "DISTRICT", mode: "OWN", minResponseHours: 6, status: "SOLD" } });
    created.push(l.id);
    const d = await prisma.deal.create({ data: { listingId: l.id, farmerId: k.id, dealerId: h.id, quantityKg: 700, pricePerKg: 20, source: "OFFER", status: "TRANSPORT_CONFIRMED", pickupCode: "1111", deliveryCode: "2222" } });
    const truck = await prisma.vehicle.findUniqueOrThrow({ where: { regNo: "Bogura-Ta 14-0932" } });
    await prisma.transportOffer.create({ data: { dealId: d.id, transporterId: truck.ownerId, vehicleId: truck.id, price: 2000, pickupAt: new Date(Date.now() + 40 * 3600_000), deliverBy: new Date(Date.now() + 44 * 3600_000), status: "ACCEPTED" } });
    const s = hasan;
    expect((await s(`/deals/${d.id}/cancel`, { reason: "Our shop is closed for repairs" })).data.requested).toBe(true);
    const c = (await tanvir("/admin/cases")).data.cancel.find((x: any) => x.deal.id === d.id && x.status === "PENDING");
    expect((await tanvir(`/admin/cases/cancel/${c.id}`, { action: "approve", note: "Agreed; the farmer can relist" })).status).toBe(200);
    expect((await prisma.deal.findUniqueOrThrow({ where: { id: d.id } })).status).toBe("CANCELLED");
    expect((await prisma.transportOffer.findFirstOrThrow({ where: { dealId: d.id } })).status).toBe("CANCELLED");
  });

  test("code reset after 5 wrong tries", async () => {
    const d = await prisma.deal.findFirstOrThrow({ where: { listingId: { in: created } } });
    await prisma.deal.update({ where: { id: d.id }, data: { status: "IN_TRANSIT" } });
    await prisma.deal.update({ where: { id: d.id }, data: { codeAttempts: 5 } });
    expect((await tanvir("/admin/cases")).data.codes.some((x: any) => x.id === d.id)).toBeTruthy();
    expect((await tanvir(`/admin/cases/codes/${d.id}/reset`, {})).status).toBe(200);
    expect((await prisma.deal.findUniqueOrThrow({ where: { id: d.id } })).codeAttempts).toBe(0);
  });

  test("products + suggestions + season calendar (Super Admin only)", async () => {
    expect((await tanvir("/admin/products")).status).toBe(403);
    const before = (await nusrat("/admin/products")).data;
    expect((await nusrat("/admin/products", { nameEn: "Potato", nameBn: "আলু", category: "Vegetable", shelfLifeDays: 60, storage: "NORMAL" })).status).toBe(409);
    expect((await nusrat("/admin/seasons", { winter: [11, 12, 1], summer: [3, 4, 5], monsoon: [6, 7, 8, 9, 10] }, "PUT")).status).toBe(400); // Feb missing
    expect((await nusrat("/admin/seasons", before.seasons.reduce((o: any, s: any) => ({ ...o, [s.key]: s.monthsList }), {}), "PUT")).status).toBe(200);
  });

  test("announcements: reach by audience; sponsored only to opted-in farmers", async () => {
    await prisma.user.update({ where: { phone: "01712345678" }, data: { partnerOffers: true } });
    const all = (await mitu("/admin/announcements/reach?audience=role:FARMER")).data.reach;
    const sp = (await mitu("/admin/announcements/reach?audience=role:FARMER&sponsored=1")).data.reach;
    expect(all >= 3 && sp >= 1 && sp < all).toBeTruthy();
    const r = await mitu("/admin/announcements", { title: "Tomato seed 15% off", body: "Before 30 November at partner shops.", audience: "role:FARMER", sponsor: "GreenSeed Bangladesh" });
    expect(r.status).toBe(201); expect(r.data.reach).toBe(sp);
    expect((await karim("/notifications")).data.items.some((n: any) => n.title.startsWith("Sponsored · GreenSeed"))).toBeTruthy();
    expect((await tanvir("/admin/announcements")).status).toBe(403);
    await prisma.user.update({ where: { phone: "01712345678" }, data: { partnerOffers: false } });
  });

  test("team: Super Admin adds an admin with permissions; settings; activity log", async () => {
    expect((await tanvir("/admin/team")).status).toBe(403);
    const ph = "0176" + String(Date.now()).slice(-7);
    expect((await nusrat("/admin/team", { name: "Test Admin", phone: ph, password: "password123", permissions: ["ANALYTICS"] })).status).toBe(201);
    const a = await prisma.user.findUniqueOrThrow({ where: { phone: ph } }); cleanupUsers.push(a.id);
    expect((await nusrat(`/admin/team/${a.id}`, { permissions: ["ANALYTICS", "ANNOUNCE"] }, "PUT")).status).toBe(200);
    expect((await nusrat("/admin/settings", { smallPickupMaxKg: 300 }, "PUT")).status).toBe(200);
    expect((await nusrat("/admin/settings", { smallPickupMaxKg: -5 }, "PUT")).status).toBe(400);
    expect((await nusrat(`/admin/team/${a.id}`, undefined, "DELETE")).status).toBe(200);
    const log = (await nusrat("/admin/log")).data.items.map((l: any) => l.action);
    expect(log.includes("Added admin") && log.includes("Removed admin") && log.includes("Warned user")).toBeTruthy();
  });

  test("overview counts + automatic alerts", async () => {
    const o = (await tanvir("/admin/overview")).data;
    expect("verifyUsers" in o.counts && Array.isArray(o.alerts) && o.admins.length >= 3).toBeTruthy();
  });

});

afterAll(async () => {
  await prisma.vehicle.deleteMany({ where: { id: { in: created } } });
  await prisma.deal.deleteMany({ where: { listingId: { in: created } } });
  await prisma.listing.deleteMany({ where: { id: { in: created } } });
  await prisma.report.deleteMany({ where: { createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } });
  await prisma.announcement.deleteMany({ where: { createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } });
  await prisma.adminLog.deleteMany({ where: { createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } });
  await prisma.notification.deleteMany({ where: { createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } });
  await prisma.caseLock.deleteMany({});
  await prisma.user.deleteMany({ where: { id: { in: cleanupUsers } } });
  // if the suspension test stopped half-way, the demo dealer would stay suspended
  await prisma.user.update({ where: { phone: "01811000002" }, data: { status: "ACTIVE", suspendedUntil: null, statusReason: null } });
  await prisma.$disconnect();
});
