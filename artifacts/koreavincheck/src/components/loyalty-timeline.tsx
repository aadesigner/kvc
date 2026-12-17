import type { ReactNode } from "react";
import { Link } from "wouter";
import type { LoyaltySnapshot } from "@workspace/api-client-react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, ChevronRight, Infinity, Sparkles, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/i18n/context";
import { loyaltyLevelCode, useLoyaltyLevelLabel } from "@/components/loyalty-level-badge";
import { dashboardPath } from "@/lib/dashboard-nav";
import { useLightMotion } from "@/hooks/use-light-motion";

/** Purchases needed to reach the floor price (third price). */
const PURCHASES_TO_MAX = 2;

type FmtPrice = (n: number) => ReactNode;

/** Inject a priced React node into an i18n template that contains `{token}`. */
function withPriceToken(template: string, token: string, priceNode: ReactNode): ReactNode {
  const parts = template.split(token);
  if (parts.length === 1) return template;
  return (
    <>
      {parts[0]}
      <bdi dir="ltr">{priceNode}</bdi>
      {parts.slice(1).join(token)}
    </>
  );
}

/** Compact one-row strip for the reports dashboard — links to the loyalty page. */
export function LoyaltyCompactStrip({
  loyalty,
  fmtPrice,
  fmtDiscount,
  language,
  className,
}: {
  loyalty: LoyaltySnapshot;
  fmtPrice: FmtPrice;
  /** Whole-euro discounts without `.00` (falls back to fmtPrice). */
  fmtDiscount?: FmtPrice;
  language: string;
  className?: string;
}) {
  const { t } = useTranslation();
  const label = useLoyaltyLevelLabel(loyalty.level);
  const savings = Math.max(0, loyalty.catalogSalePrice - loyalty.nextPrice);
  const isFirstReport = loyalty.progress <= 0;
  const formatDiscount = fmtDiscount ?? fmtPrice;
  const atMax = loyalty.level >= PURCHASES_TO_MAX || loyalty.atFloor;

  return (
    <Link
      href={dashboardPath(language, "loyalty")}
      className={cn("kvl-strip", atMax && "is-max", className)}
    >
      <span className="kvl-lvl" title={label}>
        {loyaltyLevelCode(loyalty.level)}
        <i aria-hidden>
          {Array.from({ length: PURCHASES_TO_MAX + 1 }, (_, i) => (
            <b key={i} className={i <= Math.min(PURCHASES_TO_MAX, Math.max(0, loyalty.level)) ? "on" : undefined} />
          ))}
        </i>
      </span>
      <span className="kvl-strip-t">
        <b>
          {withPriceToken(
            t(isFirstReport ? "loyalty_first_report" : "loyalty_next_report"),
            "{price}",
            fmtPrice(loyalty.nextPrice),
          )}
        </b>
        <small>
          {loyalty.atFloor
            ? t("loyalty_floor_locked")
            : savings > 0.009
              ? withPriceToken(t("loyalty_saving_vs_start"), "{amount}", formatDiscount(savings))
              : t("loyalty_subtitle")}
        </small>
      </span>
      <span className="kvl-strip-go">
        <span>{t("loyalty_strip_cta")}</span>
        <ChevronRight className="h-4 w-4" />
      </span>
    </Link>
  );
}

