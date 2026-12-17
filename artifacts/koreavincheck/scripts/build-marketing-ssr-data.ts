/**
 * Snapshot marketing SSR body copy for prerender + server inject.
 * Run: pnpm exec tsx scripts/build-marketing-ssr-data.ts
 */
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { MarketingSsrContent, MarketingSsrData } from "@workspace/marketing-page-seo";
import { SUPPORTED_LANGS, type Language } from "../src/lib/languages";
import { GUIDE_SLUGS, guideDoc, guideLabel, type GuideSlug } from "../src/content/korea-guides";
import { INDEXED_BRANDS, PRIORITY_BRAND_SLUGS, brandMeta, brandSeoKey, brandText } from "../src/content/korea-brands";
import { brandDeep } from "../src/content/brands/deep";
import {
  HUB_SEO_KEY,
  HUB_SLUG,
  LISTINGS,
  listingSeoKey,
  listingText,
  listingDeep,
  type ListingSlug,
} from "../src/content/korea-listings";

const __dir = dirname(fileURLToPath(import.meta.url));
const i18nDir = join(__dir, "../src/i18n");
const outPath = join(__dir, "marketing-ssr-data.json");
const libOutPath = join(__dir, "../src/lib/marketing-ssr-data.json");
const workspaceOutPath = join(__dir, "../../../lib/marketing-page-seo/marketing-ssr-data.json");

type Dict = Record<string, string>;

