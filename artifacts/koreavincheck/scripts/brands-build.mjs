// Brand pages: build translation sources (`src`) and merge translated outputs (`merge`).
//   node scripts/brands-build.mjs src     -> scripts/brands-work/{lang}-NN.src.json  (id -> english)
//   node scripts/brands-build.mjs merge   -> src/content/brands/{lang}.json, src/i18n/kvd/{lang}.json (kv_br_*), seo-data.json
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const P = (...a) => path.join(root, ...a);
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
const writeJson = (f, o, crlf) => {
  let s = JSON.stringify(o, null, 2) + "\n";
  if (crlf) s = s.replace(/\n/g, "\r\n");
  fs.writeFileSync(f, s);
};
const LANGS = ["ru", "ar"];
const WORK = P("scripts/brands-work");

const UI = {
  kv_br_crumb_guide: "Korean car VIN check",
  kv_br_plate: "{name} VIN",
  kv_br_chk_k: "What to check",
  kv_br_chk_h: "Three things to check on a used {name}",
  kv_br_models_k: "Models",
  kv_br_models_h: "Popular {name} models from Korea",
  kv_br_models_sub: "With their Korean names, as they appear in Korean records and listings.",
  kv_br_about_h: "Buying a used {name} from Korea",
  kv_br_codes_kr_h: "How to tell a {name} was built in Korea",
  kv_br_codes_kr_p: "Look at the first three characters of the VIN. {name} cars made in South Korea start with these codes:",
  kv_br_th_code: "Code",
  kv_br_th_meaning: "Meaning",
  kv_br_guide_more: "Read more in the {link}.",
  kv_br_guide_link: "Korean car VIN guide",
  kv_br_codes_imp_h: "Imported {name} cars in Korea",
  kv_br_codes_imp_p1:
    "A {name} sold new in South Korea keeps its maker\u2019s VIN, but every claim, plate change and mileage reading is recorded in Korea. That history follows the car when it is exported.",
  kv_br_codes_imp_p2: "Ask the seller for the Korean registration or export document to confirm the car was there. Read more in the {link}.",
  kv_br_faq_h: "FAQ",
  kv_br_others_h: "Other brands",
  kv_br_cta_h: "Buying a {name} from Korea?",
  kv_br_cta_p: "Check its Korean history before you pay for the car.",
  kv_br_f1_q: "How do I check a {name} from Korea?",
  kv_br_f1_a: "Enter its 17-character VIN above. The report shows its Korean accidents, repair costs, plates, rental use and mileage.",
  kv_br_f2kr_q: "How can I tell a {name} was made in Korea?",
  kv_br_f2kr_a: "Its VIN starts with {codes}.",
  kv_br_f2kr_or: "or",
  kv_br_f2imp_q: "Can I check an imported {name}?",
  kv_br_f2imp_a: "Yes. Any {name} that was registered in South Korea has Korean insurance, plate and mileage records.",
  kv_br_f3_q: "Can I check a {name} that is already abroad?",
  kv_br_f3_a: "Yes. Korean records stay linked to the VIN after export.",
  kv_br_nav_popular: "Popular brands",
  kv_br_nav_all: "All brands",
  kv_br_ft_kr: "Korean brands",
  kv_br_ft_imp: "Imported brands",
  kv_br_home_more: "Also {list} and every other brand sold in Korea.",
};
const UI_NOTES = {
  kv_br_plate: "Text above a VIN input; {name} is the brand in capitals (keep Latin script for the brand, uppercase it as-is).",
  kv_br_f2kr_a: "{codes} is a list like KMH or KM8; kv_br_f2kr_or is the word placed between the codes.",
  kv_br_guide_more: "{link} is replaced by a hyperlink whose text is kv_br_guide_link; keep {link} once, in a grammatically natural spot.",
  kv_br_home_more: "{list} is a comma-separated list of brand names (Chevrolet Korea, Volkswagen, Toyota, Volvo, Porsche).",
  kv_br_th_meaning: "Table column header",
};

function flatten(en) {
  const out = {};
  const descs = new Map();
  const d = (s) => { if (!descs.has(s)) descs.set(s, `d:${descs.size}`); return descs.get(s); };
  for (const [k, v] of Object.entries(UI)) out[`ui:${k}`] = v;
  for (const b of en) {
    const s = b.slug;
    out[`b:${s}:h1`] = b.h1;
    out[`b:${s}:intro`] = b.intro;
    out[`b:${s}:seoTitle`] = b.seoTitle;
    out[`b:${s}:seoDesc`] = b.seoDesc;
    b.about.forEach((p, i) => (out[`b:${s}:about:${i}`] = p));
    b.checks.forEach(([t, dd], i) => { out[`b:${s}:chk:${i}:t`] = t; out[`b:${s}:chk:${i}:d`] = dd; });
    out[`b:${s}:faq:q`] = b.faq[0];
    out[`b:${s}:faq:a`] = b.faq[1];
    b.wmi.forEach(([, m]) => d(m));
    b.models.forEach(([, , m]) => d(m));
  }
  for (const [text, id] of descs) out[`${id}`] = text;
  return { flat: out, descs };
}

