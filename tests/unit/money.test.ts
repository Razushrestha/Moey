import { describe, expect, it } from "vitest";
import { assertMinorUnits, formatMoney, isCurrency } from "@/lib/money";

describe("assertMinorUnits", () => {
  it("accepts non-negative integers", () => {
    expect(() => assertMinorUnits(0)).not.toThrow();
    expect(() => assertMinorUnits(3300)).not.toThrow();
  });

  it("rejects decimals and negative numbers", () => {
    expect(() => assertMinorUnits(10.5)).toThrow(/minor units/);
    expect(() => assertMinorUnits(-1)).toThrow(/minor units/);
    expect(() => assertMinorUnits(Number.NaN)).toThrow(/minor units/);
  });
});

describe("isCurrency", () => {
  it("accepts supported currencies only", () => {
    expect(isCurrency("CHF")).toBe(true);
    expect(isCurrency("EUR")).toBe(true);
    expect(isCurrency("USD")).toBe(true);
    expect(isCurrency("GBP")).toBe(false);
    expect(isCurrency(42)).toBe(false);
  });
});

describe("formatMoney", () => {
  it("formats CHF for a French locale", () => {
    const result = formatMoney(3300, "CHF", "fr-CH");
    expect(result).toContain("33");
    expect(result).toContain("CHF");
  });

  it("formats USD for an English locale", () => {
    expect(formatMoney(10000, "USD", "en-US")).toBe("$100.00");
  });

  it("formats thousands with grouping", () => {
    expect(formatMoney(1200000, "USD", "en-US")).toBe("$12,000.00");
  });

  it("refuses non-integer input", () => {
    expect(() => formatMoney(99.9, "EUR", "fr-FR")).toThrow(/minor units/);
  });
});
