/** Shared VIN report page SEO — titles, descriptions, JSON-LD, URL parsing. */

export const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/i;

export const VIN_SEO_LANGS = ["en", "ru", "ar"] as const;
export type VinSeoLang = (typeof VIN_SEO_LANGS)[number];

function seoLang<T>(dict: Partial<Record<VinSeoLang, T>>, lang: VinSeoLang): T {
  const v = dict[lang] ?? dict.en;
  if (v == null) throw new Error("Missing SEO string for " + lang);
  return v;
}


export type VinSeoVehicle = {
  vin: string;
  make?: string | null;
  model?: string | null;
  year?: number | null;
  trim?: string | null;
  engine?: string | null;
  transmission?: string | null;
  color?: string | null;
  country?: string | null;
  bodyType?: string | null;
  fuelType?: string | null;
  thumbnailUrl?: string | null;
};

export function normalizeVin(vin: string): string {
  return String(vin ?? "").trim().toUpperCase();
}

export function isValidVin(vin: string): boolean {
  return VIN_RE.test(normalizeVin(vin));
}

/** Path after lang prefix, e.g. `/vin/WBA…` or `/vin/processing`. */
export function isIndexableVinRest(rest: string): boolean {
  const m = rest.match(/^\/vin\/([^/]+)$/);
  if (!m) return false;
  const segment = m[1]!.toLowerCase();
  if (segment === "processing") return false;
  return isValidVin(segment);
}

export function parseVinPagePath(pathname: string): { lang: VinSeoLang; vin: string; rest: string } | null {
  const path = pathname.split("?")[0]!.replace(/\/$/, "") || "/";
  const m = path.match(/^\/(en|ru|ar)(\/vin\/([A-HJ-NPR-Z0-9]{17}))$/i);
  if (!m?.[3]) return null;
  const vin = normalizeVin(m[3]);
  if (!isValidVin(vin)) return null;
  return { lang: m[1] as VinSeoLang, vin, rest: `/vin/${vin}` };
}

export function buildVehicleTitle(v: VinSeoVehicle): string {
  const vin = normalizeVin(v.vin);
  if (v.make) {
    return [v.year ? String(v.year) : null, v.make, v.model ?? null].filter(Boolean).join(" ");
  }
  return `VIN ${vin}`;
}

export function vehicleHasIdentity(v: VinSeoVehicle): boolean {
  return !!v.make;
}

function specSnippet(v: VinSeoVehicle): string {
  const parts: string[] = [];
  if (v.trim) parts.push(v.trim);
  if (v.engine) parts.push(v.engine);
  if (v.transmission) parts.push(v.transmission);
  if (v.bodyType) parts.push(v.bodyType);
  if (v.fuelType) parts.push(v.fuelType);
  if (v.color) parts.push(v.color);
  return parts.slice(0, 3).join(" · ");
}

type TitleFn = (vehicle: string, vin: string) => string;
type DescFn = (vehicle: string, vin: string, specs: string) => string;

const TITLES: Partial<Record<VinSeoLang, TitleFn>> = {
  en: (vehicle, vin) => `${vehicle} — ${vin}`,
  ar: (vehicle, vin) => `${vehicle} — ${vin}`,
  ru: (vehicle, vin) => `${vehicle} — ${vin}`,
};

const VIN_ONLY_TITLES: Partial<Record<VinSeoLang, (vin: string) => string>> = {
  en: (vin) => `VIN ${vin} — Vehicle History Report | KoreaVINCheck`,
  ar: (vin) => `VIN ${vin} — تقرير تاريخ المركبة | KoreaVINCheck`,
  ru: (vin) => `VIN ${vin} — отчёт по истории авто | KoreaVINCheck`,
};

