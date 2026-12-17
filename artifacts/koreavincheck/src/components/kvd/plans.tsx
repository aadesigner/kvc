import { useMemo } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "@/i18n/context";
import { useAuth } from "@/lib/auth-context";
import { useDisplayPrice } from "@/hooks/use-display-price";
import { DEFAULT_PRICING } from "@/lib/pricing-defaults";
import { CREDIT_PACKS, type CreditPackId } from "@/lib/creditPacks";
import { AUTH_RETURN_PATH_KEY } from "@/lib/checkout-vin-flow";
import { KvdIcon } from "@/components/kvd/sprite";
import { cn } from "@/lib/utils";

type PlanId = "1" | "3" | "5";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

/**
 * Plan picker + summary card from the design reference.
 * Prices come from the live catalog (single report, loyalty-aware) and CREDIT_PACKS.
 *  - 1 report: the VIN goes first, so the button takes the visitor to the page's VIN field (existing flow).
 *  - packs: same hand-off as the pricing page (sign-up if signed out, then credits checkout).
 */
export function KvdPlans({ vinFormSelector = ".kvd [data-vin-form]" }: { vinFormSelector?: string }) {
  const { t, language } = useTranslation();
  const { isSignedIn } = useAuth();
  const [, setLocation] = useLocation();
  const { displayPrice, basePrice, catalogSalePrice, isDiscount, fmtPrice } = useDisplayPrice();

  const single = displayPrice ?? (isDiscount ? DEFAULT_PRICING.discountPrice : DEFAULT_PRICING.basePrice);

  const plans = useMemo(() => {
    // Every plan is compared with the list price ($24.99), so a pack shows its TOTAL discount, not just
    // the extra saving over the $13.99 sale price. Falls back to the sale price if no list price is known.
    const listWas = isDiscount && basePrice != null && basePrice > single + 0.005 ? basePrice : null;
    const unit = basePrice != null && basePrice > (catalogSalePrice ?? single) ? basePrice : (catalogSalePrice ?? single);
    const pack = (total: number, per: number, count: number) => {
      const cheaper = per < unit - 0.005;
      return {
        total,
        per,
        count,
        was: cheaper ? unit : null,
        wasTotal: cheaper ? Math.round(unit * count * 100) / 100 : null,
      };
    };
    return [
      { id: "1" as const, total: single, per: single, count: 1, was: listWas, wasTotal: listWas },
      { id: "3" as const, ...pack(CREDIT_PACKS.pack3.totalPrice, CREDIT_PACKS.pack3.unitPrice, 3) },
      { id: "5" as const, ...pack(CREDIT_PACKS.pack5.totalPrice, CREDIT_PACKS.pack5.unitPrice, 5) },
    ];
  }, [single, basePrice, catalogSalePrice, isDiscount]);
  const pctOff = (p: { per: number; was: number | null }) =>
    p.was && p.was > 0 ? Math.round((1 - p.per / p.was) * 100) : 0;

  const onContinue = (e: React.MouseEvent, plan: PlanId) => {
    e.preventDefault();
    if (plan === "1") {
      const target = document.querySelector<HTMLElement>(vinFormSelector);
      if (!target) {
        setLocation(`/${language}#vin`);
        return;
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      window.setTimeout(() => target.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }), 500);
      return;
    }
    const packId: CreditPackId = plan === "3" ? "pack3" : "pack5";
    const path = `/${language}/credits/checkout?pack=${packId}`;
    if (!isSignedIn) {
      sessionStorage.setItem(AUTH_RETURN_PATH_KEY, path);
      setLocation(`/${language}/sign-up`);
      return;
    }
    setLocation(path);
  };

  const label = (id: PlanId) => t(`kv_plan${id}_n`);

  return (
    <div className="price-cards">
      <div className="pcards" role="list" aria-label={t("kv_plan_legend")}>
        {plans.map((p, i) => {
          const featured = p.id === "3";
          const off = pctOff(p);
          const href = p.id === "1" ? `/${language}#vin` : `/${language}/credits/checkout?pack=${p.id === "3" ? "pack3" : "pack5"}`;
          return (
            <article
              key={p.id}
              role="listitem"
              className={cn("pcard reveal", featured && "featured")}
              style={{ ["--d" as string]: `${i * 0.08}s` }}
              aria-labelledby={`pc-${p.id}-n`}
            >
              {featured ? <span className="pc-badge">{t("kv_plan_badge")}</span> : null}
              <h3 className="pc-name" id={`pc-${p.id}-n`}>{label(p.id)}</h3>
              <div className="pc-price">
                <b>{fmtPrice(p.per)}</b>
                <span className="pc-meta">
                  {p.was ? <s className="pc-was">{fmtPrice(p.was)}</s> : null}
                  <span>{t("kv_per_report")}</span>
                </span>
              </div>
              <div className="pc-tags">
                {off > 0 ? <em className="pc-off">{t("kv_plan_save").replace("{pct}", String(off))}</em> : null}
                {p.count > 1 ? <span className="pc-total">{t("kv_plan_total").replace("{amount}", fmtPrice(p.total))}</span> : null}
              </div>
              <ul className="pc-list">
                {[1, 2, 3].map((n) => (
                  <li key={n}><KvdIcon name="check" size={18} />{t(`kv_pc_f${n}`)}</li>
                ))}
              </ul>
              <a className={cn("btn btn-lg btn-block btn-shine pc-btn", featured && "pc-btn-main")} href={href} onClick={(e) => onContinue(e, p.id)}>
                {t("kv_select")} <KvdIcon name="arrow" size={18} />
              </a>
            </article>
          );
        })}
      </div>
      <div className="pc-pay reveal" role="list" aria-label={t("kv_paylogos")}>
        <span role="listitem"><img src={`${basePath}/payments/visa6.png`} alt="Visa" height={28} loading="lazy" /></span>
        <span role="listitem"><img src={`${basePath}/payments/mastercard666.png`} alt="Mastercard" height={28} loading="lazy" /></span>
        <span role="listitem"><img src={`${basePath}/payments/paypal6.png`} alt="PayPal" height={28} loading="lazy" /></span>
        <span role="listitem" className="pc-w pc-apay" aria-label="Apple Pay">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
          </svg>
          <b>Pay</b>
        </span>
        <span role="listitem" className="pc-w pc-gpay" aria-label="Google Pay">
          <svg viewBox="0 0 61 25" width="58" height="22" aria-hidden="true" focusable="false">
            <path fill="#5F6368" d="M25.8 10.4v3.2h5.1c-.2 1.3-.8 2.3-1.7 3-.9.8-2.3 1.4-4.1 1.4-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.8 0 3.1.7 4.1 1.6l2.3-2.3C29.5 3.1 27.4 2 25.1 2 20.2 2 16.2 6 16.2 11s4 9 8.9 9c2.6 0 4.6-.9 6.1-2.4 1.6-1.6 2.1-3.8 2.1-5.6 0-.5-.1-1-.1-1.4H25.8z"/>
            <path fill="#4285F4" d="M45.1 6.1c-2.7 0-4.9 2.1-4.9 4.9 0 2.7 2.2 4.9 4.9 4.9s4.9-2.2 4.9-4.9c0-2.8-2.2-4.9-4.9-4.9zm0 7.8c-1.5 0-2.8-1.2-2.8-2.9s1.3-2.9 2.8-2.9 2.8 1.2 2.8 2.9-1.3 2.9-2.8 2.9z"/>
            <path fill="#EA4335" d="M55.5 6.4h-2.1v2h-2v2.1h2v2h2.1v-2H57.6V8.4h-2.1z"/>
            <path fill="#FBBC04" d="M39.3 15.3l1.7-1.3c-.6-.7-.9-1.7-.9-3 0-1.3.3-2.3.9-3l-1.7-1.3c-1 1.2-1.5 2.7-1.5 4.3s.5 3.1 1.5 4.3z"/>
            <path fill="#4285F4" d="M8.5 16.1c2.8 0 4.9-1.8 4.9-4.5 0-2.5-1.8-4.1-4.4-4.1H5.2v8.6h3.3zm-1-6.7h1.3c1.3 0 2 .8 2 1.9 0 1.2-.8 2-2.1 2H7.5V9.4z"/>
            <path fill="#34A853" d="M1.5 4.6h2.4L6.8 13l2.9-8.4h2.2L8.1 16.1H5.6L1.5 4.6z"/>
          </svg>
        </span>
        <span role="listitem" className="pc-w pc-spay" aria-label="Samsung Pay">
          <b>Samsung</b>
          <i>Pay</i>
        </span>
      </div>
    </div>
  );
}
