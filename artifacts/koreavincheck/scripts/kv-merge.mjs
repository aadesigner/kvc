#!/usr/bin/env node
/**
 * Merge a JSON patch of kv_* strings into src/i18n/kvd/<lang>.json (keeps key order, UTF-8, no BOM).
 * Usage: node scripts/kv-merge.mjs <lang> <patch.json>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [lang, patchFile] = process.argv.slice(2);
if (!lang || !patchFile) {
  console.error("usage: node scripts/kv-merge.mjs <lang> <patch.json>");
  process.exit(1);
}
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "i18n", "kvd");
const target = path.join(dir, `${lang}.json`);
const current = JSON.parse(fs.readFileSync(target, "utf8"));
const patch = JSON.parse(fs.readFileSync(patchFile, "utf8").replace(/^\uFEFF/, ""));
let added = 0;
for (const [k, v] of Object.entries(patch)) {
  if (!(k in current)) added++;
  current[k] = v;
}
fs.writeFileSync(target, JSON.stringify(current, null, 2) + "\n", "utf8");
console.log(`${lang}: ${added} added, ${Object.keys(patch).length - added} updated, ${Object.keys(current).length} total`);
