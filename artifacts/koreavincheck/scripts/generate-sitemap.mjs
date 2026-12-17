/**
 * Generates marketing-page sitemaps (no VIN URLs).
 * - public/sitemap-pages.xml  — urlset for indexable marketing routes
 * - public/sitemap.xml        — sitemap index (pages only; VIN shards cleared)
 *
 * Paths from src/lib/indexable-paths.json via seo-inject.mjs.
 * English URLs get the high priority. Other locales stay in hreflang at a lower priority.
 */
import { writeFileSync, readFileSync, readdirSync, existsSync, unlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { SUPPORTED_LANGS, HREFLANG_MAP } from "./languages.mjs";
import { createHash } from "node:crypto";
import { INDEXABLE_PRERENDER_PATHS, resolveSeoForPath } from "./seo-inject.mjs";
import { resolveMarketingSsrContent } from "./marketing-ssr-inject.mjs";

const ORIGIN = "https://koreavincheck.com";
/** English first in the urlset (primary), then the secondary languages. */
const LANGS = [
  ...SUPPORTED_LANGS.filter((l) => l === "en"),
  ...SUPPORTED_LANGS.filter((l) => l !== "en"),
];
const PATHS = INDEXABLE_PRERENDER_PATHS;

const HREFLANG = HREFLANG_MAP;
/** English is the ranking language. Other locales stay in hreflang at a lower priority. */
const PRIORITY_LANGS = new Set(["en"]);

const dir = dirname(fileURLToPath(import.meta.url));
const publicDir = join(dir, "..", "public");
const pagesOut = join(publicDir, "sitemap-pages.xml");
const indexOut = join(publicDir, "sitemap.xml");
const today = new Date().toISOString().slice(0, 10);

/**
 * Honest <lastmod>: a page's date only moves when its indexable content changes
 * (meta title/description + the static body block). Hashes live in src/lib/sitemap-lastmod.json —
 * commit that file after a build so dates stay stable across deploys.
 */
const lastmodPath = join(dir, "..", "src", "lib", "sitemap-lastmod.json");
const lastmodStore = existsSync(lastmodPath) ? JSON.parse(readFileSync(lastmodPath, "utf8")) : {};
const nextStore = {};

function pageLastmod(lang, path) {
  const key = `${lang}${path || "/"}`;
  const urlPath = path ? `/${lang}${path}` : `/${lang}`;
  const seo = resolveSeoForPath(urlPath);
  const ssr = resolveMarketingSsrContent(seo.pageKey, path, lang);
  const hash = createHash("sha1")
    .update(JSON.stringify({ t: seo.title, d: seo.description, s: ssr ?? null }))
    .digest("hex")
    .slice(0, 12);
  const prev = lastmodStore[key];
  const date = prev && prev.h === hash ? prev.d : today;
  nextStore[key] = { h: hash, d: date };
  return date;
}

function loc(lang, path) {
  // English home = apex (https://koreavincheck.com/) so GSC indexes the main domain.
  if (!path && lang === "en") return `${ORIGIN}/`;
  return path ? `${ORIGIN}/${lang}${path}` : `${ORIGIN}/${lang}`;
}

/** Drop VIN shards — marketing-only SEO policy. */
function clearVinShards() {
  if (!existsSync(publicDir)) return 0;
  let n = 0;
  for (const name of readdirSync(publicDir)) {
    if (/^sitemap-vins-\d+\.xml$/i.test(name)) {
      unlinkSync(join(publicDir, name));
      n += 1;
    }
  }
  return n;
}

function pathPriority(path, lang) {
  const primary = PRIORITY_LANGS.has(lang);
  if (path === "") {
    return primary ? "1.0" : "0.6";
  }
  if (
    path === "/pricing"
    || path === "/how-it-works"
    || path === "/faq"
  ) {
    return primary ? "0.95" : "0.55";
  }
  if (path.startsWith("/cars")) return primary ? "0.4" : "0.2";
  if (
    path === "/korean-vin-check"
    || path === "/korea-car-history"
    || path === "/encar-vin-check"
    || path === "/korean-accident-history"
    || path === "/korean-mileage-check"
    || path === "/kcar-vin-check"
    || path === "/kb-chachacha-vin-check"
    || path === "/bobaedream-vin-check"
    || path === "/mango-car-vin-check"
    || path === "/autowini-vin-check"
    || path === "/hyundai-vin-check"
    || path === "/kia-vin-check"
    || path === "/genesis-vin-check"
    || path === "/kgm-vin-check"
    || path === "/renault-korea-vin-check"
    || path === "/chevrolet-korea-vin-check"
    || path === "/bmw-vin-check"
    || path === "/mercedes-benz-vin-check"
    || path === "/audi-vin-check"
    || path === "/volkswagen-vin-check"
    || path === "/toyota-vin-check"
    || path === "/lexus-vin-check"
    || path === "/volvo-vin-check"
    || path === "/tesla-vin-check"
    || path === "/porsche-vin-check"
    || path === "/korean-car-listing-sites"
  ) {
    return primary ? "0.9" : "0.35";
  }
  return primary ? "0.7" : "0.3";
}

const urls = PATHS.flatMap((path) =>
  LANGS.map((lang) => {
    const alternates = LANGS.map(
      (l) =>
        `    <xhtml:link rel="alternate" hreflang="${HREFLANG[l]}" href="${loc(l, path)}" />`,
    ).join("\n");
    const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${loc("en", path)}" />`;
    const priority = pathPriority(path, lang);
    const changefreq =
      path === "" ? "weekly" : "monthly";
    return `  <url>
    <loc>${loc(lang, path)}</loc>
    <lastmod>${pageLastmod(lang, path)}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
${alternates}
${xDefault}
  </url>`;
  }),
);

const pagesXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;

writeFileSync(pagesOut, pagesXml, "utf8");

const sortedStore = Object.fromEntries(Object.entries(nextStore).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(lastmodPath, JSON.stringify(sortedStore, null, 2) + "\n", "utf8");
const lastmod = Object.values(nextStore).reduce((max, v) => (v.d > max ? v.d : max), "0000-00-00");

const removedVinShards = clearVinShards();

const indexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${ORIGIN}/sitemap-pages.xml</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>
</sitemapindex>
`;

writeFileSync(indexOut, indexXml, "utf8");
console.log(
  `Wrote ${urls.length} page URLs → public/sitemap-pages.xml; sitemap index → public/sitemap.xml (VIN SEO off` +
    (removedVinShards ? `; removed ${removedVinShards} VIN shard(s)` : "") +
    `)`,
);
