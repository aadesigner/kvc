import { describe, expect, it } from "vitest";
import { isKnownSpaPath } from "./spaKnownPaths.js";

describe("isKnownSpaPath", () => {
  it("allows marketing, auth, and admin shells", () => {
    expect(isKnownSpaPath("/")).toBe(true);
    expect(isKnownSpaPath("/en")).toBe(true);
    expect(isKnownSpaPath("/ru/pricing")).toBe(true);
    expect(isKnownSpaPath("/en/cars/usa")).toBe(true);
    expect(isKnownSpaPath("/en/korean-accident-history")).toBe(true);
    expect(isKnownSpaPath("/ru/kcar-vin-check")).toBe(true);
    expect(isKnownSpaPath("/ru/mango-car-vin-check")).toBe(true);
    expect(isKnownSpaPath("/en/korean-car-listing-sites")).toBe(true);
    expect(isKnownSpaPath("/ru/refunds")).toBe(true);
    expect(isKnownSpaPath("/ru/hyundai-vin-check")).toBe(true);
    expect(isKnownSpaPath("/en/mercedes-benz-vin-check")).toBe(true);
    expect(isKnownSpaPath("/en/cars/japan")).toBe(true);
    expect(isKnownSpaPath("/ar/sign-in")).toBe(true);
    expect(isKnownSpaPath("/adminx")).toBe(true);
    expect(isKnownSpaPath("/adminx/users")).toBe(true);
    expect(isKnownSpaPath("/usa-cars")).toBe(true);
    expect(isKnownSpaPath("/pricing")).toBe(true);
  });

  it("allows VIN and lookup id routes", () => {
    expect(isKnownSpaPath("/en/vin/1HGBH41JXMN109186")).toBe(true);
    expect(isKnownSpaPath("/en/vin/processing")).toBe(true);
    expect(isKnownSpaPath("/en/vin/42")).toBe(true);
    expect(isKnownSpaPath("/ar")).toBe(true);
    expect(isKnownSpaPath("/ru/pricing")).toBe(true);
    expect(isKnownSpaPath("/ar/vin/1HGBH41JXMN109186")).toBe(true);
  });

  it("rejects unknown soft-404 paths", () => {
    expect(isKnownSpaPath("/en/not-a-real-page")).toBe(false);
    // Retired / never-launched locales are not pages (Albanian /sq is 301-redirected before this check).
    expect(isKnownSpaPath("/sq/pricing")).toBe(false);
    expect(isKnownSpaPath("/de/pricing")).toBe(false);
    expect(isKnownSpaPath("/totally-random")).toBe(false);
    expect(isKnownSpaPath("/en/vin/too-short")).toBe(false);
    expect(isKnownSpaPath("/en/cars/mars")).toBe(false);
    expect(isKnownSpaPath("/en/free-vin-decoder")).toBe(false);
    expect(isKnownSpaPath("/ru/free-vin-decoder")).toBe(false);
    expect(isKnownSpaPath("/en/api-b2b")).toBe(false);
    expect(isKnownSpaPath("/en/api-b2b/plans")).toBe(false);
    expect(isKnownSpaPath("/api-b2b")).toBe(false);
  });
});
