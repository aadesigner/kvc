import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, XCircle, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { mileageColor } from "@/lib/mileage-color";
import { formatMilesInParens } from "@/lib/format-km-with-miles";
import { SalvageMeaningHint } from "@/components/salvage-meaning-hint";
import { FlagImg } from "@/components/flag-img";
import { formatImageFlagAlt } from "@/lib/flag-alt";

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
  /** Jump to the mileage section (e.g. mobile scroll). */
  onMileageClick?: () => void;
  /** True when history has a later reading lower than an earlier one. */
  mileageManipulated?: boolean;
  /** Short badge text, e.g. "Manipulated". */
  mileageManipulatedLabel?: string;
  /** Localized country / market name shown beside mileage on desktop. */
  originLabel?: string | null;
  originFlagCode?: string | null;
  originEyebrow?: string;
  tForFlagAlt?: (key: string) => string;
  flags: UnlockStatusFlag[];
  lead?: ReactNode;
  className?: string;
};

const ODO_GAUGE_MAX_KM = 300_000;

function StatusRow({
  ok,
  label,
  trailing,
  onClick,
  className,
}: {
  ok: boolean;
  label: string;
  trailing?: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-[14px] border px-3 py-2.5 text-left",
        ok
          ? "border-[#BFE7D4] bg-[var(--green-bg,#E8F7EF)]"
          : "border-[#F6C9CD] bg-[var(--red-bg,#FDEBEC)]",
        onClick && "cursor-pointer transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[0_8px_18px_-14px_rgba(11,16,32,.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--blue)]/35",
        className,
      )}
    >
      {ok ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--green-d,#0F7A45)]" />
      ) : (
        <XCircle className="h-4 w-4 shrink-0 text-[var(--red-d,#B42318)]" />
      )}
      <span
        className={cn(
          "min-w-0 flex-1 text-left text-[12.5px] font-bold leading-snug sm:text-[13.5px]",
          ok ? "text-[var(--green-d,#0F7A45)]" : "text-[var(--red-d,#B42318)]",
        )}
      >
        {label}
      </span>
      {trailing}
    </Comp>
  );
}

function OriginCard({
  label,
  flagCode,
  eyebrow,
  tForFlagAlt,
  className,
}: {
  label: string;
  flagCode?: string | null;
  eyebrow?: string;
  tForFlagAlt?: (key: string) => string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2.5 rounded-[14px] border border-[var(--line)] bg-white px-3 py-2.5",
        className,
      )}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-[var(--soft,#F4F6FA)] ring-1 ring-[var(--line)]">
        {flagCode ? (
          <FlagImg
            code={flagCode}
            size={22}
            className="rounded-sm"
            alt={tForFlagAlt ? formatImageFlagAlt(label, tForFlagAlt) : ""}
          />
        ) : (
          <MapPin className="h-3.5 w-3.5 text-[var(--muted)]" />
        )}
      </span>
      <span className="min-w-0 flex flex-col gap-0.5">
        {eyebrow ? (
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]" style={{ fontFamily: "var(--mono)" }}>
            {eyebrow}
          </span>
        ) : null}
        <span className="text-[13px] font-extrabold leading-snug break-words text-[var(--ink)] sm:text-[14px]">
          {label}
        </span>
      </span>
    </div>
  );
}

/** Unlocked report status: mileage + origin row, then flags in a 2×2 grid. */
export function VinReportStatusGrid({
  odometerKm,
  formatMiles,
  mileageLabel = "Mileage",
  onMileageClick,
  mileageManipulated = false,
  mileageManipulatedLabel,
  originLabel,
  originFlagCode,
  originEyebrow,
  tForFlagAlt,
  flags,
  lead,
  className,
}: Props) {
  const odoCol = odometerKm != null && odometerKm > 0 ? mileageColor(odometerKm) : null;
  const milesText =
    odometerKm != null && formatMiles ? formatMiles(odometerKm) : null;
  const gaugePct =
    odometerKm != null && odometerKm > 0
      ? Math.min(100, Math.round((odometerKm / ODO_GAUGE_MAX_KM) * 100))
      : 0;
  const hasMileage = Boolean(odoCol && odometerKm != null);
  const hasOrigin = Boolean(originLabel?.trim());
  const MileageBox = onMileageClick ? "button" : "div";

  return (
    <div className={cn("w-full min-w-0 space-y-1.5", className)}>
      {lead}

      {(hasMileage || hasOrigin) && (
        <div
          className={cn(
            "flex flex-row items-stretch gap-1.5",
          )}
        >
          {hasMileage && odometerKm != null && odoCol ? (
            <MileageBox
              type={onMileageClick ? "button" : undefined}
              onClick={onMileageClick}
              className={cn(
                "relative min-w-0 overflow-hidden rounded-[14px] border px-3 py-2.5 sm:px-3.5 sm:py-3 text-left",
                mileageManipulated
                  ? "border-[#F2DDA8] bg-[var(--amber-bg,#FFF6E0)]"
                  : "border-[var(--line)] bg-white",
                hasOrigin ? "w-1/2 flex-[0_0_50%]" : "w-full",
                onMileageClick
                  && "cursor-pointer transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[0_8px_18px_-14px_rgba(11,16,32,.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--blue)]/35",
              )}
            >
              <div className="relative min-w-0">
                  <p className="m-0 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]" style={{ fontFamily: "var(--mono)" }}>
                    {mileageLabel}
                  </p>
                  <p className={cn("mt-1 mb-0 text-lg sm:text-xl font-extrabold tabular-nums leading-none tracking-tight", odoCol.text)}>
                    {odometerKm.toLocaleString()}
                    <span className="ml-1 text-[11px] sm:text-xs font-bold opacity-70">km</span>
                    {milesText ? (
                      <span className="ml-1.5 text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                        {milesText}
                      </span>
                    ) : null}
                  </p>
                  <div className="meter mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--soft,#F4F6FA)]">
                    <div
                      className={cn("h-full rounded-full transition-[width] duration-500", odoCol.bar)}
                      style={{ width: `${Math.max(4, gaugePct)}%` }}
                    />
                  </div>
                  {mileageManipulated ? (
                    <span className="pill amber mt-2 inline-flex max-w-full items-center gap-1 !px-2 !py-0.5">
                      <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden />
                      <span className="text-[10px] font-bold leading-none truncate">
                        {mileageManipulatedLabel ?? "Manipulated"}
                      </span>
                    </span>
                  ) : null}
                </div>
            </MileageBox>
          ) : null}

          {hasOrigin && originLabel ? (
            <OriginCard
              label={originLabel}
              flagCode={originFlagCode}
              eyebrow={originEyebrow}
              tForFlagAlt={tForFlagAlt}
              className={cn(
                hasMileage ? "w-1/2 flex-[0_0_50%]" : "w-full",
              )}
            />
          ) : null}
        </div>
      )}

      {(hasMileage || hasOrigin) && flags.length > 0 ? (
        <div
          aria-hidden
          className="-mx-2.5 sm:-mx-5 !mt-2.5 border-t border-[var(--line)]"
        />
      ) : null}

      {flags.length > 0 ? (
        <div
          className={cn(
            "grid grid-cols-2 gap-1.5",
            (hasMileage || hasOrigin) && "!mt-0 pt-2.5",
          )}
        >
          {flags.map((f) => (
            <StatusRow
              key={f.key}
              ok={f.ok}
              label={f.label}
              trailing={f.trailing}
              onClick={f.onClick}
            />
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
