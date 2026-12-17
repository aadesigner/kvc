import seoData from "./seo-data.json";
import noindexBrandPaths from "./noindex-brand-paths.json";
import {
  stripAppBasePath,
  SITE_ORIGIN,
  HREFLANG_MAP,
  LANG_PATH_ALT,
  type SeoLang,
} from "./seo-config";
import { isIndexableVinRest, buildVinPageSeo, normalizeVin, type VinSeoLang } from "@workspace/vin-page-seo";
import { resolveFavicons } from "./country-favicons";
import { resolvePageOgImage } from "./seo-og-images";
// @ts-expect-error ESM build script — no generated .d.ts
import { buildCountryPageJsonLd } from "../../scripts/country-page-json-ld.mjs";

export type SeoPageKey = keyof typeof seoData;

export const SEO_DATA = seoData as {
  [K in SeoPageKey]: Partial<Record<SeoLang, { title: string; description: string }>> & {
    en: { title: string; description: string };
  };
};

const VALID_COUNTRY_SLUGS = new Set(["usa", "korea", "canada", "china", "japan", "uae"]);

/** Map URL path (without lang prefix) → SEO_DATA key */
export const PATH_TO_SEO_KEY: Record<string, SeoPageKey> = {
  "": "home",
  "/pricing": "pricing",
  "/how-it-works": "how_it_works",
  "/faq": "faq",
  "/korean-vin-check": "korean_vin_check",
  "/korea-car-history": "korea_car_history",
  "/encar-vin-check": "encar_vin_check",
  "/korean-accident-history": "korean_accident_history",
  "/korean-mileage-check": "korean_mileage_check",
  "/kcar-vin-check": "kcar_vin_check",
  "/kb-chachacha-vin-check": "kb_chachacha_vin_check",
  "/bobaedream-vin-check": "bobaedream_vin_check",
  "/mango-car-vin-check": "mango_car_vin_check",
  "/autowini-vin-check": "autowini_vin_check",
  "/hyundai-vin-check": "hyundai_vin_check",
  "/kia-vin-check": "kia_vin_check",
  "/genesis-vin-check": "genesis_vin_check",
  "/kgm-vin-check": "kgm_vin_check",
  "/renault-korea-vin-check": "renault_korea_vin_check",
  "/chevrolet-korea-vin-check": "chevrolet_korea_vin_check",
  "/bmw-vin-check": "bmw_vin_check",
  "/mercedes-benz-vin-check": "mercedes_benz_vin_check",
  "/audi-vin-check": "audi_vin_check",
  "/volkswagen-vin-check": "volkswagen_vin_check",
  "/toyota-vin-check": "toyota_vin_check",
  "/lexus-vin-check": "lexus_vin_check",
  "/volvo-vin-check": "volvo_vin_check",
  "/tesla-vin-check": "tesla_vin_check",
  "/porsche-vin-check": "porsche_vin_check",
  "/korean-car-listing-sites": "korean_car_listing_sites",
  "/terms": "terms",
  "/privacy": "privacy",
  "/refunds": "refunds",
  "/cars/usa": "country_usa",
  "/cars/korea": "country_korea",
  "/cars/canada": "country_canada",
  "/cars/china": "country_china",
  "/cars/japan": "country_japan",
  "/cars/uae": "country_uae",
  "/sign-in": "auth",
  "/sign-up": "sign_up",
  "/dashboard": "dashboard",
  "/dashboard/account": "dashboard",
  "/dashboard/help": "dashboard",
  "/dashboard/loyalty": "dashboard",
  "/checkout": "checkout",
  "/purchases": "purchases",
  "/vin/processing": "vin_result",
  "/forgot-password": "forgot_password",
  "/reset-password": "reset_password",
};

export function resolvePageKey(rest: string): SeoPageKey {
  const exact = PATH_TO_SEO_KEY[rest];
  if (exact) return exact;

  if (rest.startsWith("/cars/")) {
    const slug = rest.split("/").filter(Boolean)[1]?.toLowerCase();
    if (slug && VALID_COUNTRY_SLUGS.has(slug)) {
      if (slug === "korea") return "country_korea";
      if (slug === "canada") return "country_canada";
      if (slug === "china") return "country_china";
      if (slug === "japan") return "country_japan";
      if (slug === "uae") return "country_uae";
      return "country_usa";
    }
    return "not_found";
  }

  if (rest.startsWith("/vin/")) return "vin_result";

  return "not_found";
}

