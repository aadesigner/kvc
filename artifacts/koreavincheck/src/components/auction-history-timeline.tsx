import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HistoryShowAllButton } from "@/components/history-show-all-button";
import { sliceForHistoryPreview } from "@/lib/history-section-limit";
import { sortHistoryNewestFirst } from "@/lib/history-sort";
import { localizeProviderDate } from "@/lib/korean-provider-text";
import { translateDamageLabel } from "@/lib/translate-damage-label";
import { translateTitleStatus } from "@/lib/translate-title-status";
import { translateLotStatus } from "@/lib/translate-lot-status";
import { cleanDisplayStr, type AuctionHistoryLike } from "@/lib/report-display";
import { formatLocationLabel, countryLabelsFromT, type CountryLabelOverrides } from "@/lib/format-country-name";
import { formatAmountPlain, normalizeAmountCurrency } from "@/lib/korean-currency";
import type { Language } from "@/i18n/context";
import { cn } from "@/lib/utils";

type Props = {
  history: AuctionHistoryLike[];
  t: (key: string) => string;
  language: Language;
  vehicleYear?: number | null;
  vehicleCountry?: string | null;
};

function formatAuctionAmount(amount: number, currency?: string | null): string {
  const code = normalizeAmountCurrency(currency) ?? "USD";
  return formatAmountPlain(amount, code);
}

function AuctionLotCard({
  entry,
  index,
  lotNumber,
  isLatest,
  t,
  language,
  vehicleYear,
  vehicleCountry,
  countryLabels,
}: {
  entry: AuctionHistoryLike;
  index: number;
  lotNumber: number;
  isLatest: boolean;
  t: (key: string) => string;
  language: Language;
  vehicleYear?: number | null;
  vehicleCountry?: string | null;
  countryLabels: CountryLabelOverrides;
}) {
  const [open, setOpen] = useState(index === 0);
  const rawStatus = cleanDisplayStr(entry.lotStatus);
  const status = translateLotStatus(t, rawStatus);
  const displayDate = entry.date
    ? localizeProviderDate(entry.date, language, vehicleYear, vehicleCountry)
    : null;
  const locationParts = [entry.city, entry.state, entry.country].filter(Boolean);
  const locationStr = locationParts.length > 0
    ? formatLocationLabel(locationParts.join(", "), language, countryLabels)
    : null;
  const cond = translateLotStatus(t, cleanDisplayStr(entry.condition));
  const primaryDmg = translateDamageLabel(t, cleanDisplayStr(entry.primaryDamage) ?? cleanDisplayStr(entry.damage));
  const secondaryDmg = translateDamageLabel(t, cleanDisplayStr(entry.secondaryDamage));
  const titleLabel = translateTitleStatus(t, cleanDisplayStr(entry.titleStatus));
  const hasBids = entry.openingBid != null || entry.buyNowPrice != null || entry.finalPrice != null;
  const hasDetails = !!(cond || primaryDmg || secondaryDmg || titleLabel || hasBids || locationStr);

  const body = (
    <>
      <div className="ev-row">
        <div className="ev-main">
          {displayDate ? <div className="when">{displayDate}</div> : null}
          <div className="what">
            {t("auction_record_n")} #{lotNumber}
            {isLatest ? <span className="pill info !ml-2 !align-middle">{t("latest")}</span> : null}
          </div>
          {status ? <p className="ev-sub m-0">{status}</p> : null}
          {locationStr && !open ? (
            <div className="ev-chips">
              <span className="ev-chip">
                <span className="truncate">{locationStr}</span>
              </span>
            </div>
          ) : null}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {entry.finalPrice != null ? (
            <span className="amt">{formatAuctionAmount(entry.finalPrice, entry.currency)}</span>
          ) : null}
          {hasDetails ? (
            <span className="ev-toggle" aria-hidden>
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
            </span>
          ) : null}
        </div>
      </div>

      {open && hasDetails ? (
        <div className="ev-detail">
          {locationStr ? (
            <p className="ev-sub m-0 mb-2.5">{locationStr}</p>
          ) : null}
          {(cond || primaryDmg || secondaryDmg || titleLabel) ? (
            <dl className="ev-dl mb-0">
              {cond ? (
                <div>
                  <dt>{t("condition")}</dt>
                  <dd>{cond}</dd>
                </div>
              ) : null}
              {primaryDmg ? (
                <div>
                  <dt>{t("primary_damage")}</dt>
                  <dd>{primaryDmg}</dd>
                </div>
              ) : null}
              {secondaryDmg ? (
                <div>
                  <dt>{t("secondary_damage")}</dt>
                  <dd>{secondaryDmg}</dd>
                </div>
              ) : null}
              {titleLabel ? (
                <div>
                  <dt>{t("title_status")}</dt>
                  <dd>{titleLabel}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
          {hasBids ? (
            <dl className={cn("ev-dl", (cond || primaryDmg || secondaryDmg || titleLabel) && "mt-2.5")}>
              {entry.openingBid != null ? (
                <div>
                  <dt>{t("auction_opening_bid")}</dt>
                  <dd>{formatAuctionAmount(entry.openingBid, entry.currency)}</dd>
                </div>
              ) : null}
              {entry.buyNowPrice != null ? (
                <div>
                  <dt>{t("auction_buy_now")}</dt>
                  <dd>{formatAuctionAmount(entry.buyNowPrice, entry.currency)}</dd>
                </div>
              ) : null}
              {entry.finalPrice != null ? (
                <div>
                  <dt>{t("auction_final_price")}</dt>
                  <dd className="text-[var(--blue-d)]">{formatAuctionAmount(entry.finalPrice, entry.currency)}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </div>
      ) : null}
    </>
  );

  if (hasDetails) {
    return (
      <button
        type="button"
        className={cn("ev violet", open && "ev-open")}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {body}
      </button>
    );
  }

  return <div className="ev violet">{body}</div>;
}

export function AuctionHistoryTimeline({ history, t, language, vehicleYear, vehicleCountry }: Props) {
  const [expanded, setExpanded] = useState(false);
  const countryLabels = countryLabelsFromT(t);
  const sorted = sortHistoryNewestFirst(history);
  const visible = sliceForHistoryPreview(sorted, expanded);

  return (
    <div>
      <div className="road road-tight">
        {visible.map((entry, i) => {
          const lotNumber = sorted.length - i;
          return (
            <AuctionLotCard
              key={`${entry.date ?? ""}-${entry.finalPrice ?? ""}-${i}`}
              entry={entry}
              index={i}
              lotNumber={lotNumber}
              isLatest={i === 0}
              t={t}
              language={language}
              vehicleYear={vehicleYear}
              vehicleCountry={vehicleCountry}
              countryLabels={countryLabels}
            />
          );
        })}
      </div>
      <HistoryShowAllButton
        total={sorted.length}
        expanded={expanded}
        onToggle={() => setExpanded((v) => !v)}
        t={t}
      />
    </div>
  );
}
