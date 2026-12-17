import { cn } from "@/lib/utils";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export const BRAND_ASSETS = {
  favicon: `${basePath}/favicon.svg`,
} as const;

export function prefetchBrandAssets(): void {}

export type KoreavincheckLogoVariant = "light" | "dark";

/** Taegeuk mark from the design reference (self-contained, no sprite needed). */
function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-[1.6em] w-[1.6em] shrink-0", className)} aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="18" fill="#2F5BEA" />
      <path d="M2 20 A18 18 0 0 1 38 20 A9 9 0 0 1 20 20 A9 9 0 0 0 2 20 Z" fill="#E63946" />
      <path d="M38 20 A9 9 0 0 1 20 20 A9 9 0 0 0 2 20" fill="none" stroke="#fff" strokeWidth="3.2" />
      <path d="M38 20 A9 9 0 0 1 20 20 A9 9 0 0 0 2 20" fill="none" stroke="#F5B83D" strokeWidth="1.1" strokeDasharray="2.2 2.2" />
    </svg>
  );
}

function Wordmark({ variant, className }: { variant: KoreavincheckLogoVariant; className?: string }) {
  const onDark = variant === "dark";
  return (
    <span
      role="img"
      aria-label="KoreaVINCheck"
      className={cn(
        "inline-flex items-center gap-[0.5em] text-[19px] font-extrabold leading-none tracking-[-0.02em]",
        className,
      )}
    >
      <Mark />
      <span className={cn("whitespace-nowrap", onDark ? "text-white" : "text-[#0B1020]")}>
        KoreaVIN<b className={cn("font-extrabold", onDark ? "text-[#9DB4FF]" : "text-[#2F5BEA]")}>Check</b>
      </span>
    </span>
  );
}

export function KoreavincheckLogo({
  variant = "light",
  className,
}: {
  variant?: KoreavincheckLogoVariant;
  className?: string;
  /** Kept for call-site compatibility; the mark is inline SVG so decoding is synchronous. */
  syncDecode?: boolean;
}) {
  return <Wordmark variant={variant} className={className} />;
}

export function KoreaVinCheckMark({ className }: { className?: string }) {
  return <Mark className={cn("h-8 w-8", className)} />;
}

export function KoreaVinCheckPrintLogo({ className }: { className?: string }) {
  return <Wordmark variant="light" className={cn("text-[15px]", className)} />;
}
