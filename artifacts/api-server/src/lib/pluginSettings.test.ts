import { describe, it, expect } from "vitest";
import {
  normalizePluginSettings,
  resolveLanguageForCountry,
  DEFAULT_PLUGIN_SETTINGS,
} from "./pluginSettings.js";
import { isCrawlerUserAgent } from "./crawlerDetection.js";

describe("pluginSettings", () => {
  it("normalizes geo redirect rules and drops retired languages", () => {
    const s = normalizePluginSettings({
      geoLanguageRedirect: {
        enabled: true,
        rememberUserChoice: false,
        rules: [
          { countries: ["al", "XK"], language: "sq" },
          { countries: ["sa", "PS", "bad"], language: "ar" },
          { countries: [], language: "en" },
        ],
      },
    });
    expect(s.geoLanguageRedirect.enabled).toBe(true);
    expect(s.geoLanguageRedirect.rememberUserChoice).toBe(false);
    expect(s.geoLanguageRedirect.rules).toHaveLength(1);
    expect(s.geoLanguageRedirect.rules[0]?.language).toBe("ar");
    expect(s.geoLanguageRedirect.rules[0]?.countries).toEqual(["SA", "PS"]);
  });

  it("resolves language for country when enabled", () => {
    const settings = normalizePluginSettings({
      geoLanguageRedirect: {
        enabled: true,
        rules: DEFAULT_PLUGIN_SETTINGS.geoLanguageRedirect.rules,
      },
    });
    expect(resolveLanguageForCountry("SA", settings)).toBe("ar");
    expect(resolveLanguageForCountry("PS", settings)).toBe("ar");
    expect(resolveLanguageForCountry("RU", settings)).toBe("ru");
    expect(resolveLanguageForCountry("KZ", settings)).toBe("ru");
    // Languages without a site (Albanian, German, ...) fall back to the English default.
    expect(resolveLanguageForCountry("AL", settings)).toBeNull();
    expect(resolveLanguageForCountry("DE", settings)).toBeNull();
    expect(resolveLanguageForCountry("US", settings)).toBeNull();
    expect(resolveLanguageForCountry("IL", settings)).toBeNull();
  });

  it("never redirects blocklisted countries even if present in a rule", () => {
    const settings = normalizePluginSettings({
      geoLanguageRedirect: {
        enabled: true,
        rules: [{ countries: ["IL", "PS"], language: "ar" }],
      },
    });
    expect(settings.geoLanguageRedirect.rules[0]?.countries).toEqual(["PS"]);
    expect(resolveLanguageForCountry("IL", settings)).toBeNull();
    expect(resolveLanguageForCountry("PS", settings)).toBe("ar");
  });

  it("returns null when plugin disabled", () => {
    const disabled = normalizePluginSettings({
      geoLanguageRedirect: { enabled: false, rules: DEFAULT_PLUGIN_SETTINGS.geoLanguageRedirect.rules },
    });
    expect(resolveLanguageForCountry("SA", disabled)).toBeNull();
  });
});

describe("crawlerDetection", () => {
  it("detects common crawlers", () => {
    expect(isCrawlerUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe(true);
    expect(isCrawlerUserAgent("facebookexternalhit/1.1")).toBe(true);
    expect(isCrawlerUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0")).toBe(false);
  });
});
