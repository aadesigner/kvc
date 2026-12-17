import type { SeoLang } from "./seo-config";
import type { SeoPageKey } from "./seo-pages";

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

const OG_PAGE_KEYS = new Set<SeoPageKey>(["home"]);

const AUTH_OG_FALLBACK_KEYS = new Set<SeoPageKey>(["sign_up", "auth"]);

export function resolvePageOgImage(
  pageKey: SeoPageKey,
  lang: SeoLang,
  basePath = "",
): string | undefined {
  // Pages without their own card (guides, FAQ, pricing, ...) share the localized home card
  // so every shared link gets a preview image.
  const key = AUTH_OG_FALLBACK_KEYS.has(pageKey) || !OG_PAGE_KEYS.has(pageKey) ? "home" : pageKey;
  const base = basePath.replace(/\/$/, "");
  return `${base}/seo/og/${key}-${lang}.webp`;
}
