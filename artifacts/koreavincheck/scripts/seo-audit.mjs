// Audit seo-data.json: duplicate titles/descriptions, untranslated entries, length limits, brand leaks.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "src/lib/seo-data.json"), "utf8"));
const langs = ["en", "ru", "ar"];
const seenT = new Map();
const seenD = new Map();
let issues = 0;
const say = (m) => { issues++; console.log(m); };
for (const [page, byLang] of Object.entries(data)) {
  for (const l of langs) {
    const e = byLang[l];
    if (!e) { say(`MISSING ${page}/${l}`); continue; }
    if (l !== "en" && byLang.en && e.title === byLang.en.title) say(`SAME-AS-EN title ${page}/${l}`);
    if (l !== "en" && byLang.en && e.description === byLang.en.description) say(`SAME-AS-EN desc ${page}/${l}`);
    if (e.title.length > 70) say(`LONG title(${e.title.length}) ${page}/${l}`);
    if (e.description.length > 175) say(`LONG desc(${e.description.length}) ${page}/${l}`);
    if (e.description.length < 70) say(`SHORT desc(${e.description.length}) ${page}/${l}`);
    const kt = `${l}|${e.title}`, kd = `${l}|${e.description}`;
    if (seenT.has(kt)) say(`DUP title ${page}/${l} == ${seenT.get(kt)}`); else seenT.set(kt, `${page}/${l}`);
    if (seenD.has(kd)) say(`DUP desc ${page}/${l} == ${seenD.get(kd)}`); else seenD.set(kd, `${page}/${l}`);
    if (/kmcheck|km check|carstat/i.test(e.title + e.description)) say(`BRAND ${page}/${l}: ${e.title}`);
  }
}
console.log("pages:", Object.keys(data).join(", "));
console.log("issues:", issues);
