import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Inside the `.rx` document, sections are panels — not nested shadcn cards.
 * Border/radius come from panel separators in `.rx-full`.
 */
export const VIN_REPORT_SECTION_SURFACE = cn(
  "vin-report-section relative overflow-hidden bg-transparent",
  "border-0 shadow-none rounded-none",
  "print:shadow-none",
);

/** @deprecated Prefer CSS on .vin-report-section — kept for timeline one-off. */
export const VIN_REPORT_SECTION_RADIAL = "hidden";

/** @deprecated Prefer CSS on .vin-report-section — kept for timeline one-off. */
export const VIN_REPORT_SECTION_HAIRLINE = "hidden";

export type VinReportSectionAccent =
  | "primary"
  | "orange"
  | "sky"
  | "purple"
  | "emerald"
  | "rose"
  | "amber"
  | "slate";

/** Kept for call-site compatibility; headers no longer paint rainbow chips. */
export const ACCENT_HEADER_WASH: Record<VinReportSectionAccent, string> = {
  primary: "",
  orange: "",
  sky: "",
  purple: "",
  emerald: "",
  rose: "",
  amber: "",
  slate: "",
};

/** Drives top hairline via --vr-accent (see index.css) — brand blue only. */
const ACCENT_FOCUS_VAR: Record<VinReportSectionAccent, string> = {
  primary: "[--vr-accent:var(--blue,#2F5BEA)]",
  orange: "[--vr-accent:var(--blue,#2F5BEA)]",
  sky: "[--vr-accent:var(--blue,#2F5BEA)]",
  purple: "[--vr-accent:var(--blue,#2F5BEA)]",
  emerald: "[--vr-accent:var(--blue,#2F5BEA)]",
  rose: "[--vr-accent:var(--blue,#2F5BEA)]",
  amber: "[--vr-accent:var(--blue,#2F5BEA)]",
  slate: "[--vr-accent:var(--blue,#2F5BEA)]",
};

type VinReportSectionProps = {
  children: ReactNode;
  className?: string;
  /** When false, omit CSS decoration class. Default true. */
  decorated?: boolean;
  /** Kept for API compat — visual accent is unified to brand blue. */
  accent?: VinReportSectionAccent;
};

export function VinReportSection({
  children,
  className,
  decorated = true,
  accent = "primary",
}: VinReportSectionProps) {
  return (
    <div
      className={cn(
        VIN_REPORT_SECTION_SURFACE,
        decorated && "vin-report-section--decorated",
        ACCENT_FOCUS_VAR[accent],
        className,
      )}
    >
      {children}
    </div>
  );
}

type VinReportSectionHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ElementType;
  accent?: VinReportSectionAccent;
  trailing?: ReactNode;
  /** Public-style uppercase muted title vs report-style bold title. */
  variant?: "report" | "public";
  className?: string;
  /** Optional mono eyebrow above the title (kvd `.rx-sec`). */
  sectionLabel?: ReactNode;
};

/**
 * Section chrome aligned with kvd `.rx-head` — large title, muted subcopy, no rainbow icon chips.
 * `icon` is accepted for call-site compatibility but not rendered (sample report has no icon tiles).
 */
export function VinReportSectionHeader({
  title,
  subtitle,
  trailing,
  variant = "report",
  className,
  sectionLabel,
}: VinReportSectionHeaderProps) {
  return (
    <div
      className={cn(
        "rx-head !mb-0 px-0 pb-3 pt-0 sm:pb-4",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        {sectionLabel ? <span className="rx-sec">{sectionLabel}</span> : <span className="rx-sec rp-auto-sec" aria-hidden="true" />}
        {variant === "public" ? (
          <h2 className="m-0 text-[21px] font-extrabold leading-tight tracking-[-0.02em] text-[var(--ink)] sm:text-[24px]">
            {title}
          </h2>
        ) : (
          <h3 className="m-0 text-[21px] font-extrabold leading-tight tracking-[-0.02em] text-[var(--ink)] sm:text-[24px]">
            {title}
          </h3>
        )}
        {subtitle ? (
          <p className="mt-1 mb-0 text-[13.5px] leading-snug text-[var(--muted)] line-clamp-2 sm:text-[14.5px]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {trailing ? <div className="shrink-0 flex items-center gap-2">{trailing}</div> : null}
    </div>
  );
}