const LOCKED_DESCRIPTIONS: Partial<Record<VinSeoLang, DescFn>> = {
  en: (vehicle, vin, specs) => {
    const specsPart = specs ? ` ${specs}.` : "";
    return `Preview ${vehicle} VIN ${vin}. Basic specs are free — unlock the full report for mileage, accidents, ownership, insurance and auction history.${specsPart} KoreaVINCheck.com.`;
  },
  ar: (vehicle, vin, specs) => {
    const specsPart = specs ? ` ${specs}.` : "";
    return `معاينة ${vehicle} VIN ${vin}. المواصفات الأساسية مجانية — افتح التقرير الكامل للمسافة المقطوعة والحوادث والملكية والتأمين والمزادات.${specsPart} KoreaVINCheck.com.`;
  },
  ru: (vehicle, vin, specs) => {
    const specsPart = specs ? ` ${specs}.` : "";
    return `Предпросмотр ${vehicle} VIN ${vin}. Базовые данные бесплатно — откройте полный отчёт о пробеге, ДТП, владельцах, страховании и аукционах.${specsPart} KoreaVINCheck.com.`;
  },
};

const LOCKED_VIN_ONLY_DESCRIPTIONS: Partial<Record<VinSeoLang, (vin: string) => string>> = {
  en: (vin) => `Preview VIN ${vin} on KoreaVINCheck.com — unlock the full vehicle history report.`,
  ar: (vin) => `معاينة VIN ${vin} على KoreaVINCheck.com — افتح تقرير تاريخ المركبة الكامل.`,
  ru: (vin) => `Предпросмотр VIN ${vin} на KoreaVINCheck.com — откройте полный отчёт по истории авто.`,
};

type SsrLabels = {
  vin: string;
  make: string;
  model: string;
  year: string;
  engine: string;
  transmission: string;
  color: string;
  country: string;
  intro: string;
  cta: string;
};

const SSR_LABELS: Partial<Record<VinSeoLang, SsrLabels>> = {
  en: {
    vin: "VIN",
    make: "Make",
    model: "Model",
    year: "Year",
    engine: "Engine",
    transmission: "Transmission",
    color: "Color",
    country: "Country",
    intro: "Free preview of {vehicle} with basic specifications. Unlock the full report for mileage, accidents, ownership changes, insurance claims, and auction records.",
    cta: "Unlock the full vehicle history report on KoreaVINCheck.com.",
  },
  ar: {
    vin: "VIN",
    make: "الشركة",
    model: "الطراز",
    year: "السنة",
    engine: "المحرك",
    transmission: "ناقل الحركة",
    color: "اللون",
    country: "البلد",
    intro: "معاينة مجانية لـ {vehicle} مع المواصفات الأساسية. افتح التقرير الكامل للمسافة المقطوعة والحوادث وتغييرات الملكية ومطالبات التأمين وسجلات المزادات.",
    cta: "افتح تقرير تاريخ المركبة الكامل على KoreaVINCheck.com.",
  },
  ru: {
    vin: "VIN",
    make: "Марка",
    model: "Модель",
    year: "Год",
    engine: "Двигатель",
    transmission: "КПП",
    color: "Цвет",
    country: "Страна",
    intro: "Бесплатный предпросмотр {vehicle} с базовыми данными. Откройте полный отчёт о пробеге, ДТП, смене владельцев, страховании и аукционах.",
    cta: "Откройте полный отчёт по истории авто на KoreaVINCheck.com.",
  },
};

export type VinSsrLink = { href: string; label: string };

export type VinSsrBodyContent = {
  heading: string;
  vin: string;
  vinLabel: string;
  intro: string;
  specs: Array<{ label: string; value: string }>;
  cta: string;
  links?: VinSsrLink[];
  /** Optional unique locked findings paragraph (no accident counts). */
  findingsSummary?: string;
};

type SsrNavLabels = {
  home: string;
  pricing: string;
  howItWorks: string;
  freeDecoder: string;
  faq: string;
};

const SSR_NAV: Partial<Record<VinSeoLang, SsrNavLabels>> = {
  en: { home: "Check VIN", pricing: "Pricing", howItWorks: "How it works", freeDecoder: "Free VIN Decoder", faq: "FAQ" },
  ar: { home: "تحقق من VIN", pricing: "الأسعار", howItWorks: "كيف يعمل", freeDecoder: "فك تشفير VIN مجاني", faq: "الأسئلة الشائعة" },
  ru: { home: "Проверить VIN", pricing: "Цены", howItWorks: "Как это работает", freeDecoder: "Бесплатный VIN-декодер", faq: "FAQ" },
};

