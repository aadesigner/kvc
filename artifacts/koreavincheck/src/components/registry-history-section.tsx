import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { HistoryShowAllButton } from "@/components/history-show-all-button";
import { VinReportSection, VinReportSectionHeader } from "@/components/vin-report-section";
import { ReportReveal } from "@/components/report-reveal";
import { sliceForHistoryPreview } from "@/lib/history-section-limit";
import { KoreanWonAmount, textContainsWon } from "@/components/korean-won-amount";
import { isKoreanCountry } from "@/lib/korean-currency";
import {
  type RegistryHistoryEntry,
  formatRegistryEventsCount,
  formatRegistryMileage,
  getRecallCompletionStatus,
  localizeRegistryDate,
  localizeRegistrySubtitle,
  translateRegistryDetailValue,
  translateRegistryEventType,
  translateRegistryFieldLabel,
} from "@/lib/registry-history";
import { correctStoredKoreanNewCarPrices, isRegistryAmountLabel } from "@workspace/korean-registry";
import type { Language } from "@/i18n/context";
import { sortHistoryNewestFirst } from "@/lib/history-sort";
import { sanitizeRegistryDetailRows } from "@/lib/report-display";
import { ensureExpandableDetails } from "@/lib/history-event-details";
import { formatLocationLabel, countryLabelsFromT } from "@/lib/format-country-name";

type Props = {
  events: RegistryHistoryEntry[];
  country?: string | null;
  vehicleYear?: number | null;
  krwPerUsd?: number | null;
  t: (key: string) => string;
  language: Language;
  variant?: "report" | "public";
  /** Registry timeline vs dedicated recalls section vs GetCarAPI events list. */
  kind?: "registry" | "recall" | "events";
  className?: string;
  delay?: number;
};

type EvTone = "red" | "blue" | "green" | "amber" | "violet" | "";

function toneForType(
  type?: string | null,
  isRecallKind?: boolean,
  recallStatus?: "done" | "not_done" | null,
): { tone: EvTone; flag?: boolean } {
  if (isRecallKind || type === "recall") {
    if (recallStatus === "done") return { tone: "green" };
    return { tone: "red", flag: true };
  }
  switch (type) {
    case "insurance_event":
    case "no_insurance":
      return { tone: "amber" };
    case "owner_change":
    case "registration_change":
    case "export":
      return { tone: "blue" };
    case "new_car_delivery":
    case "first_registration":
    case "delivery":
      return { tone: "green" };
    case "inspection":
      return { tone: "violet" };
    default:
      return { tone: "" };
  }
}

