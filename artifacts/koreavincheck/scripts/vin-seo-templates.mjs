/** Shared VIN page title/description templates — used by seo-inject and seo-bootstrap. */

export function vinSeoTemplates(vin, lang) {
  const titles = {
    en: `VIN ${vin} — Vehicle History Report | koreavincheck`,
    de: `VIN ${vin} — Fahrzeughistorienbericht | koreavincheck`,
    es: `VIN ${vin} — Informe historial del vehículo | koreavincheck`,
    fr: `VIN ${vin} — Rapport historique véhicule | koreavincheck`,
    pl: `VIN ${vin} — raport historii pojazdu | koreavincheck`,
    ka: `VIN ${vin} — \u10D0\u10D5\u10E2\u10DD\u10DB\u10DD\u10D1\u10D8\u10DA\u10D8\u10E1 \u10D8\u10E1\u10E2\u10DD\u10E0\u10D8\u10D8\u10E1 \u10D0\u10DC\u10D2\u10D0\u10E0\u10D8\u10E8\u10D8 | koreavincheck`,
    ro: `VIN ${vin} — raport istoric vehicul | koreavincheck`,
    bg: `VIN ${vin} — отчет за история на автомобил | koreavincheck`,
    ar: `VIN ${vin} — تقرير تاريخ المركبة | koreavincheck`,
    uk: `VIN ${vin} — звіт історії авто | koreavincheck`,
    ru: `VIN ${vin} — отчёт по истории авто | koreavincheck`,
    zh: `VIN ${vin} — 车辆历史报告 | koreavincheck`,
  };
  const descriptions = {
    en: `Check VIN ${vin}: mileage, accidents, ownership history, insurance & auction records. Instant full report on koreavincheck.com.`,
    de: `VIN ${vin} prüfen: Kilometerstand, Unfälle, Halterhistorie, Versicherung und Auktionen. Sofortiger Vollbericht auf koreavincheck.com.`,
    es: `Consulta VIN ${vin}: kilometraje, accidentes, historial de propietarios, seguro y subastas. Informe completo al instante en koreavincheck.com.`,
    fr: `Vérifiez VIN ${vin} : kilométrage, accidents, historique des propriétaires, assurance et enchères. Rapport complet instantané sur koreavincheck.com.`,
    pl: `Sprawdź VIN ${vin}: przebieg, wypadki, historia właścicieli, ubezpieczenie i aukcje. Pełny raport natychmiast na koreavincheck.com.`,
    ka: `\u10E8\u10D4\u10D0\u10DB\u10DD\u10EC\u10DB\u10D4\u10D7 VIN ${vin}: \u10D2\u10D0\u10E0\u10D1\u10D4\u10DC\u10D8, \u10D0\u10D5\u10D0\u10E0\u10D8\u10D4\u10D1\u10D8, \u10DB\u10E4\u10DA\u10DD\u10D1\u10D4\u10DA\u10D7\u10D0 \u10D8\u10E1\u10E2\u10DD\u10E0\u10D8\u10D0, \u10D3\u10D0\u10D6\u10E6\u10D5\u10D4\u10D5\u10D0 \u10D3\u10D0 \u10D0\u10E3\u10E5\u10EA\u10D8\u10DD\u10DC\u10D4\u10D1\u10D8. \u10E1\u10E0\u10E3\u10DA\u10D8 \u10D0\u10DC\u10D2\u10D0\u10E0\u10D8\u10E8\u10D8 \u10DB\u10D0\u10E8\u10D8\u10DC\u10D5\u10D4 koreavincheck.com-\u10D6\u10D4.`,
    ro: `Verificați VIN ${vin}: kilometraj, accidente, istoric proprietari, asigurare și licitații. Raport complet instant pe koreavincheck.com.`,
    bg: `Проверете VIN ${vin}: пробег, катастрофи, история на собственици, застраховка и търгове. Пълен отчет мигновено на koreavincheck.com.`,
    ar: `تحقق من VIN ${vin}: الكيلومترات، الحوادث، سجل الملكية، التأمين ومزادات البيع. تقرير فوري على koreavincheck.com.`,
    uk: `Перевірте VIN ${vin}: пробіг, ДТП, історія власників, страхування та аукціони. Миттєвий звіт на koreavincheck.com.`,
    ru: `Проверьте VIN ${vin}: пробег, ДТП, история владельцев, страхование и аукционы. Мгновенный отчёт на koreavincheck.com.`,
    zh: `查询 VIN ${vin}：里程、事故、车主历史、保险与拍卖记录。在 koreavincheck.com 即时获取完整报告。`,
  };
  return {
    title: titles[lang] ?? titles.en,
    description: descriptions[lang] ?? descriptions.en,
  };
}