export function buildVinSsrNavLinks(lang: VinSeoLang): VinSsrLink[] {
  const nav = seoLang(SSR_NAV, lang);
  const base = `/${lang}`;
  return [
    { href: base, label: nav.home },
    { href: `${base}/pricing`, label: nav.pricing },
    { href: `${base}/how-it-works`, label: nav.howItWorks },
    { href: `${base}/faq`, label: nav.faq },
  ];
}

const DESCRIPTIONS: Partial<Record<VinSeoLang, DescFn>> = {
  en: (vehicle, vin, specs) => {
    const specsPart = specs ? ` ${specs}.` : "";
    return `Check ${vehicle} VIN ${vin}: mileage, accidents, ownership history, insurance & auction records.${specsPart} Instant full report on KoreaVINCheck.com.`;
  },
  ar: (vehicle, vin, specs) => {
    const specsPart = specs ? ` ${specs}.` : "";
    return `تحقق من ${vehicle} VIN ${vin}: الكيلومترات، الحوادث، سجل الملكية، التأمين ومزادات البيع.${specsPart} تقرير فوري على KoreaVINCheck.com.`;
  },
  ru: (vehicle, vin, specs) => {
    const specsPart = specs ? ` ${specs}.` : "";
    return `Проверьте ${vehicle} VIN ${vin}: пробег, ДТП, история владельцев, страхование и аукционы.${specsPart} Мгновенный отчёт на KoreaVINCheck.com.`;
  },
};

const VIN_ONLY_DESCRIPTIONS: Partial<Record<VinSeoLang, (vin: string) => string>> = {
  en: (vin) => `Check VIN ${vin}: mileage, accidents, ownership history, insurance & auction records. Instant full report on KoreaVINCheck.com.`,
  ar: (vin) => `تحقق من VIN ${vin}: الكيلومترات، الحوادث، سجل الملكية، التأمين ومزادات البيع. تقرير فوري على KoreaVINCheck.com.`,
  ru: (vin) => `Проверьте VIN ${vin}: пробег, ДТП, история владельцев, страхование и аукционы. Мгновенный отчёт на KoreaVINCheck.com.`,
};

export function buildVinOnlyPageTitle(lang: VinSeoLang, vin: string): string {
  const fn = seoLang(VIN_ONLY_TITLES, lang);
  return fn(normalizeVin(vin));
}

export function buildVinOnlyPageDescription(lang: VinSeoLang, vin: string): string {
  const fn = seoLang(VIN_ONLY_DESCRIPTIONS, lang);
  return fn(normalizeVin(vin));
}

export function buildVinPageTitle(lang: VinSeoLang, vehicle: VinSeoVehicle): string {
  const vin = normalizeVin(vehicle.vin);
  if (!vehicleHasIdentity(vehicle)) {
    return buildVinOnlyPageTitle(lang, vin);
  }
  const fn = seoLang(TITLES, lang);
  return fn(buildVehicleTitle(vehicle), vin);
}

export function buildVinPageDescription(
  lang: VinSeoLang,
  vehicle: VinSeoVehicle,
  opts?: { locked?: boolean; findingsSummary?: string | null },
): string {
  const vin = normalizeVin(vehicle.vin);
  const locked = opts?.locked !== false;
  const findings = opts?.findingsSummary?.trim();

  if (locked && findings) {
    return `${findings} KoreaVINCheck.com.`;
  }

  if (!vehicleHasIdentity(vehicle)) {
    if (locked) {
      const fn = seoLang(LOCKED_VIN_ONLY_DESCRIPTIONS, lang);
      return fn(vin);
    }
    return buildVinOnlyPageDescription(lang, vin);
  }

  if (locked) {
    const fn = seoLang(LOCKED_DESCRIPTIONS, lang);
    return fn(buildVehicleTitle(vehicle), vin, specSnippet(vehicle));
  }

  const fn = seoLang(DESCRIPTIONS, lang);
  return fn(buildVehicleTitle(vehicle), vin, specSnippet(vehicle));
}

