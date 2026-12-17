// List *used* English strings that still mention other markets / old brand. Run i18n-audit.mjs first.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const used = new Set(JSON.parse(fs.readFileSync(path.join(root, "scripts/.i18n-used.json"), "utf8")));
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, "src/i18n", p), "utf8"));
const en = { ...read("en.json"), ...read("kvd/en.json"), ...read("legal/en.json") };
const re = /\b(USA|U\.S\.|America|Canad|China|Chinese|Japan|UAE|Dubai|GCC|Carfax|kmcheck|Carstat|AutoCheck|Albania|Facebook|LinkedIn)/i;
const skip = process.argv[2] ? new RegExp(process.argv[2]) : null;
let n = 0;
for (const k of used) {
  if (!en[k] || !re.test(en[k])) continue;
  if (skip && skip.test(k)) continue;
  n++;
  console.log(k, "=", en[k].slice(0, 130));
}
console.log("count", n);