function PathNode({
  level,
  price,
  prevPrice,
  status,
  fmtPrice,
  fmtDiscount,
  currentLabel,
  reduceMotion,
  index,
}: {
  level: number;
  price: number;
  prevPrice: number | null;
  status: "done" | "current" | "upcoming";
  fmtPrice: FmtPrice;
  fmtDiscount: FmtPrice;
  currentLabel: string;
  reduceMotion: boolean;
  index: number;
}) {
  const fullLabel = useLoyaltyLevelLabel(level);
  const code = loyaltyLevelCode(level);
  const drop = prevPrice != null ? Math.max(0, prevPrice - price) : 0;

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reduceMotion ? 0 : 0.06 * index, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={cn("kvl-node", status === "done" && "is-done", status === "current" && "is-now")}
      aria-current={status === "current" ? "step" : undefined}
    >
      <span className="kvl-dot" aria-label={fullLabel}>
        {status === "done" ? <Check className="h-4 w-4" strokeWidth={3} /> : code}
      </span>
      <b className="kvl-node-p">{fmtPrice(price)}</b>
      <span className="kvl-node-l">{fullLabel}</span>
      {drop > 0.009 ? <em className="kvl-drop">−{fmtDiscount(drop)}</em> : <em className="kvl-drop kvl-drop-ghost" aria-hidden />}
      {status === "current" ? <i className="kvl-here">{currentLabel}</i> : <i className="kvl-here kvl-drop-ghost" aria-hidden />}
    </motion.li>
  );
}

