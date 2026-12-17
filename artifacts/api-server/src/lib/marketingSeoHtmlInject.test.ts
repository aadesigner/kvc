import { describe, expect, it } from "vitest";
import { parseMarketingPath, resolveMarketingMetaSeo } from "@workspace/marketing-page-seo";

describe("apex English homepage SEO", () => {
  it("indexes English home at https://koreavincheck.com/ (not /en)", () => {
    expect(parseMarketingPath("/")).toEqual({ pageKey: "home", rest: "", lang: "en" });
    expect(parseMarketingPath("/en")).toEqual({ pageKey: "home", rest: "", lang: "en" });

    for (const path of ["/", "/en"]) {
      const seo = resolveMarketingMetaSeo(path, "https://koreavincheck.com");
      expect(seo?.canonicalPath).toBe("/");
      expect(seo?.canonicalUrl).toBe("https://koreavincheck.com/");
      expect(seo?.noIndex).toBe(false);
      expect(seo?.pageKey).toBe("home");
    }

    const ru = resolveMarketingMetaSeo("/ru", "https://koreavincheck.com");
    expect(ru?.canonicalUrl).toBe("https://koreavincheck.com/ru");

    const pricing = resolveMarketingMetaSeo("/en/pricing", "https://koreavincheck.com");
    expect(pricing?.canonicalUrl).toBe("https://koreavincheck.com/en/pricing");
  });
});

describe("sign-up marketing SEO for Facebook scrapes", () => {
  it("resolves /en/sign-up with noindex and home OG image", () => {
    expect(parseMarketingPath("/en/sign-up")).toEqual({
      pageKey: "sign_up",
      rest: "/sign-up",
      lang: "en",
    });
    const seo = resolveMarketingMetaSeo("/en/sign-up", "https://koreavincheck.com");
    expect(seo?.noIndex).toBe(true);
    expect(seo?.canonicalUrl).toBe("https://koreavincheck.com/en/sign-up");
    expect(seo?.ogImage).toBe("/seo/og/home-en.webp");
  });

  it("resolves /ru/sign-in the same way", () => {
    const seo = resolveMarketingMetaSeo("/ru/sign-in", "https://koreavincheck.com");
    expect(seo?.pageKey).toBe("auth");
    expect(seo?.noIndex).toBe(true);
    expect(seo?.ogImage).toBe("/seo/og/home-ru.webp");
  });
});
