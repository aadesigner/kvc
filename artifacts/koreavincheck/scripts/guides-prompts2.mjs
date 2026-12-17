import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
let t = fs.readFileSync(path.join(root, "scripts/guides-prompt.md"), "utf8");
t = t.replace("(lines 23 to 273)", "(lines 21 to 202)").replace("(about lines 1291 to 1446)", "(lines 757 to 848)");
t = t.replace("and the GUIDE_LABEL", "and GUIDE_LABEL");
const cfg = {
  ru: { N: "RUSSIAN", R: "203 to 383", n: 'Formal "вы", natural journalistic Russian, «ёлочки» quotes, no stacked dashes. Terms: пробег, госномер, страховой случай, стоимость ремонта, владелец, использование в прокате.' },
  ar: { N: "ARABIC", R: "385 to 565", n: "Modern Standard Arabic, plain and readable, no diacritics, Western digits, Arabic punctuation (، ؟). Terms: تقرير، سجل المركبة، عداد المسافة، لوحة الترقيم، مطالبة تأمين." },
  sq: { N: "ALBANIAN", R: "568 to 748", n: 'Standard Albanian (Albania and Kosovo), formal "ju". Check grammar: definite/indefinite endings, case, agreement. Terms: raport, historiku i automjetit, kilometrazhi, targa, pronar, aksident, dëmshpërblim sigurimi. Replace any invented or non-standard word.' },
};
for (const [k, v] of Object.entries(cfg)) {
  const s = t
    .replace(/\{LANG_NAME\}/g, v.N)
    .replace(/\{LANG\}/g, k)
    .replace("{RANGE}", v.R)
    .replace("{OUT}", `c:\\Users\\Pc\\Downloads\\koreavincheck\\artifacts\\koreavincheck\\scripts\\review-work2\\guides-${k}.fixes.json`)
    .replace("{NOTES}", v.n);
  fs.writeFileSync(path.join(root, `scripts/guides-prompt2-${k}.md`), s);
}
console.log("ok");
