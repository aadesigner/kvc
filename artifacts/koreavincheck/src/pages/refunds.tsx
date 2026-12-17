import { useTranslation } from "@/i18n/context";
import { useLegalTranslation } from "@/i18n/useLegalTranslation";
import { SEOHead, usePageSeo } from "@/components/seo";
import { Skeleton } from "@/components/ui/skeleton";
import { TextWithObfuscatedEmail } from "@/components/obfuscated-email-link";
import { PrefetchLink } from "@/components/prefetch-link";
import { SeoHero, ProseLayout } from "@/components/kvd/seo-shell";

/** Refund policy: restates section 4 of the Terms of Service (design reference `legal.html`). */
export default function Refunds() {
  const { language, dir, t: tr } = useTranslation();
  const { t, ready } = useLegalTranslation();
  const seo = usePageSeo("refunds");

  if (!ready) {
    return (
      <div className="wrap" style={{ padding: "56px 0" }}>
        <Skeleton className="h-4 w-40 mb-4" />
        <Skeleton className="h-10 w-72 mb-4" />
        <Skeleton className="h-24 w-full mb-4" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const toc = Array.from({ length: 6 }, (_, i) => ({ id: `s${i + 1}`, label: t(`legal_refunds_s${i + 1}_title`) }));

  return (
    <div dir={dir}>
      <SEOHead
        title={seo.title}
        description={seo.description}
        lang={seo.lang}
        canonicalPath={seo.canonicalPath}
        noIndex={seo.noIndex}
      />
      <SeoHero
        compact
        crumbs={[{ label: tr("kv_crumb_home"), href: `/${language}` }, { label: t("legal_refunds_title") }]}
        h1={t("legal_refunds_title")}
        lead={t("legal_refunds_intro")}
      />
      <ProseLayout toc={toc} legal>
        <p className="updated">{t("legal_updated")}</p>

        <h2 id="s1">{t("legal_refunds_s1_title")}</h2>
        <p>{t("legal_refunds_s1_body")}</p>

        <h2 id="s2">{t("legal_refunds_s2_title")}</h2>
        <p>{t("legal_refunds_s2_body")}</p>

        <h2 id="s3">{t("legal_refunds_s3_title")}</h2>
        <p>{t("legal_refunds_s3_body")}</p>

        <h2 id="s4">{t("legal_refunds_s4_title")}</h2>
        <p><TextWithObfuscatedEmail text={t("legal_refunds_s4_body")} /></p>

        <h2 id="s5">{t("legal_refunds_s5_title")}</h2>
        <p>{t("legal_refunds_s5_body")}</p>

        <h2 id="s6">{t("legal_refunds_s6_title")}</h2>
        <p>{t("legal_refunds_s6_body")}</p>

        <p style={{ marginTop: 40 }}>
          <PrefetchLink href={`/${language}/terms`}>{t("legal_link_terms")} →</PrefetchLink>
        </p>
      </ProseLayout>
    </div>
  );
}
