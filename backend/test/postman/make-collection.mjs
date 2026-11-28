// Builds FreshNest.postman_collection.json (Postman v2.1) + local environment.
// Usage (from backend/): node test/postman/make-collection.mjs test/postman
import fs from "node:fs";
const out = process.argv[2];
const H = 3600_000;
const lines = (s) => s.trim().split("\n").map((l) => l.replace(/^ {4}/, ""));

function req(name, method, path, { body, tests, pre } = {}) {
  const item = {
    name,
    request: {
      method,
      header: body ? [{ key: "Content-Type", value: "application/json" }] : [],
      url: { raw: "{{baseUrl}}" + path, host: ["{{baseUrl}}"], path: path.split("/").filter(Boolean) },
      ...(body ? { body: { mode: "raw", raw: JSON.stringify(body, null, 2) } } : {}),
    },
    event: [],
  };
  if (pre) item.event.push({ listen: "prerequest", script: { type: "text/javascript", exec: lines(pre) } });
  if (tests) item.event.push({ listen: "test", script: { type: "text/javascript", exec: lines(tests) } });
  return item;
}
const login = (who, phoneVar, role) => req(`Log in as ${who}`, "POST", "/auth/login", {
  body: { phone: `{{${phoneVar}}}`, password: "{{password}}" },
  tests: `
    pm.test("status 200", () => pm.response.to.have.status(200));
    pm.test("role is ${role}", () => pm.expect(pm.response.json().user.role).to.eql("${role}"));
    pm.test("session cookie is set", () => pm.expect(pm.cookies.has("fn_session")).to.be.true);
  `,
});
const status = (code, extra = "") => `
    pm.test("status ${code}", () => pm.response.to.have.status(${code}));${extra}
  `;

