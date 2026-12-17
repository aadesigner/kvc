// Build translation work chunks: scripts/i18n-work/<lang>-NN.src.json  ({ id: english })
// Merge results:               node scripts/i18n-chunk.mjs merge
// Usage: node scripts/i18n-chunk.mjs build [chunkSize]
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const work = path.join(root, "scripts", "i18n-work");
const rd = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8").replace(/^\uFEFF/, ""));
const LANGS = ["ru", "ar"];
const mode = process.argv[2] || "build";

const DEAD = /^country_(usa|canada|china|japan|uae|korea)_/;

function needsTr(enVal, curVal) {
  if (curVal === undefined) return true;
  if (!/[A-Za-z]{3,}/.test(enVal)) return false;
  return curVal === enVal;
}

function build(chunkSize) {
  fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(work, { recursive: true });
  const used = new Set(rd("scripts/.i18n-used.json"));
  const changed = rd("scripts/.changed.json");
  const en = { main: rd("src/i18n/en.json"), legal: rd("src/i18n/legal/en.json"), kvd: rd("src/i18n/kvd/en.json") };
  const seoEn = rd("src/lib/seo-data.json");
  const files = {
    main: (l) => rd(`src/i18n/${l}.json`),
    legal: (l) => rd(`src/i18n/legal/${l}.json`),
    kvd: (l) => rd(`src/i18n/kvd/${l}.json`),
  };
  // pages that are noindex/dead: skip SEO translation for them
  const seoSkip = new Set(["country_usa", "country_korea", "country_canada", "country_china", "country_uae", "country_japan"]);
  const summary = {};
  for (const lang of LANGS) {
    const items = {};
    for (const part of ["main", "legal", "kvd"]) {
      const cur = files[part](lang);
      for (const [k, v] of Object.entries(en[part])) {
        if (!process.env.ALLKEYS && part === "main" && (!used.has(k) || DEAD.test(k))) continue; if (process.env.ALLKEYS && DEAD.test(k)) continue;
        if (!process.env.ALLKEYS && part === "legal" && !used.has(k)) continue;
        const forced = !process.env.ALLKEYS && changed[part].includes(k);
        if (forced || needsTr(v, cur[k])) items[`${part}:${k}`] = v;
      }
    }
    const seoCur = rd("src/lib/seo-data.json");
    for (const [page, byLang] of Object.entries(seoEn)) {
      if (seoSkip.has(page)) continue;
      const e = byLang.en;
      const c = byLang[lang];
      const forced = !process.env.ALLKEYS && changed.seo.includes(page);
      for (const f of ["title", "description"]) {
        if (forced || !c || c[f] === e[f]) items[`seo:${page}:${f}`] = e[f];
      }
    }
    const ids = Object.keys(items);
    const n = Math.ceil(ids.length / chunkSize);
    const per = Math.ceil(ids.length / n);
    summary[lang] = { items: ids.length, chunks: n };
    for (let i = 0; i < n; i++) {
      const part = Object.fromEntries(ids.slice(i * per, (i + 1) * per).map((id) => [id, items[id]]));
      fs.writeFileSync(path.join(work, `${lang}-${String(i + 1).padStart(2, "0")}.src.json`), JSON.stringify(part, null, 1));
    }
  }
  console.log(JSON.stringify(summary));
}

const PH = /\{\{[^}]+\}\}|\{[A-Za-z0-9_]+\}|<\/?(?:g|b)>|<br\s*\/?>|%[sd]/g;
const sig = (s) => (s.match(PH) || []).sort().join("|");

function merge() {
  const sums = {};
  const target = {
    main: (l) => `src/i18n/${l}.json`,
    legal: (l) => `src/i18n/legal/${l}.json`,
    kvd: (l) => `src/i18n/kvd/${l}.json`,
  };
  for (const lang of LANGS) {
    const dicts = { main: rd(target.main(lang)), legal: rd(target.legal(lang)), kvd: rd(target.kvd(lang)) };
    const seo = rd("src/lib/seo-data.json");
    let ok = 0, bad = 0, missing = 0;
    for (const f of fs.readdirSync(work).filter((x) => x.startsWith(lang + "-") && x.endsWith(".src.json"))) {
      const outFile = path.join(work, f.replace(".src.json", ".out.json"));
      if (!fs.existsSync(outFile)) { missing++; console.log("MISSING", f); continue; }
      const src = JSON.parse(fs.readFileSync(path.join(work, f), "utf8"));
      const out = JSON.parse(fs.readFileSync(outFile, "utf8").replace(/^\uFEFF/, ""));
      for (const [id, en] of Object.entries(src)) {
        const tr = out[id];
        if (typeof tr !== "string" || !tr.trim()) { bad++; console.log("EMPTY", lang, id); continue; }
        if (sig(en) !== sig(tr)) { bad++; console.log("PLACEHOLDER", lang, id, "|", sig(en), "|", sig(tr)); continue; }
        const [part, ...rest] = id.split(":");
        if (part === "seo") {
          const [page, field] = rest;
          seo[page][lang] = { ...(seo[page][lang] || {}), [field]: tr };
        } else dicts[part][rest.join(":")] = tr;
        ok++;
      }
    }
    for (const part of ["main", "legal", "kvd"]) {
      fs.writeFileSync(path.join(root, target[part](lang)), JSON.stringify(dicts[part], null, 2) + "\n", "utf8");
    }
    fs.writeFileSync(path.join(root, "src/lib/seo-data.json"), JSON.stringify(seo, null, 2) + "\n", "utf8");
    sums[lang] = { ok, bad, missing };
  }
  console.log(JSON.stringify(sums));
}

if (mode === "build") build(Number(process.argv[3]) || 200);
else if (mode === "merge") merge();
