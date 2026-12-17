// One-off: first report $13.99 (was $19.99), list $24.99 (was $29.99); loyalty ladder 13.99 / 12.99 / 11.99.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "..", "..");
const A = (p) => path.join(root, p);
const K = (p) => path.join(root, "artifacts", "koreavincheck", p);
const S = (p) => path.join(root, "artifacts", "api-server", p);

const LADDER = [["$19.99", "$13.99"], ["$18.99", "$12.99"], ["$17.99", "$11.99"]];
const SALE = [["$19.99", "$13.99"], ["19.99$", "13.99$"]];

const jobs = [
  [S("src/lib/emailTemplates.ts"), [['"$19.99"', '"$13.99"']]],
  [K("src/content/korea-guides.ts"), SALE],
  [K("src/lib/seo-data.json"), SALE],
  [K("scripts/seo-en-changes.json"), SALE],
  [K("public/llms.txt"), SALE],
  [K("scripts/generate-llms.mjs"), SALE],
  [K("scripts/seo-inject.mjs"), [["price: 19.99,", "price: 13.99,"]]],
  [K("scripts/country-page-json-ld.mjs"), [[': "19.99"', ': "13.99"']]],
  [K("src/data/testimonials.ts"), [["$19.99 für den Bericht", "$13.99 für den Bericht"], ["$19.99 pour le rapport", "$13.99 pour le rapport"]]],
  [K("src/pages/admin/user-detail.tsx"), [["?? 19.99", "?? 13.99"]]],
  [K("src/pages/admin/users.tsx"), LADDER],
  ...["en", "ru", "ar", "tr", "sq"].map((l) => [K(`src/i18n/${l}.json`), [
    ...["loyalty_pricing_tooltip"].map(() => null),
  ].filter(Boolean)]),
];

let touched = 0;
for (const [file, pairs] of jobs) {
  if (!pairs.length) continue;
  let txt = fs.readFileSync(file, "utf8");
  let next = txt;
  for (const [a, b] of pairs) next = next.split(a).join(b);
  if (next !== txt) { fs.writeFileSync(file, next); touched++; console.log("updated", path.relative(root, file)); }
  else console.log("NO CHANGE", path.relative(root, file));
}

// loyalty tooltip lines only (competitor disclaimers keep their $29.99 etc.)
for (const l of ["en", "ru", "ar", "tr", "sq"]) {
  const f = K(`src/i18n/${l}.json`);
  const lines = fs.readFileSync(f, "utf8").split("\n").map((line) => {
    if (!line.includes('"loyalty_pricing_tooltip"')) return line;
    let out = line;
    for (const [a, b] of LADDER) out = out.split(a).join(b);
    return out;
  });
  fs.writeFileSync(f, lines.join("\n"));
  console.log("tooltip", l);
}
console.log("files touched", touched);