/** Serialize templates for seo-bootstrap.js (vin interpolated at runtime). */
export function vinSeoBootstrapSnippet() {
  return `
  function vinSeoFallback(rest, lang) {
    var m = rest.match(VIN_INDEX_RE);
    if (!m) return null;
    var vin = m[1].toUpperCase();
    var titles = {
      en: "VIN " + vin + " — Vehicle History Report | koreavincheck",
      de: "VIN " + vin + " — Fahrzeughistorienbericht | koreavincheck",
      es: "VIN " + vin + " — Informe historial del vehículo | koreavincheck",
      fr: "VIN " + vin + " — Rapport historique véhicule | koreavincheck",
      pl: "VIN " + vin + " — raport historii pojazdu | koreavincheck",
      ka: "VIN " + vin + " — \u10D0\u10D5\u10E2\u10DD\u10DB\u10DD\u10D1\u10D8\u10DA\u10D8\u10E1 \u10D8\u10E1\u10E2\u10DD\u10E0\u10D8\u10D8\u10E1 \u10D0\u10DC\u10D2\u10D0\u10E0\u10D8\u10E8\u10D8 | koreavincheck",
      ro: "VIN " + vin + " — raport istoric vehicul | koreavincheck",
      bg: "VIN " + vin + " — отчет за история на автомобил | koreavincheck",
      ar: "VIN " + vin + " — تقرير تاريخ المركبة | koreavincheck",
      uk: "VIN " + vin + " — звіт історії авто | koreavincheck",
      ru: "VIN " + vin + " — отчёт по истории авто | koreavincheck",
      zh: "VIN " + vin + " — 车辆历史报告 | koreavincheck"
    };
    var descriptions = {
      en: "Check VIN " + vin + ": mileage, accidents, ownership history, insurance & auction records. Instant full report on koreavincheck.com.",
      de: "VIN " + vin + " prüfen: Kilometerstand, Unfälle, Halterhistorie, Versicherung und Auktionen. Sofortiger Vollbericht auf koreavincheck.com.",
      es: "Consulta VIN " + vin + ": kilometraje, accidentes, historial de propietarios, seguro y subastas. Informe completo al instante en koreavincheck.com.",
      fr: "Vérifiez VIN " + vin + " : kilométrage, accidents, historique des propriétaires, assurance et enchères. Rapport complet instantané sur koreavincheck.com.",
      pl: "Sprawdź VIN " + vin + ": przebieg, wypadki, historia właścicieli, ubezpieczenie i aukcje. Pełny raport natychmiast na koreavincheck.com.",
      ka: "\u10E8\u10D4\u10D0\u10DB\u10DD\u10EC\u10DB\u10D4\u10D7 VIN " + vin + ": \u10D2\u10D0\u10E0\u10D1\u10D4\u10DC\u10D8, \u10D0\u10D5\u10D0\u10E0\u10D8\u10D4\u10D1\u10D8, \u10DB\u10E4\u10DA\u10DD\u10D1\u10D4\u10DA\u10D7\u10D0 \u10D8\u10E1\u10E2\u10DD\u10E0\u10D8\u10D0, \u10D3\u10D0\u10D6\u10E6\u10D5\u10D4\u10D5\u10D0 \u10D3\u10D0 \u10D0\u10E3\u10E5\u10EA\u10D8\u10DD\u10DC\u10D4\u10D1\u10D8. \u10E1\u10E0\u10E3\u10DA\u10D8 \u10D0\u10DC\u10D2\u10D0\u10E0\u10D8\u10E8\u10D8 \u10DB\u10D0\u10E8\u10D8\u10DC\u10D5\u10D4 koreavincheck.com-\u10D6\u10D4.",
      ro: "Verificați VIN " + vin + ": kilometraj, accidente, istoric proprietari, asigurare și licitații. Raport complet instant pe koreavincheck.com.",
      bg: "Проверете VIN " + vin + ": пробег, катастрофи, история на собственици, застраховка и търгове. Пълен отчет мигновено на koreavincheck.com.",
      ar: "تحقق من VIN " + vin + ": الكيلومترات، الحوادث، سجل الملكية، التأمين ومزادات البيع. تقرير فوري على koreavincheck.com.",
      uk: "Перевірте VIN " + vin + ": пробіг, ДТП, історія власників, страхування та аукціони. Миттєвий звіт на koreavincheck.com.",
      ru: "Проверьте VIN " + vin + ": пробег, ДТП, история владельцев, страхование и аукционы. Мгновенный отчёт на koreavincheck.com.",
      zh: "查询 VIN " + vin + "：里程、事故、车主历史、保险与拍卖记录。在 koreavincheck.com 即时获取完整报告。"
    };
    return {
      title: titles[lang] || titles.en,
      description: descriptions[lang] || descriptions.en
    };
  }`.trim();
}
