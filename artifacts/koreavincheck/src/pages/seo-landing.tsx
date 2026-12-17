import { useMemo } from "react";
import { useTranslation } from "@/i18n/context";
import { SEOHead, usePageSeo, faqPageJsonLd } from "@/components/seo";
import { HeroVinForm } from "@/components/hero-vin-form";
import { PrefetchLink } from "@/components/prefetch-link";
import { useVinCheckout } from "@/hooks/use-vin-checkout";
import { GUIDE_SLUGS, guideDoc, guideLabel, type GuideSlug } from "@/content/korea-guides";
import type { SeoPageKey } from "@/lib/seo-pages";
import { SITE_ORIGIN } from "@/lib/seo-config";
import { SeoHero, ProseLayout } from "@/components/kvd/seo-shell";
import { FaqList, KvdCta } from "@/components/kvd/blocks";
import { rich } from "@/components/kvd/rich";
import { KvdIcon } from "@/components/kvd/sprite";
import { GuideExplainer, GuideFlagsBand } from "@/components/kvd/guide-explainers";
import { GuideHeroVisual } from "@/components/kvd/guide-hero-visual";
import { GUIDE_GLYPH } from "@/content/guide-visuals";
import { GuideBrandLinks } from "@/components/kvd/brand-links";

const SEO_KEY: Record<GuideSlug, SeoPageKey> = {
  "korean-vin-check": "korean_vin_check",
  "korea-car-history": "korea_car_history",
  "korean-accident-history": "korean_accident_history",
  "korean-mileage-check": "korean_mileage_check",
};

export type SeoLandingVariant = GuideSlug;

export default function SeoLanding({
  params,
  variant,
}: {
  params: { lang: string };
  variant: GuideSlug;
}) {
  const { t, language } = useTranslation();
  const v = useVinCheckout();
  const doc = guideDoc(language, variant);
  const seo = usePageSeo(SEO_KEY[variant]);
  const others = GUIDE_SLUGS.filter((slug) => slug !== variant);
  // A sample VIN keeps the field clean in every language (Arabic prose inside an LTR field renders jumbled).
  const placeholder = "KMHL14JA8PA123456";

  const toc = useMemo(
    () => [
      ...doc.sections.map((s, i) => ({ id: `sec-${i}`, label: s.h })),
      { id: "faq", label: t("kv_guide_faq") },
    ],
    [doc, t],
  );

  const jsonLd = useMemo(() => {
    const canonical = `${SITE_ORIGIN}${seo.canonicalPath === "/" ? "" : seo.canonicalPath}`;
    return [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("kv_crumb_home"), item: `${SITE_ORIGIN}/${language === "en" ? "" : language}` },
          { "@type": "ListItem", position: 2, name: guideLabel(language, variant), item: canonical },
        ],
      },
      faqPageJsonLd(doc.faqs),
    ];
  }, [doc, language, seo.canonicalPath, t, variant]);

  return (
    <div className="guide-page" data-guide={variant}>
      <SEOHead
        title={seo.title}
        description={seo.description}
        lang={seo.lang}
        canonicalPath={seo.canonicalPath}
        ogImage={seo.ogImage}
        ogImageAlt={seo.ogImageAlt}
        jsonLd={jsonLd}
      />

      <SeoHero
        crumbs={[{ label: t("kv_crumb_home"), href: `/${language}` }, { label: guideLabel(language, variant) }]}
        h1={rich(doc.h1)}
        lead={doc.lede}
        eyebrow={doc.kicker}
        glyph={GUIDE_GLYPH[variant]}
        aside={<GuideHeroVisual slug={variant} language={language} />}
      >
        <div id="vin">
          <HeroVinForm
            vin={v.vin}
            onVinChange={v.setVin}
            onSubmit={v.submit}
            error={v.error}
            disabled={v.disabled}
            placeholder={placeholder}
            helpVariant="default"
          />
        </div>
        <div className="trust">
          {doc.notes.map((n) => (
            <span key={n.k}><KvdIcon name="check" size={16} />{n.v}</span>
          ))}
        </div>
      </SeoHero>

      <GuideExplainer slug={variant} language={language} />

      <ProseLayout toc={toc} articleClass="guide-prose">
        {doc.sections.map((section, i) => (
          <section key={section.h}>
            <h2 id={`sec-${i}`}>{section.h}</h2>
            {section.p.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </section>
        ))}
        <h2 id="faq">{t("kv_guide_faq")}</h2>
        <div style={{ marginTop: 18 }}>
          <FaqList items={doc.faqs.map((f) => ({ q: f.q, a: f.a }))} />
        </div>
      </ProseLayout>

      <GuideFlagsBand slug={variant} language={language} />

      <GuideBrandLinks all={variant === "korean-vin-check"} />

      <section className="sec bg-soft" aria-labelledby="more-title">
        <div className="wrap">
          <span className="kicker reveal">{doc.kicker}</span>
          <h2 className="h2 reveal" id="more-title">{t("kv_guide_more")}</h2>
          <div className="hub">
            {others.map((slug) => (
              <PrefetchLink key={slug} href={`/${params.lang}/${slug}`} className="card hub-card reveal">
                <h3>{guideLabel(language, slug)}</h3>
                <span className="go">
                  {t("kv_guide_read")}
                  <KvdIcon name="arrow" size={16} />
                </span>
              </PrefetchLink>
            ))}
          </div>
        </div>
      </section>

      <KvdCta />
    </div>
  );
}
