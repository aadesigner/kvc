import en from "./listings/en.json";
import ru from "./listings/ru.json";
import ar from "./listings/ar.json";
import deepEn from "./listings/deep-en.json";
import deepRu from "./listings/deep-ru.json";
import deepAr from "./listings/deep-ar.json";
import type { Language } from "@/lib/languages";
import type { ListingSlug } from "./listings/sites";

export * from "./listings/sites";

/** Per-language copy for the Korean listing-site pages (Encar, KB Chachacha, K Car, …). */
export type ListingText = (typeof en)["encar-vin-check"];

const TEXT: Record<Language, Record<string, ListingText>> = {
  en: en as Record<string, ListingText>,
  ru: ru as Record<string, ListingText>,
  ar: ar as Record<string, ListingText>,
};

export function listingText(lang: string, slug: ListingSlug): ListingText {
  const dict = TEXT[lang as Language] ?? TEXT.en;
  return dict[slug] ?? TEXT.en[slug];
}

/** Long-form, site-specific sections (how the site works, what to check, how to use the report). `hub` is the hub page. */
export type ListingDeepSection = { h: string; p?: string[]; items?: [string, string][] };
const DEEP: Record<string, Record<string, ListingDeepSection[]>> = {
  en: deepEn as Record<string, ListingDeepSection[]>,
  ru: deepRu as Record<string, ListingDeepSection[]>,
  ar: deepAr as Record<string, ListingDeepSection[]>,
};

export function listingDeep(lang: string, slug: string): ListingDeepSection[] {
  return (DEEP[lang] ?? DEEP.en)[slug] ?? DEEP.en[slug] ?? [];
}
