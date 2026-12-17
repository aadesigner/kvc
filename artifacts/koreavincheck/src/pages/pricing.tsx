import { useMemo } from "react";
import { useTranslation } from "@/i18n/context";
import { useDisplayPrice } from "@/hooks/use-display-price";
import { SEOHead, usePageSeo, productOfferJsonLd } from "@/components/seo";
import { SITE_ORIGIN } from "@/lib/seo-config";
import { DEFAULT_PRICING } from "@/lib/pricing-defaults";
import { KvdPlans } from "@/components/kvd/plans";
import { KvdCta, Crumbs, FaqList, IncludeGrid } from "@/components/kvd/blocks";
import { rich } from "@/components/kvd/rich";

const INCLUDES = [
  { icon: "wreck", t: "kv_inc1_t", d: "kv_inc1_d" },
  { icon: "car", t: "kv_inc2_t", d: "kv_inc2_d" },
  { icon: "gauge", t: "kv_inc3_t", d: "kv_inc3_d" },
  { icon: "plate", t: "kv_inc4_t", d: "kv_inc4_d" },
  { icon: "road", t: "kv_inc5_t", d: "kv_inc5_d" },
  { icon: "drop", t: "kv_inc6_t", d: "kv_inc6_d" },
  { icon: "won", t: "kv_inc7_t", d: "kv_inc7_d" },
  { icon: "camera", t: "kv_inc8_t", d: "kv_inc8_d" },
] as const;

export default function Pricing() {
  const { t, language } = useTranslation();
  const { displayPrice: rawDisplayPrice, isDiscount, currency } = useDisplayPrice();
  const seo = usePageSeo("pricing");

  const pricingJsonLd = useMemo(() => {
    const price = rawDisplayPrice ?? (isDiscount ? DEFAULT_PRICING.discountPrice : DEFAULT_PRICING.basePrice);
    return productOfferJsonLd({
      name: t("pricing_seo_product_name"),
      description: seo.description,
      url: `${SITE_ORIGIN}/${language}/pricing`,
      price,
      currency,
    });
  }, [rawDisplayPrice, isDiscount, t, seo.description, language, currency]);

  const faqs = [1, 2, 3, 4].map((n) => ({ q: t(`kv_pr_faq${n}_q`), a: t(`kv_pr_faq${n}_a`) }));

  return (
    <>
      <SEOHead
        title={seo.title}
        description={seo.description}
        lang={seo.lang}
        canonicalPath={seo.canonicalPath}
        jsonLd={pricingJsonLd}
      />

      <section className="seo-hero">
        <div className="aurora a1" aria-hidden="true" />
        <div className="aurora a3" aria-hidden="true" />
        <div className="wrap">
          <Crumbs items={[{ label: t("kv_crumb_home"), href: `/${language}` }, { label: t("pricing") }]} />
          <h1>{rich(t("kv_pr_h1"))}</h1>
          <p className="lead">{t("kv_pr_lead")}</p>
        </div>
      </section>

      <section className="sec bg-soft" id="pricing" aria-labelledby="price-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker reveal">{t("kv_price_kicker")}</span>
              <h2 className="h2 reveal" id="price-title">{rich(t("kv_price_h2"))}</h2>
            </div>
            <p className="sub reveal">{t("kv_price_sub")}</p>
          </div>
          <KvdPlans />
        </div>
      </section>

      <section className="sec" aria-labelledby="incl-title">
        <div className="wrap">
          <span className="kicker reveal">{t("kv_pr_incl_kicker")}</span>
          <h2 className="h2 reveal" id="incl-title">{t("kv_pr_incl_h2")}</h2>
          <IncludeGrid items={[...INCLUDES]} />
        </div>
      </section>

      <section className="sec bg-soft" id="faq" aria-labelledby="faq-title">
        <div className="wrap faq-cols">
          <div className="faq-side">
            <span className="kicker reveal">{t("kv_faq_kicker")}</span>
            <h2 className="h2 reveal" id="faq-title">{t("kv_pr_faq_h2")}</h2>
          </div>
          <FaqList items={faqs} />
        </div>
      </section>

      <KvdCta />
    </>
  );
}
