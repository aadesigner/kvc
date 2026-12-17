import { useTranslation } from "@/i18n/context";
import { useLegalTranslation } from "@/i18n/useLegalTranslation";
import { SEOHead, usePageSeo } from "@/components/seo";
import { Skeleton } from "@/components/ui/skeleton";
import { TextWithObfuscatedEmail } from "@/components/obfuscated-email-link";
import { PrefetchLink } from "@/components/prefetch-link";
import { SeoHero, ProseLayout } from "@/components/kvd/seo-shell";

const list = (t: (k: string) => string, prefix: string, n: number) =>
  Array.from({ length: n }, (_, i) => t(`${prefix}${i + 1}`));

export default function Terms() {
  const { language, dir, t: tr } = useTranslation();
  const { t, ready } = useLegalTranslation();
  const seo = usePageSeo("terms");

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

  const s5Items = list(t, "legal_terms_s5_li", 6);
  const s6Items = list(t, "legal_terms_s6_li", 5);
  const toc = Array.from({ length: 10 }, (_, i) => ({ id: `s${i + 1}`, label: t(`legal_terms_s${i + 1}_title`) }));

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
        crumbs={[{ label: tr("kv_crumb_home"), href: `/${language}` }, { label: t("legal_terms_title") }]}
        h1={t("legal_terms_title")}
        lead={t("legal_terms_intro")}
      />
      <ProseLayout toc={toc} legal>
        <p className="updated">{t("legal_updated")}</p>
        <p>{t("legal_operator_notice")}</p>

        <h2 id="s1">{t("legal_terms_s1_title")}</h2>
        <p>{t("legal_terms_s1_body")}</p>

        <h2 id="s2">{t("legal_terms_s2_title")}</h2>
        <p>{t("legal_terms_s2_body1")}</p>
        <p>{t("legal_terms_s2_body2")}</p>
        <p>{t("legal_terms_s2_body3")}</p>

        <h2 id="s3">{t("legal_terms_s3_title")}</h2>
        <p><TextWithObfuscatedEmail text={t("legal_terms_s3_body")} /></p>

        <h2 id="s4">{t("legal_terms_s4_title")}</h2>
        <p>{t("legal_terms_s4_body1")}</p>
        <p>
          <b>{t("legal_terms_s4_refund_label")}</b>{" "}
          <TextWithObfuscatedEmail text={t("legal_terms_s4_refund_body")} />
        </p>

        <h2 id="s5">{t("legal_terms_s5_title")}</h2>
        <p>{t("legal_terms_s5_body0")}</p>
        <p>{t("legal_terms_s5_body1")}</p>
        <p>{t("legal_terms_s5_body2")}</p>
        <ul>{s5Items.map((item) => <li key={item}>{item}</li>)}</ul>
        <p>{t("legal_terms_s5_body3")}</p>
        <p>{t("legal_terms_s5_body4")}</p>

        <h2 id="s6">{t("legal_terms_s6_title")}</h2>
        <p>{t("legal_terms_s6_intro")}</p>
        <ul>{s6Items.map((item) => <li key={item}>{item}</li>)}</ul>

        <h2 id="s7">{t("legal_terms_s7_title")}</h2>
        <p>{t("legal_terms_s7_body")}</p>

        <h2 id="s8">{t("legal_terms_s8_title")}</h2>
        <p>{t("legal_terms_s8_body")}</p>

        <h2 id="s9">{t("legal_terms_s9_title")}</h2>
        <p>{t("legal_terms_s9_body")}</p>

        <h2 id="s10">{t("legal_terms_s10_title")}</h2>
        <p><TextWithObfuscatedEmail text={t("legal_terms_s10_body")} /></p>

        <p style={{ marginTop: 40 }}>
          <PrefetchLink href={`/${language}/refunds`}>{t("legal_refunds_title")} →</PrefetchLink>
          {" · "}
          <PrefetchLink href={`/${language}/privacy`}>{t("legal_link_privacy")} →</PrefetchLink>
        </p>
      </ProseLayout>
    </div>
  );
}
