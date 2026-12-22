import type { ReactNode } from "react";
import { KvdIcon, type KvdIconName } from "@/components/kvd/sprite";
import {
  KvdPassPill,
  type KvdFact,
} from "@/components/kvd/report-chrome";
import { SalvageMeaningHint } from "@/components/salvage-meaning-hint";
import { formatMilesInParens } from "@/lib/format-km-with-miles";
import { useTranslation } from "@/i18n/context";
import { cn } from "@/lib/utils";

export type UnlockStatusFlag = {
  key: string;
  ok: boolean;
  label: string;
  trailing?: ReactNode;
  onClick?: () => void;
};

type Props = {
  odometerKm?: number | null;
  formatMiles?: (km: number) => string;
  mileageLabel?: string;
  onMileageClick?: () => void;
  mileageManipulated?: boolean;
  mileageManipulatedLabel?: string;
  /** Mileage value color class from `mileageColor().text`. */
  mileageValueClass?: string;
  originLabel?: string | null;
  originFlagCode?: string | null;
  originEyebrow?: string;
  firstRegistrationLabel?: string;
  firstRegistrationValue?: string | null;
  tForFlagAlt?: (key: string) => string;
  flags: UnlockStatusFlag[];
  lead?: ReactNode;
  className?: string;
  /** Optional copy for the amber status banner when issues exist. */
  statusTitle?: string;
  statusSubtitle?: string;
  findingsOkLabel?: string;
  findingsIssueLabel?: string;
  severityCol?: string;
  findingCol?: string;
  detailCol?: string;
  clearLabel?: string;
};

type OverviewFinding = {
  key: string;
  severity: "high" | "med";
  severityLabel: string;
  title: string;
  detail?: string;
  icon: KvdIconName;
  actionLabel?: string;
  onAction?: () => void;
};

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    template,
  );
}

function findingIcon(key: string): KvdIconName {
  if (key === "accidents") return "wreck";
  if (key === "mileage-manip") return "gauge";
  if (key === "flood") return "drop";
  if (key === "salvage" || key === "stolen") return "shield";
  return "alert";
}

function factIcon(key: string): KvdIconName {
  if (key === "mileage") return "gauge";
  if (key === "first-registration") return "file";
  if (key === "origin") return "road";
  if (key === "fact-flood") return "drop";
  if (key === "fact-acc") return "wreck";
  if (key === "fact-salvage" || key === "fact-stolen") return "shield";
  return "check";
}

/**
 * Overview status for generated VIN reports:
 * status banner with the real issue count, finding cards, and key-fact tiles.
 */
