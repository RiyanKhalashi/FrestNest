// Unit tests: listing units (docs/decisions/fyp-units.md). No API or database needed.
import { describe, test, expect } from "vitest";
import { UNIT_KG, qtyText, priceText } from "../../src/services/units.js";

describe("Units: kg / mon / ton", () => {
  test("1 mon = 40 kg and 1 ton = 1000 kg", () => {
    expect(UNIT_KG).toStrictEqual({ KG: 1, MON: 40, TON: 1000 });
  });

  test("quantity stored in kg is shown in the farmer's unit", () => {
    expect(qtyText(1200)).toBe("1,200 kg");
    expect(qtyText(1200, "MON")).toBe("30 mon");
    expect(qtyText(1500, "TON")).toBe("1.5 ton");
  });

  test("odd amounts keep at most 2 decimals", () => {
    expect(qtyText(1000, "MON")).toBe("25 mon");
    expect(qtyText(1010, "MON")).toBe("25.25 mon");
    expect(qtyText(333, "TON")).toBe("0.33 ton");
  });

  test("price per kg is shown per kg with paisa, per mon/ton in whole taka", () => {
    expect(priceText(22)).toBe("৳22.00/kg");
    expect(priceText(22, "MON")).toBe("৳880/mon");
    expect(priceText(21.5, "TON")).toBe("৳21,500/ton");
  });
});