export function buildVinSsrBodyContent(
  lang: VinSeoLang,
  vehicle: VinSeoVehicle,
  opts?: { findingsSummary?: string | null },
): VinSsrBodyContent | null {
  if (!vehicleHasIdentity(vehicle)) return null;

  const labels = seoLang(SSR_LABELS, lang);
  const heading = buildVehicleTitle(vehicle);
  const specs: Array<{ label: string; value: string }> = [];

  if (vehicle.make) specs.push({ label: labels.make, value: vehicle.make });
  if (vehicle.model) specs.push({ label: labels.model, value: vehicle.model });
  if (vehicle.year != null) specs.push({ label: labels.year, value: String(vehicle.year) });
  if (vehicle.engine) specs.push({ label: labels.engine, value: vehicle.engine });
  if (vehicle.transmission) specs.push({ label: labels.transmission, value: vehicle.transmission });
  if (vehicle.color) specs.push({ label: labels.color, value: vehicle.color });
  if (vehicle.country) specs.push({ label: labels.country, value: vehicle.country });

  const findingsSummary = opts?.findingsSummary?.trim() || undefined;
  const intro = findingsSummary
    ?? labels.intro.replace("{vehicle}", heading);

  return {
    heading,
    vin: normalizeVin(vehicle.vin),
    vinLabel: labels.vin,
    intro,
    ...(findingsSummary ? { findingsSummary } : {}),
    specs,
    cta: labels.cta,
    links: buildVinSsrNavLinks(lang),
  };
}

export function buildVinOnlySsrBodyContent(lang: VinSeoLang, vin: string): VinSsrBodyContent {
  const normalized = normalizeVin(vin);
  const labels = seoLang(SSR_LABELS, lang);
  const titleFn = seoLang(VIN_ONLY_TITLES, lang);
  const descFn = seoLang(LOCKED_VIN_ONLY_DESCRIPTIONS, lang);

  return {
    heading: titleFn(normalized).replace(/\s*\|\s*KoreaVINCheck\s*$/i, ""),
    vin: normalized,
    vinLabel: labels.vin,
    intro: descFn(normalized),
    specs: [],
    cta: labels.cta,
    links: buildVinSsrNavLinks(lang),
  };
}

export function resolveVinSsrBodyContent(
  lang: VinSeoLang,
  vehicle: VinSeoVehicle,
  opts?: { findingsSummary?: string | null },
): VinSsrBodyContent {
  return buildVinSsrBodyContent(lang, vehicle, opts) ?? buildVinOnlySsrBodyContent(lang, vehicle.vin);
}

/** Resolve relative API image paths to absolute URLs for Open Graph / Twitter cards. */
export function resolveAbsoluteAssetUrl(origin: string, url: string | null | undefined): string | undefined {
  const trimmed = String(url ?? "").trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const base = origin.replace(/\/$/, "");
  return trimmed.startsWith("/") ? `${base}${trimmed}` : `${base}/${trimmed}`;
}

export type VinPageSeo = {
  title: string;
  description: string;
  canonicalPath: string;
  /** When true, emit noindex (empty / missing report shells). Catalog reports stay indexable. */
  noIndex: boolean;
  jsonLd: Record<string, unknown>[];
  ogImage?: string;
  ogImageAlt?: string;
};

export function buildVinPageSeo(
  lang: VinSeoLang,
  vehicle: VinSeoVehicle,
  origin: string,
  opts?: {
    odometer?: number | null;
    isUnlocked?: boolean;
    findingsSummary?: string | null;
  },
): VinPageSeo {
  const vin = normalizeVin(vehicle.vin);
  const vehicleTitle = buildVehicleTitle(vehicle);
  const canonicalPath = `/${lang}/vin/${vin}`;
  const siteOrigin = origin.replace(/\/$/, "");
  const pageUrl = `${siteOrigin}${canonicalPath}`;
  const absoluteImage = resolveAbsoluteAssetUrl(siteOrigin, vehicle.thumbnailUrl);

  const isUnlocked = opts?.isUnlocked === true;
  const pageDescription = buildVinPageDescription(lang, vehicle, {
    locked: !isUnlocked,
    findingsSummary: !isUnlocked ? opts?.findingsSummary : undefined,
  });

  // Use WebPage + CreativeWork only — schema.org Vehicle rich results require
  // offers/review/aggregateRating (GSC "Invalid item"). We are a history report,
  // not a car listing, so do not emit @type Vehicle.
  const reportLd: Record<string, unknown> = {
    "@type": "CreativeWork",
    "@id": `${pageUrl}#report`,
    name: `${vehicleTitle} — VIN history report`,
    url: pageUrl,
    identifier: vin,
    ...(vehicle.year && { dateCreated: String(vehicle.year) }),
    ...(vehicle.make && { creator: { "@type": "Organization", name: vehicle.make } }),
    ...(absoluteImage && { image: absoluteImage }),
    ...(opts?.isUnlocked && opts.odometer != null && {
      description: `${vehicleTitle}. Odometer ${opts.odometer} km. VIN ${vin}.`,
    }),
  };

  const webPageLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: buildVinPageTitle(lang, vehicle),
    description: pageDescription,
    inLanguage: lang,
    isPartOf: { "@type": "WebSite", name: "KoreaVINCheck.com", url: siteOrigin },
    mainEntity: reportLd,
    primaryImageOfPage: absoluteImage ?? undefined,
  };

  const noIndex = !absoluteImage;

  return {
    title: buildVinPageTitle(lang, vehicle),
    description: pageDescription,
    canonicalPath,
    noIndex,
    jsonLd: noIndex ? [] : [webPageLd],
    ogImage: absoluteImage,
    ogImageAlt: vehicleTitle,
  };
}

