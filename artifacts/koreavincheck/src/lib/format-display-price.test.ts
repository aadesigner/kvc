import { describe, expect, it } from "vitest";
import { formatDisplayPrice, normalizeCatalogPrice, roundCurrencyAmount } from "./format-display-price";

describe("formatDisplayPrice", () => {
  it("formats with two decimals", () => {
    expect(formatDisplayPrice(12.99, "$")).toBe("$12.99");
    expect(formatDisplayPrice(11.99, "$")).toBe("$11.99");
  });

  it("truncates float noise without rounding up", () => {
    expect(formatDisplayPrice(12.999999, "$")).toBe("$12.99");
    expect(formatDisplayPrice(14.899999, "$")).toBe("$14.89");
  });

  it("keeps the catalog at $13.99 from $24.99 and leaves loyalty steps alone", () => {
    expect(formatDisplayPrice(13.99, "$")).toBe("$13.99");
    expect(roundCurrencyAmount(13.99)).toBe(13.99);
    expect(normalizeCatalogPrice(13.99, "sale")).toBe(13.99);
    expect(normalizeCatalogPrice(19.99, "sale")).toBe(13.99);
    expect(normalizeCatalogPrice(15.99, "sale")).toBe(13.99);
    expect(normalizeCatalogPrice(24.99, "list")).toBe(24.99);
    expect(normalizeCatalogPrice(29.99, "list")).toBe(24.99);
    expect(normalizeCatalogPrice(11.99, "sale")).toBe(11.99);
    expect(normalizeCatalogPrice(10.99, "sale")).toBe(10.99);
    expect(normalizeCatalogPrice(12.99, "sale")).toBe(12.99);
  });
});
