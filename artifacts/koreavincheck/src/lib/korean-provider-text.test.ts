import { describe, expect, it } from "vitest";
import type { Language } from "@/i18n/context";
import {
  translateKoreanProviderPhrase,
  translateKoreanProviderText,
  translateProviderChartLabel,
  translateProviderDate,
  translateProviderDateInText,
  translateProviderMultiline,
  translateProviderYesNo,
  translateRegistryFieldValue,
  localizeProviderDate,
  formatDayMonthYearNumeric,
  formatNumericDateAsDayMonthYear,
  translateInsuranceClaimDescription,
} from "./korean-provider-text";
import deDict from "@/i18n/de.json";
import frDict from "@/i18n/fr.json";
import plDict from "@/i18n/pl.json";
import roDict from "@/i18n/ro.json";

const ENGLISH_MONTH =
  /\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\b/i;

const NON_EN_LANGUAGES: Language[] = ["ar", "ru"];

const t = (key: string) => {
  const dict: Record<string, string> = {
    provider_txn_party_relocation: "Relocation between parties",
    provider_txn_trader_transfer: "Trader transfer",
    provider_inspection_regular: "Regular inspection",
    provider_mileage_word: "Mileage",
    provider_of_mileage: "recorded mileage",
    provider_million_won_unit: "million KRW",
    registry_type_inspection: "Inspection completed",
    provider_change_registration: "Registration change",
    insurance_desc_parts: "Pièces",
    insurance_desc_labor: "Main-d'œuvre",
    insurance_desc_paint: "Peinture",
  };
  return dict[key] ?? key;
};

describe("translateProviderDate", () => {
  it("localizes English month-day", () => {
    // Day 5 cannot be an Encar 2-digit year (19–99), so this stays month+day.
    expect(translateProviderDate("June 5", "en")).toMatch(/5\s+June/);
    expect(translateProviderDate("June 5", "ru")).toMatch(/5/);
  });

  it("formats English full dates as day month year", () => {
    expect(translateProviderDate("December 27, 2021", "en")).toMatch(/27\s+December\s+2021/);
    expect(localizeProviderDate("2021-12-27", "en")).toMatch(/27\s+December\s+2021/);
  });

  it("localizes ISO dates", () => {
    const result = translateProviderDate("2025-04-24", "en");
    expect(result).toMatch(/24\s+April\s+2025/);
  });

  it("does not treat bare part codes as dates", () => {
    expect(translateProviderDate("101700", "en")).toBeNull();
    expect(translateProviderDate("101700", "de")).toBeNull();
  });

  it("localizes US auction date strings for every non-English language", () => {
    const samples = ["May 18, 2021", "05/18/2021", "2021-05-18", "2021-05-18T00:00:00.000Z"];
    for (const lang of NON_EN_LANGUAGES) {
      for (const input of samples) {
        const result = localizeProviderDate(input, lang, 2018);
        expect(result, `${lang} ${input}`).toBeTruthy();
        expect(result!, `${lang} ${input}`).not.toMatch(ENGLISH_MONTH);
      }
    }
  });

  it("translates month names in every non-English language", () => {
    const samples = [
      { input: "2001-08-23", vehicleYear: 2020, expectYear: "2023" },
      { input: "2023-08-01", vehicleYear: null, expectYear: "2023" },
      { input: "2021-10-30", vehicleYear: 2020, expectYear: "2021" },
      { input: "August 23, 2001", vehicleYear: 2020, expectYear: "2023" },
    ];
    for (const lang of NON_EN_LANGUAGES) {
      for (const { input, vehicleYear, expectYear } of samples) {
        const result = localizeProviderDate(input, lang, vehicleYear);
        expect(result, `${lang} ${input}`).toBeTruthy();
        expect(result!, `${lang} ${input}`).not.toMatch(ENGLISH_MONTH);
        expect(result!, `${lang} ${input}`).toMatch(expectYear);
      }
    }
  });

  it("uses localized month names for Encar month+year headers in every language", () => {
    for (const lang of ["en", ...NON_EN_LANGUAGES] as Language[]) {
      const result = localizeProviderDate("January 20", lang, 2020);
      expect(result).toMatch(/2020/);
      if (lang !== "en") expect(result!).not.toMatch(ENGLISH_MONTH);
    }
  });

});

