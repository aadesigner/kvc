// Usage: node scripts/add-keys.mjs <patch.json>
// patch.json: { "kvd": { "en": {k: v}, "ru": {...}, ... }, "main": { ... } }
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const patch = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), "utf8"));
const target = { kvd: (l) => `src/i18n/kvd/${l}.json`, main: (l) => `src/i18n/${l}.json`, legal: (l) => `src/i18n/legal/${l}.json` };
for (const [part, langs] of Object.entries(patch)) {
  for (const [lang, kv] of Object.entries(langs)) {
    const f = path.join(root, target[part](lang));
    const raw = fs.readFileSync(f, "utf8");
    const obj = JSON.parse(raw.replace(/^\uFEFF/, ""));
    let n = 0;
    for (const [k, v] of Object.entries(kv)) { if (obj[k] !== v) { obj[k] = v; n++; } }
    const crlf = raw.includes("\r\n");
    let out = JSON.stringify(obj, null, 2) + "\n";
    if (crlf) out = out.replace(/\n/g, "\r\n");
    fs.writeFileSync(f, out);
    console.log(part, lang, "set", n);
  }
}
