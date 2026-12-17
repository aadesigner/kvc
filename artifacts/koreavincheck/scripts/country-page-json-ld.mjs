/**
 * WebPage + Service JSON-LD for country landing pages (USA / Korea / Canada).
 * Used by prerender (seo-inject) and the client bundle (via Vite import).
 */

const BRAND_NAME = "KoreaVINCheck";
const BRAND_DOMAIN = "koreavincheck.com";

const COUNTRY_PAGE_KEYS = new Set(["country_usa", "country_korea", "country_canada", "country_china", "country_japan", "country_uae"]);

const AREA_SERVED = {
  country_usa: "United States",
  country_korea: "South Korea",
  country_canada: "Canada",
  country_china: "China",
  country_japan: "Japan",
  country_uae: "United Arab Emirates",
};

/** @param {string} lang BCP 47 tag, e.g. en, sq-AL, uk-UA */
export function buildCountryPageJsonLd({
  pageKey,
  title,
  description,
  canonicalUrl,
  lang,
  ogImage,
}) {
  if (!COUNTRY_PAGE_KEYS.has(pageKey)) return undefined;

  const areaServed = AREA_SERVED[pageKey];
  const webpageId = `${canonicalUrl}#webpage`;
  const serviceId = `${canonicalUrl}#service`;

  const webpage = {
    "@type": "WebPage",
    "@id": webpageId,
    url: canonicalUrl,
    name: title.replace(/\s*\|\s*(?:koreavincheck\.com|KoreaVINCheck)\s*$/i, "").trim(),
    description,
    inLanguage: lang,
    isPartOf: {
      "@type": "WebSite",
      "@id": "https://koreavincheck.com/#website",
      name: BRAND_NAME,
      url: "https://koreavincheck.com",
    },
  };

  if (ogImage) {
    webpage.primaryImageOfPage = { "@type": "ImageObject", url: ogImage };
  }

  const service = {
    "@type": "Service",
    "@id": serviceId,
    name: title.replace(/\s*\|\s*(?:koreavincheck\.com|KoreaVINCheck)\s*$/i, "").trim(),
    description,
    url: canonicalUrl,
    provider: {
      "@type": "Organization",
      name: BRAND_NAME,
      url: "https://koreavincheck.com",
    },
    areaServed: { "@type": "Country", name: areaServed },
    serviceType: "Vehicle history report",
  };

  return {
    "@context": "https://schema.org",
    "@graph": [webpage, service],
  };
}

export function isCountrySeoPageKey(pageKey) {
  return COUNTRY_PAGE_KEYS.has(pageKey);
}

/** Organization schema for the homepage (prerender + optional client reuse). */
export function buildHomeOrganizationJsonLd(origin, description) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${origin}/#organization`,
      name: BRAND_NAME,
      alternateName: BRAND_DOMAIN,
      url: origin,
      logo: `${origin}/apple-touch-icon.png`,
      description,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${origin}/#website`,
      name: BRAND_NAME,
      alternateName: BRAND_DOMAIN,
      url: origin,
      inLanguage: ["en", "ru", "ar"],
      publisher: { "@id": `${origin}/#organization` },
    },
  ];
}

/**
 * Pricing page — WebPage + Service + Offer (never Product).
 * Avoids GSC Product rich-result warnings for missing review/aggregateRating.
 */
export function buildPricingPageJsonLd({
  name,
  description,
  canonicalUrl,
  price,
  currency = "USD",
  origin = "https://koreavincheck.com",
}) {
  const validUntil = new Date();
  validUntil.setFullYear(validUntil.getFullYear() + 1);
  const priceNum = Number(price);
  const priceStr = Number.isFinite(priceNum) ? priceNum.toFixed(2) : "13.99";

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name,
    description,
    isPartOf: { "@type": "WebSite", name: BRAND_NAME, url: origin },
    mainEntity: {
      "@type": "Service",
      name,
      description,
      provider: { "@type": "Organization", name: BRAND_NAME, url: origin },
      offers: {
        "@type": "Offer",
        url: canonicalUrl,
        priceCurrency: currency,
        price: priceStr,
        availability: "https://schema.org/OnlineOnly",
        priceValidUntil: validUntil.toISOString().split("T")[0],
      },
    },
  };
}
