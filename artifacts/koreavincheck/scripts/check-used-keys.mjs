// Every literal t("key") / titleKey-like usage in src must exist in en/ru/ar (main + kvd + legal).
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..", "src");
const walk = (d, out = []) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "i18n") walk(p, out); }
    else if (/\.(ts|tsx)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(p);
  }
  return out;
};
const rd = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8").replace(/^\uFEFF/, ""));
const langs = ["en", "ru", "ar"];
const dicts = Object.fromEntries(langs.map((l) => [l, { ...rd(`i18n/${l}.json`), ...rd(`i18n/kvd/${l}.json`), ...rd(`i18n/legal/${l}.json`) }]));
const used = new Map();
for (const f of walk(root)) {
  const src = fs.readFileSync(f, "utf8");
  for (const m of src.matchAll(/\bt\(\s*["']([a-z][a-z0-9_]+)["']/g)) {
    if (!used.has(m[1])) used.set(m[1], path.relative(root, f));
  }
}
let bad = 0;
for (const [k, f] of used) {
  const miss = langs.filter((l) => !(k in dicts[l]));
  if (miss.length) { bad++; console.log(`${k}  (${f})  missing in ${miss.join(",")}`); }
}
console.log(`checked ${used.size} keys, ${bad} missing`);
