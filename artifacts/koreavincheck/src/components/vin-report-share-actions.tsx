import { useState, useCallback, useEffect, useMemo } from "react";
import {
  FileDown, Loader2, Share2, Copy, Check, Link2, Mail, Info,
} from "lucide-react";
import { useTranslation } from "@/i18n/context";
import { useToast } from "@/hooks/use-toast";
import { openVinReportPdf, shareVinReportPdf, copyReportLink } from "@/lib/print-report";
import { cn } from "@/lib/utils";

export type VinSharePreviewData = {
  thumbnailUrl?: string | null;
  odometer?: number | null;
  accidentCount?: number | null;
  ownerCount?: number | null;
};

export type VinShareActionsProps = {
  vin: string;
  language: string;
  vehicleTitle: string;
  /** Real report snapshot for the left-side PDF mock. */
  preview?: VinSharePreviewData;
  basePath: string;
  compact?: boolean;
  dense?: boolean;
  className?: string;
  disabled?: boolean;
};

function useShareUrl({
  vin,
  language,
  basePath,
  disabled,
}: Pick<VinShareActionsProps, "vin" | "language" | "basePath" | "disabled">) {
  const buildShareUrl = useCallback(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}${basePath}/${language}/vin/${vin}`;
  }, [basePath, language, vin]);

  const resolveShareUrl = useCallback(async (): Promise<string | null> => {
    return buildShareUrl();
  }, [buildShareUrl]);

  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [linkLoading, setLinkLoading] = useState(false);

  useEffect(() => {
    if (disabled) return;
    let cancelled = false;
    setLinkLoading(true);
    void resolveShareUrl()
      .then((url) => {
        if (!cancelled) {
          setShareUrl(url);
          setLinkLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLinkLoading(false);
      });
    return () => { cancelled = true; };
  }, [disabled, resolveShareUrl]);

  return { resolveShareUrl, shareUrl, linkLoading };
}

function fillShareTemplate(template: string, vehicleTitle: string): string {
  return template.replace(/\{vehicle\}/g, vehicleTitle);
}

export function VinReportDataDisclaimer({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        "flex gap-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--amber-bg)] px-3.5 py-3",
        className,
      )}
      role="note"
    >
      <Info className="h-4 w-4 text-[#8A5A00] shrink-0 mt-0.5" aria-hidden />
      <p className="text-xs sm:text-[13px] text-[var(--ink-2)] leading-relaxed m-0">
        {t("vin_report_data_disclaimer")}
      </p>
    </div>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

/** Native kvd button chrome — avoids theme primary / white-on-light clash. */
const shareBtnBase =
  "inline-flex items-center justify-center gap-2 font-extrabold transition-[transform,background,box-shadow,border-color] disabled:opacity-45 disabled:pointer-events-none";

export function VinReportShareActions({
  vin,
  language,
  vehicleTitle,
  basePath,
  compact = false,
  dense = false,
  className,
  disabled = false,
}: VinShareActionsProps & { dense?: boolean }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [sharing, setSharing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copying, setCopying] = useState(false);
  const { resolveShareUrl, shareUrl, linkLoading } = useShareUrl({
    vin, language, basePath, disabled,
  });

  const shareText = useMemo(
    () => fillShareTemplate(t("vin_share_social_message"), vehicleTitle),
    [t, vehicleTitle],
  );
  const emailSubject = useMemo(
    () => fillShareTemplate(t("vin_share_email_subject"), vehicleTitle),
    [t, vehicleTitle],
  );

  const handleDownloadPdf = async () => {
    if (disabled || downloading) return;
    setDownloading(true);
    try {
      await openVinReportPdf();
    } finally {
      setDownloading(false);
    }
  };

  const handleSharePdf = async () => {
    if (disabled) return;
    setSharing(true);
    try {
      const url = shareUrl ?? await resolveShareUrl();
      const result = await shareVinReportPdf({ vehicleTitle, vin, shareUrl: url, shareText });
      if (result === "copied") {
        toast({ description: t("vin_share_pdf_copied") });
      } else if (result === "failed") {
        toast({ variant: "destructive", description: t("vin_share_pdf_failed") });
      }
    } catch {
      toast({ variant: "destructive", description: t("vin_share_pdf_failed") });
    } finally {
      setSharing(false);
    }
  };

  const handleCopyLink = async () => {
    if (disabled || !shareUrl) return;
    setCopying(true);
    try {
      const ok = await copyReportLink(shareUrl);
      if (ok) {
        toast({ description: t("vin_share_pdf_copied") });
      } else {
        toast({ variant: "destructive", description: t("vin_share_link_error") });
      }
    } finally {
      setCopying(false);
    }
  };

  const openSocial = (kind: "whatsapp" | "telegram" | "email") => {
    if (!shareUrl) return;
    const body = `${shareText}\n${shareUrl}`;
    const urls = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(body)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
      email: `mailto:?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(body)}`,
    };
    window.open(urls[kind], kind === "email" ? "_self" : "_blank", "noopener,noreferrer");
  };

  const sizeClass = compact || dense
    ? "h-9 px-3 text-xs rounded-[10px]"
    : "h-11 px-5 text-sm rounded-[12px]";

  if (compact) {
    return (
      <div className={cn("grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full", className)}>
        <button
          type="button"
          className={cn(shareBtnBase, sizeClass, "w-full border-[1.5px] border-[var(--ink)] bg-white text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white")}
          disabled={disabled || downloading}
          onClick={() => void handleDownloadPdf()}
        >
          {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
          {t("vin_result_download_pdf")}
        </button>
        <button
          type="button"
          className={cn(shareBtnBase, sizeClass, "w-full bg-[var(--ink)] text-white hover:bg-black")}
          disabled={disabled || sharing}
          onClick={() => void handleSharePdf()}
        >
          {sharing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Share2 className="h-3.5 w-3.5" />}
          {t("vin_result_share_pdf")}
        </button>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          className={cn(
            shareBtnBase,
            sizeClass,
            "w-full border-[1.5px] border-[var(--ink)] bg-white text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white",
          )}
          disabled={disabled || downloading}
          onClick={() => void handleDownloadPdf()}
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          ) : (
            <FileDown className="h-4 w-4 shrink-0" />
          )}
          {t("vin_result_download_pdf")}
        </button>
        <button
          type="button"
          className={cn(
            shareBtnBase,
            sizeClass,
            "w-full bg-[var(--ink)] text-white shadow-[var(--shadow-sm)] hover:bg-black",
          )}
          disabled={disabled || sharing}
          onClick={() => void handleSharePdf()}
        >
          {sharing ? (
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          ) : (
            <Share2 className="h-4 w-4 shrink-0" />
          )}
          {t("vin_result_share_pdf")}
        </button>
      </div>

      <div className="rounded-[14px] border border-[var(--line)] bg-[var(--soft)] p-3 sm:p-3.5 space-y-2.5">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
          <Link2 className="h-3.5 w-3.5 shrink-0 text-[var(--blue)]" />
          {t("vin_share_link_label")}
        </div>
        <div className="flex gap-2">
          <input
            readOnly
            value={linkLoading ? t("vin_share_preparing") : (shareUrl ?? "")}
            className="h-10 min-w-0 flex-1 rounded-[10px] border border-[var(--line)] bg-white px-3 text-xs font-mono text-[var(--ink)] outline-none focus:border-[var(--blue)]"
            onFocus={(e) => e.target.select()}
          />
          <button
            type="button"
            className={cn(
              shareBtnBase,
              "h-10 shrink-0 rounded-[10px] px-3.5 text-xs bg-[var(--soft-2)] text-[var(--ink)] border border-[var(--line)] hover:bg-[#E3E7F2]",
            )}
            disabled={disabled || linkLoading || !shareUrl || copying}
            onClick={() => void handleCopyLink()}
          >
            {copying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
            <span className="sr-only sm:not-sr-only sm:ml-0.5">{t("vin_share_copy_link")}</span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="m-0 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
          {t("vin_share_social_label")}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={cn(
              shareBtnBase,
              "h-9 gap-1.5 rounded-[10px] border border-[var(--line)] bg-white px-3 text-xs text-[var(--ink-2)] hover:border-[#12A26B]/40 hover:bg-[var(--green-bg)] hover:text-[var(--green-d)]",
            )}
            disabled={disabled || !shareUrl}
            onClick={() => openSocial("whatsapp")}
          >
            <WhatsAppIcon className="h-4 w-4" />
            {t("vin_share_whatsapp")}
          </button>
          <button
            type="button"
            className={cn(
              shareBtnBase,
              "h-9 gap-1.5 rounded-[10px] border border-[var(--line)] bg-white px-3 text-xs text-[var(--ink-2)] hover:border-[var(--blue)]/40 hover:bg-[var(--blue-bg)] hover:text-[var(--blue-d)]",
            )}
            disabled={disabled || !shareUrl}
            onClick={() => openSocial("telegram")}
          >
            <TelegramIcon className="h-4 w-4" />
            {t("vin_share_telegram")}
          </button>
          <button
            type="button"
            className={cn(
              shareBtnBase,
              "h-9 gap-1.5 rounded-[10px] border border-[var(--line)] bg-white px-3 text-xs text-[var(--ink-2)] hover:bg-[var(--soft)]",
            )}
            disabled={disabled || !shareUrl}
            onClick={() => openSocial("email")}
          >
            <Mail className="h-4 w-4" />
            {t("vin_share_email")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Decorative PDF document mock for the share card — uses live report photo + stats when provided. */
export function VinReportPdfPreview({
  vehicleTitle,
  vin,
  preview,
  className,
}: {
  vehicleTitle: string;
  vin: string;
  preview?: VinSharePreviewData;
  className?: string;
}) {
  const { t } = useTranslation();
  const thumbnailUrl = preview?.thumbnailUrl ?? null;
  const odometer = preview?.odometer;
  const accidentCount = preview?.accidentCount;
  const ownerCount = preview?.ownerCount;

  const statCells: { label: string; value: string }[] = [];
  if (odometer != null && odometer > 0) {
    statCells.push({
      label: t("demo_odometer"),
      value: `${odometer.toLocaleString()} km`,
    });
  }
  if (accidentCount != null) {
    statCells.push({
      label: t("mock_label_accidents"),
      value: accidentCount === 0 ? t("demo_none_found") : String(accidentCount),
    });
  }
  {
    const shownOwnerCount = ownerCount != null && ownerCount > 0 ? Math.floor(ownerCount) : 1;
    statCells.push({
      label: t("mock_label_owners"),
      value: shownOwnerCount === 1 ? t("owner_single") : String(shownOwnerCount),
    });
  }

  return (
    <div
      className={cn(
        "relative w-[168px] sm:w-[188px] shrink-0 mx-auto lg:mx-0",
        className,
      )}
      aria-hidden
    >
      <div className="absolute -inset-4 rounded-3xl bg-[var(--blue)]/[0.07] blur-2xl" />
      <div className="relative rotate-[-2.5deg] rounded-xl border border-[var(--line)] bg-white shadow-[var(--shadow)] overflow-hidden">
        <div className="h-1.5 bg-[var(--grad)]" />
        <div className="p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-1">
            <div className="h-2 w-14 rounded-full bg-[var(--soft-2)]" />
            <div className="rounded bg-[var(--blue-bg)] px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-wider text-[var(--blue-d)]">
              PDF
            </div>
          </div>
          <div>
            <p className="m-0 text-[7.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] leading-none">
              {t("print_summary_title")}
            </p>
            <p className="m-0 text-[10.5px] font-bold text-[var(--ink)] leading-tight mt-1 line-clamp-2">{vehicleTitle}</p>
            <p className="m-0 text-[7px] font-mono text-[var(--faint)] mt-0.5 truncate">{vin}</p>
          </div>
          <div className="relative rounded-md aspect-[4/3] border border-[var(--line)] overflow-hidden bg-[var(--soft)]">
            {thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--soft-2)]">
                <div className="h-6 w-10 rounded-sm bg-white border border-[var(--line)]" />
              </div>
            )}
          </div>
          {statCells.length > 0 ? (
            <div className={cn("grid gap-1 pt-0.5", statCells.length >= 2 ? "grid-cols-2" : "grid-cols-1")}>
              {statCells.slice(0, 4).map((cell) => (
                <div
                  key={cell.label}
                  className="rounded-md bg-[var(--soft)] border border-[var(--line)] px-1.5 py-1 min-w-0"
                >
                  <p className="m-0 text-[6px] font-semibold uppercase tracking-wide text-[var(--muted)] truncate leading-none">
                    {cell.label}
                  </p>
                  <p className="m-0 text-[8px] font-bold text-[var(--ink)] tabular-nums truncate mt-0.5 leading-tight">
                    {cell.value}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded-full bg-[var(--soft-2)]" />
              <div className="h-1.5 w-[90%] rounded-full bg-[var(--soft-2)]" />
              <div className="h-1.5 w-[75%] rounded-full bg-[var(--soft)]" />
            </div>
          )}
        </div>
      </div>
      <div className="absolute -right-1.5 -bottom-1.5 h-[90%] w-full rounded-xl border border-[var(--line)] bg-[var(--soft)] -z-10 rotate-[4deg]" />
    </div>
  );
}

export function VinShareReportHighlights({ className }: { className?: string }) {
  const { t } = useTranslation();
  const items = [
    t("print_summary_mileage_history"),
    t("print_summary_findings"),
    t("print_summary_photos"),
  ];

  return (
    <ul className={cn("m-0 p-0 list-none space-y-1.5", className)}>
      {items.map((label) => (
        <li key={label} className="flex items-center gap-2 text-xs text-[var(--muted)]">
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--blue-bg)] text-[var(--blue-d)]">
            <Check className="h-2.5 w-2.5" strokeWidth={3} />
          </span>
          {label}
        </li>
      ))}
    </ul>
  );
}
