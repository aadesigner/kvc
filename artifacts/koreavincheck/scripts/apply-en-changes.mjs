// Apply scripts/en-changes.json + scripts/seo-en-changes.json to the English sources
// and write scripts/.changed.json listing what the other locales must re-translate.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8").replace(/^\uFEFF/, ""));
const wr = (p, o) => fs.writeFileSync(path.join(root, p), JSON.stringify(o, null, 2) + "\n", "utf8");

const ch = rd("scripts/en-changes.json");
const map = { main: "src/i18n/en.json", legal: "src/i18n/legal/en.json", kvd: "src/i18n/kvd/en.json" };
const changed = { main: [], legal: [], kvd: [], seo: [] };
for (const part of Object.keys(map)) {
  const file = rd(map[part]);
  for (const [k, v] of Object.entries(ch[part] ?? {})) {
    if (file[k] !== v) changed[part].push(k);
    file[k] = v;
  }
  wr(map[part], file);
}
const seoPath = "src/lib/seo-data.json";
const seo = rd(seoPath);
for (const [page, v] of Object.entries(rd("scripts/seo-en-changes.json"))) {
  if (!seo[page]) seo[page] = {};
  if (JSON.stringify(seo[page].en) !== JSON.stringify(v)) changed.seo.push(page);
  seo[page].en = v;
}
wr(seoPath, seo);
fs.writeFileSync(path.join(root, "scripts/.changed.json"), JSON.stringify(changed, null, 1));
console.log(JSON.stringify(Object.fromEntries(Object.entries(changed).map(([k, v]) => [k, v.length]))));
