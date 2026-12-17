import { useTranslation } from "@/i18n/context";
import { SEOHead, usePageSeo } from "@/components/seo";
import { SeoHero } from "@/components/kvd/seo-shell";
import { KvdCta } from "@/components/kvd/blocks";
import { KvdIcon } from "@/components/kvd/sprite";
import { PrefetchLink } from "@/components/prefetch-link";

export default function NotFound() {
  const { t, language } = useTranslation();
  const seo = usePageSeo("not_found");

  return (
    <div>
      <SEOHead title={seo.title} description={seo.description} lang={seo.lang} noIndex />
      <SeoHero
        crumbs={[{ label: t("kv_crumb_home"), href: `/${language}` }, { label: t("page_not_found_code") }]}
        h1={t("page_not_found_title")}
        lead={t("page_not_found_desc")}
      >
        <div style={{ marginTop: 28 }}>
          <PrefetchLink href={`/${language}`} className="btn btn-dark btn-lg">
            {t("back_to_home")}
            <KvdIcon name="arrow" size={18} />
          </PrefetchLink>
        </div>
      </SeoHero>
      <KvdCta />
    </div>
  );
}
