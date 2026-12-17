import fs from "node:fs";
for (const f of process.argv.slice(2)) {
  const b = fs.readFileSync(f);
  if (b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) { fs.writeFileSync(f, b.subarray(3)); console.log("stripped", f); }
}
