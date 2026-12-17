// List strings that are still identical to English (likely untranslated) in ru/ar.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8").replace(/^\uFEFF/, ""));
const parts = [["", "main"], ["kvd/", "kvd"], ["legal/", "legal"]];
for (const lang of ["ru", "ar"]) {
  const out = [];
  for (const [dir, name] of parts) {
    const en = rd(`src/i18n/${dir}en.json`), cur = rd(`src/i18n/${dir}${lang}.json`);
    for (const [k, v] of Object.entries(en)) {
      if (typeof v !== "string" || !/[A-Za-z]{4,}/.test(v)) continue;
      if (cur[k] === v) out.push(`${name}:${k} = ${v.slice(0, 70)}`);
    }
    for (const k of Object.keys(en)) if (!(k in cur)) out.push(`MISSING ${name}:${k}`);
  }
  console.log(`\n## ${lang} (${out.length})`);
  console.log(out.join("\n"));
}
// listings
const L = (l) => rd(`src/content/listings/${l}.json`);
const en = L("en");
for (const lang of ["ru", "ar"]) {
  const cur = L(lang);
  const miss = [];
  const walk = (a, b, p) => {
    if (typeof a === "string") { if (typeof b !== "string") miss.push(p); else if (a === b && /[A-Za-z]{5,}/.test(a)) miss.push(`same ${p}: ${a.slice(0, 50)}`); }
    else if (Array.isArray(a)) a.forEach((x, i) => walk(x, b?.[i], `${p}[${i}]`));
    else if (a && typeof a === "object") for (const k of Object.keys(a)) walk(a[k], b?.[k], `${p}.${k}`);
  };
  walk(en, cur, "");
  console.log(`\n## listings ${lang}: ${miss.length}`);
  console.log(miss.slice(0, 40).join("\n"));
}
