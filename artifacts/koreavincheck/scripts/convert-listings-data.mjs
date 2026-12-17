// One-off: convert the reference site's listings_data.py (Python literals) into JSON.
// Output: src/content/listings/en.json (text) + src/content/listings/meta.json (non-text).
import fs from "node:fs";
import path from "node:path";

const SRC = "C:/Users/Pc/Desktop/koreavincheck-site/listings_data.py";
const root = path.resolve(import.meta.dirname, "..");
const py = fs.readFileSync(SRC, "utf8");

// --- tiny Python-literal parser (strings, lists, tuples, dicts, dict(...) calls) ---
function parse(text) {
  let i = 0;
  const ws = () => {
    for (;;) {
      while (i < text.length && /\s/.test(text[i])) i++;
      if (text[i] === "#") while (i < text.length && text[i] !== "\n") i++;
      else break;
    }
  };
  const str = () => {
    const q = text[i++];
    let out = "";
    while (text[i] !== q) {
      if (text[i] === "\\") { i++; out += text[i++]; } else out += text[i++];
    }
    i++;
    // implicit concatenation
    ws();
    if (text[i] === "'" || text[i] === '"') out += str();
    return out;
  };
  const value = () => {
    ws();
    const c = text[i];
    if (c === "'" || c === '"') return str();
    if (c === "[" || c === "(") {
      const close = c === "[" ? "]" : ")";
      i++;
      const arr = [];
      ws();
      while (text[i] !== close) {
        arr.push(value());
        ws();
        if (text[i] === ",") { i++; ws(); }
      }
      i++;
      return arr;
    }
    if (c === "{") {
      i++;
      const obj = {};
      ws();
      while (text[i] !== "}") {
        const k = value();
        ws();
        if (text[i] !== ":") throw new Error("expected : at " + i);
        i++;
        obj[k] = value();
        ws();
        if (text[i] === ",") { i++; ws(); }
      }
      i++;
      return obj;
    }
    const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(text.slice(i));
    if (m) {
      const id = m[0];
      i += id.length;
      ws();
      if (id === "dict" && text[i] === "(") {
        i++;
        const obj = {};
        ws();
        while (text[i] !== ")") {
          const km = /^[A-Za-z_][A-Za-z0-9_]*/.exec(text.slice(i));
          i += km[0].length;
          ws();
          i++; // =
          obj[km[0]] = value();
          ws();
          if (text[i] === ",") { i++; ws(); }
        }
        i++;
        return obj;
      }
      throw new Error("unknown identifier " + id);
    }
    const n = /^-?\d+(\.\d+)?/.exec(text.slice(i));
    if (n) { i += n[0].length; return Number(n[0]); }
    throw new Error("unexpected char " + c + " at " + i + ": " + text.slice(i, i + 40));
  };
  return value();
}

const listingsSrc = py.slice(py.indexOf("LISTINGS = [") + "LISTINGS = ".length, py.indexOf("\n\nEXTRA = {"));
const extraSrc = py.slice(py.indexOf("EXTRA = {") + "EXTRA = ".length, py.indexOf("for _L in LISTINGS"));
const LISTINGS = parse(listingsSrc.trim());
const EXTRA = parse(extraSrc.trim());

const g = (s) => s.replace(/<span class="grad-text">/g, "<g>").replace(/<\/span>/g, "</g>");
const en = {};
const meta = [];
for (const L of LISTINGS) {
  const x = EXTRA[L.slug];
  meta.push({
    slug: L.slug,
    name: L.name,
    kr: L.kr,
    acc: L.acc,
    visual: L.visual,
    car: x.car,
    cardIcons: L.cards.map((c) => c[0]),
    findTones: x.finds.map((f) => f[0]),
  });
  en[L.slug] = {
    type: L.type,
    title: L.title,
    desc: L.desc,
    h1: g(L.h1),
    lead: L.lead,
    hub: L.hub,
    angleK: L.angle_k,
    angleH: L.angle_h,
    angleP: L.angle_p,
    cards: L.cards.map(([, t, d, r]) => ({ t, d, r })),
    findSub: L.find_sub,
    steps: L.steps.map(([t, d]) => ({ t, d })),
    faqs: L.faqs.map(([q, a]) => ({ q, a })),
    facts: x.facts.map(([k, v]) => ({ k, v })),
    finds: x.finds.map(([, t, d]) => ({ t, d })),
    ask: x.ask,
    carName: x.car_name,
    carSub: x.car_sub,
  };
}
fs.mkdirSync(path.join(root, "src/content/listings"), { recursive: true });
fs.writeFileSync(path.join(root, "src/content/listings/en.json"), JSON.stringify(en, null, 2) + "\n");
fs.writeFileSync(path.join(root, "src/content/listings/meta.json"), JSON.stringify(meta, null, 2) + "\n");
console.log("listings:", Object.keys(en).join(", "));
