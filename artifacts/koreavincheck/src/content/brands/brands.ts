import meta from "./meta.json";
import noindexPaths from "../../lib/noindex-brand-paths.json";

/** Light-weight brand registry (safe for the main bundle; per-language copy lives in `korea-brands.ts`). */
export type BrandMeta = {
  slug: string;
  name: string;
  kr: string;
  origin: "kr" | "imp";
  sample: string;
  wmi: string[];
  models: [string, string][];
};

export const BRANDS: BrandMeta[] = meta as unknown as BrandMeta[];

export const BRAND_SLUGS: readonly string[] = BRANDS.map((b) => b.slug);

export function isBrandSlug(s: string): boolean {
  return BRAND_SLUGS.includes(s);
}

export function brandMeta(slug: string): BrandMeta {
  return BRANDS.find((b) => b.slug === slug)!;
}

/** URL slug → seo-data key, e.g. "mercedes-benz-vin-check" → "mercedes_benz_vin_check". */
export const brandSeoKey = (slug: string) => slug.replaceAll("-", "_");

export const KR_BRANDS = BRANDS.filter((b) => b.origin === "kr");
export const IMPORT_BRANDS = BRANDS.filter((b) => b.origin === "imp");

/** Low-demand brand pages kept out of Google's index (still linked from the menu and footer). */
export const NOINDEX_BRAND_SLUGS: readonly string[] = (noindexPaths as string[]).map((p) => p.replace(/^\//, ""));

export const isNoindexBrand = (slug: string) => NOINDEX_BRAND_SLUGS.includes(slug);

/** Brands that rank: the five high-demand pages get the deep content block. */
export const PRIORITY_BRAND_SLUGS = [
  "hyundai-vin-check",
  "kia-vin-check",
  "genesis-vin-check",
  "bmw-vin-check",
  "mercedes-benz-vin-check",
] as const;

export const INDEXED_BRANDS = BRANDS.filter((b) => !isNoindexBrand(b.slug));