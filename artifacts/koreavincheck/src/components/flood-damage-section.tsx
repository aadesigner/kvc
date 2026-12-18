import { VinReportSection, VinReportSectionHeader } from "@/components/vin-report-section";
import { KvdCheckList, KvdPassPill } from "@/components/kvd/report-chrome";
import { formatAmountPlain, isKoreanCountry, resolveAmountDisplayCurrency } from "@/lib/korean-currency";
import type { Language } from "@/i18n/context";

type Props = {
  /** true = flood found, false = assessed clear, null/undefined = unknown (hide). */
  isFlooded: boolean | null | undefined;
  floodCount?: number | null;
  floodLossAmount?: number | null;
  country?: string | null;
  krwPerUsd?: number | null;
  t: (key: string) => string;
  language: Language;
  variant?: "report" | "public";
  className?: string;
};

/** Flood status — sample `.chk-list` + note, not kmcheck colored cards. */
export function FloodDamageSection({
  isFlooded,
  floodCount,
  floodLossAmount,
  country,
  t,
  language: _language,
  variant = "report",
  className,
}: Props) {
  if (isFlooded == null) return null;

  const flooded = isFlooded === true;
  const koreanFlood = isKoreanCountry(country);
  const code = resolveAmountDisplayCurrency({ vehicleCountry: country });
  const count = floodCount != null && floodCount > 0 ? floodCount : 1;

  let failLabel = t("flood_flagged");
  if (flooded && floodCount != null && floodCount > 1) {
    failLabel = `${t("flood_flagged")} · ${count}`;
  }

  const parts: string[] = [
    flooded
      ? t(koreanFlood ? "report_flood_body" : "report_flood_body_generic")
      : t("flood_clear_desc"),
  ];
  if (flooded && floodLossAmount != null && floodLossAmount > 0) {
    const amountText =
      code === "KRW"
        ? `₩${floodLossAmount.toLocaleString()}`
        : formatAmountPlain(floodLossAmount, code);
    parts.push(`${t("loss_amount")}: ${amountText}`);
  }
  if (flooded && count > 1) {
    parts.push(t("report_flood_count").replace("{count}", String(count)));
  }

  return (
    <VinReportSection accent={flooded ? "rose" : "emerald"} className={className}>
      <VinReportSectionHeader
        title={t("report_flood_section")}
        variant={variant === "public" ? "public" : "report"}
        trailing={
          <KvdPassPill
            ok={!flooded}
            labelOk={t("all_clear")}
            labelFail={t("issue_found")}
          />
        }
      />
      <KvdCheckList
        rows={[
          {
            key: "flood",
            label: t("report_flood"),
            ok: !flooded,
            okLabel: t("report_not_flooded"),
            failLabel,
          },
        ]}
        note={parts.join(" · ")}
      />
    </VinReportSection>
  );
}
