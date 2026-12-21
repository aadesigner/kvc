import type { ReactNode } from "react";
import { KvdIcon } from "@/components/kvd/sprite";
import {
  KvdFacts,
  KvdFindings,
  KvdPassPill,
  type KvdFact,
  type KvdFinding,
} from "@/components/kvd/report-chrome";
import { SalvageMeaningHint } from "@/components/salvage-meaning-hint";
import { formatMilesInParens } from "@/lib/format-km-with-miles";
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

/**
 * Overview status in homepage sample language:
 * amber `.status` banner when issues, `.findings` rows, `.kfacts` key stats.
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
  statusTitle,
  statusSubtitle,
  findingsOkLabel = "Clear",
  findingsIssueLabel = "Attention",
  severityCol = "Severity",
  findingCol = "Finding",
  detailCol = "Details",
  clearLabel,
}: Props) {
  const issueFlags = flags.filter((f) => !f.ok);
  const clearFlags = flags.filter((f) => f.ok);
  const issueCount = issueFlags.length + (mileageManipulated ? 1 : 0);
  const clearCount = clearFlags.length;
  const totalChecks = flags.length + (mileageManipulated ? 1 : 0);

  const findings: KvdFinding[] = [];
  if (mileageManipulated) {
    findings.push({
      key: "mileage-manip",
      severity: "high",
      severityLabel: findingsIssueLabel,
      title: mileageManipulatedLabel ?? "Mileage anomaly",
      detail: odometerKm != null ? `${odometerKm.toLocaleString()} km` : undefined,
      actionLabel: mileageLabel,
      onAction: onMileageClick,
    });
  }
  for (const f of issueFlags) {
    findings.push({
      key: f.key,
      severity: f.key === "accidents" || f.key === "salvage" || f.key === "stolen" ? "high" : "med",
      severityLabel: findingsIssueLabel,
      title: f.label,
      actionLabel: f.onClick ? f.label : undefined,
      onAction: f.onClick,
    });
  }

  const facts: KvdFact[] = [];
  if (odometerKm != null && odometerKm > 0) {
    const miles = formatMiles?.(odometerKm);
    const mileageTone = mileageManipulated
      ? "text-[var(--red-d)]"
      : mileageValueClass;
    facts.push({
      key: "mileage",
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
      label: firstRegistrationLabel ?? "First registration",
      value: firstRegistrationValue,
    });
  }
  if (originLabel?.trim()) {
    facts.push({
      key: "origin",
      label: "Origin",
      value: originLabel,
    });
  }
  // Compact key facts — mirror sample kfacts (not every flag as a cell).
  const accidentFlag = flags.find((f) => f.key === "accidents");
  const salvageFlag = flags.find((f) => f.key === "salvage");
  const stolenFlag = flags.find((f) => f.key === "stolen");
  const floodFlag = flags.find((f) => f.key === "flood");
  if (salvageFlag) {
    facts.push({
      key: "fact-salvage",
      label: salvageFlag.label,
      value: salvageFlag.ok ? (clearLabel ?? "✓") : "!",
      ok: salvageFlag.ok,
    });
  }
  if (stolenFlag) {
    facts.push({
      key: "fact-stolen",
      label: stolenFlag.label,
      value: stolenFlag.ok ? (clearLabel ?? "✓") : "!",
      ok: stolenFlag.ok,
    });
  }
  if (floodFlag) {
    facts.push({
      key: "fact-flood",
      label: floodFlag.label,
      value: floodFlag.ok ? (clearLabel ?? "✓") : "!",
      ok: floodFlag.ok,
    });
  }
  if (accidentFlag) {
    facts.push({
      key: "fact-acc",
      label: accidentFlag.label,
      value: accidentFlag.ok ? (clearLabel ?? "✓") : accidentFlag.label,
      ok: accidentFlag.ok,
    });
  }

  const showBanner = issueCount > 0;
  const bannerTitle =
    statusTitle
    ?? (issueCount > 0
      ? `${issueCount} note${issueCount === 1 ? "" : "s"} need attention`
      : "");
  const bannerSub =
    statusSubtitle
    ?? (totalChecks > 0
      ? `${clearCount} of ${totalChecks} checks clear`
      : undefined);

  return (
    <div className={cn("w-full min-w-0 space-y-4", className)}>
      {lead}

      {showBanner ? (
        <div className="status">
          <div className="status-ic">
            <KvdIcon name="alert" size={22} />
          </div>
          <div className="status-txt">
            <b>{bannerTitle}</b>
            {bannerSub ? <span>{bannerSub}</span> : null}
          </div>
          <div className="status-meter" aria-hidden="true">
            <div className="meter">
              {Array.from({ length: Math.max(totalChecks, 1) }).map((_, i) => (
                <i key={i} className={i < issueCount ? "f" : undefined} />
              ))}
            </div>
            <div className="meter-l">
              <span>{issueCount} issue{issueCount === 1 ? "" : "s"}</span>
              <span>{clearCount} clear</span>
            </div>
          </div>
        </div>
      ) : flags.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <KvdPassPill ok labelOk={clearLabel ?? findingsOkLabel} labelFail="" />
        </div>
      ) : null}

      <KvdFindings
        findings={findings}
        severityCol={severityCol}
        findingCol={findingCol}
        detailCol={detailCol}
      />

      <KvdFacts facts={facts.slice(0, 8)} className="!mt-0" />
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