function loadI18n(lang: Language): Dict {
  const raw = readFileSync(join(i18nDir, `${lang}.json`), "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(raw) as Dict;
}

function pick(t: Dict, key: string): string {
  return (t[key] ?? "").trim();
}

function bullets(t: Dict, keys: string[]): string[] {
  return keys.map((key) => pick(t, key)).filter(Boolean);
}

function section(t: Dict, titleKey: string, bodyKey: string) {
  const title = pick(t, titleKey);
  const body = pick(t, bodyKey);
  if (!title || !body) return null;
  return { title, body };
}

function loadKvd(lang: Language): Dict {
  const raw = readFileSync(join(i18nDir, "kvd", `${lang}.json`), "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(raw) as Dict;
}

function listingNavLinks(lang: Language): { href: string; label: string }[] {
  const kvd = loadKvd(lang);
  return [
    ...LISTINGS.map((l) => ({
      href: `/${lang}/${l.slug}`,
      label: kvd.kv_ls_go!.replaceAll("{name}", l.name),
    })),
    { href: `/${lang}/${HUB_SLUG}`, label: kvd.kv_ls_all! },
  ];
}

const stripTags = (s: string) => s.replace(/<\/?[a-z][^>]*>/gi, "");

function deepAsSections(list: { h: string; p?: string[]; items?: [string, string][] }[]) {
  return list.flatMap((d) => [
    ...(d.p?.length ? [{ title: d.h, body: d.p.join(" ") }] : []),
    ...(d.items ?? []).map(([title, body]) => ({ title: `${d.h}: ${title}`, body })),
  ]);
}

function listingPageContent(lang: Language, slug: ListingSlug): MarketingSsrContent {
  const x = listingText(lang, slug);
  const kvd = loadKvd(lang);
  return {
    h1: stripTags(x.h1),
    lead: x.lead,
    bullets: x.facts.map((f) => `${f.k}: ${f.v}`),
    sections: [
      ...deepAsSections(listingDeep(lang, slug)),
      { title: x.angleH, body: x.angleP },
      ...x.cards.map((c) => ({ title: c.t, body: `${c.d} ${c.r}` })),
      ...x.steps.map((s) => ({ title: s.t, body: s.d })),
      ...x.faqs.map((f) => ({ title: f.q, body: f.a })),
    ],
    links: [
      ...LISTINGS.filter((l) => l.slug !== slug).map((l) => ({
        href: `/${lang}/${l.slug}`,
        label: kvd.kv_ls_go!.replaceAll("{name}", l.name),
      })),
      { href: `/${lang}/${HUB_SLUG}`, label: kvd.kv_ls_all! },
    ],
  };
}

function listingHubContent(lang: Language): MarketingSsrContent {
  const kvd = loadKvd(lang);
  return {
    h1: stripTags(kvd.kv_hub_h1!),
    lead: kvd.kv_hub_lead!,
    bullets: [1, 2, 3, 4].map((n) => kvd[`kv_hub_t${n}_h`]!),
    sections: [
      ...deepAsSections(listingDeep(lang, "hub")),
      ...LISTINGS.map((l) => ({
        title: kvd.kv_ls_go!.replaceAll("{name}", l.name),
        body: listingText(lang, l.slug).hub,
      })),
      ...[1, 2, 3, 4].map((n) => ({ title: kvd[`kv_hub_t${n}_h`]!, body: kvd[`kv_hub_t${n}_p`]! })),
    ],
    links: listingNavLinks(lang),
  };
}

function marketingNavLinks(t: Dict, lang: Language): MarketingSsrContent["links"] {
  const base = `/${lang}`;
  return [
    { href: base, label: pick(t, "footer_check_vin") },
    { href: `${base}/pricing`, label: pick(t, "pricing") },
    { href: `${base}/how-it-works`, label: pick(t, "how_it_works") },
    { href: `${base}/faq`, label: pick(t, "faq") },
    { href: `${base}/korean-vin-check`, label: pick(t, "footer_korean_vin_check") },
    { href: `${base}/korea-car-history`, label: pick(t, "footer_korea_car_history") },
    { href: `${base}/korean-accident-history`, label: pick(t, "nav_accidents") },
    { href: `${base}/korean-mileage-check`, label: pick(t, "nav_mileage") },
    ...listingNavLinks(lang),
  ].filter((link) => link.label);
}

function withNavLinks(t: Dict, lang: Language, content: MarketingSsrContent): MarketingSsrContent {
  return { ...content, links: marketingNavLinks(t, lang) };
}

function homeContent(t: Dict, lang: Language): MarketingSsrContent {
  const recordH1 = `${pick(t, "home_h1")} ${pick(t, "home_h1_rest")}`.replace(/\s+/g, " ").trim();
  const h1 = recordH1 || `${pick(t, "hero_headline_1")} ${pick(t, "hero_headline_2")}`.replace(/\s+/g, " ").trim();

  const seoBody = pick(t, "seo_home_body");
  const seoMarkets = pick(t, "seo_home_markets");

  return withNavLinks(t, lang, {
    h1,
    lead: pick(t, "home_lead") || pick(t, "hero_subtext"),
    bullets: bullets(t, [
      "cycling_hidden_accidents",
      "cycling_salvage_titles",
      "cycling_mileage_rollbacks",
      "cycling_theft_records",
      ...(seoMarkets ? ["seo_home_markets"] : []),
    ]),
    sections: [
      seoBody
        ? {
            title: pick(t, "pricing_seo_product_name") || pick(t, "what_we_check") || "Vehicle history",
            body: seoBody,
          }
        : null,
      section(t, "what_we_check", "what_we_check_sub"),
      section(t, "report_mileage", "feature_mileage_seo"),
      section(t, "report_accidents", "feature_accidents_seo"),
      section(t, "report_salvage", "feature_salvage_seo"),
      section(t, "report_theft", "feature_theft_seo"),
      section(t, "how_it_works", "how_it_works_desc"),
      section(t, "faq_q1", "faq_a1"),
      section(t, "faq_q2", "faq_a2"),
      section(t, "faq_q3", "faq_a3"),
      section(t, "faq_q7", "faq_a7"),
      seoMarkets
        ? { title: pick(t, "home_stats_from") || "Markets", body: seoMarkets }
        : null,
    ].filter((row): row is { title: string; body: string } => row != null),
  });
}

function pricingContent(t: Dict, lang: Language): MarketingSsrContent {
  return withNavLinks(t, lang, {
    h1: `${pick(t, "pricing_hero_title_1")} ${pick(t, "pricing_hero_title_2")}`.trim(),
    lead: pick(t, "pricing_hero_lead"),
    bullets: bullets(t, [
      "pricing_feature_accidents",
      "report_mileage",
      "report_salvage",
      "report_theft",
      "pricing_seo_value_delivery_title",
      "pricing_guarantee_band_title",
    ]),
    sections: [
      section(t, "pricing_seo_title", "pricing_seo_sub"),
      section(t, "pricing_seo_value_pay_title", "pricing_seo_value_pay_desc"),
      section(t, "pricing_seo_value_account_title", "pricing_seo_value_account_desc"),
      section(t, "pricing_seo_value_delivery_title", "pricing_seo_value_delivery_desc"),
      section(t, "pricing_guarantee_band_title", "pricing_guarantee_band_sub"),
      section(t, "report_mileage", "feature_mileage_seo"),
      section(t, "report_accidents", "feature_accidents_seo"),
      section(t, "faq_q6", "faq_a6"),
      section(t, "faq_q7", "faq_a7"),
    ].filter((row): row is { title: string; body: string } => row != null),
  });
}

function howItWorksContent(t: Dict, lang: Language): MarketingSsrContent {
  return withNavLinks(t, lang, {
    h1: pick(t, "how_it_works"),
    lead: pick(t, "how_it_works_desc"),
    bullets: bullets(t, ["step_1_title", "step_2_title", "step_3_title"]),
    sections: [
      section(t, "step_1_title", "step_1_desc"),
      section(t, "step_2_title", "step_2_desc"),
      section(t, "step_3_title", "step_3_desc"),
      section(t, "what_we_check", "what_we_check_sub"),
      section(t, "report_mileage", "feature_mileage_seo"),
      section(t, "report_accidents", "feature_accidents_seo"),
      section(t, "faq_q3", "faq_a3"),
    ].filter((row): row is { title: string; body: string } => row != null),
  });
}

function faqContent(t: Dict, lang: Language): MarketingSsrContent {
  return withNavLinks(t, lang, {
    h1: pick(t, "faq_title"),
    lead: pick(t, "faq_subtitle"),
    bullets: bullets(t, [
      "faq_q1",
      "faq_q2",
      "faq_q3",
      "faq_q4",
      "faq_q6",
      "faq_q7",
      "faq_1_q",
      "faq_2_q",
      "faq_3_q",
    ]),
    sections: [
      section(t, "faq_q1", "faq_a1"),
      section(t, "faq_q2", "faq_a2"),
      section(t, "faq_q3", "faq_a3"),
      section(t, "faq_q4", "faq_a4"),
      section(t, "faq_q5", "faq_a5"),
      section(t, "faq_q6", "faq_a6"),
      section(t, "faq_q7", "faq_a7"),
      section(t, "faq_q8", "faq_a8"),
      section(t, "faq_1_q", "faq_1_a"),
      section(t, "faq_2_q", "faq_2_a"),
      section(t, "faq_3_q", "faq_3_a"),
    ].filter((row): row is { title: string; body: string } => row != null),
  });
}

function countryContent(t: Dict, lang: Language, prefix: string): MarketingSsrContent {
  const origin = pick(t, `${prefix}_headline_origin`);
  const verb = pick(t, `${prefix}_headline_verb`);
  const primary = pick(t, `${prefix}_cycling_0`);
  const h1 = `${verb} ${primary} ${origin}`.replace(/\s+/g, " ").trim();

  return withNavLinks(t, lang, {
    h1,
    lead: pick(t, `${prefix}_description`),
    bullets: bullets(t, [
      `${prefix}_included_0`,
      `${prefix}_included_1`,
      `${prefix}_included_2`,
      `${prefix}_included_3`,
      `${prefix}_cycling_1`,
      `${prefix}_cycling_2`,
    ]),
    sections: [
      section(t, `${prefix}_issues_sub`, `${prefix}_included_sub`),
      section(t, "report_mileage", `${prefix}_wwc_mileage_seo`),
      section(t, "report_accidents", `${prefix}_wwc_accidents_seo`),
      section(t, "report_salvage", `${prefix}_wwc_salvage_seo`),
      section(t, "report_theft", `${prefix}_wwc_theft_seo`),
      section(t, `${prefix}_faq_0_q`, `${prefix}_faq_0_a`),
      section(t, `${prefix}_faq_1_q`, `${prefix}_faq_1_a`),
      section(t, `${prefix}_faq_2_q`, `${prefix}_faq_2_a`),
    ].filter((row): row is { title: string; body: string } => row != null),
  });
}

const PAGE_BUILDERS: Record<string, (t: Dict, lang: Language) => MarketingSsrContent> = {
  home: homeContent,
  pricing: pricingContent,
  how_it_works: howItWorksContent,
  faq: faqContent,
  country_usa: (t, lang) => countryContent(t, lang, "country_usa"),
  country_korea: (t, lang) => countryContent(t, lang, "country_korea"),
  country_canada: (t, lang) => countryContent(t, lang, "country_canada"),
  country_china: (t, lang) => countryContent(t, lang, "country_china"),
  country_japan: (t, lang) => countryContent(t, lang, "country_japan"),
  country_uae: (t, lang) => countryContent(t, lang, "country_uae"),
};

function guidePageContent(lang: Language, slug: GuideSlug): MarketingSsrContent {
  const doc = guideDoc(lang, slug);
  return {
    h1: stripTags(doc.h1),
    lead: doc.lede,
    bullets: doc.notes.map((note) => `${note.k}: ${note.v}`),
    sections: [
      ...doc.sections.map((section) => ({ title: section.h, body: section.p.join(" ") })),
      ...doc.faqs.map((item) => ({ title: item.q, body: item.a })),
    ],
    links: GUIDE_SLUGS.filter((other) => other !== slug).map((other) => ({
      href: `/${lang}/${other}`,
      label: guideLabel(lang, other),
    })),
  };
}

for (const slug of GUIDE_SLUGS) {
  PAGE_BUILDERS[slug.replaceAll("-", "_")] = (_t, lang) => guidePageContent(lang, slug);
}
function brandPageContent(lang: Language, slug: string): MarketingSsrContent {
  const m = brandMeta(slug);
  const x = brandText(lang, slug);
  const deep = brandDeep(lang, slug);
  const sections: { title: string; body: string }[] = [
    ...(deep
      ? [
          { title: deep.vinH, body: deep.vin.join(" ") },
          ...deep.models.map(([name, text]) => ({ title: name, body: text })),
          { title: deep.claimsH, body: deep.claims.join(" ") },
        ]
      : []),
    { title: m.name, body: x.about.join(" ") },
    { title: x.faq[0], body: x.faq[1] },
  ];
  return {
    h1: stripTags(x.h1),
    lead: x.intro,
    bullets: x.checks.map(([title, desc]) => `${title}: ${desc}`),
    sections,
    links: [
      ...GUIDE_SLUGS.map((g) => ({ href: `/${lang}/${g}`, label: guideLabel(lang, g) })),
      ...INDEXED_BRANDS.filter((b) => b.slug !== slug && (PRIORITY_BRAND_SLUGS as readonly string[]).includes(b.slug)).map((b) => ({
        href: `/${lang}/${b.slug}`,
        label: b.name,
      })),
    ],
  };
}

for (const b of INDEXED_BRANDS) {
  PAGE_BUILDERS[brandSeoKey(b.slug)] = (_t, lang) => brandPageContent(lang, b.slug);
}
for (const l of LISTINGS) {
  PAGE_BUILDERS[listingSeoKey(l.slug)] = (_t, lang) => listingPageContent(lang, l.slug);
}
PAGE_BUILDERS[HUB_SEO_KEY] = (_t, lang) => listingHubContent(lang);

const data: MarketingSsrData = {};

for (const pageKey of Object.keys(PAGE_BUILDERS)) {
  data[pageKey as keyof MarketingSsrData] = {};
  const build = PAGE_BUILDERS[pageKey]!;
  for (const lang of SUPPORTED_LANGS) {
    const t = loadI18n(lang);
    const content = build(t, lang);
    if (content.h1 && content.lead) {
      data[pageKey as keyof MarketingSsrData]![lang] = content;
    }
  }
}

const json = `${JSON.stringify(data, null, 2)}\n`;
writeFileSync(outPath, json, "utf8");
writeFileSync(libOutPath, json, "utf8");
writeFileSync(workspaceOutPath, json, "utf8");

const seoDataSrc = join(__dir, "../src/lib/seo-data.json");
const workspaceSeoOut = join(__dir, "../../../lib/marketing-page-seo/marketing-seo-data.json");
copyFileSync(seoDataSrc, workspaceSeoOut);

console.log(`Wrote marketing SSR data → ${outPath}`);
