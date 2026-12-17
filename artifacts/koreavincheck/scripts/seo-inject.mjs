/**
 * Shared SEO HTML injection — used by Vite dev plugin, prerender, and bootstrap generator.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  faviconAssetsForPageKey,
  withBasePath,
  DEFAULT_FAVICONS,
} from "./country-favicon-config.mjs";
import { isSeoOgPageKey, seoOgImagePath, SEO_OG_WIDTH, SEO_OG_HEIGHT } from "./seo-og-config.mjs";
import { vinSeoTemplates } from "./vin-seo-templates.mjs";
import {
  buildCountryPageJsonLd,
  buildHomeOrganizationJsonLd,
  buildPricingPageJsonLd,
  isCountrySeoPageKey,
} from "./country-page-json-ld.mjs";
import {
  injectMarketingSsrIntoHtml,
  removeMarketingSsrFromHtml,
  resolveMarketingSsrContent,
} from "./marketing-ssr-inject.mjs";
import {
  injectVinSsrIntoHtml,
  resolveVinSsrContent,
} from "./vin-ssr-inject.mjs";

const __dir = dirname(fileURLToPath(import.meta.url));
const seoData = JSON.parse(
  readFileSync(join(__dir, "../src/lib/seo-data.json"), "utf8"),
);

import { SUPPORTED_LANGS, HREFLANG_MAP as LANG_HREFLANG, OG_LOCALE_MAP as LANG_OG, LANG_PATH_ALT } from "./languages.mjs";

export const SEO_LANGS = SUPPORTED_LANGS;

/** Canonical indexable routes — keep in sync with src/lib/indexable-paths.json */
export const INDEXABLE_PRERENDER_PATHS = JSON.parse(
  readFileSync(join(__dir, "../src/lib/indexable-paths.json"), "utf8"),
);

export const PATH_TO_SEO_KEY = {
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
  "/checkout": "checkout",
  "/purchases": "purchases",
  "/vin/processing": "vin_result",
  "/forgot-password": "forgot_password",
  "/reset-password": "reset_password",
};

const VALID_COUNTRY_SLUGS = new Set(["usa", "korea", "canada", "china", "japan", "uae"]);

export const NOINDEX_BRAND_PATHS = JSON.parse(
  readFileSync(join(__dir, "../src/lib/noindex-brand-paths.json"), "utf8"),
);

const NOINDEX_EXACT = new Set([
  ...NOINDEX_BRAND_PATHS,
  "/sign-in",
  "/sign-up",
  "/dashboard",
  "/checkout",
  "/purchases",
  "/forgot-password",
  "/reset-password",
  "/set-password",
  "/vin/processing",
  "/terms",
  "/privacy",
  "/refunds",
]);

const NOINDEX_PREFIXES = ["/adminx", "/dashboard"];

const VIN_INDEX_RE = /^\/vin\/([A-HJ-NPR-Z0-9]{17})$/i;

export function isIndexableVinRest(rest) {
  const m = rest.match(VIN_INDEX_RE);
  return !!m && m[1].toLowerCase() !== "processing";
}

export function vinSeoFromRest(rest, lang) {
  const m = rest.match(VIN_INDEX_RE);
  if (!m) return null;
  const vin = m[1].toUpperCase();
  return vinSeoTemplates(vin, lang);
}

