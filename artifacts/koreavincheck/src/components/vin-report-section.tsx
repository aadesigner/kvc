import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Shared share-card surface for VIN report sections.
 * Matches kvd document cards (`.ac-sec` / sample `.rx` paper) — line border, soft radius.
 * Decorations live in CSS ::before/::after — no extra DOM per card.
 */
export const VIN_REPORT_SECTION_SURFACE = cn(
  "vin-report-section relative overflow-hidden rounded-[22px] border border-[var(--line)] bg-white",
  "shadow-none",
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
        "rx-head !mb-0 !border-b border-[var(--line)] px-5 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-6",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        {sectionLabel ? <span className="rx-sec">{sectionLabel}</span> : null}
        {variant === "public" ? (
          <h2 className="m-0 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted)] sm:text-xs">
            {title}
          </h2>
        ) : (
          <h3 className="m-0 text-[19px] font-extrabold leading-tight tracking-[-0.02em] text-[var(--ink)] sm:text-[21px]">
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
