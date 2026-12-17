import fs from "node:fs";
import path from "node:path";
const dir = path.resolve(import.meta.dirname, "../src/content/listings");
const rd = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8").replace(/^\uFEFF/, ""));
const en = rd("en.json");
let bad = 0;
const shape = (a, b, p) => {
  if (typeof a !== typeof b) { console.log("type mismatch", p); bad++; return; }
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) { console.log("array length", p, a.length, b?.length); bad++; return; }
    a.forEach((x, i) => shape(x, b[i], `${p}[${i}]`));
  } else if (a && typeof a === "object") {
    for (const k of Object.keys(a)) { if (!(k in b)) { console.log("missing", `${p}.${k}`); bad++; } else shape(a[k], b[k], `${p}.${k}`); }
  } else if (typeof a === "string" && !b.trim()) { console.log("empty", p); bad++; }
};
for (const lang of ["ru", "ar"]) {
  let t;
  try { t = rd(`${lang}.json`); } catch (e) { console.log(lang, "invalid json", e.message); bad++; continue; }
  for (const slug of Object.keys(en)) {
    if (!t[slug]) { console.log(lang, "missing page", slug); bad++; continue; }
    shape(en[slug], t[slug], `${lang}.${slug}`);
    const g = (t[slug].h1.match(/<g>/g) || []).length, ge = (t[slug].h1.match(/<\/g>/g) || []).length;
    if (g !== 1 || ge !== 1) { console.log(lang, slug, "h1 <g> tags", g, ge); bad++; }
    if (/\| koreavincheck/i.test(t[slug].title)) { console.log(lang, slug, "title has suffix"); bad++; }
    for (const f of ["title", "desc"]) {
      const len = t[slug][f].length;
      if ((f === "title" && len > 75) || (f === "desc" && (len < 70 || len > 175))) console.log("len", lang, slug, f, len);
    }
  }
}
console.log(bad ? `${bad} problems` : "all ok");