/** Full-width horizontal price path (3 levels). */
function LoyaltyPath({
  timeline,
  progress,
  fmtPrice,
  fmtDiscount,
  reduceMotion,
}: {
  timeline: LoyaltySnapshot["timeline"];
  progress: number;
  fmtPrice: FmtPrice;
  fmtDiscount: FmtPrice;
  reduceMotion: boolean;
}) {
  const { t } = useTranslation();
  const have = Math.min(Math.max(0, progress), PURCHASES_TO_MAX);
  const fillPct = (have / PURCHASES_TO_MAX) * 100;

  return (
    <div className="kvl-path">
      <div className="kvl-track" aria-hidden>
        <motion.i
          initial={reduceMotion ? false : { width: 0 }}
          animate={{ width: `${fillPct}%` }}
          transition={{ duration: reduceMotion ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <ol className="kvl-nodes">
        {timeline.map((step, index) => (
          <PathNode
            key={step.level}
            level={step.level}
            price={step.price}
            prevPrice={index > 0 ? timeline[index - 1].price : null}
            status={step.status}
            fmtPrice={fmtPrice}
            fmtDiscount={fmtDiscount}
            currentLabel={t("loyalty_you_are_here")}
            reduceMotion={reduceMotion}
            index={index}
          />
        ))}
      </ol>
    </div>
  );
}

/** Full loyalty explanation page content. */
export function LoyaltyPageContent({
  loyalty,
  fmtPrice,
  fmtDiscount,
  fmtTimeline,
  language,
}: {
  loyalty: LoyaltySnapshot;
  fmtPrice: FmtPrice;
  fmtDiscount?: FmtPrice;
  /** Step prices on the path. */
  fmtTimeline?: FmtPrice;
  language: string;
}) {
  const { t } = useTranslation();
  const light = useLightMotion();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(light || prefersReduced);
  const levelLabel = useLoyaltyLevelLabel(loyalty.level);
  const savings = Math.max(0, loyalty.catalogSalePrice - loyalty.nextPrice);
  const floorPrice = loyalty.timeline[loyalty.timeline.length - 1]?.price ?? loyalty.nextPrice;
  const have = Math.min(loyalty.progress, PURCHASES_TO_MAX);
  const isFirstReport = loyalty.progress <= 0;
  const formatDiscount = fmtDiscount ?? fmtPrice;
  const formatTimeline = fmtTimeline ?? fmtPrice;
  const atMax = loyalty.level >= PURCHASES_TO_MAX || loyalty.atFloor;

  const fadeUp = (delay: number) =>
    reduceMotion
      ? undefined
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
        };

  const steps = [
    { icon: Sparkles, title: t("loyalty_how_1_title"), body: t("loyalty_how_1_body") },
    { icon: TrendingDown, title: t("loyalty_how_2_title"), body: t("loyalty_how_2_body") },
    {
      icon: Infinity,
      title: t("loyalty_how_3_title"),
      body: withPriceToken(t("loyalty_how_3_body"), "{floor}", fmtPrice(floorPrice)),
    },
  ];

  return (
    <div className="kvl">
      <motion.section {...fadeUp(0)} className={cn("kvl-hero", atMax && "is-max")}>
        <span className="kvl-hero-glow" aria-hidden />
        <div className="kvl-hero-top">
          <span className="kvl-pill">
            <i />
            {levelLabel}
          </span>
          {loyalty.atFloor ? (
            <span className="kvl-hero-note">{t("loyalty_floor_locked")}</span>
          ) : (
            <span className="kvl-hero-note mono">
              {t("loyalty_overall_progress")
                .replace("{have}", String(have))
                .replace("{need}", String(PURCHASES_TO_MAX))}
            </span>
          )}
        </div>
        <p className="kvl-hero-k">{t(isFirstReport ? "loyalty_first_label" : "loyalty_next_label")}</p>
        <div className="kvl-hero-price">
          <b>{fmtPrice(loyalty.nextPrice)}</b>
          <span>{t("per_report")}</span>
          {savings > 0.009 && <s className="kvl-hero-was">{fmtPrice(loyalty.catalogSalePrice)}</s>}
        </div>
        {savings > 0.009 && (
          <p className="kvl-hero-save">
            {withPriceToken(t("loyalty_saving_vs_start"), "{amount}", formatDiscount(savings))}
          </p>
        )}
        <div className="kvl-segs" aria-hidden>
          {Array.from({ length: PURCHASES_TO_MAX + 1 }, (_, i) => (
            <span key={i} className={i <= Math.min(PURCHASES_TO_MAX, Math.max(0, loyalty.level)) ? "on" : undefined}>
              <i />
              <em>{loyaltyLevelCode(i)}</em>
            </span>
          ))}
        </div>
      </motion.section>

      <motion.section {...fadeUp(0.08)} className="kvl-sec">
        <div className="kvl-sh">
          <h2>{t("loyalty_path_title")}</h2>
          <p>{t("loyalty_path_subtitle")}</p>
        </div>
        <LoyaltyPath
          timeline={loyalty.timeline}
          progress={loyalty.progress}
          fmtPrice={formatTimeline}
          fmtDiscount={formatDiscount}
          reduceMotion={reduceMotion}
        />
      </motion.section>

      <motion.section {...fadeUp(0.14)} className="kvl-sec">
        <div className="kvl-sh">
          <h2>{t("loyalty_how_title")}</h2>
        </div>
        <ol className="kvl-how">
          {steps.map(({ icon: Icon, title, body }, i) => (
            <motion.li
              key={i}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduceMotion ? 0 : 0.18 + i * 0.06, duration: 0.35 }}
            >
              <span className="kvl-how-i">
                <Icon className="h-5 w-5" strokeWidth={2} />
              </span>
              <small className="mono">{String(i + 1).padStart(2, "0")}</small>
              <b>{title}</b>
              <p>{body}</p>
            </motion.li>
          ))}
        </ol>
      </motion.section>

      <motion.aside {...fadeUp(0.2)} className="kvl-forever">
        <span className="kvl-how-i">
          <Infinity className="h-5 w-5" />
        </span>
        <div>
          <b>{t("loyalty_forever_title")}</b>
          <p>{t("loyalty_forever_body")}</p>
        </div>
      </motion.aside>

      <motion.div {...fadeUp(0.24)} className="kvl-cta">
        <Link href={`/${language}`} className="btn btn-dark">
          {t("loyalty_cta_check")}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
        <Link href={`/${language}/pricing`} className="btn btn-soft">
          {t("loyalty_cta_pricing")}
        </Link>
      </motion.div>
    </div>
  );
}

/** @deprecated Prefer LoyaltyCompactStrip on reports; kept for any leftover imports. */
export function LoyaltyTimelineCard({
  loyalty,
  fmtPrice,
  className,
}: {
  loyalty: LoyaltySnapshot;
  fmtPrice: FmtPrice;
  className?: string;
}) {
  const { language } = useTranslation();
  return <LoyaltyCompactStrip loyalty={loyalty} fmtPrice={fmtPrice} language={language} className={className} />;
}
