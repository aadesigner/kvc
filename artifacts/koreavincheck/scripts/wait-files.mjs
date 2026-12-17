// node scripts/wait-files.mjs <dir> <count> [seconds]
import fs from "node:fs";
const dir = process.argv[2], want = Number(process.argv[3]), max = (Number(process.argv[4]) || 170) * 1000;
const t = Date.now();
const count = () => fs.readdirSync(dir).filter((f) => f.endsWith(".out.json") || f.endsWith(".fixes.json")).length;
const i = setInterval(() => {
  const n = count();
  if (n >= want || Date.now() - t > max) { clearInterval(i); console.log(`${n}/${want}`); }
}, 3000);
