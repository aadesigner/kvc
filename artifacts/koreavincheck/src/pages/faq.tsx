import { useMemo } from "react";
import { useTranslation } from "@/i18n/context";
import { SEOHead, usePageSeo, faqPageJsonLd } from "@/components/seo";
import { SeoHero, ProseLayout } from "@/components/kvd/seo-shell";
import { FaqList, KvdCta } from "@/components/kvd/blocks";
import { KvdIcon, type KvdIconName } from "@/components/kvd/sprite";
import { ObfuscatedEmailLink } from "@/components/obfuscated-email-link";

const REPORT_ITEMS: { icon: KvdIconName; key: string }[] = [
  { icon: "gauge", key: "report_mileage" },
  { icon: "wreck", key: "report_accidents" },
  { icon: "alert", key: "report_salvage" },
  { icon: "plate", key: "report_ownership" },
  { icon: "camera", key: "faq_report_photos" },
];

function ReportIncludesAnswer() {
  const { t } = useTranslation();
  return (
    <div>
      <p>{t("faq_a5")}</p>
      <ul className="faq-incl">
        {REPORT_ITEMS.map(({ icon, key }) => (
          <li key={key}>
            <KvdIcon name={icon} size={18} />
            {t(key)}
          </li>
        ))}
      </ul>
      <p className="faq-note">{t("faq_a5_note")}</p>
    </div>
  );
}

export default function FAQ() {
  const { t, language } = useTranslation();
  const seo = usePageSeo("faq");

  const categories = useMemo(
    () => [
      { id: "basics", label: t("faq_cat_basics"), items: [1, 2, 3].map((n) => ({ q: t(`faq_q${n}`), a: t(`faq_a${n}`) })) },
      {
        id: "report",
        label: t("faq_cat_report"),
        items: [
          { q: t("faq_q4"), a: t("faq_a4") },
          { q: t("faq_q5"), a: <ReportIncludesAnswer /> },
        ],
      },
      { id: "account", label: t("faq_cat_account"), items: [6, 7, 8].map((n) => ({ q: t(`faq_q${n}`), a: t(`faq_a${n}`) })) },
    ],
    [t],
  );

  const jsonLd = useMemo(
    () =>
      faqPageJsonLd(
        [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
          q: t(`faq_q${n}`),
          a: n === 5 ? `${t("faq_a5")} ${[...REPORT_ITEMS].map((i) => t(i.key)).join(", ")}. ${t("faq_a5_note")}` : t(`faq_a${n}`),
        })),
      ),
    [t],
  );

  const toc = categories.map((c) => ({ id: `faq-${c.id}`, label: c.label }));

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
        compact
        crumbs={[{ label: t("kv_crumb_home"), href: `/${language}` }, { label: t("faq_title") }]}
        h1={t("faq_title")}
        lead={t("faq_subtitle")}
      />

      <ProseLayout toc={toc}>
        {categories.map((c) => (
          <section key={c.id}>
            <h2 id={`faq-${c.id}`}>{c.label}</h2>
            <div style={{ marginTop: 18 }}>
              <FaqList items={c.items} openFirst={false} />
            </div>
          </section>
        ))}
        <div className="card faq-help">
          <b>{t("faq_still_help")}</b>
          <p>{t("faq_still_help_desc")}</p>
          <ObfuscatedEmailLink className="go" />
        </div>
      </ProseLayout>

      <KvdCta title={t("faq_cta_title")} text={t("faq_cta_subtitle")} />
    </div>
  );
}
