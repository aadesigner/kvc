import { TrendingUp } from "lucide-react";
import { useMemo } from "react";
import type { Language } from "@/i18n/context";
import { ReportReveal } from "@/components/report-reveal";
import { VinReportSection, VinReportSectionHeader } from "@/components/vin-report-section";
import { LazyMarketValueChart as MarketValueChart } from "@/components/lazy-market-value-chart";
import { KoreanWonAmount } from "@/components/korean-won-amount";
import { formatAmountPlain, resolveAmountDisplayCurrency } from "@/lib/korean-currency";
import {
  buildMarketChartPoints,
  extractMarketPriceRangeFromExtras,
  formatMarketAuctionDate,
  marketValuesAreKrw,
  type MarketPriceRange,
} from "@/lib/market-chart-data";
import { cn } from "@/lib/utils";

type MarketDataSlice = {
  estimatedValue?: number | null;
  currency?: string | null;
  lastAuctionPrice?: number | null;
  lastAuctionDate?: string | null;
};

type AuctionSlice = {
  date?: string | null;
  finalPrice?: number | null;
};

type ExtraSlice = {
  key?: string | null;
  label?: string | null;
  value?: string | null;
};

type Props = {
  marketData: MarketDataSlice;
  auctionHistory?: AuctionSlice[] | null;
  /** Used to surface Korea insurance low/high into this section. */
  vehicleExtras?: ExtraSlice[] | null;
  t: (key: string) => string;
  language: Language;
  vehicleCountry?: string | null;
  vehicleYear?: number | null;
  krwPerUsd?: number | null;
  /** Public page uses report_* i18n keys; paid report uses shorter keys. */
  variant?: "public" | "report";
  /** ReportReveal timing — public uses delay; report often uses inView. */
  reveal?: { delay?: number; inView?: boolean };
  className?: string;
};

function MoneyValue({
  amount,
  currency,
  vehicleCountry,
  krwPerUsd,
  className,
}: {
  amount: number;
  currency?: string | null;
  vehicleCountry?: string | null;
  krwPerUsd?: number | null;
  className?: string;
}) {
  if (marketValuesAreKrw(currency, vehicleCountry, amount)) {
    return (
      <KoreanWonAmount
        krw={amount}
        krwPerUsd={krwPerUsd}
        className={cn("tabular-nums tracking-tight text-sm font-semibold", className)}
      />
    );
  }
  return (
    <span className={cn("tabular-nums tracking-tight text-sm font-semibold text-foreground", className)}>
      {formatAmountPlain(
        amount,
        resolveAmountDisplayCurrency({ currency, vehicleCountry }),
      )}
    </span>
  );
}

export function VinMarketDataSection({
  marketData,
  auctionHistory,
  vehicleExtras,
  t,
  language,
  vehicleCountry,
  vehicleYear,
  krwPerUsd,
  variant = "report",
  reveal,
  className,
}: Props) {
  const isPublic = variant === "public";
  const title = t(isPublic ? "report_market_data" : "market_data");
  const estLabel = t(isPublic ? "report_estimated_value" : "estimated_value");
  const auctionLabel = t(isPublic ? "report_last_auction" : "last_auction_price");
  const dateLabel = t(isPublic ? "report_auction_date" : "last_auction_date");
  const lowLabel = t("market_price_low");
  const highLabel = t("market_price_high");

  const priceRange = useMemo(
    () => extractMarketPriceRangeFromExtras(vehicleExtras),
    [vehicleExtras],
  );

  const currency = priceRange?.currency ?? marketData.currency;
  const estimated =
    marketData.estimatedValue != null && marketData.estimatedValue > 0
      ? marketData.estimatedValue
      : priceRange?.mid != null && priceRange.mid > 0
        ? priceRange.mid
        : null;

  const hasEstimate = estimated != null && estimated > 0;
  const hasAuction = marketData.lastAuctionPrice != null && marketData.lastAuctionPrice > 0;
  const hasRange = !!(priceRange && priceRange.low > 0 && priceRange.high >= priceRange.low);
  const auctionDate = marketData.lastAuctionDate
    ? formatMarketAuctionDate(marketData.lastAuctionDate, language, vehicleYear, vehicleCountry)
    : null;

  const hasStats = hasEstimate || hasAuction || !!auctionDate || hasRange;

  const hasChart = useMemo(
    () =>
      buildMarketChartPoints(
        marketData,
        auctionHistory,
        t,
        language,
        vehicleCountry,
        krwPerUsd,
        priceRange,
      ).length > 0,
    [marketData, auctionHistory, t, language, vehicleCountry, krwPerUsd, priceRange],
  );

  const stats = hasStats ? (
    <div className={cn("kfacts mkt-facts", hasChart && "mkt-facts-after")}>
      {hasRange ? (
        <div>
          <small>{lowLabel}</small>
          <b>
            <MoneyValue
              amount={priceRange!.low}
              currency={currency}
              vehicleCountry={vehicleCountry}
              krwPerUsd={krwPerUsd}
            />
          </b>
        </div>
      ) : null}
      {hasEstimate ? (
        <div>
          <small>{estLabel}</small>
          <b>
            <MoneyValue
              amount={estimated!}
              currency={currency}
              vehicleCountry={vehicleCountry}
              krwPerUsd={krwPerUsd}
            />
          </b>
        </div>
      ) : null}
      {hasRange ? (
        <div>
          <small>{highLabel}</small>
          <b>
            <MoneyValue
              amount={priceRange!.high}
              currency={currency}
              vehicleCountry={vehicleCountry}
              krwPerUsd={krwPerUsd}
            />
          </b>
        </div>
      ) : null}
      {hasAuction ? (
        <div>
          <small>{auctionLabel}</small>
          <b>
            <MoneyValue
              amount={marketData.lastAuctionPrice!}
              currency={marketData.currency}
              vehicleCountry={vehicleCountry}
              krwPerUsd={krwPerUsd}
            />
          </b>
        </div>
      ) : null}
      {auctionDate ? (
        <div>
          <small>{dateLabel}</small>
          <b>{auctionDate}</b>
        </div>
      ) : null}
    </div>
  ) : null;

  const body = (
    <VinReportSection accent="emerald" className={className}>
      <VinReportSectionHeader
        variant={isPublic ? "public" : "report"}
        icon={TrendingUp}
        accent="emerald"
        title={title}
      />

      <div className="py-2">
        {hasChart ? (
          <MarketValueChart
            marketData={marketData}
            auctionHistory={auctionHistory}
            priceRange={priceRange}
            t={t}
            language={language}
            vehicleCountry={vehicleCountry}
            krwPerUsd={krwPerUsd}
            className="mb-0"
            premium
          />
        ) : null}
        {stats}
      </div>
    </VinReportSection>
  );

  return (
    <ReportReveal
      delay={reveal?.delay}
      inView={reveal?.inView}
      y={reveal?.inView ? 16 : 12}
    >
      {body}
    </ReportReveal>
  );
}

/** True when market section should render from estimate/auction and/or Korea price range extras. */
export function shouldShowMarketDataSection(
  marketData: MarketDataSlice | null | undefined,
  vehicleExtras?: ExtraSlice[] | null,
): boolean {
  if (marketData?.estimatedValue != null && marketData.estimatedValue > 0) return true;
  if (marketData?.lastAuctionPrice != null && marketData.lastAuctionPrice > 0) return true;
  if (marketData?.lastAuctionDate) return true;
  return extractMarketPriceRangeFromExtras(vehicleExtras) != null;
}

export type { MarketPriceRange };
