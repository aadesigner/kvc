import { describe, expect, it } from "vitest";
import { classifyAcquisition, isStrongerAcquisition } from "./acquisitionClassify.js";

describe("server classifyAcquisition", () => {
  it("keeps gclid on landingPath alongside utm params", () => {
    const r = classifyAcquisition(
      "https://koreavincheck.com/en/cars/korea?gclid=test456&utm_source=google&fbclid=IgX",
      "",
      "",
      "koreavincheck.com",
    );
    expect(r.landingPath).toContain("gclid=test456");
    expect(r.landingPath).toContain("utm_source=google");
    expect(r.landingPath).toContain("fbclid=IgX");
  });

  it("maps instagram referrer plus fbclid to Insta social", () => {
    const r = classifyAcquisition(
      "https://koreavincheck.com/ru/?fbclid=IgAbc",
      "https://l.instagram.com/",
      "Mozilla/5.0",
      "koreavincheck.com",
    );
    expect(r.bucket).toBe("organic_social");
    expect(r.channel).toBe("instagram_social");
  });

  it("does not treat fbclid as an ad", () => {
    const r = classifyAcquisition("https://koreavincheck.com/ru/?fbclid=abc", "", "", "koreavincheck.com");
    expect(r.bucket).toBe("organic_social");
    expect(r.channel).not.toMatch(/ads/);
  });

  it("maps QR van campaign to offline / qr_van", () => {
    const withMedium = classifyAcquisition(
      "https://koreavincheck.com/ru/?utm_source=van&utm_medium=qr&utm_campaign=local",
      "",
      "",
      "koreavincheck.com",
    );
    expect(withMedium.bucket).toBe("offline");
    expect(withMedium.channel).toBe("qr_van");
    expect(withMedium.source).toBe("van");
    expect(withMedium.medium).toBe("qr");

    const sourceOnly = classifyAcquisition(
      "https://koreavincheck.com/ru/?utm_source=van",
      "",
      "",
      "koreavincheck.com",
    );
    expect(sourceOnly.bucket).toBe("offline");
    expect(sourceOnly.channel).toBe("qr_van");
  });

  it("keeps first-touch QR van (does not overwrite with a later ad)", () => {
    const offline = classifyAcquisition("https://koreavincheck.com/ru/?utm_source=van&utm_medium=qr", "", "", "koreavincheck.com");
    const paid = classifyAcquisition("https://koreavincheck.com/ru/?gclid=abc", "", "", "koreavincheck.com");
    expect(isStrongerAcquisition(offline, paid)).toBe(false);
    expect(isStrongerAcquisition(paid, offline)).toBe(false);
  });

  it("upgrades direct to QR van", () => {
    const direct = classifyAcquisition("https://koreavincheck.com/ru/", "", "", "koreavincheck.com");
    const qr = classifyAcquisition("https://koreavincheck.com/ru/?utm_source=van&utm_medium=qr", "", "", "koreavincheck.com");
    expect(isStrongerAcquisition(direct, qr)).toBe(true);
  });
});
