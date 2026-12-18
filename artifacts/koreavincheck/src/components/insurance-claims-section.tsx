import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { sortHistoryNewestFirst } from "@/lib/history-sort";
import { sliceForHistoryPreview } from "@/lib/history-section-limit";
import { HistoryShowAllButton } from "@/components/history-show-all-button";
import { KoreanWonAmount } from "@/components/korean-won-amount";
import {
  formatAmountPlain,
  hasVisibleCostBreakdownAmount,
  hasVisibleMoneyAmount,
  resolveAmountDisplayCurrency,
} from "@/lib/korean-currency";
import {
  type InsuranceClaimEntry,
  translateInsuranceClaimType,
  translateInsuranceClaimDescription,
  stripInsuranceCostBreakdownFromDescription,
  formatInsuranceClaimsCount,
  localizeInsuranceClaimDate,
} from "@/lib/insurance-claims";
import type { Language } from "@/i18n/context";
import { VinReportSection, VinReportSectionHeader } from "@/components/vin-report-section";
import { ReportReveal } from "@/components/report-reveal";
import { cn } from "@/lib/utils";

type Props = {
  claims: InsuranceClaimEntry[];
  country?: string | null;
  vehicleYear?: number | null;
  krwPerUsd?: number | null;
  t: (key: string) => string;
  language: Language;
  variant?: "report" | "public";
  className?: string;
  delay?: number;
};

function ClaimAmount({
  amount,
  currencyCode,
  krwPerUsd,
}: {
  amount: number;
  currencyCode: ReturnType<typeof resolveAmountDisplayCurrency>;
  krwPerUsd?: number | null;
}) {
  if (currencyCode === "KRW") {
    return <KoreanWonAmount krw={amount} krwPerUsd={krwPerUsd} />;
  }
  return <span className="font-bold">{formatAmountPlain(amount, currencyCode)}</span>;
}

