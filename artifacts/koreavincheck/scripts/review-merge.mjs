// Merge native-review results: scripts/review-work/<lang>-NN.out.json and guides-<lang>.fixes.json
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const work = path.join(root, "scripts", "review-work");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8").replace(/^\uFEFF/, ""));
const wrJson = (p, obj, ref) => {
  const f = path.join(root, p);
  const crlf = fs.readFileSync(f, "utf8").includes("\r\n");
  let out = JSON.stringify(obj, null, 2) + "\n";
  if (crlf) out = out.replace(/\n/g, "\r\n");
  fs.writeFileSync(f, out);
};
const PH = /\{\{[^}]+\}\}|\{[A-Za-z0-9_]+\}|<\/?(?:g|b)>|<br\s*\/?>|%[sd]/g;
const sig = (s) => (String(s).match(PH) || []).sort().join("|");
const LANGS = ["ru", "ar", "tr", "sq"];
const stats = {};
for (const lang of LANGS) {
  const files = fs.readdirSync(work).filter((f) => f.startsWith(lang + "-") && f.endsWith(".out.json"));
  const dict = { kvd: rd(`src/i18n/kvd/${lang}.json`), main: rd(`src/i18n/${lang}.json`), legal: rd(`src/i18n/legal/${lang}.json`) };
  const seo = rd("src/lib/seo-data.json");
  const st = { files: files.length, applied: 0, rejected: [] };
  for (const f of files) {
    let out;
    try { out = JSON.parse(fs.readFileSync(path.join(work, f), "utf8").replace(/^\uFEFF/, "")); } catch (e) { st.rejected.push(`${f}: invalid JSON`); continue; }
    for (const [id, val] of Object.entries(out)) {
      if (typeof val !== "string" || !val.trim()) { st.rejected.push(`${id}: empty`); continue; }
      const [part, ...rest] = id.split(":");
      if (part === "seo") {
        const [page, field] = rest;
        const cur = seo[page]?.[lang]?.[field];
        if (cur == null) { st.rejected.push(`${id}: missing`); continue; }
        seo[page][lang][field] = val;
        st.applied++;
        continue;
      }
      const key = rest.join(":");
      const cur = dict[part]?.[key];
      if (typeof cur !== "string") { st.rejected.push(`${id}: missing`); continue; }
      if (sig(cur) !== sig(val)) { st.rejected.push(`${id}: placeholder mismatch`); continue; }
      dict[part][key] = val;
      st.applied++;
    }
  }
  wrJson(`src/i18n/kvd/${lang}.json`, dict.kvd);
  wrJson(`src/i18n/${lang}.json`, dict.main);
  wrJson(`src/i18n/legal/${lang}.json`, dict.legal);
  wrJson("src/lib/seo-data.json", seo);
  stats[lang] = { ...st, rejected: st.rejected.length, sample: st.rejected.slice(0, 6) };
}
// guides
const gf = path.join(root, "src/content/korea-guides.ts");
let g = fs.readFileSync(gf, "utf8");
for (const lang of LANGS) {
  const fx = path.join(work, `guides-${lang}.fixes.json`);
  if (!fs.existsSync(fx)) { stats[lang].guides = "no file"; continue; }
  let pairs;
  try { pairs = JSON.parse(fs.readFileSync(fx, "utf8").replace(/^\uFEFF/, "")); } catch { stats[lang].guides = "invalid JSON"; continue; }
  let ok = 0, bad = 0;
  for (const { old, new: nw } of pairs) {
    const n = old ? g.split(old).length - 1 : 0;
    if (n !== 1 || typeof nw !== "string" || !nw.trim()) { bad++; continue; }
    g = g.replace(old, () => nw);
    ok++;
  }
  stats[lang].guides = { ok, bad };
}
fs.writeFileSync(gf, g);
console.log(JSON.stringify(stats, null, 1));
