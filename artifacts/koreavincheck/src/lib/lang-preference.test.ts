import { describe, expect, it } from "vitest";
import { englishPrefixRedirectTarget, pathNeedingLangPrefix, buildLocalizedPath } from "./lang-preference";

describe("englishPrefixRedirectTarget", () => {
  it("prepends /en when path has no language prefix", () => {
    expect(englishPrefixRedirectTarget("/cars/usa")).toBe("/en/cars/usa");
    expect(englishPrefixRedirectTarget("/vin/1HGBH41JXMN109186")).toBe("/en/vin/1HGBH41JXMN109186");
    expect(englishPrefixRedirectTarget("/pricing")).toBe("/en/pricing");
    expect(englishPrefixRedirectTarget("/checkout")).toBe("/en/checkout");
    expect(englishPrefixRedirectTarget("/sign-in")).toBe("/en/sign-in");
    expect(englishPrefixRedirectTarget("/dashboard")).toBe("/en/dashboard");
    expect(englishPrefixRedirectTarget("/faq")).toBe("/en/faq");
  });

  it("leaves prefixed paths unchanged", () => {
    expect(englishPrefixRedirectTarget("/en/cars/usa")).toBeNull();
    expect(englishPrefixRedirectTarget("/ru/pricing")).toBeNull();
    expect(englishPrefixRedirectTarget("/ar/pricing")).toBeNull();
    expect(englishPrefixRedirectTarget("/ar/vin/ABC")).toBeNull();
    expect(englishPrefixRedirectTarget("/en")).toBeNull();
  });

  it("maps unsupported two-letter lang slugs to /en/…", () => {
    expect(englishPrefixRedirectTarget("/xx/pricing")).toBe("/en/pricing");
    expect(englishPrefixRedirectTarget("/zz/cars/usa")).toBe("/en/cars/usa");
  });

  it("maps retired locales (sq, de, fr, bg) to /en/…", () => {
    expect(englishPrefixRedirectTarget("/fr/pricing")).toBe("/en/pricing");
    expect(englishPrefixRedirectTarget("/sq/cars/usa")).toBe("/en/cars/usa");
    expect(englishPrefixRedirectTarget("/bg/faq")).toBe("/en/faq");
  });

  it("exempts root, admin, and legacy country paths", () => {
    expect(englishPrefixRedirectTarget("/")).toBeNull();
    expect(englishPrefixRedirectTarget("/adminx/users")).toBeNull();
    expect(englishPrefixRedirectTarget("/usa-cars")).toBeNull();
  });
});

describe("pathNeedingLangPrefix", () => {
  it("returns path tail for unprefixed routes", () => {
    expect(pathNeedingLangPrefix("/vin/ABC")).toBe("vin/ABC");
    expect(pathNeedingLangPrefix("/pricing")).toBe("pricing");
  });

  it("returns null for localized paths", () => {
    expect(pathNeedingLangPrefix("/ru/pricing")).toBeNull();
    expect(pathNeedingLangPrefix("/en")).toBeNull();
  });
});

describe("buildLocalizedPath", () => {
  it("builds lang-prefixed paths", () => {
    expect(buildLocalizedPath("ru", "pricing")).toBe("/ru/pricing");
    expect(buildLocalizedPath("en", "")).toBe("/en");
  });
});
