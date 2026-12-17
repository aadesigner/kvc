import { describe, expect, it } from "vitest";
import { isLegalNoindexPath } from "./staticSite";

describe("noindex path matcher", () => {
  it("covers legal pages and the low-demand brand pages in every language", () => {
    for (const lang of ["en", "ru", "ar"]) {
      for (const slug of ["terms", "privacy", "refunds", "cookies", "lexus-vin-check", "volvo-vin-check", "porsche-vin-check", "tesla-vin-check", "chevrolet-korea-vin-check"]) {
        expect(isLegalNoindexPath(`/${lang}/${slug}`)).toBe(true);
        expect(isLegalNoindexPath(`/${lang}/${slug}/`)).toBe(true);
      }
    }
  });

  it("leaves the high-demand brand pages indexable", () => {
    for (const slug of ["hyundai-vin-check", "kia-vin-check", "genesis-vin-check", "bmw-vin-check", "mercedes-benz-vin-check", "korean-vin-check"]) {
      expect(isLegalNoindexPath(`/en/${slug}`)).toBe(false);
    }
  });
});
