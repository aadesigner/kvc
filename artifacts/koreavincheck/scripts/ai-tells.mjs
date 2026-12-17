// Scan source strings for patterns that read as machine-written.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8").replace(/^\uFEFF/, ""));
const lang = process.argv[2] || "en";
const files = {
  kvd: rd(`src/i18n/kvd/${lang}.json`),
  main: rd(`src/i18n/${lang}.json`),
  legal: rd(`src/i18n/legal/${lang}.json`),
};
const seo = rd("src/lib/seo-data.json");
const seoFlat = {};
for (const [page, byLang] of Object.entries(seo)) {
  if (byLang[lang]) { seoFlat[`seo:${page}:title`] = byLang[lang].title; seoFlat[`seo:${page}:description`] = byLang[lang].description; }
}
const EN_TELLS = /\b(seamless(ly)?|unlock(s|ed|ing)?|leverag\w+|elevate\w*|empower\w*|robust|comprehensive|delve\w*|journey|navigate|in today'?s|peace of mind|game[- ]chang\w+|cutting[- ]edge|state[- ]of[- ]the[- ]art|tailored|unparalleled|whether you'?re|not just|more than just|ensure[sd]?|crucial|vital|testament|landscape|realm|furthermore|moreover|dive (in|into)|streamline\w*|hassle[- ]free|effortless(ly)?|at your fingertips|look no further|rest assured|beyond|meticulous\w*|insights?)\b/i;
let total = 0;
for (const [part, obj] of Object.entries({ ...files, seo: seoFlat })) {
  let dashes = 0, tells = 0, strs = 0;
  const hits = [];
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v !== "string") continue;
    strs++;
    const d = (v.match(/ — | – /g) || []).length;
    if (d) dashes++;
    if (lang === "en" && EN_TELLS.test(v)) { tells++; hits.push(`${k}: ${v.slice(0, 110)}`); }
    else if (d >= 1 && process.argv[3] === "dash") hits.push(`${k}: ${v.slice(0, 110)}`);
  }
  total += dashes + tells;
  console.log(`${part}: ${strs} strings, ${dashes} with dashes, ${tells} with tell-words`);
  if (process.argv[3] !== "quiet") hits.slice(0, 60).forEach((h) => console.log("   " + h));
}