function EventDetails({
  event,
  country,
  vehicleYear,
  krwPerUsd,
  t,
  language,
}: {
  event: RegistryHistoryEntry;
  country?: string | null;
  vehicleYear?: number | null;
  krwPerUsd?: number | null;
  t: Props["t"];
  language: Language;
}) {
  const rows = sanitizeRegistryDetailRows(event.details);
  if (!rows.length) return null;

  return (
    <dl className="ev-dl">
      {rows.map((row, i) => (
        <div
          key={`${row.label}-${i}`}
          className={cn(/defect|description|details/i.test(row.label) && "sm:col-span-2")}
          style={/defect|description|details/i.test(row.label) ? { gridColumn: "1 / -1" } : undefined}
        >
          <dt>{translateRegistryFieldLabel(t, row.label)}</dt>
          <dd>
            {isKoreanCountry(country) && (textContainsWon(row.value) || isRegistryAmountLabel(row.label)) ? (
              <KoreanWonAmount text={row.value} krwPerUsd={krwPerUsd} amountLabel={row.label} />
            ) : (
              translateRegistryDetailValue(t, language, row.label, row.value, vehicleYear)
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function RegistryEventCard({
  event,
  country,
  vehicleYear,
  krwPerUsd,
  t,
  language,
  isLatest,
  isRecall,
}: {
  event: RegistryHistoryEntry;
  country?: string | null;
  vehicleYear?: number | null;
  krwPerUsd?: number | null;
  t: Props["t"];
  language: Language;
  isLatest: boolean;
  isRecall?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const expanded = ensureExpandableDetails({
    title: event.title,
    details: event.details,
    date: event.date,
    subtitle: event.subtitle,
    mileage: event.mileage,
    location: event.location,
    amount: event.amount,
  });
  const priced = correctStoredKoreanNewCarPrices(expanded.details, event.amount);
  const details = priced.rows;
  const displayAmount = priced.amount;
  const hasDetails = details.length > 0;
  const recallStatus = isRecall || event.type === "recall" ? getRecallCompletionStatus(event) : null;
  const { tone, flag } = toneForType(event.type, isRecall, recallStatus);
  const typeLabel = translateRegistryEventType(t, event.type, expanded.title ?? event.title, language);
  const subtitle = localizeRegistrySubtitle(t, language, event.subtitle, country, krwPerUsd);
  const normLabel = (value: string) =>
    value
      .toLowerCase()
      .replace(/[\s_/·•|,.;:()[\]{}-]+/g, "")
      .replace(/(?:drivingdistance|mileage|주행거리)?\d[\d,.]*(?:km)?/gi, "");
  const showSubtitle = Boolean(
    subtitle
    && normLabel(subtitle) !== normLabel(typeLabel)
    && normLabel(subtitle).length > 0,
  );
  const countryLabels = countryLabelsFromT(t);
  const location = event.location
    ? formatLocationLabel(event.location, language, countryLabels)
    : null;
  const date = localizeRegistryDate(language, event.date, vehicleYear, country);

  const body = (
    <>
      <div className="ev-row">
        <div className="ev-main">
          {date ? <div className="when">{date}</div> : null}
          <div className="what">{typeLabel}</div>
          {recallStatus === "done" ? (
            <span className="pill ok !mt-1 !self-start">{t("recall_status_done")}</span>
          ) : null}
          {recallStatus === "not_done" ? (
            <span className="pill warn !mt-1 !self-start">{t("recall_status_not_done")}</span>
          ) : null}
          {isLatest ? <span className="pill info !mt-1 !self-start">{t("latest")}</span> : null}
          {showSubtitle ? (
            <p className={cn("ev-sub", isRecall ? "line-clamp-4" : "line-clamp-2")}>{subtitle}</p>
          ) : null}
          {(event.mileage != null || displayAmount || location) ? (
            <div className="ev-chips">
              {event.mileage != null ? (
                <span className="ev-chip">
                  <b>{formatRegistryMileage(event.mileage)}</b>
                </span>
              ) : null}
              {displayAmount ? (
                <span className="ev-chip">
                  <b>
                    {isKoreanCountry(country) ? (
                      <KoreanWonAmount
                        text={displayAmount}
                        krwPerUsd={krwPerUsd}
                        amountLabel={event.type === "new_car_delivery" ? "New car list price" : undefined}
                      />
                    ) : (
                      event.amount
                    )}
                  </b>
                </span>
              ) : null}
              {location ? (
                <span className="ev-chip">
                  <span className="truncate">{location}</span>
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
        {hasDetails ? (
          <span className="ev-toggle" aria-hidden>
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
          </span>
        ) : null}
      </div>
      {hasDetails && open ? (
        <div className="ev-detail">
          <EventDetails
            event={{ ...event, title: expanded.title ?? event.title, details }}
            country={country}
            vehicleYear={vehicleYear}
            krwPerUsd={krwPerUsd}
            t={t}
            language={language}
          />
        </div>
      ) : null}
    </>
  );

  if (hasDetails) {
    return (
      <button
        type="button"
        className={cn("ev", tone, flag && "flag", open && "ev-open")}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {body}
      </button>
    );
  }

  return <div className={cn("ev", tone, flag && "flag")}>{body}</div>;
}

export function RegistryHistorySection({
  events,
  country,
  vehicleYear,
  krwPerUsd,
  t,
  language,
  variant = "report",
  kind = "registry",
  className,
  delay = 0.1,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  if (!events.length) return null;

  const sortedEvents = sortHistoryNewestFirst(events);
  const visibleEvents = sliceForHistoryPreview(sortedEvents, expanded);
  const isRecall = kind === "recall";
  const isEvents = kind === "events";
  const accent = isRecall ? ("rose" as const) : isEvents ? ("sky" as const) : ("purple" as const);
  const titleKey = isRecall
    ? "report_recall_history"
    : isEvents
      ? "report_events_history"
      : "report_registry_history";
  const noteKey = isRecall
    ? "report_recall_history_note"
    : isEvents
      ? "report_events_history_note"
      : "report_registry_history_note";

  const body = (
    <VinReportSection className={className} accent={accent}>
      <VinReportSectionHeader
        variant={variant === "public" ? "public" : "report"}
        accent={accent}
        title={t(titleKey)}
        subtitle={variant === "report" ? t(noteKey) : undefined}
        trailing={
          <span className={cn("pill tabular-nums", isRecall ? "warn" : "neutral")}>
            {formatRegistryEventsCount(t, sortedEvents.length)}
          </span>
        }
      />
      <div>
        {variant === "public" ? (
          <p className="m-0 mb-3 text-[13px] text-[var(--muted)] leading-snug">{t(noteKey)}</p>
        ) : null}
        <div className="road road-tight">
          {visibleEvents.map((event, i) => (
            <RegistryEventCard
              key={`${event.type}-${event.date}-${i}`}
              event={event}
              country={country}
              vehicleYear={vehicleYear}
              krwPerUsd={krwPerUsd}
              t={t}
              language={language}
              isLatest={i === 0 && sortedEvents.length > 1}
              isRecall={isRecall}
            />
          ))}
        </div>
        <HistoryShowAllButton
          total={sortedEvents.length}
          expanded={expanded}
          onToggle={() => setExpanded((v) => !v)}
          t={t}
        />
      </div>
    </VinReportSection>
  );

  if (variant === "public") {
    return (
      <ReportReveal delay={delay} y={12}>
        {body}
      </ReportReveal>
    );
  }

  return (
    <ReportReveal delay={delay} y={16} inView>
      {body}
    </ReportReveal>
  );
}
