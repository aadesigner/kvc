import { useMemo, useState } from "react";
import { HistoryShowAllButton } from "@/components/history-show-all-button";
import { sliceForHistoryPreview } from "@/lib/history-section-limit";
import { sortHistoryNewestFirst } from "@/lib/history-sort";
import { translateKoreanProviderPhrase, localizeProviderDate } from "@/lib/korean-provider-text";
import { translateLotStatus } from "@/lib/translate-lot-status";
import { cleanDisplayStr, type OwnerHistoryLike } from "@/lib/report-display";
import { formatLocationLabel, countryLabelsFromT } from "@/lib/format-country-name";
import type { Language } from "@/i18n/context";

type Props = {
  history: OwnerHistoryLike[];
  t: (key: string) => string;
  language: Language;
  vehicleYear?: number | null;
  vehicleCountry?: string | null;
};

const BAR_CLASS = ["p", "r", "p2"] as const;

/** Owner history in sample `.otl` / `.otl-l` language. */
export function OwnerHistoryTimeline({ history, t, language, vehicleYear, vehicleCountry }: Props) {
  const [expanded, setExpanded] = useState(false);
  const countryLabels = countryLabelsFromT(t);
  const sorted = sortHistoryNewestFirst(history);
  const visible = sliceForHistoryPreview(sorted, expanded);

  const barWeights = useMemo(() => {
    if (sorted.length === 0) return [];
    const equal = Math.max(1, Math.round(100 / sorted.length));
    return sorted.map(() => equal);
  }, [sorted]);

  return (
    <div className="mini own-tl !mt-0">
      {sorted.length > 1 ? (
        <div className="otl" aria-hidden="true">
          {barWeights.map((flex, i) => (
            <i key={i} style={{ flex }} className={BAR_CLASS[i % BAR_CLASS.length]} />
          ))}
        </div>
      ) : null}

      <ul className="otl-l" style={sorted.length === 1 ? { gridTemplateColumns: "1fr" } : undefined}>
        {visible.map((entry, i) => {
          const ownerNumber = sorted.length - i;
          const isLatest = i === 0;
          const displayDate = localizeProviderDate(entry.date, language, vehicleYear, vehicleCountry);
          const location = entry.location
            ? formatLocationLabel(entry.location, language, countryLabels)
            : null;
          const cond = translateLotStatus(t, cleanDisplayStr(entry.condition));
          const status = translateLotStatus(t, cleanDisplayStr(entry.lotStatus))
            ?? translateKoreanProviderPhrase(t, cleanDisplayStr(entry.lotStatus));
          const bits = [
            displayDate,
            location,
            entry.mileage != null ? `${entry.mileage.toLocaleString()} km` : null,
            entry.auctionPrice != null ? entry.auctionPrice.toLocaleString() : null,
            cond ? `${t("condition")}: ${cond}` : null,
            status,
          ].filter(Boolean);

          return (
            <li key={i}>
              <span
                className="dotk"
                style={{
                  background: isLatest
                    ? "var(--blue)"
                    : i === visible.length - 1
                      ? "var(--violet)"
                      : "var(--red)",
                }}
              />
              <b>
                {t("owner_transfer")} #{ownerNumber}
                {isLatest && sorted.length > 1 ? ` · ${t("latest")}` : ""}
              </b>
              {bits.length > 0 ? <small>{bits.join(" · ")}</small> : null}
            </li>
          );
        })}
      </ul>

      <HistoryShowAllButton
        total={sorted.length}
        expanded={expanded}
        onToggle={() => setExpanded((v) => !v)}
        t={t}
      />
    </div>
  );
}
