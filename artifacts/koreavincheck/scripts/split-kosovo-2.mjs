import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const f1 = path.join(root, "src/pages/admin/users.tsx");
let t = fs.readFileSync(f1, "utf8");
t = t.replace('import { UserCountrySelect, AlbaniaKosovoLabel } from', 'import { UserCountrySelect } from');
t = t.replace(/\{countryFilter === "AL" \? \(\s*<AlbaniaKosovoLabel[^>]*\/>\s*\) : \(\s*(<span>\{countryFilterLabel\}<\/span>)\s*\)\}/, "$1");
t = t.replace(/\{user\.countryCode === "AL" \? \(\s*<AlbaniaKosovoLabel[^>]*\/>\s*\) : user\.countryCode \? \(/, "{user.countryCode ? (");
fs.writeFileSync(f1, t);

const f2 = path.join(root, "src/pages/dashboard.tsx");
let d = fs.readFileSync(f2, "utf8");
d = d.replace('import { UserCountrySelect, AlbaniaKosovoLabel } from', 'import { UserCountrySelect } from');
d = d.replace(/\{currentCode === "AL" \? \(\s*<AlbaniaKosovoLabel[^>]*\/>\s*\) : \(\s*(<>[\s\S]*?<\/>)\s*\)\}/, "$1");
fs.writeFileSync(f2, d);
console.log(/AlbaniaKosovo/.test(t) || /AlbaniaKosovo/.test(d) ? "STILL" : "clean");
