/**
 * Single source of truth for site languages.
 * Display / picker priority: en (primary) → ru → ar
 */
export const SUPPORTED_LANGS = [
  "en",
  "ru",
  "ar",
] as const;

export type Language = (typeof SUPPORTED_LANGS)[number];

/** Alternation group for path regexes: en|ru|… */
export const LANG_PATH_ALT = SUPPORTED_LANGS.join("|");

export const LANG_PATH_RE = new RegExp(`^/(${LANG_PATH_ALT})(/|$)`);
export const LANG_SEGMENT_RE = new RegExp(`/(${LANG_PATH_ALT})(?:/|$)`);

export type LangMeta = {
  code: Language;
  /** Native / display name shown in pickers */
  label: string;
  /** Short code for compact UIs */
  short: string;
  /** ISO 3166-1 alpha-2 for lipis/flag-icons (4:3 SVG) */
  flag: string;
  hreflang: string;
  ogLocale: string;
  /** Intl locale for dates/numbers */
  intl: string;
};

/** Picker order = SUPPORTED_LANGS order */
export const LANG_META: Record<Language, LangMeta> = {
  en: { code: "en", label: "English", short: "EN", flag: "gb", hreflang: "en", ogLocale: "en_US", intl: "en-GB" },
  ru: { code: "ru", label: "Русский", short: "RU", flag: "ru", hreflang: "ru", ogLocale: "ru_RU", intl: "ru-RU" },
  ar: { code: "ar", label: "العربية", short: "AR", flag: "sa", hreflang: "ar", ogLocale: "ar_SA", intl: "ar" },
};

/** Ordered list for navbar / footer / admin pickers */
export const LANG_PICKER_OPTIONS: LangMeta[] = SUPPORTED_LANGS.map((code) => LANG_META[code]);

export function isSupportedLang(seg: string): seg is Language {
  return (SUPPORTED_LANGS as readonly string[]).includes(seg);
}

export function parseLangFromSegment(seg: string | undefined | null): Language | null {
  if (!seg) return null;
  return isSupportedLang(seg) ? seg : null;
}

/** Locale homepage path used for crawlable cross-language footer links. */
export function localeHomePath(lang: Language): string {
  return `/${lang}`;
}

/**
 * Swap the leading locale segment in a pathname.
 * Falls back to the locale homepage when the path has no matching prefix.
 */
export function replaceLangInPath(
  pathname: string,
  currentLang: Language,
  nextLang: Language,
): string {
  const newPath = pathname.replace(new RegExp(`^/${currentLang}(/|$)`), `/${nextLang}$1`);
  return newPath === pathname ? localeHomePath(nextLang) : newPath;
}

/** True when a click should keep SPA soft-navigation (left click, no modifiers). */
export function shouldSoftNavigateClick(
  e: Pick<MouseEvent, "defaultPrevented" | "button" | "metaKey" | "altKey" | "ctrlKey" | "shiftKey">,
): boolean {
  return (
    !e.defaultPrevented
    && e.button === 0
    && !e.metaKey
    && !e.altKey
    && !e.ctrlKey
    && !e.shiftKey
  );
}
