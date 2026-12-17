/**
 * Profile / registration country allowlist (English names).
 * Informational only — not used by geo-language redirects or VIN markets.
 * Albania (AL) and Kosovo (XK) are separate entries.
 * Excludes Antarctica, uninhabited territories, and tiny no-market regions.
 */

export type UserCountryOption = { code: string; name: string };

/** Market-relevant ISO 3166-1 alpha-2, plus the user-assigned code XK for Kosovo. */
const ISO_ALPHA2_CODES = [
  "AD", "AE", "AF", "AG", "AL", "AM", "AO", "AR", "AT", "AU", "AW", "AZ",
  "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BI", "BJ", "BM", "BN", "BO", "BR", "BS",
  "BT", "BW", "BY", "BZ", "CA", "CD", "CF", "CG", "CH", "CI", "CL", "CM", "CN",
  "CO", "CR", "CU", "CV", "CW", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO", "DZ", "EC", "EE",
  "EG", "ER", "ES", "ET", "FI", "FJ", "FR", "GA", "GB", "GD", "GE", "GG", "GH", "GI",
  "GM", "GN", "GQ", "GR", "GT", "GW", "GY", "HK",
  "HN", "HR", "HT", "HU", "ID", "IE", "IL", "IM", "IN", "IQ", "IR", "IS", "IT", "JE", "JM",
  "JO", "JP", "KE", "KG", "KH", "KM", "KN", "KP", "KR", "KW", "KY", "KZ", "LA", "LB", "LC",
  "LK", "LR", "LS", "LT", "LU", "LV", "LY", "MA", "MC", "MD", "ME", "MG", "MK",
  "ML", "MM", "MN", "MO", "MR", "MT", "MU", "MV", "MW", "MX", "MY", "MZ", "NA",
  "NE", "NG", "NI", "NL", "NO", "NP", "NZ", "OM", "PA", "PE", "PG",
  "PH", "PK", "PL", "PR", "PS", "PT", "PY", "QA", "RO", "RS", "RU", "RW",
  "SA", "SB", "SC", "SD", "SE", "SG", "SI", "SK", "SL", "SM", "SN", "SO", "SR", "SS",
  "ST", "SV", "SX", "SY", "SZ", "TD", "TG", "TH", "TJ", "TL", "TM", "TN", "TO",
  "TR", "TT", "TW", "TZ", "UA", "UG", "US", "UY", "UZ", "VC", "VE", "VN", "VU", "WS",
  "XK", "YE", "ZA", "ZM", "ZW",
] as const;

const ALLOWED = new Set<string>(ISO_ALPHA2_CODES);

/** Trim, uppercase and drop placeholder codes. */
export function normalizeUserCountryCode(code: string | null | undefined): string | null {
  if (!code) return null;
  const upper = code.trim().toUpperCase();
  if (!upper || upper.length !== 2) return null;
  if (upper === "XX" || upper === "T1") return null;
  return upper;
}

export function isAllowedUserCountryCode(code: string | null | undefined): boolean {
  const normalized = normalizeUserCountryCode(code);
  return normalized != null && ALLOWED.has(normalized);
}

const KOSOVO_NAME: Record<string, string> = { en: "Kosovo", ru: "Косово", ar: "كوسوفو" };

function regionName(code: string, lang = "en"): string {
  if (code === "XK") return KOSOVO_NAME[lang] ?? "Kosovo";
  try {
    const name = new Intl.DisplayNames([lang], { type: "region" }).of(code);
    return name && name !== code ? name : code;
  } catch {
    return code;
  }
}

const cachedOptions: Record<string, UserCountryOption[]> = {};

/** Country names in the visitor's language (en / ru / ar), sorted for that language. */
export function getUserCountryOptions(lang = "en"): UserCountryOption[] {
  if (cachedOptions[lang]) return cachedOptions[lang];
  cachedOptions[lang] = ISO_ALPHA2_CODES.map((code) => ({
    code,
    name: regionName(code, lang),
  })).sort((a, b) => a.name.localeCompare(b.name, lang));
  return cachedOptions[lang];
}

