import { FileDown } from "lucide-react";
import { useTranslation } from "@/i18n/context";
import {
  VinReportShareActions,
  VinReportPdfPreview,
  VinShareReportHighlights,
  VinReportDataDisclaimer,
  type VinShareActionsProps,
} from "@/components/vin-report-share-actions";
import { cn } from "@/lib/utils";

export function VinReportShareCard(props: VinShareActionsProps) {
  const { t } = useTranslation();
  const { vehicleTitle, vin, preview } = props;

  return (
    <section
      className="print:hidden mt-6 sm:mt-8"
      aria-labelledby="vin-share-section-title"
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[24px] border border-[var(--line)]",
          "bg-[var(--ink)] text-white",
          "shadow-[0_18px_40px_-20px_rgba(11,16,32,.55)]",
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_120%_at_100%_0%,rgba(124,77,255,.35),transparent_55%)]"
        />

        <div className="relative p-5 sm:p-6 lg:p-7">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,200px)_1fr] lg:gap-8 lg:items-start">
            {/* Left — PDF preview mock + included highlights */}
            <div className="flex flex-col items-center lg:items-start gap-4">
              <VinReportPdfPreview vehicleTitle={vehicleTitle} vin={vin} preview={preview} />
              <VinShareReportHighlights className="w-full max-w-[240px] lg:max-w-none text-white/80" />
            </div>

            {/* Right — actions */}
            <div className="min-w-0 space-y-4">
              <div className="space-y-1.5 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-white">
                  <FileDown className="h-3.5 w-3.5" aria-hidden />
                  {t("vin_share_panel_badge")}
                </div>
                <h2
                  id="vin-share-section-title"
                  className="text-lg sm:text-[22px] font-extrabold tracking-[-0.02em] text-white leading-snug pt-1"
                >
                  {t("vin_result_share_title")}
                </h2>
                <p className="text-sm text-[#AEB6CC] leading-relaxed max-w-xl mx-auto lg:mx-0">
                  {t("vin_share_panel_desc")}
                </p>
                <p className="text-xs text-[#8E97AD] truncate pt-0.5 max-w-xl mx-auto lg:mx-0">
                  <span className="font-semibold text-white/90">{vehicleTitle}</span>
                  <span className="mx-1.5 text-white/25">·</span>
                  <span className="font-mono tracking-wide text-[#AEB6CC]">{vin}</span>
                </p>
              </div>

              <VinReportShareActions {...props} disabled={props.disabled} />
            </div>
          </div>
        </div>
      </div>
      <VinReportDataDisclaimer className="mt-4 sm:mt-5" />
    </section>
  );
}
