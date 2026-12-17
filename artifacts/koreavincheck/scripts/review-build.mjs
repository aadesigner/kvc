// Build native-review work items: scripts/review-work/<lang>-NN.src.json  ({ id: { en, cur } })
// Usage: node scripts/review-build.mjs [chunkSize]
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const work = path.join(root, "scripts", "review-work");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8").replace(/^\uFEFF/, ""));
const LANGS = ["ru", "ar", "tr", "sq"];
const size = Number(process.argv[2]) || 230;
const SKIP_MAIN = /^(admin_|country_|seo_landing_|flag_|live_city_|provider_|body_|fuel_|wwc_|home_dossier|repair_parts|nav_country|testimonial_|compare_)/;
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
const en = { kvd: rd("src/i18n/kvd/en.json"), legal: rd("src/i18n/legal/en.json"), main: rd("src/i18n/en.json") };
const seoEn = rd("src/lib/seo-data.json");
const LIVE_SEO = Object.keys(seoEn).filter((p) => !/^country_/.test(p));
const summary = {};
for (const lang of LANGS) {
  const cur = { kvd: rd(`src/i18n/kvd/${lang}.json`), legal: rd(`src/i18n/legal/${lang}.json`), main: rd(`src/i18n/${lang}.json`) };
  const items = {};
  for (const part of ["kvd", "legal", "main"]) {
    for (const [k, v] of Object.entries(en[part])) {
      if (typeof v !== "string" || !/[A-Za-z]{3,}/.test(v)) continue;
      if (part === "main" && SKIP_MAIN.test(k)) continue;
      const c = cur[part][k];
      if (typeof c !== "string") continue;
      items[`${part}:${k}`] = { en: v, cur: c };
    }
  }
  for (const page of LIVE_SEO) {
    const e = seoEn[page]?.en, c = seoEn[page]?.[lang];
    if (!e || !c) continue;
    items[`seo:${page}:title`] = { en: e.title, cur: c.title };
    items[`seo:${page}:description`] = { en: e.description, cur: c.description };
  }
  const ids = Object.keys(items);
  const n = Math.ceil(ids.length / size);
  const per = Math.ceil(ids.length / n);
  summary[lang] = { items: ids.length, chunks: n };
  for (let i = 0; i < n; i++) {
    const part = Object.fromEntries(ids.slice(i * per, (i + 1) * per).map((id) => [id, items[id]]));
    fs.writeFileSync(path.join(work, `${lang}-${String(i + 1).padStart(2, "0")}.src.json`), JSON.stringify(part, null, 1));
  }
}
console.log(JSON.stringify(summary));
