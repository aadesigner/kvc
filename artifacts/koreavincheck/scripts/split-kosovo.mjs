import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..", "..", "..");
const rd = (p) => fs.readFileSync(path.join(root, p), "utf8");
const wr = (p, t) => fs.writeFileSync(path.join(root, p), t);

for (const p of ["artifacts/api-server/src/lib/userCountry.ts", "artifacts/koreavincheck/src/lib/user-countries.ts"]) {
  let t = rd(p);
  t = t.replace(" * Kosovo (XK) is merged into Albania (AL).\n", " * Albania (AL) and Kosovo (XK) are separate entries.\n");
  t = t.replace("/** Market-relevant ISO 3166-1 alpha-2 (no XK — use AL for Albania / Kosovo). */", "/** Market-relevant ISO 3166-1 alpha-2, plus the user-assigned code XK for Kosovo. */");
  t = t.replace('"YE", "ZA", "ZM", "ZW",\n]', '"XK", "YE", "ZA", "ZM", "ZW",\n]');
  t = t.replace("/** Map Kosovo → Albania / Kosovo bucket. */", "/** Trim, uppercase and drop placeholder codes. */");
  t = t.replace('  if (upper === "XK") return "AL";\n', "");
  t = t.replace('  if (code === "AL") return "Albania / Kosovo";\n', '  if (code === "XK") return "Kosovo";\n');
  t = t.replace('AL: ["al", "ks", "xk", "kosovo", "kosova", "albania", "shqiperi", "shqipëri"],', 'AL: ["al", "albania", "shqiperi", "shqipëri", "shqiperia"],\n  XK: ["xk", "ks", "kosovo", "kosova", "kosovë", "prishtina", "pristina"],');
  wr(p, t);
  console.log("ok", p);
}

// api: route comment
{
  const p = "artifacts/api-server/src/routes/auth.ts";
  let t = rd(p);
  t = t.replace("(XK → AL)", "(XK stays Kosovo)");
  wr(p, t);
}
// test
{
  const p = "artifacts/api-server/src/lib/userCountry.test.ts";
  let t = rd(p);
  t = t.replace('it("maps Kosovo to Albania"', 'it("keeps Kosovo separate from Albania"').replace('expect(optionalStoredCountry("xk")).toBe("AL");', 'expect(optionalStoredCountry("xk")).toBe("XK");\n    expect(optionalStoredCountry("al")).toBe("AL");');
  wr(p, t);
}

// user-country-select: drop the combined label
{
  const p = "artifacts/koreavincheck/src/components/user-country-select.tsx";
  let t = rd(p);
  const a = t.indexOf("/** Albania / Kosovo: each flag");
  const b = t.indexOf("function CountryOptionLabel");
  t = t.slice(0, a) + t.slice(b);
  t = t.replace('  if (code === "AL") {\n    return <AlbaniaKosovoLabel size={size} />;\n  }\n', "");
  // popover row
  const pa = t.indexOf('{c.code === "AL" ? (');
  const pb = t.indexOf(")}", t.indexOf("</>", pa)) + 2;
  const row = `<>
                        <span className="mr-2 inline-flex items-center justify-center shrink-0 text-[15px] leading-none" aria-hidden>
                          {flagEmoji(c.code)}
                        </span>
                        <span className="truncate">{c.name}</span>
                      </>`;
  t = t.slice(0, pa) + row + t.slice(pb);
  // sheet row
  t = t.replace('{code === "AL" ? (\n        <AlbaniaKosovoLabel size={16} />\n      ) : code ? (', "{code ? (");
  t = t.replace('{code === "XK" ? "🇽🇰" : flagEmoji(code)}', "{flagEmoji(code)}");
  wr(p, t);
}
console.log("done");
