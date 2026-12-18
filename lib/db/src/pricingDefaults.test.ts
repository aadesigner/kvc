import { describe, expect, it } from "vitest";
import {
  DEFAULT_PRICING,
  normalizeCatalogPrice,
  normalizePricingAmounts,
  roundCurrencyAmount,
} from "./pricingDefaults";

describe("pricingDefaults", () => {
  it("truncates to two decimals without rounding up", () => {
    expect(roundCurrencyAmount(12.99)).toBe(12.99);
    expect(roundCurrencyAmount(12.999)).toBe(12.99);
    expect(normalizeCatalogPrice(13.99, "sale")).toBe(13.99);
    expect(normalizeCatalogPrice(12.5, "sale")).toBe(12.5);
    expect(normalizeCatalogPrice(11.99, "sale")).toBe(11.99);
    expect(normalizeCatalogPrice(10.99, "sale")).toBe(10.99);
  });

  it("migrates older catalog prices to €24.99 list and €13.99 sale", () => {
    expect(normalizeCatalogPrice(15.99, "sale")).toBe(13.99);
    expect(normalizeCatalogPrice(19.99, "sale")).toBe(13.99);
    expect(normalizeCatalogPrice(14.99, "sale")).toBe(13.99);
    expect(normalizeCatalogPrice(14.9, "sale")).toBe(13.99);
    expect(normalizeCatalogPrice(15, "sale")).toBe(13.99);
    expect(normalizeCatalogPrice(15.9, "sale")).toBe(13.99);
    expect(normalizeCatalogPrice(24.99, "list")).toBe(24.99);
    expect(normalizeCatalogPrice(29.99, "list")).toBe(24.99);
    expect(normalizeCatalogPrice(29.9, "list")).toBe(24.99);
  });

  it("normalizes pricing rows to EUR catalog amounts", () => {
    expect(
      normalizePricingAmounts({
        basePrice: 29.99,
        discountPrice: 14.99,
        currency: "USD",
      }),
    ).toEqual({
      basePrice: DEFAULT_PRICING.basePrice,
      discountPrice: DEFAULT_PRICING.discountPrice,
      currency: "EUR",
    });
  });
});
