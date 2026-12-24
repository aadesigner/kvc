import { cn } from "@/lib/utils";
import type { Language } from "@/i18n/context";
import {
  formatMarketCurrency,
  marketValuesAreKrw,
  type MarketPriceRange,
} from "@/lib/market-chart-data";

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

type MarketValueChartProps = {
  marketData: MarketDataSlice | null | undefined;
  auctionHistory?: AuctionSlice[] | null;
  priceRange?: MarketPriceRange | null;
  t: (key: string) => string;
  language: Language;
  vehicleCountry?: string | null;
  krwPerUsd?: number | null;
  className?: string;
  premium?: boolean;
};

function displayCurrency(
  currency: string | null | undefined,
  vehicleCountry: string | null | undefined,
  sample: number,
): string {
  if (marketValuesAreKrw(currency, vehicleCountry, sample)) return "KRW";
  return currency ?? "USD";
}

/** Korea appraisal board: low / estimate / high with auction stamps on one KRW track. */
export function MarketValueChart({
  marketData,
  auctionHistory,
  priceRange,
  t,
  vehicleCountry,
  className,
}: MarketValueChartProps) {
  const estimate =
    marketData?.estimatedValue != null && marketData.estimatedValue > 0
      ? marketData.estimatedValue
      : priceRange?.mid != null && priceRange.mid > 0
        ? priceRange.mid
        : null;
  const auction =
    marketData?.lastAuctionPrice != null && marketData.lastAuctionPrice > 0
      ? marketData.lastAuctionPrice
      : null;
  const history = (auctionHistory ?? [])
    .map((row) => row.finalPrice)
    .filter((value): value is number => value != null && value > 0);
  const low = priceRange?.low != null && priceRange.low > 0 ? priceRange.low : null;
  const high = priceRange?.high != null && priceRange.high > 0 ? priceRange.high : null;

  const marks = [low, high, estimate, auction, ...history].filter((v): v is number => v != null && v > 0);
  if (marks.length === 0) return null;

  const min = Math.min(...marks);
  const max = Math.max(...marks);
  const span = Math.max(max - min, 1);
  const sample = estimate ?? auction ?? max;
  const currency = displayCurrency(priceRange?.currency ?? marketData?.currency, vehicleCountry, sample);
  const markPct = (value: number) => Math.min(100, Math.max(0, ((value - min) / span) * 100));
  const scaleLow = low ?? min;
  const scaleHigh = high ?? max;
  const auctionMarks = [...new Set([auction, ...history].filter((v): v is number => v != null))];

  return (
    <div className={cn("mkt-board print-hide-chart", className)}>
      <div className="mkt-stripe" aria-hidden="true" />
      <div className="mkt-board-top">
        <div>
          <small>{t("kv_rp_mkt_range")}</small>
          <b>{formatMarketCurrency(estimate ?? auction ?? scaleHigh, currency)}</b>
        </div>
        {auction != null ? (
          <span className="mkt-stamp">
            <small>{t("kv_rp_mkt_auction")}</small>
            <b>{formatMarketCurrency(auction, currency)}</b>
          </span>
        ) : null}
      </div>
      <div className="mkt-track" aria-hidden="true">
        <i className="mkt-fill" />
        {estimate != null ? (
          <em className="mkt-est" style={{ left: `${markPct(estimate)}%` }}>
            <span>{t("kv_rp_mkt_est")}</span>
          </em>
        ) : null}
        {auctionMarks.map((value, i) => (
          <span
            key={`${value}-${i}`}
            className="mkt-auc"
            style={{ left: `${markPct(value)}%` }}
            title={formatMarketCurrency(value, currency)}
          />
        ))}
      </div>
      <div className="mkt-scale">
        <span>
          <small>{t("market_price_low")}</small>
          <b>{formatMarketCurrency(scaleLow, currency)}</b>
        </span>
        <span>
          <small>{t("market_price_high")}</small>
          <b>{formatMarketCurrency(scaleHigh, currency)}</b>
        </span>
      </div>
    </div>
  );
}