export function VinReportStatusGrid({
  odometerKm,
  formatMiles,
  mileageLabel = "Mileage",
  onMileageClick,
  mileageManipulated = false,
  mileageManipulatedLabel,
  mileageValueClass,
  originLabel,
  firstRegistrationLabel,
  firstRegistrationValue,
  flags,
  lead,
  className,
  findingsOkLabel = "Clear",
  findingsIssueLabel = "Attention",
  clearLabel,
}: Props) {
  const { t } = useTranslation();
  const issueFlags = flags.filter((f) => !f.ok);
  const clearFlags = flags.filter((f) => f.ok);
  const issueCount = issueFlags.length + (mileageManipulated ? 1 : 0);
  const clearCount = clearFlags.length;
  const totalChecks = flags.length + (mileageManipulated ? 1 : 0);
  const clearText = clearLabel && clearLabel !== t("kv_sr_norecord") ? clearLabel : t("kv_rp_status_clear");

  const findings: OverviewFinding[] = [];
  if (mileageManipulated) {
    findings.push({
      key: "mileage-manip",
      severity: "high",
      severityLabel: t("kv_sr_high"),
      title: mileageManipulatedLabel ?? "Mileage anomaly",
      detail: odometerKm != null ? `${odometerKm.toLocaleString()} km` : undefined,
      icon: "gauge",
      actionLabel: t("kv_rp_view_details"),
      onAction: onMileageClick,
    });
  }
  for (const f of issueFlags) {
    const high = f.key === "accidents" || f.key === "salvage" || f.key === "stolen";
    findings.push({
      key: f.key,
      severity: high ? "high" : "med",
      severityLabel: high ? t("kv_sr_high") : (findingsIssueLabel || t("kv_sr_med")),
      title: f.label,
      icon: findingIcon(f.key),
      actionLabel: f.onClick ? t("kv_rp_view_details") : undefined,
      onAction: f.onClick,
    });
  }

  const facts: (KvdFact & { icon: KvdIconName })[] = [];
  if (odometerKm != null && odometerKm > 0) {
    const miles = formatMiles?.(odometerKm);
    const mileageTone = mileageManipulated
      ? "text-[var(--red-d)]"
      : mileageValueClass;
    facts.push({
      key: "mileage",
      icon: "gauge",
      label: mileageLabel,
      value: (
        <button
          type="button"
          className={cn(
            "lnk !p-0 !font-extrabold !no-underline",
            mileageTone,
            !onMileageClick && "pointer-events-none",
          )}
          onClick={onMileageClick}
        >
          {odometerKm.toLocaleString()} km
          {miles ? <small className={cn("!mt-0 !inline ml-1", mileageTone ? "opacity-80" : "opacity-70")}>{miles}</small> : null}
        </button>
      ),
      valueClass: mileageTone,
      ok: !mileageManipulated,
    });
  }
  if (firstRegistrationValue?.trim()) {
    facts.push({
      key: "first-registration",
      icon: "file",
      label: firstRegistrationLabel ?? "First registration",
      value: firstRegistrationValue,
    });
  }
  if (originLabel?.trim()) {
    facts.push({
      key: "origin",
      icon: "road",
      label: t("country"),
      value: originLabel,
    });
  }

  const accidentFlag = flags.find((f) => f.key === "accidents");
  const salvageFlag = flags.find((f) => f.key === "salvage");
  const stolenFlag = flags.find((f) => f.key === "stolen");
  const floodFlag = flags.find((f) => f.key === "flood");
  const checkFacts: Array<{ key: string; flag?: UnlockStatusFlag; label: string }> = [
    { key: "fact-salvage", flag: salvageFlag, label: t("kv_sr_k_total") },
    { key: "fact-stolen", flag: stolenFlag, label: t("kv_sr_k_theft") },
    { key: "fact-flood", flag: floodFlag, label: t("kv_sr_k_flood") },
    { key: "fact-acc", flag: accidentFlag, label: t("kv_sr_k_acc") },
  ];
  for (const item of checkFacts) {
    if (!item.flag) continue;
    facts.push({
      key: item.key,
      icon: factIcon(item.key),
      label: item.label,
      value: item.flag.ok ? (
        <span className="ov-clear">
          <KvdIcon name="check" size={14} />
          {clearText}
        </span>
      ) : item.key === "fact-acc" ? (
        item.flag.label
      ) : (
        <span className="ov-flag">
          <KvdIcon name="alert" size={14} />
          {t("kv_rp_status_flagged")}
        </span>
      ),
      ok: item.flag.ok,
    });
  }

  const showBanner = issueCount > 0;
  const bannerTitle = fill(
    issueCount === 1 ? t("kv_rp_attention_one") : t("kv_rp_attention_many"),
    { n: issueCount },
  );
  const bannerSub = fill(t("kv_rp_clear_summary"), { clear: clearCount, total: totalChecks });

  return (
    <div className={cn("ov-summary w-full min-w-0", className)}>
      {lead}

      {showBanner ? (
        <div className="ov-status">
          <div className="ov-status-ic" aria-hidden="true">
            <KvdIcon name="alert" size={22} />
          </div>
          <div className="ov-status-txt">
            <b>{bannerTitle}</b>
            <span>{bannerSub}</span>
          </div>
          <div className="ov-status-meter" aria-hidden="true">
            <div className="ov-meter">
              {Array.from({ length: Math.max(totalChecks, 1) }).map((_, i) => (
                <i key={i} className={i < issueCount ? "issue" : "clear"} />
              ))}
            </div>
            <div className="ov-meter-l">
              <span className="issue">{fill(issueCount === 1 ? t("kv_rp_issue_one") : t("kv_rp_issue_many"), { n: issueCount })}</span>
              <span className="clear">{fill(t("kv_rp_clear_count"), { n: clearCount })}</span>
            </div>
          </div>
        </div>
      ) : flags.length > 0 ? (
        <div className="ov-status ov-status-ok">
          <div className="ov-status-ic" aria-hidden="true">
            <KvdIcon name="shield" size={22} />
          </div>
          <div className="ov-status-txt">
            <b>{t("kv_rp_all_clear_t")}</b>
            <span>{fill(t("kv_rp_all_clear_s"), { total: totalChecks })}</span>
          </div>
          <KvdPassPill ok labelOk={clearLabel && clearLabel !== t("kv_sr_norecord") ? clearLabel : findingsOkLabel} labelFail="" />
        </div>
      ) : null}

      {findings.length > 0 ? (
        <div className="ov-findings">
          {findings.map((f) => {
            const body = (
              <>
                <span className="ov-finding-ic" aria-hidden="true">
                  <KvdIcon name={f.icon} size={22} />
                </span>
                <span className="ov-finding-copy">
                  <span className="ov-finding-top">
                    <b>{f.title}</b>
                    <span className={cn("sev", f.severity)}>{f.severityLabel}</span>
                  </span>
                  {f.detail ? <small>{f.detail}</small> : null}
                </span>
                {f.onAction && f.actionLabel ? (
                  <span className="ov-finding-go">
                    {f.actionLabel}
                    <KvdIcon name="arrow" size={15} />
                  </span>
                ) : null}
              </>
            );
            return f.onAction ? (
              <button
                key={f.key}
                type="button"
                className={cn("ov-finding", f.severity)}
                onClick={f.onAction}
              >
                {body}
              </button>
            ) : (
              <div key={f.key} className={cn("ov-finding", f.severity)}>
                {body}
              </div>
            );
          })}
        </div>
      ) : null}

      {facts.length > 0 ? (
        <div className="ov-facts">
          {facts.slice(0, 8).map((f) => (
            <div key={f.key} className={cn("ov-fact", f.ok === false && "warn", f.ok === true && "ok")}>
              <span className="ov-fact-ic" aria-hidden="true">
                <KvdIcon name={f.icon} size={18} />
              </span>
              <span className="ov-fact-copy">
                <small>{f.label}</small>
                <b className={cn(f.valueClass ?? (f.ok === true ? "g" : f.ok === false ? "bad" : undefined))}>{f.value}</b>
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** Salvage / stolen / flood / accidents flags for unlocked reports. */
export function buildUnlockStatusFlags(opts: {
  isSalvage: boolean;
  isStolen: boolean;
  isFlooded?: boolean | null;
  showFlood: boolean;
  accidentCount?: number;
  accidentFailLabel?: string;
  onAccidentClick?: () => void;
  labels: {
    salvageOk: string;
    salvageFail: string;
    stolenOk: string;
    stolenFail: string;
    floodOk: string;
    floodFail: string;
    accidentOk: string;
  };
}): UnlockStatusFlag[] {
  const flags: UnlockStatusFlag[] = [
    {
      key: "salvage",
      ok: !opts.isSalvage,
      label: opts.isSalvage ? opts.labels.salvageFail : opts.labels.salvageOk,
      trailing: opts.isSalvage ? <SalvageMeaningHint className="shrink-0" /> : null,
    },
    {
      key: "stolen",
      ok: !opts.isStolen,
      label: opts.isStolen ? opts.labels.stolenFail : opts.labels.stolenOk,
    },
  ];
  if (opts.showFlood) {
    flags.push({
      key: "flood",
      ok: opts.isFlooded !== true,
      label: opts.isFlooded === true ? opts.labels.floodFail : opts.labels.floodOk,
    });
  }
  const accidentCount = opts.accidentCount ?? 0;
  const hasAccidents = accidentCount > 0;
  flags.push({
    key: "accidents",
    ok: !hasAccidents,
    label: hasAccidents
      ? (opts.accidentFailLabel ?? String(accidentCount))
      : opts.labels.accidentOk,
    onClick: hasAccidents ? opts.onAccidentClick : undefined,
  });
  return flags;
}

export function statusGridMilesParen(km: number, t: (key: string) => string) {
  return formatMilesInParens(km, t);
}
