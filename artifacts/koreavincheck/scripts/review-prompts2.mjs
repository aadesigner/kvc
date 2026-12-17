// Assemble per-language review prompts from review-prompt.md
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const t = fs.readFileSync(path.join(root, "scripts/review-prompt.md"), "utf8");
const L = {
  ru: {
    N: "RUSSIAN",
    G: "report=отчёт; VIN check=проверка по VIN; vehicle history=история автомобиля; insurance claim=страховой случай; repair cost=стоимость ремонта; mileage/odometer=пробег; owner=владелец; licence plate=госномер; rental use=использование в прокате; total loss=полная гибель; flood=затопление; checkout=оплата/оформление; dashboard=личный кабинет or панель управления (match the existing UI strings); loyalty discount=скидка постоянным клиентам; sign in=Войти; account=аккаунт",
    n: 'Formal plural "вы" (lowercase in running text). Natural journalistic Russian, not office-speak. Use «ёлочки» quotation marks and commas or a normal dash instead of English em-dash crutches. Keep VIN, Encar, K Car, KB Chachacha, Bobaedream, Mango Car, Autowini and other brand names in Latin script; Korean words in parentheses (엔카 etc.) stay as they are.',
  },
  ar: {
    N: "ARABIC",
    G: "report=تقرير; VIN check=فحص رقم الهيكل (VIN); vehicle history=سجل المركبة; accident=حادث; insurance claim=مطالبة تأمين; repair cost=تكلفة الإصلاح; mileage/odometer=عداد المسافة / الكيلومترات المقطوعة; owner=مالك; licence plate=لوحة الترقيم; rental use=استخدام تأجيري; checkout=الدفع; dashboard=لوحة التحكم; loyalty discount=خصم الولاء; sign in=تسجيل الدخول",
    n: "Modern Standard Arabic, plain and readable (the kind used on Gulf and Levant consumer sites), no diacritics, Western digits 0-9 as in the English, Arabic comma ، and question mark ؟ where natural. Address the reader consistently. Keep Latin brand names, VINs, prices and numbers as they are. Make sure Arabic text mixed with Latin names reads correctly in RTL.",
  },
  sq: {
    N: "ALBANIAN",
    G: "report=raport; VIN check=kontroll VIN; VIN number=numri i shasisë (VIN); vehicle history=historiku i automjetit; accident=aksident; insurance claim=dëmshpërblim sigurimi / rast sigurimi; repair cost=kostoja e riparimit; mileage/odometer=kilometrazhi; owner=pronar; licence plate=targa; rental use=përdorim me qira; total loss=dëm total; checkout=pagesa; dashboard=paneli; loyalty discount=zbritje besnikërie; sign in=Hyni; account=llogaria",
    n: 'Standard Albanian as written in Albania and Kosovo (avoid Gheg-only or Tosk-only dialect words), formal plural "ju". Correct definite and indefinite endings, case and agreement are essential; check every sentence for grammar. Avoid anglicisms where a normal Albanian word exists, but keep VIN, brand names and technical abbreviations. Natural idiom, not word for word.',
  },
};
const extra =
  "\n- ids starting with `lst:` are paragraphs from landing pages for Korean car listing websites (Encar, KB Chachacha, K Car, Bobaedream, Mango Car, Autowini). <g>..</g> marks the highlighted part of a heading. Keep site names, Korean words in parentheses, model names and prices exactly.\n- Check that every word is a real, correctly spelled word of the language. Replace any invented, half-translated or non-standard word.";
for (const [k, v] of Object.entries(L)) {
  const s = t.replace(/\{LANG_NAME\}/g, v.N).replace("{GLOSSARY}", v.G).replace("{NOTES}", v.n + extra);
  fs.writeFileSync(path.join(root, `scripts/review-prompt2-${k}.md`), s);
}
console.log("ok");