describe("translateKoreanProviderPhrase", () => {
  it("translates transaction types", () => {
    expect(translateKoreanProviderPhrase(t, "Relocation of the party transaction"))
      .toBe("Relocation between parties");
    expect(translateKoreanProviderPhrase(t, "Trader transactions transfer"))
      .toBe("Trader transfer");
  });

  it("translates full insurance damage title including to my car", () => {
    const dict = {
      ...t,
      provider_processing_insurance_damage: "Sigurimi mbas dëmtimit të makinës sime",
    };
    const trSq = (key: string) => (dict as Record<string, string>)[key] ?? key;
    expect(translateKoreanProviderText(trSq, "Insurance processing after damage to my car"))
      .toBe("Sigurimi mbas dëmtimit të makinës sime");
    expect(translateKoreanProviderText(trSq, "Insurance processing after damage"))
      .toBe("Sigurimi mbas dëmtimit të makinës sime");
  });

  it("translates common VHR registry / inspection English titles", () => {
    const dict: Record<string, string> = {
      provider_vehicle_number_change: "Ndryshim i numrit të automjetit",
      provider_change_owner: "Ndryshim pronari",
      provider_termination_of_information: "Ndërprerje e ofrimit të informacionit",
      provider_insurance_accident: "Aksident sigurimi",
      accident_history: "Historia e aksidenteve",
      provider_simple_repair_history: "Histori riparimesh të thjeshta",
      registry_field_first_registration: "Regjistrimi i parë",
    };
    const trSq = (key: string) => dict[key] ?? key;
    expect(translateKoreanProviderText(trSq, "Vehicle number change")).toBe(dict.provider_vehicle_number_change);
    expect(translateKoreanProviderText(trSq, "Change of owner")).toBe(dict.provider_change_owner);
    expect(translateKoreanProviderText(trSq, "Termination of information provision")).toBe(dict.provider_termination_of_information);
    expect(translateKoreanProviderText(trSq, "Insurance accident")).toBe(dict.provider_insurance_accident);
    expect(translateKoreanProviderText(trSq, "Accident history")).toBe(dict.accident_history);
    expect(translateKoreanProviderText(trSq, "Simple repair history")).toBe(dict.provider_simple_repair_history);
    expect(translateKoreanProviderText(trSq, "Initial registration")).toBe(dict.registry_field_first_registration);
    expect(translateKoreanProviderText(trSq, "First registration")).toBe(dict.registry_field_first_registration);
  });

  it("translates VHR usage / export container titles", () => {
    const dict: Record<string, string> = {
      provider_usage_rent: "Qira",
      provider_usage_rental: "Me qira",
      provider_usage_business: "Biznes",
      provider_usage_government: "Qeveritare",
      provider_usage_special: "Përdorim special",
      provider_export_date: "Data e eksportit",
      provider_export_fuel: "Karburanti i eksportit",
      provider_export_color: "Ngjyra e eksportit",
      provider_export_total_loss: "Humbje totale në eksport",
      registry_type_export: "Deklarata e eksportit",
      provider_mileage_source_insurance: "Kompani sigurimi makinash",
      provider_mileage_source_used_car_mall: "Treg makinash të përdorura",
      provider_total_loss: "Humbje totale",
      provider_yes: "Po",
      provider_no: "Jo",
      provider_uninsured_period: "Periudhë pa sigurim",
      report_history_notes: "Mbulimi i historikut",
    };
    const trSq = (key: string) => dict[key] ?? key;
    expect(translateKoreanProviderText(trSq, "Rent")).toBe("Qira");
    expect(translateKoreanProviderText(trSq, "Rental")).toBe("Me qira");
    expect(translateKoreanProviderText(trSq, "Business")).toBe("Biznes");
    expect(translateKoreanProviderText(trSq, "Government")).toBe("Qeveritare");
    expect(translateKoreanProviderText(trSq, "Special Usage")).toBe("Përdorim special");
    expect(translateKoreanProviderText(trSq, "Export date")).toBe("Data e eksportit");
    expect(translateKoreanProviderText(trSq, "Export fuel")).toBe("Karburanti i eksportit");
    expect(translateKoreanProviderText(trSq, "Export color")).toBe("Ngjyra e eksportit");
    expect(translateKoreanProviderText(trSq, "Export total loss")).toBe("Humbje totale në eksport");
    expect(translateKoreanProviderText(trSq, "Export declaration")).toBe("Deklarata e eksportit");
    expect(translateKoreanProviderText(trSq, "Car insurance company")).toBe("Kompani sigurimi makinash");
    expect(translateKoreanProviderText(trSq, "Used car shopping mall")).toBe("Treg makinash të përdorura");
    expect(translateKoreanProviderText(trSq, "Total loss")).toBe("Humbje totale");
    expect(translateKoreanProviderText(trSq, "Yes")).toBe("Po");
    expect(translateKoreanProviderText(trSq, "No")).toBe("Jo");
    expect(translateKoreanProviderText(trSq, "Uninsured period")).toBe("Periudhë pa sigurim");
    expect(translateKoreanProviderText(trSq, "History coverage")).toBe("Mbulimi i historikut");
  });

  it("translates odometer, body panels and repair actions", () => {
    const dict: Record<string, string> = {
      provider_odometer: "Kilometrazhi",
      damage_zone_front_fender_l: "Krahu i përparmë (i majtë)",
      damage_zone_front_fender_r: "Krahu i përparmë (i djathtë)",
      damage_zone_front_door_r: "Dera e përparme (e djathtë)",
      damage_zone_hood: "Kapota",
      damage_severity_replace: "I zëvendësuar",
      damage_severity_paint: "I lyer",
    };
    const trSq = (key: string) => dict[key] ?? key;
    expect(translateKoreanProviderText(trSq, "Odometer")).toBe("Kilometrazhi");
    expect(translateKoreanProviderText(trSq, "Front fender left")).toBe("Krahu i përparmë (i majtë)");
    expect(translateKoreanProviderText(trSq, "Front fender right")).toBe("Krahu i përparmë (i djathtë)");
    expect(translateKoreanProviderText(trSq, "Front door right")).toBe("Dera e përparme (e djathtë)");
    expect(translateKoreanProviderText(trSq, "Replaced")).toBe("I zëvendësuar");
    expect(translateKoreanProviderText(trSq, "Painted")).toBe("I lyer");
    expect(translateKoreanProviderText(trSq, "Hood; Front bumper")).toContain("Kapota");
    expect(
      translateKoreanProviderText(
        (key) => ({ mileage_manipulated_badge: "I manipuluar" }[key] ?? key),
        "Manipulated",
      ),
    ).toBe("I manipuluar");
  });
});

describe("translateProviderMultiline", () => {
  it("translates inspection subtitle lines", () => {
    expect(translateProviderMultiline(t, "en", "regular inspection\nMileage 77,675km"))
      .toBe("Regular inspection · Mileage 77,675 km");
  });

  it("rewrites Encar drone mileage typos in subtitle lines", () => {
    expect(translateProviderMultiline(t, "en", "Regular inspection\nDrone 76,113km"))
      .toBe("Regular inspection · Mileage 76,113 km");
  });

});

describe("translateInsuranceClaimDescription", () => {
  it("translates parts, labor, and paint even when labor is the first token", () => {
    expect(translateInsuranceClaimDescription(t, "labor ₩300,000"))
      .toBe("Main-d'œuvre ₩300,000");
    expect(translateInsuranceClaimDescription(t, "parts ₩800,000, labor ₩300,000, paint ₩50,000"))
      .toBe("Pièces ₩800,000, Main-d'œuvre ₩300,000, Peinture ₩50,000");
  });
});

describe("translateRegistryFieldValue", () => {
  it("translates transaction field values", () => {
    expect(translateRegistryFieldValue(t, "en", "Transaction", "Trader transactions transfer"))
      .toBe("Trader transfer");
  });
});