const NOINDEX_PREFIXES = [
  ...noindexBrandPaths,
  "/adminx",
  "/sign-in",
  "/sign-up",
  "/dashboard",
  "/checkout",
  "/purchases",
  "/forgot-password",
  "/reset-password",
  "/set-password",
  "/terms",
  "/privacy",
  "/refunds",
];

export function isNoIndexPath(rest: string, pageKey: SeoPageKey): boolean {
  if (pageKey === "not_found") return true;
  if (isIndexableVinRest(rest)) return false;
  if (NOINDEX_PREFIXES.some((p) => rest === p || rest.startsWith(`${p}/`))) return true;
  if (rest === "/vin/processing" || rest.startsWith("/vin/processing/")) return true;
  return rest.startsWith("/vin/");
}

export function resolveSeoFromPath(
  pathname: string,
  basePath = "",
): {
  lang: SeoLang;
  rest: string;
  pageKey: SeoPageKey;
  noIndex: boolean;
} {
  const normalized = stripAppBasePath(pathname.split("?")[0], basePath);
  const m = normalized.match(new RegExp(`^/(${LANG_PATH_ALT})(/.*)?$`));
  const lang = (m?.[1] ?? "en") as SeoLang;
  const rest = (m?.[2] ?? "").replace(/\/$/, "") || "";
  const pageKey = resolvePageKey(rest);
  const noIndex = isNoIndexPath(rest, pageKey);
  return { lang, rest, pageKey, noIndex };
}

export function getSeoEntry(lang: SeoLang, pageKey: SeoPageKey) {
  const page = SEO_DATA[pageKey] ?? SEO_DATA.not_found;
  return page[lang] ?? page.en;
}

export function buildCanonicalPath(lang: SeoLang, rest: string): string {
  if (!rest) return lang === "en" ? "/" : `/${lang}`;
  return `/${lang}${rest}`;
}

export function getRouteSeo(
  pathname: string,
  basePath = "",
  pageKeyOverride?: SeoPageKey,
) {
  const resolved = resolveSeoFromPath(pathname, basePath);
  const pageKey = pageKeyOverride ?? resolved.pageKey;

  if (isIndexableVinRest(resolved.rest)) {
    const vin = normalizeVin(resolved.rest.replace(/^\/vin\//, ""));
    const lang = resolved.lang as VinSeoLang;
    const seo = buildVinPageSeo(lang, { vin }, SITE_ORIGIN);
    return {
      title: seo.title,
      description: seo.description,
      lang: resolved.lang,
      canonicalPath: seo.canonicalPath,
      noIndex: false,
      jsonLd: seo.jsonLd,
      ogImage: seo.ogImage,
      ogImageAlt: seo.title,
      favicons: resolveFavicons(undefined, basePath),
    };
  }

  const seo = getSeoEntry(resolved.lang, pageKey);
  const ogImage = resolvePageOgImage(pageKey, resolved.lang, basePath);
  const canonicalPath = buildCanonicalPath(resolved.lang, resolved.rest);
  const canonicalUrl = canonicalPath === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${canonicalPath}`;
  const absoluteOgImage = ogImage
    ? (ogImage.startsWith("http") ? ogImage : `${SITE_ORIGIN}${ogImage}`)
    : undefined;

  const countryJsonLd =
    (pageKey === "country_usa" || pageKey === "country_korea" || pageKey === "country_canada"
      || pageKey === "country_china" || pageKey === "country_japan" || pageKey === "country_uae")
      ? buildCountryPageJsonLd({
          pageKey,
          title: seo.title,
          description: seo.description,
          canonicalUrl,
          lang: HREFLANG_MAP[resolved.lang],
          ogImage: absoluteOgImage,
        })
      : undefined;

  return {
    ...seo,
    lang: resolved.lang,
    canonicalPath,
    noIndex: resolved.noIndex || pageKey === "not_found",
    favicons: resolveFavicons(pageKey, basePath),
    ogImage,
    ogImageAlt: seo.title,
    jsonLd: countryJsonLd,
  };
}
