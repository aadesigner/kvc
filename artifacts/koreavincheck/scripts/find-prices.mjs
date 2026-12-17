import fs from "node:fs";
import path from "node:path";
const roots = ["artifacts", "lib"].map((r) => path.resolve(import.meta.dirname, "..", "..", "..", r));
const re = /(19\.99|29\.99|\b1999\b|\b2999\b|\$19\b|\$29\b|19,99|29,99)/;
const skipDir = /node_modules|dist|i18n-work|vin-decode|\.git|public[\\/](flags|damage)/;
const skipFile = /\.(svg|png|jpg|webp|lock|md|map)$|pnpm-lock|marketing-.*data\.json|-part-\d\.json|\.test\.ts$/;
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!skipDir.test(p)) walk(p); continue; }
    if (skipFile.test(p)) continue;
    let txt; try { txt = fs.readFileSync(p, "utf8"); } catch { continue; }
    txt.split("\n").forEach((l, i) => { if (re.test(l)) console.log(path.relative(process.cwd(), p) + ":" + (i + 1) + ": " + l.trim().slice(0, 170)); });
  }
}
roots.forEach(walk);