function ClaimRow({
  claim,
  country,
  vehicleYear,
  krwPerUsd,
  t,
  language,
  hasKoreanInsuranceClaims,
}: {
  claim: InsuranceClaimEntry;
  country?: string | null;
  vehicleYear?: number | null;
  krwPerUsd?: number | null;
  t: Props["t"];
  language: Language;
  hasKoreanInsuranceClaims: boolean;
}) {
  const [open, setOpen] = useState(false);
  const typeLabel = translateInsuranceClaimType(t, claim.type);
  const displayDate = localizeInsuranceClaimDate(claim.date, language, vehicleYear, country);
  const currencyCode = resolveAmountDisplayCurrency({
    currency: claim.currency,
    vehicleCountry: country,
    hasKoreanInsuranceClaims,
  });
  const moneyOpts = { currency: currencyCode, krwPerUsd };
  const visibleLoss = hasVisibleMoneyAmount(claim.lossAmount, moneyOpts) ? Number(claim.lossAmount) : null;
  const visiblePart = hasVisibleCostBreakdownAmount(claim.partCost, moneyOpts) ? Number(claim.partCost) : null;
  const visibleLabor = hasVisibleCostBreakdownAmount(claim.laborCost, moneyOpts) ? Number(claim.laborCost) : null;
  const visiblePaint = hasVisibleCostBreakdownAmount(claim.paintingCost, moneyOpts) ? Number(claim.paintingCost) : null;
  const hasBreakdown = visiblePart != null || visibleLabor != null || visiblePaint != null;
  const descriptionForUi = stripInsuranceCostBreakdownFromDescription(claim.description, {
    stripBreakdown: hasBreakdown,
    stripLossNarrative: visibleLoss != null,
    stripComponentList: true,
  });
  const displayDescription = descriptionForUi
    ? translateInsuranceClaimDescription(t, descriptionForUi)
    : null;
  const canExpand = hasBreakdown || !!displayDescription;

  const body = (
    <>
      <div className="ev-row">
        <div className="ev-main">
          {displayDate ? <div className="when">{displayDate}</div> : null}
          {typeLabel ? <div className="what">{typeLabel}</div> : null}
          {displayDescription && !open ? (
            <p className="ev-sub line-clamp-2">{displayDescription}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {visibleLoss != null ? (
            <span className="amt">
              <ClaimAmount amount={visibleLoss} currencyCode={currencyCode} krwPerUsd={krwPerUsd} />
            </span>
          ) : null}
          {canExpand ? (
            <span className="ev-toggle" aria-hidden>
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
            </span>
          ) : null}
        </div>
      </div>
      {canExpand && open ? (
        <div className="ev-detail">
          {hasBreakdown ? (
            <dl className="ev-dl">
              {visiblePart != null ? (
                <div>
                  <dt>{t("insurance_claim_part_cost")}</dt>
                  <dd>
                    <ClaimAmount amount={visiblePart} currencyCode={currencyCode} krwPerUsd={krwPerUsd} />
                  </dd>
                </div>
              ) : null}
              {visibleLabor != null ? (
                <div>
                  <dt>{t("insurance_claim_labor_cost")}</dt>
                  <dd>
                    <ClaimAmount amount={visibleLabor} currencyCode={currencyCode} krwPerUsd={krwPerUsd} />
                  </dd>
                </div>
              ) : null}
              {visiblePaint != null ? (
                <div>
                  <dt>{t("insurance_claim_painting_cost")}</dt>
                  <dd>
                    <ClaimAmount amount={visiblePaint} currencyCode={currencyCode} krwPerUsd={krwPerUsd} />
                  </dd>
                </div>
              ) : null}
            </dl>
          ) : null}
          {displayDescription ? (
            <p className={cn("ev-sub", hasBreakdown && "mt-2.5")}>{displayDescription}</p>
          ) : null}
        </div>
      ) : null}
    </>
  );

  if (canExpand) {
    return (
      <button
        type="button"
        className={cn("ev amber", open && "ev-open")}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {body}
      </button>
    );
  }

  return <div className="ev amber">{body}</div>;
}

function ClaimsList({
  claims,
  country,
  vehicleYear,
  krwPerUsd,
  t,
  language,
}: {
  claims: InsuranceClaimEntry[];
  country?: string | null;
  vehicleYear?: number | null;
  krwPerUsd?: number | null;
  t: Props["t"];
  language: Language;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = sliceForHistoryPreview(claims, expanded);
  const hasKoreanInsuranceClaims = claims.length > 0;

  return (
    <>
      <div className="road road-tight">
        {visible.map((claim, i) => (
          <ClaimRow
            key={`${claim.date}-${claim.type}-${i}`}
            claim={claim}
            country={country}
            vehicleYear={vehicleYear}
            krwPerUsd={krwPerUsd}
            t={t}
            language={language}
            hasKoreanInsuranceClaims={hasKoreanInsuranceClaims}
          />
        ))}
      </div>
      <HistoryShowAllButton
        total={claims.length}
        expanded={expanded}
        onToggle={() => setExpanded((v) => !v)}
        t={t}
      />
    </>
  );
}

export function InsuranceClaimsSection({
  claims,
  country,
  vehicleYear,
  krwPerUsd,
  t,
  language,
  variant = "report",
  className,
  delay = 0.1,
}: Props) {
  if (!claims.length) return null;

  const sortedClaims = sortHistoryNewestFirst(claims);
  const note = t("report_insurance_claims_note");

  if (variant === "public") {
    return (
      <ReportReveal delay={delay} y={12} className={className}>
        <VinReportSection accent="sky">
          <VinReportSectionHeader
            variant="public"
            accent="sky"
            title={t("report_insurance_claims")}
            trailing={
              <span className="pill warn tabular-nums">
                {formatInsuranceClaimsCount(t, sortedClaims.length)}
              </span>
            }
          />
          <div className="space-y-3">
            <p className="m-0 text-[13px] text-[var(--muted)] leading-snug">{note}</p>
            <ClaimsList claims={sortedClaims} country={country} vehicleYear={vehicleYear} krwPerUsd={krwPerUsd} t={t} language={language} />
          </div>
        </VinReportSection>
      </ReportReveal>
    );
  }

  return (
    <ReportReveal delay={delay} y={16} inView className={className}>
      <VinReportSection accent="sky">
        <VinReportSectionHeader
          accent="sky"
          title={t("report_insurance_claims")}
          subtitle={note}
          trailing={
            <span className="pill warn tabular-nums">
              {formatInsuranceClaimsCount(t, sortedClaims.length)}
            </span>
          }
        />
        <ClaimsList claims={sortedClaims} country={country} vehicleYear={vehicleYear} krwPerUsd={krwPerUsd} t={t} language={language} />
      </VinReportSection>
    </ReportReveal>
  );
}
