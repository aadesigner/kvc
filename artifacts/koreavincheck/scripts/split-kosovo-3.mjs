import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..", "..", "..");
for (const p of ["lib/api-spec/openapi.yaml", "lib/api-client-react/src/generated/api.schemas.ts"]) {
  const f = path.join(root, p);
  const t = fs.readFileSync(f, "utf8").split("(AL = Albania / Kosovo)").join("(AL = Albania, XK = Kosovo)");
  fs.writeFileSync(f, t);
}
console.log("ok");
