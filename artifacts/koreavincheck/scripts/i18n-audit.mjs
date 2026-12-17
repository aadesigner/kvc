// Audit which i18n keys are referenced from source. Usage: node scripts/i18n-audit.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(root, "src");
function walk(d, out = []) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) {
      if (f.name === "i18n") continue;
      walk(p, out);
    } else if (/\.(tsx?|jsx?)$/.test(f.name) && !/\.test\./.test(f.name)) out.push(p);
  }
  return out;
}
const src = walk(srcDir).map((f) => fs.readFileSync(f, "utf8")).join("\n");
const read = (p) => JSON.parse(fs.readFileSync(path.join(srcDir, "i18n", p), "utf8"));
const en = read("en.json");
const kv = read("kvd/en.json");
const legal = read("legal/en.json");
const all = { ...en, ...kv, ...legal };

const dynPrefixes = [...new Set([...src.matchAll(/t\(`([A-Za-z0-9_]+)\$\{/g)].map((m) => m[1]))];
const used = new Set();
const unused = [];
for (const k of Object.keys(all)) {
  const lit = src.includes(`"${k}"`) || src.includes(`'${k}'`) || src.includes(`\`${k}\``);
  const dyn = dynPrefixes.some((p) => k.startsWith(p));
  if (lit || dyn) used.add(k);
  else unused.push(k);
}
console.log("total", Object.keys(all).length, "used", used.size, "unused", unused.length);
console.log("dynamic prefixes:", dynPrefixes.join(", "));
fs.writeFileSync(path.join(root, "scripts", ".i18n-used.json"), JSON.stringify([...used], null, 0));
fs.writeFileSync(path.join(root, "scripts", ".i18n-unused.json"), JSON.stringify(unused, null, 0));