const collection = {
  info: {
    name: "FreshNest API",
    description: "API tests for the FreshNest agricultural marketplace (Farmer, Dealer, Transport Provider, Admin). Run folders in order against the local API with the demo data. Listings made here are marked \"[postman-test]\" and removed by test/postman-cleanup.ts.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  event: [{ listen: "test", script: { type: "text/javascript", exec: [
    "pm.test(\"response time under 2 s\", () => pm.expect(pm.response.responseTime).to.be.below(2000));",
  ] } }],
  item: [
    { name: "1 Auth", item: [
      req("Health check", "GET", "/health", { tests: status(200, `
    pm.test("ok is true", () => pm.expect(pm.response.json().ok).to.be.true);`) }),
      req("Login with wrong password is refused", "POST", "/auth/login", {
        body: { phone: "{{farmerPhone}}", password: "wrong-password" },
        tests: status(401, `
    pm.test("error message", () => pm.expect(pm.response.json().error).to.match(/Wrong phone number or password/));`) }),
      req("Login with empty fields is refused", "POST", "/auth/login", { body: { phone: "", password: "" }, tests: status(400) }),
      req("Not logged in: /auth/me is refused", "GET", "/auth/me", { tests: status(401) }),
      login("farmer", "farmerPhone", "FARMER"),
      req("Who am I", "GET", "/auth/me", { tests: status(200, `
    pm.test("it is the demo farmer", () => pm.expect(pm.response.json().user.phone).to.eql(pm.environment.get("farmerPhone")));
    pm.test("password hash is never sent", () => pm.expect(pm.response.json().user).to.not.have.property("passwordHash"));`) }),
      req("Log out", "POST", "/auth/logout", { tests: status(200) }),
      req("After logout /auth/me is refused", "GET", "/auth/me", { tests: status(401) }),
    ] },

    { name: "2 Farmer", item: [
      login("farmer", "farmerPhone", "FARMER"),
      req("Product list", "GET", "/meta/products", { tests: status(200, `
    const p = pm.response.json().products;
    pm.test("has products", () => pm.expect(p.length).to.be.above(0));
    pm.collectionVariables.set("potatoId", p.find((x) => x.nameEn === "Potato").id);
    pm.collectionVariables.set("tomatoId", p.find((x) => x.nameEn === "Tomato").id);`) }),
      req("Preview: potato is suggested nationwide", "POST", "/listings/preview", {
        pre: `pm.collectionVariables.set("harvestDate", new Date(Date.now() + 3 * 864e5).toISOString());`,
        body: { productId: "{{potatoId}}", harvestDate: "{{harvestDate}}" },
        tests: status(200, `
    const d = pm.response.json();
    pm.test("suggested scope is NATION", () => pm.expect(d.suggestion.scope).to.eql("NATION"));
    pm.test("deadline window is valid", () => pm.expect(new Date(d.window.min) < new Date(d.window.latestSafe)).to.be.true);`) }),
      req("Bidding shorter than 12 h is refused", "POST", "/listings", {
        pre: `pm.collectionVariables.set("shortEnd", new Date(Date.now() + 2 * 36e5).toISOString());`,
        body: { productId: "{{tomatoId}}", category: "Vegetable", quantityKg: 1000, pricePerKg: 20, harvestDate: "{{harvestDate}}", scope: "DISTRICT", mode: "BID", bidEndsAt: "{{shortEnd}}", description: "[postman-test]" },
        tests: status(400, `
    pm.test("bidEndsAt field has an error", () => pm.expect(pm.response.json().fields).to.have.property("bidEndsAt"));`) }),
      req("Create a bidding listing (tomato, district)", "POST", "/listings", {
        pre: `pm.collectionVariables.set("bidEnd", new Date(Date.now() + 20 * 36e5).toISOString());`,
        body: { productId: "{{tomatoId}}", category: "Vegetable", quantityKg: 1000, pricePerKg: 20, harvestDate: "{{harvestDate}}", scope: "DISTRICT", mode: "BID", bidEndsAt: "{{bidEnd}}", minIncrement: 1, buyNowPrice: 30, description: "[postman-test]" },
        tests: status(201, `
    const l = pm.response.json().listing;
    pm.test("listing code looks like FN-1234", () => pm.expect(l.code).to.match(/^FN-\\d+$/));
    pm.test("status is OPEN", () => pm.expect(l.status).to.eql("OPEN"));
    pm.collectionVariables.set("listingId", l.id);`) }),
      req("My listings include the new one", "GET", "/listings/mine", { tests: status(200, `
    pm.test("new listing is in the list", () => pm.expect(pm.response.json().listings.map((l) => l.id)).to.include(pm.collectionVariables.get("listingId")));`) }),
      req("Farmer cannot bid", "POST", "/market/{{listingId}}/bid", { body: { pricePerKg: 25 }, tests: status(403) }),
    ] },

    { name: "3 Dealer", item: [
      login("dealer (Bogura)", "dealerPhone", "DEALER"),
      req("Market shows the farmer's listing", "GET", "/market", { tests: status(200, `
    pm.test("listing is visible in the same district", () => pm.expect(pm.response.json().listings.map((l) => l.id)).to.include(pm.collectionVariables.get("listingId")));`) }),
      req("Bid below the base price is refused", "POST", "/market/{{listingId}}/bid", { body: { pricePerKg: 19 }, tests: status(400) }),
      req("Valid bid is accepted", "POST", "/market/{{listingId}}/bid", { body: { pricePerKg: 21 }, tests: status(200) }),
      req("Leader cannot outbid themself", "POST", "/market/{{listingId}}/bid", { body: { pricePerKg: 25 }, tests: status(409) }),
      req("Bids are anonymous to dealers", "GET", "/listings/{{listingId}}", { tests: status(200, `
    pm.test("bidder shown as Dealer #", () => pm.response.json().listing.bids.forEach((b) => pm.expect(b.who).to.match(/^Dealer #/)));`) }),
      req("Dealer cannot open farmer pages", "GET", "/listings/mine", { tests: status(403) }),
    ] },

    { name: "4 Dealer (far away)", item: [
      login("dealer (Dhaka)", "farDealerPhone", "DEALER"),
      req("District listing is hidden from a Dhaka dealer", "GET", "/listings/{{listingId}}", { tests: status(404) }),
    ] },

    { name: "5 Farmer again", item: [
      login("farmer", "farmerPhone", "FARMER"),
      req("Farmer sees the bidder's name", "GET", "/listings/{{listingId}}", { tests: status(200, `
    pm.test("real name, not Dealer #", () => pm.expect(pm.response.json().listing.bids[0].who).to.not.match(/^Dealer #/));`) }),
      req("Listing with bids cannot be withdrawn", "POST", "/listings/{{listingId}}/withdraw", { body: {}, tests: status(409) }),
    ] },

    { name: "6 Transport Provider", item: [
      login("transport provider", "transporterPhone", "TRANSPORTER"),
      req("My vehicles", "GET", "/vehicles", { tests: status(200, `
    pm.test("has approved vehicles", () => pm.expect(pm.response.json().vehicles.length).to.be.above(0));`) }),
      req("Transport requests board", "GET", "/transport/deals", { tests: status(200, `
    pm.test("deals is a list", () => pm.expect(pm.response.json().deals).to.be.an("array"));`) }),
      req("My trips", "GET", "/transport/trips", { tests: status(200, `
    pm.test("trips is a list", () => pm.expect(pm.response.json().trips).to.be.an("array"));`) }),
      req("Transport provider cannot create listings", "POST", "/listings", { body: { productId: "{{potatoId}}" }, tests: status(403) }),
      req("Transport provider cannot open admin pages", "GET", "/admin/overview", { tests: status(403) }),
    ] },

    { name: "7 Admin", item: [
      login("admin with VERIFY + DEALS", "dealsAdminPhone", "ADMIN"),
      req("Delivery failure queue (DEALS permission)", "GET", "/admin/failures", { tests: status(200) }),
      req("Products page needs PRODUCTS permission", "GET", "/admin/products", { tests: status(403) }),
      req("Team page is Super Admin only", "GET", "/admin/team", { tests: status(403) }),
      login("Super Admin", "superAdminPhone", "ADMIN"),
      req("Overview", "GET", "/admin/overview", { tests: status(200, `
    const o = pm.response.json();
    pm.test("has counts and alerts", () => { pm.expect(o.counts).to.be.an("object"); pm.expect(o.alerts).to.be.an("array"); });
    pm.test("at least 3 admins", () => pm.expect(o.admins.length).to.be.at.least(3));`) }),
      req("Team (Super Admin)", "GET", "/admin/team", { tests: status(200) }),
      req("Log out", "POST", "/auth/logout", { tests: status(200) }),
      req("Logged out: admin pages are refused", "GET", "/admin/overview", { tests: status(401) }),
    ] },
  ],
  variable: [],
};

const env = {
  name: "FreshNest Local",
  values: [
    ["baseUrl", "http://localhost:4000/api"], ["password", "freshnest123"],
    ["farmerPhone", "01712345678"], ["dealerPhone", "01811000001"], ["farDealerPhone", "01811000003"],
    ["transporterPhone", "01911000001"], ["dealsAdminPhone", "01700000002"], ["superAdminPhone", "01700000001"],
  ].map(([key, value]) => ({ key, value, enabled: true })),
};
fs.writeFileSync(out + "/FreshNest.postman_collection.json", JSON.stringify(collection, null, 2) + "\n");
fs.writeFileSync(out + "/FreshNest-Local.postman_environment.json", JSON.stringify(env, null, 2) + "\n");
console.log("requests:", collection.item.reduce((n, f) => n + f.item.length, 0));