const en = readJson(P("scripts/brands-work/en.raw.json"));
const mode = process.argv[2];

if (mode === "src") {
  fs.mkdirSync(WORK, { recursive: true });
  const { flat } = flatten(en);
  const ids = Object.keys(flat);
  // chunks: UI+shared desc in one, brands split in two
  const groups = [
    ids.filter((i) => i.startsWith("ui:") || i.startsWith("d:")),
    ids.filter((i) => i.startsWith("b:") && en.slice(0, 8).some((b) => i.startsWith(`b:${b.slug}:`))),
    ids.filter((i) => i.startsWith("b:") && en.slice(8).some((b) => i.startsWith(`b:${b.slug}:`))),
  ];
  for (const l of LANGS) {
    groups.forEach((g, n) => {
      const o = {};
      for (const id of g) {
        const note = id.startsWith("ui:") ? UI_NOTES[id.slice(3)] : undefined;
        o[id] = note ? { en: flat[id], note } : { en: flat[id] };
      }
      writeJson(path.join(WORK, `${l}-0${n + 1}.src.json`), o);
    });
  }
  console.log("ids", ids.length, groups.map((g) => g.length));
} else if (mode === "merge") {
  const { flat, descs } = flatten(en);
  const meta = en.map((b) => ({
    slug: b.slug, name: b.name, kr: b.kr, origin: b.origin, sample: b.sample,
    wmi: b.wmi.map(([c]) => c),
    models: b.models.map(([n, k]) => [n, k]),
  }));
  writeJson(P("src/content/brands/meta.json"), meta);
  const seoPatch = {};
  const uiPatch = {};
  const make = (tr, L) => {
    const g = (id) => {
      const v = tr[id];
      if (typeof v !== "string" || !v.trim()) throw new Error(`${L}: missing ${id}`);
      return v;
    };
    const o = {};
    for (const b of en) {
      const s = b.slug;
      const dd = (txt) => g(descs.get(txt));
      o[s] = {
        h1: g(`b:${s}:h1`), intro: g(`b:${s}:intro`),
        about: b.about.map((_, i) => g(`b:${s}:about:${i}`)),
        checks: b.checks.map((_, i) => [g(`b:${s}:chk:${i}:t`), g(`b:${s}:chk:${i}:d`)]),
        faq: [g(`b:${s}:faq:q`), g(`b:${s}:faq:a`)],
        wmi: b.wmi.map(([, m]) => dd(m)),
        models: b.models.map(([, , m]) => dd(m)),
      };
      (seoPatch[s] ??= {})[L] = { title: g(`b:${s}:seoTitle`), description: g(`b:${s}:seoDesc`) };
    }
    const ui = {};
    for (const k of Object.keys(UI)) ui[k] = g(`ui:${k}`);
    uiPatch[L] = ui;
    return o;
  };
  // en uses its own flat map
  const enTr = {};
  for (const [id, v] of Object.entries(flat)) enTr[id] = v;
  writeJson(P("src/content/brands/en.json"), make(enTr, "en"));
  for (const l of LANGS) {
    const tr = {};
    for (const f of fs.readdirSync(WORK).filter((x) => x.startsWith(`${l}-`) && x.endsWith(".out.json"))) Object.assign(tr, readJson(path.join(WORK, f)));
    writeJson(P(`src/content/brands/${l}.json`), make(tr, l));
  }
  // i18n kvd keys
  for (const l of ["en", ...LANGS]) {
    const f = P(`src/i18n/kvd/${l}.json`);
    const raw = fs.readFileSync(f, "utf8");
    const obj = JSON.parse(raw.replace(/^\uFEFF/, ""));
    Object.assign(obj, uiPatch[l]);
    writeJson(f, obj, raw.includes("\r\n"));
  }
  // seo-data.json
  const sf = P("src/lib/seo-data.json");
  const sraw = fs.readFileSync(sf, "utf8");
  const sd = JSON.parse(sraw.replace(/^\uFEFF/, ""));
  for (const b of en) sd[b.slug.replaceAll("-", "_")] = seoPatch[b.slug];
  writeJson(sf, sd, sraw.includes("\r\n"));
  console.log("merged");
} else {
  console.log("usage: src|merge");
}
