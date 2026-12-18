import { FileDown } from "lucide-react";
import { useTranslation } from "@/i18n/context";
import {
  VinReportShareActions,
  VinReportPdfPreview,
  VinShareReportHighlights,
  VinReportDataDisclaimer,
  type VinShareActionsProps,
} from "@/components/vin-report-share-actions";

export function VinReportShareCard(props: VinShareActionsProps) {
  const { t } = useTranslation();
  const { vehicleTitle, vin, preview } = props;

  return (
    <section
      className="print:hidden mt-6 sm:mt-8"
      aria-labelledby="vin-share-section-title"
    >
      <div className="rounded-[24px] border border-[var(--line)] bg-white shadow-[var(--shadow)] overflow-hidden">
        <div className="p-5 sm:p-6 lg:p-7">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,200px)_1fr] lg:gap-8 lg:items-start">
            <div className="flex flex-col items-center lg:items-start gap-4">
              <VinReportPdfPreview vehicleTitle={vehicleTitle} vin={vin} preview={preview} />
              <VinShareReportHighlights className="w-full max-w-[240px] lg:max-w-none text-[var(--muted)]" />
            </div>

            <div className="min-w-0 space-y-4">
              <div className="space-y-1.5 text-center lg:text-left">
                <span className="pill info inline-flex items-center gap-1.5 !normal-case !tracking-normal">
                  <FileDown className="h-3.5 w-3.5" aria-hidden />
                  {t("vin_share_panel_badge")}
                </span>
                <h2
                  id="vin-share-section-title"
                  className="m-0 pt-1 text-lg sm:text-[22px] font-extrabold tracking-[-0.02em] text-[var(--ink)] leading-snug"
                >
                  {t("vin_result_share_title")}
                </h2>
                <p className="m-0 text-sm text-[var(--muted)] leading-relaxed max-w-xl mx-auto lg:mx-0">
                  {t("vin_share_panel_desc")}
                </p>
                <p className="m-0 text-xs text-[var(--faint)] truncate pt-0.5 max-w-xl mx-auto lg:mx-0">
                  <span className="font-semibold text-[var(--ink-2)]">{vehicleTitle}</span>
                  <span className="mx-1.5 text-[var(--line)]">·</span>
                  <span className="font-mono tracking-wide">{vin}</span>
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
