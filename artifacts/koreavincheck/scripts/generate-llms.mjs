/**
 * Generates public/llms.txt — optional AI-assistant guidance file.
 * Does not affect Google ranking; safe static asset at /llms.txt.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ORIGIN = (process.env.SITE_ORIGIN?.trim() || "https://koreavincheck.com").replace(/\/$/, "");
const dir = dirname(fileURLToPath(import.meta.url));
const out = join(dir, "..", "public", "llms.txt");

const body = `# koreavincheck.com

> KoreaVINCheck — Korean VIN history reports for any car registered in South Korea: insurance accidents and repair costs, owners and plate changes, mileage readings, rental use and total-loss flags.
> Languages: English, Russian, Arabic. Prefer English pages below. Full localized sitemap: ${ORIGIN}/sitemap.xml

## Primary

- [Home](${ORIGIN}/): Korean VIN check — enter a VIN to read the car's Korean history
- [Pricing](${ORIGIN}/en/pricing): $13.99 per report, packs of 3 and 5 at lower per-report prices
- [How it works](${ORIGIN}/en/how-it-works): Product walkthrough
- [FAQ](${ORIGIN}/en/faq): Common questions

## Guides

- [Korean VIN check](${ORIGIN}/en/korean-vin-check)
- [Korea car history](${ORIGIN}/en/korea-car-history)
- [Encar VIN check](${ORIGIN}/en/encar-vin-check)
- [K Car VIN check](${ORIGIN}/en/kcar-vin-check)
- [KB Chachacha VIN check](${ORIGIN}/en/kb-chachacha-vin-check)
- [Bobaedream VIN check](${ORIGIN}/en/bobaedream-vin-check)
- [Mango Car VIN check](${ORIGIN}/en/mango-car-vin-check)
- [Autowini VIN check](${ORIGIN}/en/autowini-vin-check)
- [Korean car listing sites](${ORIGIN}/en/korean-car-listing-sites)
- [Hyundai VIN check](${ORIGIN}/en/hyundai-vin-check)
- [Kia VIN check](${ORIGIN}/en/kia-vin-check)
- [Genesis VIN check](${ORIGIN}/en/genesis-vin-check)
- [KGM (SsangYong) VIN check](${ORIGIN}/en/kgm-vin-check)
- [Renault Korea VIN check](${ORIGIN}/en/renault-korea-vin-check)
- [BMW VIN check](${ORIGIN}/en/bmw-vin-check)
- [Mercedes-Benz VIN check](${ORIGIN}/en/mercedes-benz-vin-check)
- [Audi VIN check](${ORIGIN}/en/audi-vin-check)
- [Volkswagen VIN check](${ORIGIN}/en/volkswagen-vin-check)
- [Toyota VIN check](${ORIGIN}/en/toyota-vin-check)
- [Korean accident history](${ORIGIN}/en/korean-accident-history)
- [Korean mileage check](${ORIGIN}/en/korean-mileage-check)
## Optional

- [Sitemap](${ORIGIN}/sitemap.xml)
`;

writeFileSync(out, body.trimStart(), "utf8");
console.log("Wrote public/llms.txt");
