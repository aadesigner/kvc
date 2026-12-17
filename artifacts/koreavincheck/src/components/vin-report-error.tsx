import { Link } from "wouter";
import { RotateCcw, ArrowLeft } from "lucide-react";
import { VinStateCard } from "@/components/kvd/vin-state";
import { useTranslation } from "@/i18n/context";
import type { VinReportErrorKind } from "@/lib/api-error";

type VinReportErrorViewProps = {
  kind: VinReportErrorKind;
  language: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  showDashboardLink?: boolean;
};

function titleKey(kind: VinReportErrorKind): string {
  switch (kind) {
    case "not_found":
      return "report_not_found";
    case "forbidden":
      return "report_access_denied";
    case "unauthorized":
      return "report_sign_in_required";
    case "server":
      return "report_load_failed";
    case "rate_limit":
      return "error_rate_limit";
    default:
      return "report_load_failed";
  }
}

function descKey(kind: VinReportErrorKind): string | null {
  switch (kind) {
    case "not_found":
      return "vin_public_not_found_desc";
    case "forbidden":
      return "report_access_denied_desc";
    case "unauthorized":
      return "report_sign_in_required_desc";
    case "server":
      return "report_load_failed_desc";
    case "rate_limit":
      return "error_rate_limit_desc";
    default:
      return null;
  }
}

export function VinReportErrorView({
  kind,
  language,
  onRetry,
  isRetrying,
  showDashboardLink = true,
}: VinReportErrorViewProps) {
  const { t } = useTranslation();
  const desc = descKey(kind);

  return (
    <VinStateCard
      icon={kind === "unauthorized" ? "lock" : "alert"}
      tone={kind === "not_found" ? "neutral" : "danger"}
      title={t(titleKey(kind))}
      desc={desc ? t(desc) : null}
    >
      {onRetry && (kind === "server" || kind === "unknown" || kind === "rate_limit") && (
        <button type="button" className="btn btn-dark" onClick={onRetry} disabled={isRetrying}>
          <RotateCcw size={16} className={isRetrying ? "animate-spin" : undefined} aria-hidden="true" />
          {isRetrying ? t("processing_retrying") : t("retry")}
        </button>
      )}
      {kind === "unauthorized" && (
        <Link href={`/${language}/sign-in`} className="btn btn-dark">
          {t("sign_in")}
        </Link>
      )}
      {showDashboardLink && (
        <Link href={kind === "forbidden" ? `/${language}` : `/${language}/dashboard`} className="btn btn-line">
          <ArrowLeft size={16} aria-hidden="true" />
          {kind === "forbidden" ? t("back_to_home") : t("back_to_dashboard")}
        </Link>
      )}
    </VinStateCard>
  );
}

export function resolveVinReportErrorKind(error: unknown): VinReportErrorKind {
  if (error && typeof error === "object") {
    const tagged = error as { kind?: VinReportErrorKind; notFound?: boolean; forbidden?: boolean; authRequired?: boolean; serverError?: boolean; rateLimited?: boolean };
    if (tagged.kind) return tagged.kind;
    if (tagged.notFound) return "not_found";
    if (tagged.forbidden) return "forbidden";
    if (tagged.authRequired) return "unauthorized";
    if (tagged.serverError) return "server";
    if (tagged.rateLimited) return "rate_limit";
    if ("status" in error && typeof (error as { status: unknown }).status === "number") {
      const status = (error as { status: number }).status;
      if (status === 404) return "not_found";
      if (status === 403) return "forbidden";
      if (status === 401) return "unauthorized";
      if (status === 429) return "rate_limit";
      if (status >= 500) return "server";
    }
  }
  return "unknown";
}
