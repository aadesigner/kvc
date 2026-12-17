// One-off: converts the design reference stylesheet into a scoped `.kvd` stylesheet.
// Usage: node scripts/port-kvd-css.mjs <reference styles.css> <output kvd.css>
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const pnpm = path.resolve(process.cwd(), "../../node_modules/.pnpm");
const find = (prefix) => fs.readdirSync(pnpm).find((d) => d.startsWith(prefix));
const postcss = require(path.join(pnpm, find("postcss@"), "node_modules/postcss"));
const selParser = require(path.join(pnpm, find("postcss-selector-parser@"), "node_modules/postcss-selector-parser"));

const [, , input, output] = process.argv;
const css = fs.readFileSync(input, "utf8");
const root = postcss.parse(css);

const SCOPE = ".kvd";

// 1) keyframe names -> kvd- prefix
const kfNames = new Set();
root.walkAtRules(/keyframes$/, (a) => kfNames.add(a.params.trim()));

function transformSelector(sel) {
  const out = [];
  selParser((selectors) => {
    selectors.each((s) => {
      const nodes = s.nodes;
      if (!nodes.length) return;
      const first = nodes[0];
      const txt = s.toString().trim();

      // html alone -> drop
      if (first.type === "tag" && first.value === "html" && nodes.length === 1) return;
      // html ... (descendant) -> drop (we never use html classes)
      if (first.type === "tag" && first.value === "html") return;

      // :root
      if (first.type === "pseudo" && first.value === ":root") {
        const rest = txt.slice(":root".length);
        out.push(`${SCOPE}${rest}`);
        return;
      }
      // body / body.page-x / body:has(...)
      if (first.type === "tag" && first.value === "body") {
        out.push(`${SCOPE}${txt.slice(4)}`);
        return;
      }
      // .page-x ... -> .kvd.page-x ...
      if (first.type === "class" && /^page-/.test(first.value)) {
        out.push(`${SCOPE}${txt}`);
        return;
      }
      // [dir="rtl"] X  /  :lang(ar) X
      const isCtx =
        first.type === "attribute" ||
        (first.type === "pseudo" && first.value === ":lang");
      if (isCtx) {
        // find the first descendant combinator
        const idx = nodes.findIndex((n) => n.type === "combinator");
        if (idx > 0) {
          const head = nodes.slice(0, idx).map(String).join("");
          let rest = nodes.slice(idx + 1).map(String).join("");
          rest = rest.trimStart();
          if (/^body\b/.test(rest)) rest = rest.replace(/^body/, "");
          else rest = " " + rest;
          out.push(`${head} ${SCOPE}${rest}`);
          return;
        }
      }
      // universal
      if (first.type === "universal" && nodes.length === 1) {
        out.push(`${SCOPE}`, `${SCOPE} *`);
        return;
      }
      out.push(`${SCOPE} ${txt}`);
    });
  }).processSync(sel);
  return out;
}

root.walkRules((rule) => {
  if (rule.parent && rule.parent.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
  const sels = transformSelector(rule.selector);
  if (!sels.length) {
    rule.remove();
    return;
  }
  rule.selector = sels.join(",");
});

root.walkAtRules(/keyframes$/, (a) => {
  a.params = "kvd-" + a.params.trim();
});

root.walkDecls(/^animation(-name)?$/, (d) => {
  let v = d.value;
  for (const n of kfNames) {
    v = v.replace(new RegExp(`(^|[\\s,])${n}(?=[\\s,;]|$)`, "g"), `$1kvd-${n}`);
  }
  d.value = v;
});

// drop the font-face-less root imports etc; wrap in a layer
const banner =
  "/* Generated from the design reference (koreavincheck-site) and hand-maintained from here on.\n" +
  "   Everything is scoped under .kvd and lives in the components layer so Tailwind utilities still win. */\n";
const result = banner + "@layer components {\n" + root.toString() + "\n}\n";
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, result);
console.log("wrote", output, result.length, "bytes; keyframes:", [...kfNames].length);
