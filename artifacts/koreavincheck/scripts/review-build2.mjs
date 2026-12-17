// Second review pass: only items not yet covered by a finished chunk (those with an .out.json), ru/ar/sq only.
// Writes scripts/review-work2/<lang>-NN.src.json ({ id: { en, cur } }). Includes listing-site copy as `lst:<path>` ids.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const old = path.join(root, "scripts", "review-work");
const work = path.join(root, "scripts", "review-work2");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8").replace(/^\uFEFF/, ""));
const LANGS = ["ru", "ar", "sq"];
const size = Number(process.argv[2]) || 200;
const SKIP_MAIN = /^(admin_|country_|seo_landing_|flag_|live_city_|provider_|body_|fuel_|wwc_|home_dossier|repair_parts|nav_country|testimonial_|compare_)/;
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });

const done = {};
for (const lang of LANGS) {
  done[lang] = new Set();
  for (const f of fs.readdirSync(old)) {
    if (!f.startsWith(lang + "-") || !f.endsWith(".src.json")) continue;
    if (!fs.existsSync(path.join(old, f.replace(".src.json", ".out.json")))) continue;
    for (const id of Object.keys(JSON.parse(fs.readFileSync(path.join(old, f), "utf8").replace(/^\uFEFF/, "")))) done[lang].add(id);
  }
}

const en = { kvd: rd("src/i18n/kvd/en.json"), legal: rd("src/i18n/legal/en.json"), main: rd("src/i18n/en.json") };
const seoEn = rd("src/lib/seo-data.json");
const LIVE_SEO = Object.keys(seoEn).filter((p) => !/^country_/.test(p));
const lstEn = rd("src/content/listings/en.json");
const flat = (o, p, out) => {
  if (typeof o === "string") out[p] = o;
  else if (Array.isArray(o)) o.forEach((x, i) => flat(x, `${p}.${i}`, out));
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) flat(v, p ? `${p}.${k}` : k, out);
  return out;
};
const lstEnFlat = flat(lstEn, "", {});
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
      const id = `${part}:${k}`;
      if (done[lang].has(id)) continue;
      items[id] = { en: v, cur: c };
    }
  }
  for (const page of LIVE_SEO) {
    const e = seoEn[page]?.en, c = seoEn[page]?.[lang];
    if (!e || !c) continue;
    for (const f of ["title", "description"]) {
      const id = `seo:${page}:${f}`;
      if (done[lang].has(id)) continue;
      items[id] = { en: e[f], cur: c[f] };
    }
  }
  const lstCur = flat(rd(`src/content/listings/${lang}.json`), "", {});
  for (const [p, v] of Object.entries(lstEnFlat)) {
    if (!/[A-Za-z]{3,}/.test(v) || !lstCur[p]) continue;
    if (/\.(carName|acc)$/.test(p)) continue;
    items[`lst:${p}`] = { en: v, cur: lstCur[p] };
  }
  const ids = Object.keys(items);
  const n = Math.ceil(ids.length / size);
  const per = Math.ceil(ids.length / n);
  summary[lang] = { items: ids.length, chunks: n, alreadyReviewed: done[lang].size };
  for (let i = 0; i < n; i++) {
    const part = Object.fromEntries(ids.slice(i * per, (i + 1) * per).map((id) => [id, items[id]]));
    fs.writeFileSync(path.join(work, `${lang}-${String(i + 1).padStart(2, "0")}.src.json`), JSON.stringify(part, null, 1));
  }
}
console.log(JSON.stringify(summary));
