import meta from "./meta.json";
import type { KvdIconName } from "@/components/kvd/sprite";

/** Light-weight listing-site registry (safe for the main bundle; texts live in `korea-listings.ts`). */
export const LISTING_SLUG_LIST = [
  "encar-vin-check",
  "kb-chachacha-vin-check",
  "kcar-vin-check",
  "bobaedream-vin-check",
  "mango-car-vin-check",
  "autowini-vin-check",
] as const;
export type ListingSlug = (typeof LISTING_SLUG_LIST)[number];
export type ListingVisual = "stack" | "price" | "cert" | "ad" | "journey" | "export";
export type ListingMeta = {
  slug: ListingSlug;
  name: string;
  kr: string;
  acc: string;
  visual: ListingVisual;
  car: string;
  cardIcons: KvdIconName[];
  findTones: ("r" | "a" | "g")[];
};

const icon = (s: string) => s.replace(/^i-/, "") as KvdIconName;

export const LISTINGS: ListingMeta[] = (meta as unknown as Array<Omit<ListingMeta, "cardIcons"> & { cardIcons: string[] }>).map(
  (m) => ({ ...m, cardIcons: m.cardIcons.map(icon) }),
);

export const LISTING_SLUGS: readonly ListingSlug[] = LISTING_SLUG_LIST;
export const HUB_SLUG = "korean-car-listing-sites";
export const HUB_SEO_KEY = "korean_car_listing_sites";

export function isListingSlug(s: string): s is ListingSlug {
  return (LISTING_SLUG_LIST as readonly string[]).includes(s);
}

export function listingMeta(slug: ListingSlug): ListingMeta {
  return LISTINGS.find((l) => l.slug === slug)!;
}

/** URL slug → seo-data key, e.g. "kb-chachacha-vin-check" → "kb_chachacha_vin_check". */
export const listingSeoKey = (slug: string) => slug.replaceAll("-", "_");
