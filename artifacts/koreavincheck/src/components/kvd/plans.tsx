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
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
          </svg>
          <b>Pay</b>
        </span>
        <span role="listitem" className="pc-w pc-gpay" aria-label="Google Pay">
          <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true" focusable="false">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
          <b>Pay</b>
        </span>
        <span role="listitem" className="pc-w pc-spay" aria-label="Samsung Pay">
          <b>SAMSUNG</b>
          <i>Pay</i>
        </span>
      </div>
    </div>
  );
}
