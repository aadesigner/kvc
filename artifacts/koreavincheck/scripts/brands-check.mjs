// Validate brand translations: placeholders, markup, dashes, SEO lengths, untranslated leftovers.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const rj = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8").replace(/^\uFEFF/, ""));
const en = rj("src/content/brands/en.json");
const seo = rj("src/lib/seo-data.json");
const meta = rj("src/content/brands/meta.json");
const sig = (s) => (s.match(/\{[a-z]+\}|<\/?g>|\{\{[a-z]+\}\}/g) ?? []).sort().join("|");
let issues = 0;
const bad = (m) => { issues++; console.log("!", m); };
for (const L of ["ru", "ar"]) {
  const tx = rj(`src/content/brands/${L}.json`);
  const ui = rj(`src/i18n/kvd/${L}.json`);
  const uien = rj("src/i18n/kvd/en.json");
  for (const k of Object.keys(uien).filter((k) => k.startsWith("kv_br_"))) {
    if (sig(ui[k]) !== sig(uien[k])) bad(`${L} ${k}: placeholders ${sig(uien[k])} vs ${sig(ui[k])}`);
    if (ui[k] === uien[k] && !["kv_br_th_code"].includes(k)) bad(`${L} ${k}: identical to en`);
    if (/—/.test(ui[k])) bad(`${L} ${k}: em dash`);
  }
  for (const b of meta) {
    const s = b.slug, a = en[s], x = tx[s];
    if (sig(a.h1) !== sig(x.h1)) bad(`${L} ${s} h1 markup`);
    for (const f of ["intro"]) if (x[f] === a[f]) bad(`${L} ${s} ${f} untranslated`);
    if (x.about.length !== a.about.length) bad(`${L} ${s} about count`);
    for (const str of [x.h1, x.intro, ...x.about, ...x.checks.flat(), ...x.faq, ...x.wmi, ...x.models]) if (/—/.test(str)) bad(`${L} ${s} em dash: ${str.slice(0, 40)}`);
    const sk = seo[s.replaceAll("-", "_")][L];
    if (sk.title.length > 62) bad(`${L} ${s} title ${sk.title.length}: ${sk.title}`);
    if (sk.description.length < 100 || sk.description.length > 165) bad(`${L} ${s} desc ${sk.description.length}`);
    if (!sk.title.toLowerCase().includes(b.name.toLowerCase().split(" ")[0])) bad(`${L} ${s} title lacks brand: ${sk.title}`);
    if (L === "ru" && /[\u0600-\u06FF]/.test(JSON.stringify(x))) bad(`${L} ${s} script mix`);
  }
}
// duplicate titles/descs per language
for (const L of ["en", "ru", "ar"]) {
  const seen = new Map();
  for (const b of meta) {
    const k = b.slug.replaceAll("-", "_");
    for (const f of ["title", "description"]) {
      const v = seo[k][L][f];
      const key = `${f}:${v}`;
      if (seen.has(key)) bad(`${L} duplicate ${f}: ${v}`);
      seen.set(key, k);
    }
  }
}
console.log("issues:", issues);
