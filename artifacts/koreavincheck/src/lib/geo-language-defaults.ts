import type { GeoLanguageRuleForm } from "@/lib/plugin-config";

/** Mirrors server `DEFAULT_GEO_LANGUAGE_RULES` for admin plugin UI (only languages the site has: ru, ar). */
export const DEFAULT_GEO_LANGUAGE_RULES: GeoLanguageRuleForm[] = [
  {
    countries: [
      "SA", "AE", "EG", "IQ", "JO", "LB", "KW", "QA", "BH", "OM",
      "MA", "DZ", "TN", "LY", "YE", "PS", "SY", "SD", "MR", "DJ", "SO", "KM",
    ],
    language: "ar",
  },
  { countries: ["RU", "BY", "KZ", "KG"], language: "ru" },
];
