import { useMemo } from "react";
import { useTranslation } from "@/i18n/context";
import { SEOHead, usePageSeo } from "@/components/seo";
import { HeroVinForm } from "@/components/hero-vin-form";
import { PrefetchLink } from "@/components/prefetch-link";
import { useVinCheckout } from "@/hooks/use-vin-checkout";
import { SITE_ORIGIN } from "@/lib/seo-config";
import type { SeoPageKey } from "@/lib/seo-pages";
import { KvdCta } from "@/components/kvd/blocks";
import { SeoHero } from "@/components/kvd/seo-shell";
import { KvdIcon } from "@/components/kvd/sprite";
import { rich } from "@/components/kvd/rich";
import { HUB_SEO_KEY, LISTINGS, listingText, listingDeep } from "@/content/korea-listings";
import { DeepSections } from "@/components/kvd/deep-sections";

const fill = (s: string, name: string) => s.replaceAll("{name}", name);

/** Hub of Korean listing sites — design reference `templates/hub.html`. */
export default function ListingHub({ params }: { params: { lang: string } }) {
  const { t, language } = useTranslation();
  const v = useVinCheckout();
  const seo = usePageSeo(HUB_SEO_KEY as SeoPageKey);

  const jsonLd = useMemo(() => {
    const canonical = `${SITE_ORIGIN}${seo.canonicalPath === "/" ? "" : seo.canonicalPath}`;
    return [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("kv_crumb_home"), item: `${SITE_ORIGIN}/${language === "en" ? "" : language}` },
          { "@type": "ListItem", position: 2, name: t("kv_ls_crumb_hub"), item: canonical },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: LISTINGS.map((l, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: fill(t("kv_ls_go"), l.name),
          url: `${SITE_ORIGIN}/${language}/${l.slug}`,
        })),
      },
    ];
  }, [language, seo.canonicalPath, t]);

  return (
    <div>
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
        crumbs={[{ label: t("kv_crumb_home"), href: `/${language}` }, { label: t("kv_ls_crumb_hub") }]}
        h1={rich(t("kv_hub_h1"))}
        lead={t("kv_hub_lead")}
      >
        <div id="vin" style={{ marginTop: 30, maxWidth: 640 }}>
          <HeroVinForm
            vin={v.vin}
            onVinChange={v.setVin}
            onSubmit={v.submit}
            error={v.error}
            disabled={v.disabled}
            placeholder={t("kv_hub_ph")}
            helpVariant="default"
          />
        </div>
      </SeoHero>

      <section className="sec" aria-labelledby="sites-title">
        <div className="wrap">
          <span className="kicker reveal">{t("kv_hub_sites_k")}</span>
          <h2 className="h2 reveal" id="sites-title">{t("kv_hub_sites_h")}</h2>
          <div className="sites">
            {LISTINGS.map((l, i) => {
              const x = listingText(language, l.slug);
              return (
                <PrefetchLink
                  key={l.slug}
                  className="site-card reveal"
                  style={{ ["--acc" as string]: l.acc, ["--d" as string]: `${(i % 3) * 0.06}s` }}
                  href={`/${params.lang}/${l.slug}`}
                >
                  <div className="top">
                    <h3>{l.name}</h3>
                    <span className="kr">{l.kr}</span>
                  </div>
                  <span className="tag" style={{ alignSelf: "flex-start" }}>{x.type}</span>
                  <p>{x.hub}</p>
                  <span className="go">
                    {fill(t("kv_ls_go"), l.name)}
                    <KvdIcon name="arrow" size={16} />
                  </span>
                </PrefetchLink>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec bg-soft" aria-labelledby="tips-title">
        <div className="wrap">
          <span className="kicker reveal">{t("kv_hub_tips_k")}</span>
          <h2 className="h2 reveal" id="tips-title">{t("kv_hub_tips_h")}</h2>
          <div className="tips">
            {[1, 2, 3, 4].map((n) => (
              <div className="tip reveal" style={n % 2 === 0 ? { ["--d" as string]: ".06s" } : undefined} key={n}>
                <span className="n">{n}</span>
                <div>
                  <b>{t(`kv_hub_t${n}_h`)}</b>
                  <p>{t(`kv_hub_t${n}_p`)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <DeepSections id="hub-deep" sections={listingDeep(language, "hub")} />

      <KvdCta />
    </div>
  );
}