export function escapeVinHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function buildVinSsrStyleBlock(): string {
  return `<style id="koreavincheck-vin-ssr-style">
      #root{position:relative;z-index:1;min-height:100vh}
      #root .app-boot-shell{position:relative;z-index:1;min-height:100vh}
      .koreavincheck-vin-ssr{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
    </style>`;
}

export function buildVinSsrBodyBlock(content: VinSsrBodyContent): string {
  const specRows = content.specs
    .map(
      (row) =>
        `          <dt>${escapeVinHtml(row.label)}</dt><dd>${escapeVinHtml(row.value)}</dd>`,
    )
    .join("\n");

  const specBlock = specRows
    ? `        <dl>
${specRows}
        </dl>`
    : "";

  const navLinks = (content.links ?? [])
    .filter((link) => link.href?.trim() && link.label?.trim())
    .map(
      (link) =>
        `          <li><a href="${escapeVinHtml(link.href)}">${escapeVinHtml(link.label)}</a></li>`,
    )
    .join("\n");

  const navBlock = navLinks
    ? `        <nav aria-label="Site navigation">
          <ul>
${navLinks}
          </ul>
        </nav>`
    : "";

  return `<main id="koreavincheck-vin-ssr" class="koreavincheck-vin-ssr">
      <article>
        <h1>${escapeVinHtml(content.heading)}</h1>
        <p><strong>${escapeVinHtml(content.vinLabel)}:</strong> ${escapeVinHtml(content.vin)}</p>
        <p class="lead">${escapeVinHtml(content.intro)}</p>
${content.findingsSummary && content.findingsSummary !== content.intro
  ? `        <p class="findings">${escapeVinHtml(content.findingsSummary)}</p>\n`
  : ""}${navBlock}
${specBlock}
        <p>${escapeVinHtml(content.cta)}</p>
      </article>
    </main>`;
}

export function removeVinSsrFromHtml(html: string): string {
  return html
    .replace(/\n?\s*<style id="koreavincheck-vin-ssr-style"[^>]*>[\s\S]*?<\/style>/g, "")
    .replace(/\n?\s*<main id="koreavincheck-vin-ssr"[\s\S]*?<\/main>/g, "");
}

export function injectVinSsrIntoHtml(html: string, content: VinSsrBodyContent | null | undefined): string {
  if (!content?.heading?.trim() || !content.intro?.trim()) return html;

  let out = removeVinSsrFromHtml(html);
  const bodyBlock = buildVinSsrBodyBlock(content);

  out = out.replace(
    /(<div id="root">[\s\S]*?<\/div>)(\s*<script type="module")/i,
    (_m, head, tail) => `${head}\n    ${bodyBlock}${tail}`,
  );

  if (!out.includes('id="koreavincheck-vin-ssr-style"')) {
    out = out.replace(/<\/head>/i, `${buildVinSsrStyleBlock()}\n  </head>`);
  }

  return out;
}

export {
  extractLockedPreviewSignals,
  buildLockedHistorySummary,
  lockedPreviewSignalsHaveFindings,
  sanitizeLockedPreviewSignalsForClient,
  LOCKED_PUBLIC_FORBIDDEN_KEYS,
  type LockedPreviewSignals,
} from "./locked-preview";

