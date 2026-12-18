import { VinReportSection, VinReportSectionHeader } from "@/components/vin-report-section";
import { KvdCheckList, KvdPassPill } from "@/components/kvd/report-chrome";

type Props = {
  /** True when taxi and/or rental commercial use was recorded. */
  isTaxi: boolean;
  t: (key: string) => string;
  variant?: "report" | "public";
  className?: string;
};

/** Taxi & rental — sample `.chk-list` + pill, not kmcheck colored cards. */
export function TaxiUseSection({
  isTaxi,
  t,
  variant = "report",
  className,
}: Props) {
  return (
    <VinReportSection accent={isTaxi ? "amber" : "emerald"} className={className}>
      <VinReportSectionHeader
        title={t("report_taxi")}
        variant={variant === "public" ? "public" : "report"}
        trailing={
          <KvdPassPill
            ok={!isTaxi}
            labelOk={t("all_clear")}
            labelFail={t("issue_found")}
          />
        }
      />
      <KvdCheckList
        rows={[
          {
            key: "taxi",
            label: t("report_taxi"),
            ok: !isTaxi,
            okLabel: t("report_not_taxi"),
            failLabel: t("taxi_flagged"),
          },
        ]}
      />
    </VinReportSection>
  );
}
