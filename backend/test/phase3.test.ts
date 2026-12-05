// Phase 3 rule tests (transport, codes, cancel requests, reviews) against the running API.
import { describe, test, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "../src/lib/db.js";
import { outbox } from "../src/services/sms.js";

const API = `http://localhost:${process.env.TEST_PORT ?? 4100}/api`;
const H = 3600_000, D = 24 * H;
/** The newest SMS to this phone that contains the text (deal SMS are sent in the background, so wait a moment). */
async function sms(phone: string, has: string) {
  for (let i = 0; i < 20; i++) {
    const m = outbox.filter((x) => x.to === phone && x.text.includes(has)).at(-1);
    if (m) return m.text;
    await new Promise((r) => setTimeout(r, 100));
  }
  return "";
}

async function session(phone: string) {
  let cookie = "";
  const call = async (path: string, body?: unknown, method?: string) => {
    const r = await fetch(API + path, { method: method ?? (body ? "POST" : "GET"), headers: { "content-type": "application/json", cookie }, body: body ? JSON.stringify(body) : undefined });
    const set = r.headers.get("set-cookie"); if (set) cookie = set.split(";")[0];
    return { status: r.status, data: (await r.json().catch(() => ({}))) as any };
  };
  expect((await call("/auth/login", { phone, password: "freshnest123" })).status).toBe(200);
  return call;
}
const sweep = () => new Promise((r) => setTimeout(r, 6500));

const karim = await session("01712345678"), hasan = await session("01811000001");
const logistics = await session("01911000001"), mintu = await session("01911000002"), coldline = await session("01911000003");
const ids = { karim: (await prisma.user.findUniqueOrThrow({ where: { phone: "01712345678" } })).id, hasan: (await prisma.user.findUniqueOrThrow({ where: { phone: "01811000001" } })).id };
const product = async (n: string) => (await prisma.product.findUniqueOrThrow({ where: { nameEn: n } })).id;
const veh = async (reg: string) => (await prisma.vehicle.findUniqueOrThrow({ where: { regNo: reg } })).id;
const created: string[] = [];

/** Farmer lists, dealer uses Buy Now → a fresh deal waiting for transport. */
async function newDeal(productName: string, qty: number, extra: Record<string, unknown> = {}) {
  const r = await karim("/listings", { productId: await product(productName), category: "Vegetable", quantityKg: qty, pricePerKg: 20, harvestDate: new Date(Date.now() + 2 * D).toISOString(), scope: "DISTRICT", mode: "BID", bidEndsAt: new Date(Date.now() + 20 * H).toISOString(), buyNowPrice: 25, ...extra });
  expect(r.status, JSON.stringify(r.data)).toBe(201);
  created.push(r.data.listing.id);
  expect((await hasan(`/market/${r.data.listing.id}/buy-now`, {})).status).toBe(200);
  return (await prisma.deal.findFirstOrThrow({ where: { listingId: r.data.listing.id } })).id;
}
const offer = (vehicleId: string, price: number, hFrom = 20, hTo = 26) => ({ vehicleId, price, pickupAt: new Date(Date.now() + hFrom * H).toISOString(), deliverBy: new Date(Date.now() + hTo * H).toISOString() });
const boardIds = async (s: typeof hasan) => (await s("/transport/deals")).data.deals.map((d: any) => d.id);

describe("Phase 3 rules", () => {
  let potatoDeal: any;
  beforeAll(async () => { potatoDeal = await newDeal("Potato", 1500); });
  test("matching: 1.5 t potato shows for trucks, not for a 1 t pickup", async () => {
    expect((await boardIds(logistics)).includes(potatoDeal)).toBeTruthy();
    expect(!(await boardIds(mintu)).includes(potatoDeal)).toBeTruthy();
  });

  test("transport offer window is 12 h from the deal (no time-zone shift)", async () => {
    const d = await prisma.deal.findUniqueOrThrow({ where: { id: potatoDeal } });
    expect(Math.abs((d.transportWindowEndsAt.getTime() - d.createdAt.getTime()) / H - 12) < 0.05).toBeTruthy();
  });

  test("local strawberry: normal vehicle by default; farmer can ask for refrigerated", async () => {
    const plain = await newDeal("Strawberry", 150, { category: "Fruit" });
    expect((await boardIds(mintu)).includes(plain)).toBeTruthy();          // normal pickup is enough within district
    const cold = await newDeal("Strawberry", 150, { category: "Fruit", vehicleNeed: "REFRIGERATED" });
    expect(!(await boardIds(mintu)).includes(cold)).toBeTruthy();
    expect((await boardIds(coldline)).includes(cold)).toBeTruthy();
    expect((await mintu(`/transport/deals/${cold}/offers`, offer(await veh("Bogura-Na 12-4410"), 900))).status).toBe(400);
    const d = (await hasan("/deals")).data.deals.find((x: any) => x.id === cold);
    expect(d.need).toBe("REFRIGERATED"); expect(d.needByFarmer).toBe(true);
    // cannot lower it: a "normal" request on a nationwide strawberry stays refrigerated
    const nat = await karim("/listings", { productId: await product("Strawberry"), category: "Fruit", quantityKg: 100, pricePerKg: 200, harvestDate: new Date(Date.now() + 2 * D).toISOString(), scope: "NATION", vehicleNeed: "NORMAL", mode: "BID", bidEndsAt: new Date(Date.now() + 30 * H).toISOString() });
    created.push(nat.data.listing.id);
    expect(nat.data.listing.product.storage).toBe("REFRIGERATED");
  });

  test("dealer picks the offer window; unsafe lengths are blocked; locked after the first offer", async () => {
    // brinjal keeps 5 days, harvested 2 days ago → 24 h + travel would leave too little shelf life
    const id = await newDeal("Brinjal", 400, { harvestDate: new Date(Date.now() - 2 * D).toISOString() });
    const d = (await hasan("/deals")).data.deals.find((x: any) => x.id === id);
    expect(d.transport.canSetWindow).toBe(true);
    expect(d.transport.windowOptions.map((o: any) => [o.hours, o.ok])).toStrictEqual([[3, true], [6, true], [12, true], [24, false]]);
    expect((await hasan(`/deals/${id}/window`, { hours: 24 })).status).toBe(400);
    expect((await hasan(`/deals/${id}/window`, { hours: 5 })).status).toBe(400);
    expect((await karim(`/deals/${id}/window`, { hours: 3 })).status).toBe(403);
    expect((await hasan(`/deals/${id}/window`, { hours: 3 })).status).toBe(200);
    const row = await prisma.deal.findUniqueOrThrow({ where: { id } });
    expect(row.windowHours).toBe(3);
    expect(Math.abs((row.transportWindowEndsAt.getTime() - Date.now()) / H - 3) < 0.05).toBeTruthy();
    expect((await mintu(`/transport/deals/${id}/offers`, offer(await veh("Bogura-Na 12-4410"), 900, 1, 2))).status).toBe(201);
    expect((await hasan(`/deals/${id}/window`, { hours: 6 })).status).toBe(409);
    expect((await hasan("/deals")).data.deals.find((x: any) => x.id === id).transport.canSetWindow).toBe(false);
  });

  let smallDeal: any;
  beforeAll(async () => { smallDeal = await newDeal("Lal shak", 150); });
  test("small pickup (150 kg) goes only to transporters in or next to the pickup upazila", async () => {
    expect((await boardIds(mintu)).includes(smallDeal)).toBeTruthy();      // Bogura Sadar = same upazila
    expect((await boardIds(coldline)).includes(smallDeal)).toBeTruthy();   // Shibganj = neighbour of Bogura Sadar
    await prisma.user.update({ where: { phone: "01911000003" }, data: { upazila: { connect: { id: (await prisma.upazila.findFirstOrThrow({ where: { name: "Sherpur" } })).id } } } });
    const far = await boardIds(coldline);
    await prisma.user.update({ where: { phone: "01911000003" }, data: { upazila: { connect: { id: (await prisma.upazila.findFirstOrThrow({ where: { name: "Shibganj" } })).id } } } });
    expect(!far.includes(smallDeal)).toBeTruthy();
  });

  test("offer rules: wrong vehicle, capacity, time order, one offer per deal", async () => {
    expect((await mintu(`/transport/deals/${potatoDeal}/offers`, offer(await veh("Bogura-Na 12-4410"), 4000))).status).toBe(400); // 1 t < 1.5 t
    expect((await logistics(`/transport/deals/${potatoDeal}/offers`, offer(await veh("Dhaka-Ta 22-7781"), 4000))).status).toBe(400); // not their vehicle
    expect((await logistics(`/transport/deals/${potatoDeal}/offers`, offer(await veh("Bogura-Ta 14-0932"), 4000, 20, 19))).status).toBe(400); // delivery before pickup
    expect((await logistics(`/transport/deals/${potatoDeal}/offers`, offer(await veh("Bogura-Ta 14-0932"), 4000))).status).toBe(201);
    expect((await logistics(`/transport/deals/${potatoDeal}/offers`, offer(await veh("Bogura-Ta 14-1177"), 3900))).status).toBe(409);
    expect((await coldline(`/transport/deals/${potatoDeal}/offers`, offer(await veh("Dhaka-Ta 22-7781"), 6500))).status).toBe(201);
  });

  test("farmer and dealer see offers; winter normal vehicle is tagged cost-saving", async () => {
    const d = (await hasan("/deals")).data.deals.find((x: any) => x.id === potatoDeal);
    expect(d.transport.offers.length).toBe(2);
    const truck = d.transport.offers.find((o: any) => o.vehicle.regNo === "Bogura-Ta 14-0932");
    const month = new Date(Date.now() + 20 * H).getMonth();
    expect(truck.season.tag).toBe(month >= 10 || month <= 1 ? "COST_SAVING" : "WEATHER_RISK");
    expect(d.transport.offers.find((o: any) => o.vehicle.facility === "REFRIGERATED").season.tag).toBe(null);
    expect((await karim("/deals")).data.deals.find((x: any) => x.id === potatoDeal).transport.offers.length).toBe(2);
  });

  test("dealer confirms → codes created, other offer not chosen, phones shared", async () => {
    const d = (await hasan("/deals")).data.deals.find((x: any) => x.id === potatoDeal);
    const o = d.transport.offers.find((x: any) => x.vehicle.regNo === "Bogura-Ta 14-0932");
    expect((await hasan(`/deals/${potatoDeal}/transport/${o.id}/accept`, {})).status).toBe(200);
    const dd = (await hasan("/deals")).data.deals.find((x: any) => x.id === potatoDeal);
    expect(dd.status).toBe("TRANSPORT_CONFIRMED"); expect(dd.deliveryCode).toMatch(/^\d{4}$/); expect(dd.pickupCode).toBe(null);
    expect(dd.transport.confirmed.transporter.phone).toBeTruthy();
    const fd = (await karim("/deals")).data.deals.find((x: any) => x.id === potatoDeal);
    expect(fd.pickupCode).toMatch(/^\d{4}$/); expect(fd.deliveryCode).toBe(null);
    expect(await sms("01712345678", "Your pickup code: " + fd.pickupCode)).toMatch(/^FreshNest: .+ pickup .+ by /); // the farmer also gets it by SMS
    const cl = (await coldline("/transport/trips")).data.trips.find((x: any) => x.id === potatoDeal);
    expect(cl.transport.offers[0].status).toBe("NOT_CHOSEN");
  });

  test("a booked vehicle cannot be offered at an overlapping time", async () => {
    const other = await newDeal("Potato", 1200);
    const r = await logistics(`/transport/deals/${other}/offers`, offer(await veh("Bogura-Ta 14-0932"), 3000, 21, 25));
    expect(r.status).toBe(400); expect(r.data.fields.pickupAt[0]).toMatch(/already booked/);
    expect((await logistics(`/transport/deals/${other}/offers`, offer(await veh("Bogura-Ta 14-1177"), 3000, 21, 25))).status).toBe(201);
  });

  test("cancelling after transport is booked becomes a request for an admin", async () => {
    const r = await karim(`/deals/${potatoDeal}/cancel`, { reason: "Rain damaged part of the crop" });
    expect(r.status).toBe(200); expect(r.data.requested).toBe(true);
    expect((await karim(`/deals/${potatoDeal}/cancel`, { reason: "Asking again" })).status).toBe(409);
    expect((await prisma.deal.findUniqueOrThrow({ where: { id: potatoDeal } })).status).toBe("TRANSPORT_CONFIRMED");
    await prisma.cancelRequest.deleteMany({ where: { dealId: potatoDeal } });
  });

  test("pickup code: wrong code counts tries, right code → in transit", async () => {
    const pickup = (await prisma.deal.findUniqueOrThrow({ where: { id: potatoDeal } })).pickupCode!;
    const wrong = pickup === "1234" ? "4321" : "1234";
    const w = await logistics(`/transport/trips/${potatoDeal}/pickup`, { code: wrong });
    expect(w.status).toBe(400); expect(w.data.error).toMatch(/4 tries left/);
    expect((await mintu(`/transport/trips/${potatoDeal}/pickup`, { code: pickup })).status).toBe(404); // not the driver
    expect((await logistics(`/transport/trips/${potatoDeal}/pickup`, { code: pickup })).status).toBe(200);
    const moving = await prisma.deal.findUniqueOrThrow({ where: { id: potatoDeal } });
    expect(moving.status).toBe("IN_TRANSIT");
    expect(await sms("01811000001", "Your delivery code: " + moving.deliveryCode)).toContain("on the way to you"); // the dealer gets the delivery code by SMS
    expect((await karim(`/deals/${potatoDeal}/cancel`, { reason: "Too late to cancel" })).status).toBe(409);
  });

  test("delivery code → completed; both sides can review once", async () => {
    const del = (await prisma.deal.findUniqueOrThrow({ where: { id: potatoDeal } })).deliveryCode!;
    expect((await logistics(`/transport/trips/${potatoDeal}/deliver`, { code: del })).status).toBe(200);
    const d = (await hasan("/deals")).data.deals.find((x: any) => x.id === potatoDeal);
    expect(d.status).toBe("COMPLETED");
    expect(await sms("01712345678", "was delivered to")).toContain("The deal is complete"); // the farmer is told by SMS
    expect(d.reviews.targets.map((t: any) => t.role).sort()).toStrictEqual(["FARMER", "TRANSPORTER"]);
    const tId = d.reviews.targets.find((t: any) => t.role === "TRANSPORTER").id;
    expect((await hasan(`/deals/${potatoDeal}/review`, { toId: tId, stars: 5, comment: "On time, careful loading." })).status).toBe(200);
    expect((await hasan(`/deals/${potatoDeal}/review`, { toId: tId, stars: 1, comment: "Changing my mind" })).status).toBe(409);
    expect((await karim(`/deals/${potatoDeal}/review`, { toId: ids.hasan, stars: 4, comment: "Paid on time." })).status).toBe(200);
    const rv = (await logistics("/profile/reviews")).data;
    expect(rv.count >= 1 && rv.avg >= 1).toBeTruthy();
  });

  test("transporter cancels a confirmed trip → deal reopens for transport", async () => {
    const d2 = await newDeal("Potato", 1100);
    expect((await logistics(`/transport/deals/${d2}/offers`, offer(await veh("Bogura-Ta 14-1177"), 2800, 30, 34))).status).toBe(201);
    const o = (await hasan("/deals")).data.deals.find((x: any) => x.id === d2).transport.offers[0];
    expect((await hasan(`/deals/${d2}/transport/${o.id}/accept`, {})).status).toBe(200);
    expect((await logistics(`/transport/trips/${d2}/cancel`, { reason: "Truck needs repair" })).status).toBe(200);
    const d = (await hasan("/deals")).data.deals.find((x: any) => x.id === d2);
    expect(d.status).toBe("AWAITING_TRANSPORT"); expect(d.transport.windowOpen).toBe(true);
    expect((await boardIds(logistics)).includes(d2)).toBeTruthy();
  });

  test("no offers in the window → dealer is told and can extend once", async () => {
    const d3 = await newDeal("Potato", 900);
    expect((await hasan(`/deals/${d3}/extend`, {})).status).toBe(409); // still open
    await prisma.deal.update({ where: { id: d3 }, data: { transportWindowEndsAt: new Date(Date.now() - 1000) } });
    await sweep();
    expect((await hasan("/notifications")).data.items.some((n: any) => n.title === "No transport offers")).toBeTruthy();
    expect(!(await boardIds(logistics)).includes(d3)).toBeTruthy();
    expect((await hasan(`/deals/${d3}/extend`, {})).status).toBe(200);
    expect((await boardIds(logistics)).includes(d3)).toBeTruthy();
    await prisma.deal.update({ where: { id: d3 }, data: { transportWindowEndsAt: new Date(Date.now() - 1000) } });
    expect((await hasan(`/deals/${d3}/extend`, {})).status).toBe(409);
  });

  // ---- dealer counter-offers on transport offers ----
  const offerOf = async (dealId: string, reg: string) => (await hasan("/deals")).data.deals.find((x: any) => x.id === dealId).transport.offers.find((o: any) => o.vehicle.regNo === reg);
  test("counter: lower price only, one per offer, transporter cannot edit while it waits", async () => {
    const id = await newDeal("Potato", 1500);
    expect((await logistics(`/transport/deals/${id}/offers`, offer(await veh("Bogura-Ta 14-1177"), 3200, 50, 54))).status).toBe(201);
    const o = await offerOf(id, "Bogura-Ta 14-1177");
    expect((await hasan(`/deals/${id}/transport/${o.id}/counter`, { price: 3300 })).status).toBe(400);      // must be lower
    expect((await karim(`/deals/${id}/transport/${o.id}/counter`, { price: 2700 })).status).toBe(403);      // farmer cannot counter
    const r = await hasan(`/deals/${id}/transport/${o.id}/counter`, { price: 2700, note: "Short route" });
    expect(r.status, JSON.stringify(r.data)).toBe(200);
    expect((await hasan(`/deals/${id}/transport/${o.id}/counter`, { price: 2600 })).status).toBe(409);      // one counter only
    expect((await logistics(`/transport/offers/${o.id}`, offer(await veh("Bogura-Ta 14-1177"), 3000, 50, 54), "PUT")).status).toBe(409);
    const seen = await offerOf(id, "Bogura-Ta 14-1177");
    expect(seen.counter.state).toBe("WAITING"); expect(seen.counter.price).toBe(2700);
    const farmerView = (await karim("/deals")).data.deals.find((x: any) => x.id === id).transport.offers[0];
    expect(farmerView.counter.price).toBe(2700);                                                            // farmer sees it
    expect(Math.abs(new Date(seen.counter.expiresAt).getTime() - Date.now() - 2 * H) < 60_000).toBeTruthy();           // 2 hours to answer
    // reject: the original offer stays and can still be chosen
    expect((await logistics(`/transport/offers/${o.id}/counter/reject`, {})).status).toBe(200);
    const after = await offerOf(id, "Bogura-Ta 14-1177");
    expect(after.status).toBe("PENDING"); expect(after.counter.state).toBe("REJECTED"); expect(after.price).toBe(3200);
    expect((await logistics(`/transport/offers/${o.id}/counter/accept`, {})).status).toBe(409);
    expect((await hasan(`/deals/${id}/transport/${o.id}/counter`, { price: 2900 })).status).toBe(409);
    expect((await hasan(`/deals/${id}/transport/${o.id}/accept`, {})).status).toBe(200);
    expect((await prisma.transportOffer.findUniqueOrThrow({ where: { id: o.id } })).price).toBe(3200);
  });

  test("counter accepted by the transporter books the trip at the counter price; first accept wins", async () => {
    const id = await newDeal("Potato", 1500);
    expect((await logistics(`/transport/deals/${id}/offers`, offer(await veh("Bogura-Ta 14-0932"), 3200, 60, 64))).status).toBe(201);
    expect((await coldline(`/transport/deals/${id}/offers`, offer(await veh("Dhaka-Ta 22-7781"), 4500, 60, 64))).status).toBe(201);
    const a = await offerOf(id, "Bogura-Ta 14-0932"), b = await offerOf(id, "Dhaka-Ta 22-7781");
    expect((await hasan(`/deals/${id}/transport/${a.id}/counter`, { price: 2700 })).status).toBe(200);
    expect((await hasan(`/deals/${id}/transport/${b.id}/counter`, { price: 3800 })).status).toBe(200);
    expect((await coldline(`/transport/offers/${a.id}/counter/accept`, {})).status).toBe(404);              // not their offer
    expect((await logistics(`/transport/offers/${a.id}/counter/accept`, {})).status).toBe(200);
    const d = await prisma.deal.findUniqueOrThrow({ where: { id }, include: { transportOffers: true } });
    expect(d.status).toBe("TRANSPORT_CONFIRMED");
    const won = d.transportOffers.find((x) => x.id === a.id)!, lost = d.transportOffers.find((x) => x.id === b.id)!;
    expect(won.status).toBe("ACCEPTED"); expect(won.price).toBe(2700); expect(won.originalPrice).toBe(3200); expect(won.counterState).toBe("ACCEPTED");
    expect(lost.status).toBe("NOT_CHOSEN"); expect(lost.counterState).toBe("CLOSED");
    expect((await coldline(`/transport/offers/${b.id}/counter/accept`, {})).status).toBe(409);
  });

  test("counter: dealer can still choose the original price; unanswered counters expire", async () => {
    const id = await newDeal("Potato", 1500);
    expect((await coldline(`/transport/deals/${id}/offers`, offer(await veh("Dhaka-Ta 22-7781"), 4500, 70, 74))).status).toBe(201);
    const o = await offerOf(id, "Dhaka-Ta 22-7781");
    expect((await hasan(`/deals/${id}/transport/${o.id}/counter`, { price: 4000 })).status).toBe(200);
    await prisma.transportOffer.update({ where: { id: o.id }, data: { counterExpiresAt: new Date(Date.now() - 1000) } });
    await sweep();
    const x = await offerOf(id, "Dhaka-Ta 22-7781");
    expect(x.counter.state).toBe("EXPIRED"); expect(x.status).toBe("PENDING");
    expect((await coldline(`/transport/offers/${o.id}/counter/accept`, {})).status).toBe(409);
    const id2 = await newDeal("Potato", 1500);
    expect((await coldline(`/transport/deals/${id2}/offers`, offer(await veh("Dhaka-Ta 22-7781"), 4400, 80, 84))).status).toBe(201);
    const o2 = await offerOf(id2, "Dhaka-Ta 22-7781");
    expect((await hasan(`/deals/${id2}/transport/${o2.id}/counter`, { price: 4000 })).status).toBe(200);
    expect((await hasan(`/deals/${id2}/transport/${o2.id}/accept`, {})).status).toBe(200);                 // chooses at their price
    const y = await prisma.transportOffer.findUniqueOrThrow({ where: { id: o2.id } });
    expect(y.price).toBe(4400); expect(y.counterState).toBe("CLOSED");
  });

  test("vehicle documents are private", async () => {
    const r = await fetch(API.replace("/api", "") + "/uploads/docs/x.png");
    expect(r.status).toBe(404);
  });

});

afterAll(async () => {
  await prisma.review.deleteMany({ where: { deal: { listingId: { in: created } } } });
  await prisma.deal.deleteMany({ where: { listingId: { in: created } } });
  await prisma.listing.deleteMany({ where: { id: { in: created } } });
  await prisma.notification.deleteMany({ where: { createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } });
  await prisma.$disconnect();
});
