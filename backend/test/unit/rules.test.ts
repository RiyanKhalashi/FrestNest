// Unit tests: pure business rules in src/services/rules.ts. No API or database needed.
import { describe, test, expect } from "vitest";
import { suggestScope, productInfo, facilityFits, seasonOf, seasonTag, newCode, code, money } from "../../src/services/rules.js";

const potato = { nameEn: "Potato", nameBn: "আলু", shelfLifeDays: 60, storage: "NORMAL" as const, ventilatedForLongTrips: false };
const tomato = { nameEn: "Tomato", nameBn: "টমেটো", shelfLifeDays: 7, storage: "NORMAL" as const, ventilatedForLongTrips: true };
const fish = { nameEn: "Fish", nameBn: "মাছ", shelfLifeDays: 2, storage: "REFRIGERATED" as const, ventilatedForLongTrips: false };

describe("Visibility suggestion (suggestScope)", () => {
  test("long shelf life + normal storage → nationwide", () => {
    expect(suggestScope(60, "NORMAL").scope).toBe("NATION");
  });
  test("spoils in 2 days or less → own upazila", () => {
    expect(suggestScope(2, "NORMAL").scope).toBe("UPAZILA");
    expect(suggestScope(1, "REFRIGERATED").scope).toBe("UPAZILA");
  });
  test("otherwise → district, and it says which vehicle nationwide would need", () => {
    const s = suggestScope(30, "REFRIGERATED");
    expect(s.scope).toBe("DISTRICT");
    expect(s.why).toMatch(/refrigerated vehicle/);
    expect(suggestScope(7, "NORMAL").why).not.toMatch(/Nationwide needs/);
  });
});

describe("Vehicle need (productInfo)", () => {
  test("within district a normal vehicle is enough, even for fish", () => {
    expect(productInfo({ product: fish }, "DISTRICT").storage).toBe("NORMAL");
  });
  test("nationwide uses the product's own need", () => {
    expect(productInfo({ product: fish }, "NATION").storage).toBe("REFRIGERATED");
    expect(productInfo({ product: potato }, "NATION").storage).toBe("NORMAL");
  });
  test("'ventilated for long trips' (tomato) needs ventilation only nationwide", () => {
    expect(productInfo({ product: tomato }, "DISTRICT").storage).toBe("NORMAL");
    expect(productInfo({ product: tomato }, "NATION").storage).toBe("VENTILATED");
  });
  test("farmer may ask for a better vehicle, never a worse one", () => {
    const up = productInfo({ product: potato, vehicleNeed: "REFRIGERATED" }, "DISTRICT");
    expect(up.storage).toBe("REFRIGERATED"); expect(up.farmerSet).toBe(true);
    const down = productInfo({ product: fish, vehicleNeed: "NORMAL" }, "NATION");
    expect(down.storage).toBe("REFRIGERATED"); expect(down.farmerSet).toBe(false);
  });
  test("custom product uses the farmer's own shelf life and storage", () => {
    const i = productInfo({ customName: "Lotkon", customShelfLife: 5, customStorage: "VENTILATED" }, "NATION");
    expect(i).toMatchObject({ name: "Lotkon", shelf: 5, storage: "VENTILATED", custom: true });
  });
});

describe("Vehicle facility fits the need (facilityFits)", () => {
  test("a better vehicle can carry it, a worse one cannot", () => {
    expect(facilityFits("REFRIGERATED", "VENTILATED")).toBe(true);
    expect(facilityFits("VENTILATED", "VENTILATED")).toBe(true);
    expect(facilityFits("NORMAL", "VENTILATED")).toBe(false);
  });
});

describe("Season warnings (seasonOf, seasonTag)", () => {
  test("default calendar: Nov–Feb winter, Mar–May summer, Jun–Oct monsoon", () => {
    expect(seasonOf(new Date(2026, 0, 15)).key).toBe("winter");
    expect(seasonOf(new Date(2026, 3, 15)).key).toBe("summer");
    expect(seasonOf(new Date(2026, 7, 15)).key).toBe("monsoon");
    expect(seasonOf(new Date(2026, 10, 1)).key).toBe("winter");
  });
  test("normal vehicle in winter is tagged cost-saving", () => {
    expect(seasonTag("NORMAL", new Date(2026, 11, 10)).tag).toBe("COST_SAVING");
  });
  test("normal vehicle in summer or monsoon gets a weather warning", () => {
    expect(seasonTag("NORMAL", new Date(2026, 4, 10)).tag).toBe("WEATHER_RISK");
    expect(seasonTag("NORMAL", new Date(2026, 6, 10)).text).toMatch(/^Monsoon:/);
  });
  test("ventilated or refrigerated vehicles get no tag", () => {
    expect(seasonTag("REFRIGERATED", new Date(2026, 4, 10))).toStrictEqual({ tag: null, text: null });
  });
});

describe("Codes and money", () => {
  test("handover codes are always 4 digits", () => {
    for (let i = 0; i < 500; i++) expect(newCode()).toMatch(/^\d{4}$/);
  });
  test("handover codes are random, not repeated", () => {
    expect(new Set(Array.from({ length: 200 }, newCode)).size).toBeGreaterThan(150);
  });
  test("deal code format and money conversion", () => {
    expect(code(1001)).toBe("FN-1001");
    expect(money("22.50")).toBe(22.5);
    expect(money(null)).toBe(null);
  });
});
