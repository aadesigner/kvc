import { useMemo, useState } from "react";
import { HistoryShowAllButton } from "@/components/history-show-all-button";
import { sliceForHistoryPreview } from "@/lib/history-section-limit";
import { sortHistoryNewestFirst } from "@/lib/history-sort";
import { translateKoreanProviderPhrase, localizeProviderDate } from "@/lib/korean-provider-text";
import { translateLotStatus } from "@/lib/translate-lot-status";
import { cleanDisplayStr, type OwnerHistoryLike } from "@/lib/report-display";
import { formatLocationLabel, countryLabelsFromT } from "@/lib/format-country-name";
import type { Language } from "@/i18n/context";
import { cn } from "@/lib/utils";

type Props = {
  history: OwnerHistoryLike[];
  t: (key: string) => string;
  language: Language;
  vehicleYear?: number | null;
  vehicleCountry?: string | null;
  /** Optional recorded owner count for the summary strip. */
  ownerCount?: number | null;
};

const BAR_CLASS = ["p", "r", "p2"] as const;

function ownerTone(count: number): "ok" | "warn" | "neutral" {
  if (count <= 2) return "ok";
  if (count > 5) return "warn";
  return "neutral";
}

function ownerSummaryLabel(count: number, t: (key: string) => string): string {
  if (count === 1) return t("owner_single");
  if (count <= 2) return t("owner_low");
  return `${count} ${t("owner_many_suffix")}`;
}

/** Owner history — summary strip + kvd `.road` / `.ev` transfer cards. */
export function OwnerHistoryTimeline({
  history,
  t,
  language,
  vehicleYear,
  vehicleCountry,
  ownerCount,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const countryLabels = countryLabelsFromT(t);
  const sorted = sortHistoryNewestFirst(history);
  const visible = sliceForHistoryPreview(sorted, expanded);
  const summaryCount = ownerCount ?? (sorted.length > 0 ? sorted.length : null);

  const barWeights = useMemo(() => {
    if (sorted.length === 0) return [];
    const equal = Math.max(1, Math.round(100 / sorted.length));
    return sorted.map(() => equal);
  }, [sorted]);

  return (
    <div className="own-tl !mt-0">
      {summaryCount != null ? (
        <div className={cn("own-sum", ownerTone(summaryCount))}>
          <span className="own-sum-n tabular-nums">{summaryCount}</span>
          <div className="own-sum-copy">
            <b>{ownerSummaryLabel(summaryCount, t)}</b>
            <small>{t("owner_privacy_note")}</small>
          </div>
        </div>
      ) : (
        <p className="own-note !mt-0">{t("owner_privacy_note")}</p>
      )}

      {sorted.length > 1 ? (
        <div className="otl" aria-hidden="true">
          {barWeights.map((flex, i) => (
            <i key={i} style={{ flex }} className={BAR_CLASS[i % BAR_CLASS.length]} />
          ))}
        </div>
      ) : null}

      {sorted.length > 0 ? (
        <div className="road road-tight">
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
            const tone = isLatest ? "blue" : i === visible.length - 1 ? "violet" : "";

            return (
              <div key={i} className={cn("ev", tone)}>
                <div className="ev-row">
                  <div className="ev-main">
                    {displayDate ? <div className="when">{displayDate}</div> : null}
                    <div className="what">
                      {t("owner_transfer")} #{ownerNumber}
                      {isLatest && sorted.length > 1 ? (
                        <span className="pill info !ml-2 !align-middle">{t("latest")}</span>
                      ) : null}
                    </div>
                    {status ? <p className="ev-sub m-0">{status}</p> : null}
                    <div className="ev-chips">
                      {entry.mileage != null ? (
                        <span className="ev-chip">
                          <b>{entry.mileage.toLocaleString()} km</b>
                        </span>
                      ) : null}
                      {location ? (
                        <span className="ev-chip">
                          <span className="truncate">{location}</span>
                        </span>
                      ) : null}
                      {cond ? (
                        <span className="ev-chip">
                          {t("condition")}: <b>{cond}</b>
                        </span>
                      ) : null}
                      {entry.auctionPrice != null ? (
                        <span className="ev-chip">
                          <b>{entry.auctionPrice.toLocaleString()}</b>
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      <HistoryShowAllButton
        total={sorted.length}
        expanded={expanded}
        onToggle={() => setExpanded((v) => !v)}
        t={t}
      />
    </div>
  );
}
