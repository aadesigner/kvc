import fs from "node:fs";
const root = new URL("../", import.meta.url);
const part = fs.readFileSync(new URL("scripts/loyalty.css.part", root), "utf8");
const f = new URL("src/styles/kvd-app.css", root);
const cur = fs.readFileSync(f, "utf8");
if (cur.includes("Loyalty discounts (client area)")) throw new Error("already appended");
fs.appendFileSync(f, part);
fs.unlinkSync(new URL("scripts/loyalty.css.part", root));
console.log("ok");
