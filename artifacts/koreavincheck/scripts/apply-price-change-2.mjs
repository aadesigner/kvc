import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..", "..", "..");
const rep = (p, pairs) => {
  const f = path.join(root, p);
  let t = fs.readFileSync(f, "utf8");
  for (const [a, b] of pairs) t = t.split(a).join(b);
  fs.writeFileSync(f, t);
  console.log("ok", p);
};
for (const p of ["lib/db/src/pricingDefaults.ts", "artifacts/koreavincheck/src/lib/format-display-price.ts"]) {
  rep(p, [[": [12.99, 15.99, 15.9", ": [15.99, 15.9"]]);
}
rep("artifacts/api-server/src/lib/schemaPatches.ts", [["WHERE ABS(discount_price - 12.99) < 0.011 OR ABS(discount_price - 15.99)", "WHERE ABS(discount_price - 15.99)"]]);
rep("artifacts/api-server/src/lib/loyalty.test.ts", [["19.99", "13.99"], ["18.99", "12.99"], ["17.99", "11.99"]]);
rep("artifacts/api-server/src/lib/emailTemplates.test.ts", [["$19.99", "$13.99"]]);
rep("lib/db/src/pricingDefaults.test.ts", [
  ['normalizeCatalogPrice(19.99, "sale")).toBe(19.99)', 'normalizeCatalogPrice(13.99, "sale")).toBe(13.99)'],
  ["migrates older catalog prices to $29.99 list and $19.99 sale", "migrates older catalog prices to $24.99 list and $13.99 sale"],
  ['    expect(normalizeCatalogPrice(12.99, "sale")).toBe(19.99);\n', '    expect(normalizeCatalogPrice(19.99, "sale")).toBe(13.99);\n'],
  [').toBe(19.99);', ').toBe(13.99);'],
  ['normalizeCatalogPrice(29.99, "list")).toBe(29.99)', 'normalizeCatalogPrice(24.99, "list")).toBe(24.99)'],
  ['normalizeCatalogPrice(12.99, "list")).toBe(29.99)', 'normalizeCatalogPrice(29.99, "list")).toBe(24.99)'],
  ['normalizeCatalogPrice(29.9, "list")).toBe(29.99)', 'normalizeCatalogPrice(29.9, "list")).toBe(24.99)'],
]);
rep("artifacts/koreavincheck/src/lib/format-display-price.test.ts", [
  ["keeps the catalog at $19.99 from $29.99", "keeps the catalog at $13.99 from $24.99"],
  ['formatDisplayPrice(19.99, "$")).toBe("$19.99")', 'formatDisplayPrice(13.99, "$")).toBe("$13.99")'],
  ["roundCurrencyAmount(19.99)).toBe(19.99)", "roundCurrencyAmount(13.99)).toBe(13.99)"],
  ['normalizeCatalogPrice(19.99, "sale")).toBe(19.99)', 'normalizeCatalogPrice(13.99, "sale")).toBe(13.99)'],
  ['normalizeCatalogPrice(12.99, "sale")).toBe(19.99)', 'normalizeCatalogPrice(19.99, "sale")).toBe(13.99)'],
  ['normalizeCatalogPrice(15.99, "sale")).toBe(19.99)', 'normalizeCatalogPrice(15.99, "sale")).toBe(13.99)'],
  ['normalizeCatalogPrice(29.99, "list")).toBe(29.99)', 'normalizeCatalogPrice(24.99, "list")).toBe(24.99)'],
  ['normalizeCatalogPrice(12.99, "list")).toBe(29.99)', 'normalizeCatalogPrice(29.99, "list")).toBe(24.99)'],
  ['normalizeCatalogPrice(18.99, "sale")).toBe(18.99)', 'normalizeCatalogPrice(12.99, "sale")).toBe(12.99)'],
]);