export function userCountryLabel(code: string | null | undefined, lang = "en"): string | null {
  const normalized = normalizeUserCountryCode(code);
  if (!normalized || !ALLOWED.has(normalized)) return null;
  return regionName(normalized, lang);
}

/** Validate and return stored code, or null if empty/invalid. */
export function parseUserCountryCode(code: string | null | undefined): string | null {
  const normalized = normalizeUserCountryCode(code);
  if (!normalized || !ALLOWED.has(normalized)) return null;
  return normalized;
}

/** Common search triggers (codes, nicknames) beyond the English display name. */
const SEARCH_ALIASES: Record<string, string[]> = {
  AL: ["al", "albania", "shqiperi", "shqipëri", "shqiperia"],
  XK: ["xk", "ks", "kosovo", "kosova", "kosovë", "prishtina", "pristina"],
  US: ["usa", "us", "america", "united states", "u.s.", "u.s.a."],
  GB: ["uk", "gb", "britain", "england", "scotland", "wales", "united kingdom", "great britain"],
  AE: ["uae", "emirates", "dubai", "abu dhabi"],
  KR: ["korea", "south korea", "rok", "hanguk"],
  KP: ["north korea", "dprk"],
  RU: ["russia", "russian federation"],
  CN: ["china", "prc"],
  JP: ["japan", "nippon", "nihon"],
  TW: ["taiwan", "roc"],
  CZ: ["czech", "czechia", "czech republic"],
  NL: ["holland", "netherlands"],
  CH: ["switzerland", "swiss"],
  DE: ["germany", "deutschland"],
  MK: ["north macedonia", "macedonia", "fyrom"],
  BA: ["bosnia", "herzegovina", "bih"],
  CD: ["congo", "drc", "congo-kinshasa"],
  CG: ["congo-brazzaville"],
  CI: ["ivory coast", "cote divoire", "côte d'ivoire"],
  CV: ["cape verde", "cabo verde"],
  SZ: ["eswatini", "swaziland"],
  TR: ["turkey", "turkiye", "türkiye"],
  VA: ["vatican", "holy see"],
  HK: ["hong kong"],
  MO: ["macau", "macao"],
  PS: ["palestine", "palestinian"],
  SY: ["syria"],
  IR: ["iran", "persia"],
  SA: ["saudi", "ksa", "saudi arabia"],
  NZ: ["new zealand", "aotearoa"],
  ZA: ["south africa", "rsa"],
  PH: ["philippines", "phillipines"],
  VN: ["vietnam", "viet nam"],
  LA: ["laos"],
  MM: ["myanmar", "burma"],
  KE: ["kenya"],
  UA: ["ukraine"],
  BY: ["belarus", "belarus"],
  MD: ["moldova"],
  ME: ["montenegro"],
  RS: ["serbia"],
  HR: ["croatia"],
  SI: ["slovenia"],
  SK: ["slovakia"],
  RO: ["romania"],
  BG: ["bulgaria"],
  GR: ["greece", "hellas"],
  IE: ["ireland", "eire"],
  PR: ["puerto rico"],
};

/** Value used by the searchable country combobox (name + code + aliases). */
export function userCountrySearchValue(code: string, name: string): string {
  const aliases = SEARCH_ALIASES[code] ?? [];
  const english = regionName(code, "en");
  return [code, code.toLowerCase(), name, english, ...aliases].join(" ");
}

/** Options with IP-detected country first (if valid), then A–Z. */
export function getUserCountryOptionsWithPreferred(
  preferredCode: string | null | undefined,
  lang = "en",
): UserCountryOption[] {
  const all = getUserCountryOptions(lang);
  const preferred = parseUserCountryCode(preferredCode);
  if (!preferred) return all;
  const match = all.find((o) => o.code === preferred);
  if (!match) return all;
  return [match, ...all.filter((o) => o.code !== preferred)];
}
