import en from "./brands/en.json";
import ru from "./brands/ru.json";
import ar from "./brands/ar.json";
import type { Language } from "@/lib/languages";

export * from "./brands/brands";

/** Per-language copy for the brand pages (Hyundai, Kia, BMW, …). */
export type BrandText = {
  h1: string;
  intro: string;
  about: string[];
  checks: [string, string][];
  faq: [string, string];
  wmi: string[];
  models: string[];
};

const TEXT: Record<Language, Record<string, BrandText>> = {
  en: en as unknown as Record<string, BrandText>,
  ru: ru as unknown as Record<string, BrandText>,
  ar: ar as unknown as Record<string, BrandText>,
};

export function brandText(lang: string, slug: string): BrandText {
  const dict = TEXT[lang as Language] ?? TEXT.en;
  return dict[slug] ?? TEXT.en[slug];
}
