import en from "./deep-en.json";
import ru from "./deep-ru.json";
import ar from "./deep-ar.json";

/** Long-form, brand-specific copy for the high-demand brand pages (VIN location, model quirks, claim patterns). */
export type BrandDeep = {
  vinH: string;
  vin: string[];
  modelsH: string;
  models: [string, string][];
  claimsH: string;
  claims: string[];
};

const DEEP: Record<string, Record<string, BrandDeep>> = {
  en: en as unknown as Record<string, BrandDeep>,
  ru: ru as unknown as Record<string, BrandDeep>,
  ar: ar as unknown as Record<string, BrandDeep>,
};

export function brandDeep(lang: string, slug: string): BrandDeep | undefined {
  return (DEEP[lang] ?? DEEP.en)[slug] ?? DEEP.en[slug];
}
