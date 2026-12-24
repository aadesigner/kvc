import { AnimatedMileageKm } from "@/components/vin-mileage-animated";
import { sortHistoryNewestFirst } from "@/lib/history-sort";
import { localizeProviderDate } from "@/lib/korean-provider-text";
import { formatMileageHistorySource } from "@/lib/report-display";
import { formatLocationLabel, countryLabelsFromT } from "@/lib/format-country-name";
import type { Language } from "@/i18n/context";

export type MileageHistoryRow = {
  date?: string | null;
  odometer?: number | null;
  unit?: string | null;
  source?: string | null;
  location?: string | null;
};

type Props = {
  history: MileageHistoryRow[];
  t: (k: string) => string;
  language: Language;
  vehicleYear?: number | null;
  vehicleCountry?: string | null;
};

function cleanStr(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

/** Newest-first Korean inspection ledger for odometer readings. */
export function MileageHistoryTable({
  history,
  t,
  language,
  vehicleYear,
  vehicleCountry,
}: Props) {
  const sorted = sortHistoryNewestFirst(history.filter((entry) => entry.odometer));
  if (sorted.length === 0) return null;

  const dropAt = new Set<number>();
  for (let i = 0; i < sorted.length - 1; i++) {
    const newer = sorted[i]!.odometer!;
    const older = sorted[i + 1]!.odometer!;
    if (newer < older) dropAt.add(i);
  }

  return (
    <table className="specs mil-ledger">
      <thead>
        <tr>
          <th scope="col">{t("kv_rp_mil_when")}</th>
          <th scope="col">{t("kv_rp_mil_src")}</th>
          <th scope="col">{t("kv_rp_mil_read")}</th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((entry, i) => {
          const km = entry.odometer!;
          const isDrop = dropAt.has(i);
          const when = entry.date
            ? localizeProviderDate(entry.date, language, vehicleYear, vehicleCountry)
            : t("latest");
          const sourceLabel = formatMileageHistorySource(entry.source, t, { isLatest: i === 0 });
          const locationLabel = entry.location
            ? (formatLocationLabel(entry.location, language, countryLabelsFromT(t)) || cleanStr(entry.location))
            : null;
          const source = [sourceLabel, locationLabel].filter(Boolean).join(" · ") || "—";
          return (
            <tr key={`${entry.date ?? "row"}-${i}`} className={isDrop ? "mil-drop" : undefined}>
              <th scope="row">{when}</th>
              <td>{source}</td>
              <td
                className="mono"
                style={isDrop ? { color: "var(--red-d)", fontWeight: 800 } : undefined}
              >
                {i === 0 ? <AnimatedMileageKm value={km} /> : km.toLocaleString()}
                {" "}
                {entry.unit ?? "km"}
                {isDrop ? ` · ${t("kv_rp_mil_drop").replace("{n}", (sorted[i + 1]!.odometer! - km).toLocaleString())}` : ""}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function mileageChartInputs(
  history: MileageHistoryRow[],
  language: Language,
  vehicleYear?: number | null,
  vehicleCountry?: string | null,
): { km: number; date?: string | null; label?: string | null }[] {
  return sortHistoryNewestFirst(history.filter((entry) => entry.odometer))
    .slice()
    .reverse()
    .map((entry) => ({
      km: entry.odometer!,
      date: entry.date,
      label: entry.date
        ? localizeProviderDate(entry.date, language, vehicleYear, vehicleCountry)
        : null,
    }));
}