export function resolvePageKey(rest) {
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

export function isNoIndexPath(rest, pageKey) {
  if (pageKey === "not_found") return true;
  // VIN report URLs: default noindex in static bootstrap. Catalog pages that should
  // rank get index/follow from server inject + React when report data exists.
  if (isIndexableVinRest(rest)) return true;
  if (NOINDEX_EXACT.has(rest)) return true;
  if (NOINDEX_PREFIXES.some((p) => rest === p || rest.startsWith(`${p}/`))) return true;
  return rest.startsWith("/vin/");
}

export const HREFLANG_MAP = LANG_HREFLANG;
export const OG_LOCALE_MAP = LANG_OG;

export const SITE_ORIGIN = "https://koreavincheck.com";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function stripBasePath(pathname, basePath = "") {
  const base = basePath.replace(/\/$/, "");
  if (!base) return pathname;
  if (pathname === base) return "/";
  if (pathname.startsWith(`${base}/`)) return pathname.slice(base.length) || "/";
  return pathname;
}

/** Resolve SEO for a URL pathname like /sq/pricing */
export function resolveSeoForPath(pathname, basePath = "") {
  const path = stripBasePath(pathname.split("?")[0], basePath);
  const m = path.match(new RegExp(`^/(${LANG_PATH_ALT})(/.*)?$`));
  const lang = m?.[1] ?? "en";
  const rest = (m?.[2] ?? "").replace(/\/$/, "") || "";
  const vinSeo = isIndexableVinRest(rest) ? vinSeoFromRest(rest, lang) : null;
  const pageKey = resolvePageKey(rest);
  const page = seoData[pageKey] ?? seoData.not_found ?? seoData.home;
  const seo = vinSeo
    ?? (page ? (page[lang] ?? page.en ?? seoData.home.en) : seoData.home.en);
  const noIndex = isNoIndexPath(rest, pageKey);
  // English home indexes at apex https://koreavincheck.com/ (not /en).
  const canonicalPath = rest ? `/${lang}${rest}` : (lang === "en" ? "/" : `/${lang}`);
  const canonicalUrl = canonicalPath === "/"
    ? `${SITE_ORIGIN}/`
    : `${SITE_ORIGIN}${canonicalPath}`;
  const dir = lang === "ar" ? "rtl" : "ltr";
  const ogImage = seo.ogImage
    ?? (isSeoOgPageKey(pageKey)
      ? seoOgImagePath(pageKey, lang, basePath)
      // Pages without their own card share the localized home card (matches src/lib/seo-og-images.ts).
      : seoOgImagePath("home", lang, basePath));

  return {
    lang,
    dir,
    title: seo.title,
    description: seo.description,
    pageKey,
    rest,
    noIndex,
    canonicalPath,
    canonicalUrl,
    ogImage,
    ogImageAlt: seo.ogImageAlt ?? seo.title,
  };
}

function removeGeneratedSeoTags(html) {
  return html
    .replace(/\n?\s*<meta name="description"[^>]*>/g, "")
    .replace(/\n?\s*<meta name="robots"[^>]*>/g, "")
    .replace(/\n?\s*<meta property="og:[^"]+"[^>]*>/g, "")
    .replace(/\n?\s*<meta name="twitter:[^"]+"[^>]*>/g, "")
    .replace(/\n?\s*<link rel="canonical"[^>]*>/g, "")
    .replace(/\n?\s*<link rel="alternate" hreflang="[^"]+"[^>]*>/g, "")
    .replace(/\n?\s*<meta property="og:locale:alternate"[^>]*>/g, "")
    .replace(/\n?\s*<script id="koreavincheck-json-ld"[^>]*>[\s\S]*?<\/script>/g, "");
}

let lastmodStore = null;
function lastmodFor(resolved) {
  if (!lastmodStore) {
    try {
      lastmodStore = JSON.parse(readFileSync(join(__dir, "../src/lib/sitemap-lastmod.json"), "utf8"));
    } catch {
      lastmodStore = {};
    }
  }
  return lastmodStore[`${resolved.lang}${resolved.rest || "/"}`]?.d;
}

function buildGenericWebPageJsonLd(resolved) {
  if (!resolved.rest) return undefined;
  const absoluteOg = resolved.ogImage
    ? (String(resolved.ogImage).startsWith("/") ? `${SITE_ORIGIN}${resolved.ogImage}` : resolved.ogImage)
    : undefined;
  const node = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${resolved.canonicalUrl}#webpage`,
    url: resolved.canonicalUrl,
    name: resolved.title,
    description: resolved.description,
    inLanguage: HREFLANG_MAP[resolved.lang],
    isPartOf: { "@type": "WebSite", "@id": `${SITE_ORIGIN}/#website`, name: "KoreaVINCheck", url: SITE_ORIGIN },
  };
  if (absoluteOg) node.primaryImageOfPage = { "@type": "ImageObject", url: absoluteOg };
  const modified = lastmodFor(resolved);
  if (modified) node.dateModified = modified;
  return node;
}

function buildJsonLdScript(resolved) {
  if (resolved.noIndex) return "";

  let jsonLd;

  if (resolved.pageKey === "home") {
    jsonLd = buildHomeOrganizationJsonLd(SITE_ORIGIN, resolved.description);
  } else if (resolved.pageKey === "pricing") {
    // Static SSR offer uses the public discount default; SPA updates with live pricing.
    jsonLd = buildPricingPageJsonLd({
      name: resolved.title,
      description: resolved.description,
      canonicalUrl: resolved.canonicalUrl,
      price: 13.99,
      currency: "USD",
      origin: SITE_ORIGIN,
    });
  } else if (isCountrySeoPageKey(resolved.pageKey)) {
    const absoluteOg = resolved.ogImage
      ? (String(resolved.ogImage).startsWith("/")
        ? `${SITE_ORIGIN}${resolved.ogImage}`
        : resolved.ogImage)
      : undefined;

    jsonLd = buildCountryPageJsonLd({
      pageKey: resolved.pageKey,
      title: resolved.title,
      description: resolved.description,
      canonicalUrl: resolved.canonicalUrl,
      lang: HREFLANG_MAP[resolved.lang],
      ogImage: absoluteOg,
    });
  } else {
    // Guides, FAQ, how-it-works: a static WebPage node (the client swaps in Breadcrumb/FAQ nodes on hydration).
    jsonLd = buildGenericWebPageJsonLd(resolved);
  }

  if (!jsonLd) return "";

  const safeJson = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
  return `\n    <script id="koreavincheck-json-ld" type="application/ld+json">${safeJson}</script>`;
}

