// Adds a little activity to the SEPARATE guide database (freshnest_guide) through the API, for the screenshots.
// Run once, after the API is started on the guide database (see README.md). It uses the demo accounts.
import fs from "node:fs";
const API = "http://localhost:4000/api";
const PW = "freshnest123";
async function session(phone, password = PW) {
  let cookie = "";
  const call = async (path, body, method) => {
    const isForm = body instanceof FormData;
    const r = await fetch(API + path, { method: method ?? (body ? "POST" : "GET"), headers: { ...(isForm || !body ? {} : { "content-type": "application/json" }), cookie }, body: isForm ? body : body ? JSON.stringify(body) : undefined });
    const set = r.headers.get("set-cookie"); if (set) cookie = set.split(";")[0];
    return { status: r.status, data: await r.json().catch(() => ({})) };
  };
  if (password) { const r = await call("/auth/login", { phone, password }); if (r.status !== 200) throw new Error("login " + phone + " " + r.status); }
  return call;
}
const karim = await session("01712345678");
const joypurhat = await session("01811000002");
const admin = await session("01700000001");

// 1. Joypurhat Fresh outbids on Karim's tomato (Karim: "New bid", Hasan: "You were outbid")
const mine = (await karim("/listings/mine")).data.listings;
const tomato = mine.find((l) => l.status === "OPEN" && l.mode === "BID");
console.log("bid:", (await joypurhat(`/market/${tomato.id}/bid`, { pricePerKg: tomato.bidding.nextMin })).status, tomato.code, tomato.bidding.nextMin);

// 2. Announcement to all farmers (Karim gets it in the bell)
console.log("announcement:", (await admin("/admin/announcements", { title: "Cold storage space in Bogura", body: "Bogura cold stores have space for potato this month. Ask your dealer about storage before you sell.", audience: "role:FARMER" })).status);

// 3. Karim accepts Kawran Bazar Agro's potato offer → a new deal that waits for transport offers
const own = mine.find((l) => l.status === "OPEN" && l.mode === "OWN" && l.offers.some((o) => o.status === "PENDING"));
const offer = own.offers.find((o) => o.status === "PENDING");
const acc = await karim(`/offers/${offer.id}/accept`, {});
console.log("accept offer:", acc.status, acc.data.deal ?? acc.data.error);

// 4. A new dealer from Sirajganj registers and uploads sample documents (admin verification queue)
const mannan = await session("01811000009", null);
const reg = await mannan("/auth/register", { role: "DEALER", name: "Abdul Mannan", businessName: "Sirajganj Sabji Ghar", phone: "01811000009", password: PW, upazilaId: 451 });
console.log("register:", reg.status, reg.data.user?.status ?? reg.data.error);
for (const [kind, file] of [["NID", "nid.png"], ["TRADE_LICENSE", "licence.png"]]) {
  const fd = new FormData();
  fd.append("kind", kind);
  fd.append("file", new Blob([fs.readFileSync(new URL("../../scripts/showcase/assets/" + file, import.meta.url))], { type: "image/png" }), file);
  console.log("doc", kind, (await mannan("/profile/docs", fd)).status);
}
