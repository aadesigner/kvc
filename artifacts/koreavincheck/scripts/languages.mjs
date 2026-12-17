/**
 * Mirror of src/lib/languages.ts for Node build scripts (mjs cannot import TS cleanly).
 * Keep in sync when adding languages.
 */
export const SUPPORTED_LANGS = [
  "en",
  "ru",
  "ar",
];

export const LANG_PATH_ALT = SUPPORTED_LANGS.join("|");

export const HREFLANG_MAP = {
  en: "en",
  ru: "ru",
  ar: "ar",
};

export const OG_LOCALE_MAP = {
  en: "en_US",
  ru: "ru_RU",
  ar: "ar_SA",
};