function buildSeoHeadBlock(resolved) {
  const { lang, title, description, noIndex, canonicalUrl, rest, ogImage, ogImageAlt } = resolved;
  const lines = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${noIndex ? "noindex, nofollow" : "index, follow"}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:locale" content="${OG_LOCALE_MAP[lang]}" />`,
    `<meta property="og:site_name" content="KoreaVINCheck" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];

  if (ogImage) {
    const absoluteOgImage = String(ogImage).startsWith("/") ? `${SITE_ORIGIN}${ogImage}` : ogImage;
    lines.push(`<meta property="og:image" content="${escapeHtml(absoluteOgImage)}" />`);
    lines.push(`<meta name="twitter:image" content="${escapeHtml(absoluteOgImage)}" />`);
    if (String(absoluteOgImage).startsWith("https://")) {
      lines.push(`<meta property="og:image:secure_url" content="${escapeHtml(absoluteOgImage)}" />`);
    }
    if (ogImageAlt) {
      lines.push(`<meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}" />`);
    }
    lines.push(`<meta property="og:image:width" content="${SEO_OG_WIDTH}" />`);
    lines.push(`<meta property="og:image:height" content="${SEO_OG_HEIGHT}" />`);
  }

  if (!noIndex) {
    for (const l of SEO_LANGS) {
      const href = rest
        ? `${SITE_ORIGIN}/${l}${rest}`
        : (l === "en" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}/${l}`);
      lines.push(
        `<link rel="alternate" hreflang="${HREFLANG_MAP[l]}" href="${escapeHtml(href)}" />`,
      );
    }
    lines.push(
      `<link rel="alternate" hreflang="x-default" href="${escapeHtml(
        rest ? `${SITE_ORIGIN}/en${rest}` : `${SITE_ORIGIN}/`,
      )}" />`,
    );
    for (const l of SEO_LANGS) {
      if (l === lang) continue;
      lines.push(
        `<meta property="og:locale:alternate" content="${OG_LOCALE_MAP[l]}" />`,
      );
    }
  }

  return `\n    ${lines.join("\n    ")}\n${buildJsonLdScript(resolved)}`;
}

function resolveFavicons(pageKey, basePath = "") {
  const country = faviconAssetsForPageKey(pageKey);
  const assets = country ?? DEFAULT_FAVICONS;
  return {
    icon16: withBasePath(assets.icon16, basePath),
    icon32: withBasePath(assets.icon32, basePath),
    apple: withBasePath(assets.apple, basePath),
  };
}

function applyFaviconLinks(html, pageKey, basePath = "") {
  const { icon16, icon32, apple } = resolveFavicons(pageKey, basePath);
  return html
    .replace(
      /<link rel="icon" type="image\/png" sizes="32x32" href="[^"]*" \/>/i,
      `<link rel="icon" type="image/png" sizes="32x32" href="${escapeHtml(icon32)}" />`,
    )
    .replace(
      /<link rel="icon" type="image\/png" sizes="16x16" href="[^"]*" \/>/i,
      `<link rel="icon" type="image/png" sizes="16x16" href="${escapeHtml(icon16)}" />`,
    )
    .replace(
      /<link rel="apple-touch-icon" sizes="180x180" href="[^"]*" \/>/i,
      `<link rel="apple-touch-icon" sizes="180x180" href="${escapeHtml(apple)}" />`,
    );
}

/** Inject localized SEO into an HTML document string (for SSR-like prerender + Vite dev). */
export function injectSeoIntoHtml(html, pathname, basePath = "") {
  const resolved = resolveSeoForPath(pathname, basePath);
  let out = removeGeneratedSeoTags(html);
  out = applyFaviconLinks(out, resolved.pageKey, basePath);

  out = out.replace(/<html([^>]*)>/i, (_match, attrs) => {
    const cleaned = String(attrs)
      .replace(/\s*lang="[^"]*"/gi, "")
      .replace(/\s*dir="[^"]*"/gi, "");
    return `<html${cleaned} lang="${resolved.lang}" dir="${resolved.dir}">`;
  });

  out = out.replace(
    /<title>[^<]*<\/title>/i,
    `<title>${escapeHtml(resolved.title)}</title>`,
  );

  const seoBlock = buildSeoHeadBlock(resolved);
  out = out.replace(/<\/title>/i, () => `</title>${seoBlock}`);

  // Drop any SSR block baked into the template (the Vite build injects the home one).
  out = removeMarketingSsrFromHtml(out);
  if (!resolved.noIndex) {
    const ssrContent = resolveMarketingSsrContent(resolved.pageKey, resolved.rest, resolved.lang);
    if (ssrContent) {
      out = injectMarketingSsrIntoHtml(out, ssrContent);
    }
  }

  if (isIndexableVinRest(resolved.rest)) {
    const vinSsrContent = resolveVinSsrContent(resolved.rest, resolved.lang);
    if (vinSsrContent) {
      out = injectVinSsrIntoHtml(out, vinSsrContent);
    }
  }

  return out;
}

/** Auth shells are prerendered with noindex + home OG image for Facebook ads scrapes. */
export const AUTH_PRERENDER_PATHS = ["/sign-in", "/sign-up"];

/** Indexable marketing routes plus auth shells (auth stays noindex). */
export function getPrerenderPaths() {
  return [...INDEXABLE_PRERENDER_PATHS, ...NOINDEX_BRAND_PATHS, ...AUTH_PRERENDER_PATHS];
}

export { seoData };
