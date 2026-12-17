import { useTranslation } from "@/i18n/context";
import { useLegalTranslation } from "@/i18n/useLegalTranslation";
import { SEOHead, usePageSeo } from "@/components/seo";
import { Skeleton } from "@/components/ui/skeleton";
import { TextWithObfuscatedEmail } from "@/components/obfuscated-email-link";
import { PrefetchLink } from "@/components/prefetch-link";
import { SeoHero, ProseLayout } from "@/components/kvd/seo-shell";

const COOKIE_TYPES = [
  { typeKey: "legal_cookie_essential_type", descKey: "legal_cookie_essential_desc", badge: "required" as const },
  { typeKey: "legal_cookie_storage_type", descKey: "legal_cookie_storage_desc", badge: "required" as const },
  { typeKey: "legal_cookie_analytics_type", descKey: "legal_cookie_analytics_desc", badge: "when_enabled" as const },
] as const;

const SHARE_KEYS = [
  "legal_privacy_s3_auth",
  "legal_privacy_s3_oauth",
  "legal_privacy_s3_recaptcha",
  "legal_privacy_s3_paypal",
  "legal_privacy_s3_pok",
  "legal_privacy_s3_providers",
  "legal_privacy_s3_email",
  "legal_privacy_s3_analytics",
] as const;

export default function Privacy() {
  const { language, dir, t: tr } = useTranslation();
  const { t, ready } = useLegalTranslation();
  const seo = usePageSeo("privacy");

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

  const useItems = Array.from({ length: 7 }, (_, i) => t(`legal_privacy_s2_li${i + 1}`));
  const rightsItems = [
    t("legal_privacy_s7_access"),
    t("legal_privacy_s7_rectification"),
    t("legal_privacy_s7_erasure"),
    t("legal_privacy_s7_portability"),
    t("legal_privacy_s7_objection"),
  ];
  const toc = Array.from({ length: 11 }, (_, i) => ({ id: `s${i + 1}`, label: t(`legal_privacy_s${i + 1}_title`) }));
  const termsLink = (
    <PrefetchLink href={`/${language}/terms`}>{t("legal_link_terms")}</PrefetchLink>
  );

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
        crumbs={[{ label: tr("kv_crumb_home"), href: `/${language}` }, { label: t("legal_privacy_title") }]}
        h1={t("legal_privacy_title")}
        lead={t("legal_privacy_intro")}
      />
      <ProseLayout toc={toc} legal>
        <p className="updated">{t("legal_updated")}</p>
        <p>{t("legal_operator_notice")}</p>

        <h2 id="s1">{t("legal_privacy_s1_title")}</h2>
        <h3>{t("legal_privacy_s1_account_title")}</h3>
        <p>{t("legal_privacy_s1_account_body")}</p>
        <h3>{t("legal_privacy_s1_usage_title")}</h3>
        <p>{t("legal_privacy_s1_usage_body")}</p>
        <h3>{t("legal_privacy_s1_technical_title")}</h3>
        <p>{t("legal_privacy_s1_technical_body")}</p>

        <h2 id="s2">{t("legal_privacy_s2_title")}</h2>
        <ul>{useItems.map((item) => <li key={item}>{item}</li>)}</ul>
        <p>{t("legal_privacy_s2_footer")}</p>

        <h2 id="s3">{t("legal_privacy_s3_title")}</h2>
        <p>{t("legal_privacy_s3_intro")}</p>
        <ul>{SHARE_KEYS.map((key) => <li key={key}>{t(key)}</li>)}</ul>
        <p>{t("legal_privacy_s3_footer")}</p>

        <h2 id="s4">{t("legal_privacy_s4_title")}</h2>
        <p>{t("legal_privacy_s4_body1")}</p>
        <p>{t("legal_privacy_s4_body2")}</p>

        <h2 id="s5">{t("legal_privacy_s5_title")}</h2>
        <p><TextWithObfuscatedEmail text={t("legal_privacy_s5_body")} /></p>

        <h2 id="s6">{t("legal_privacy_s6_title")}</h2>
        <p id="cookies">
          {t("legal_privacy_cookies_intro_before")} {termsLink}
          {t("legal_privacy_cookies_intro_after")}
        </p>
        <p>{t("legal_privacy_cookies_types")}</p>
        {COOKIE_TYPES.map(({ typeKey, descKey, badge }) => (
          <div className="card" key={typeKey} style={{ padding: 18 }}>
            <span className="pill" style={{ marginBottom: 8 }}>
              {badge === "required" ? t("legal_cookie_required") : t("legal_cookie_when_enabled")}
            </span>
            <h3 style={{ marginTop: 8, fontSize: 17 }}>{t(typeKey)}</h3>
            <p style={{ marginTop: 6, fontSize: 15 }}>{t(descKey)}</p>
          </div>
        ))}

        <h2 id="s7">{t("legal_privacy_s7_title")}</h2>
        <p>{t("legal_privacy_s7_intro")}</p>
        <ul>{rightsItems.map((item) => <li key={item}>{item}</li>)}</ul>
        <p>
          <TextWithObfuscatedEmail text={t("legal_privacy_s7_footer_before")} /> {termsLink}
          {t("legal_privacy_s7_footer_after")}
        </p>

        <h2 id="s8">{t("legal_privacy_s8_title")}</h2>
        <p>{t("legal_privacy_s8_body")}</p>

        <h2 id="s9">{t("legal_privacy_s9_title")}</h2>
        <p><TextWithObfuscatedEmail text={t("legal_privacy_s9_body")} /></p>

        <h2 id="s10">{t("legal_privacy_s10_title")}</h2>
        <p>{t("legal_privacy_s10_body")}</p>

        <h2 id="s11">{t("legal_privacy_s11_title")}</h2>
        <p><TextWithObfuscatedEmail text={t("legal_privacy_s11_body")} /></p>

        <p style={{ marginTop: 40 }}>{termsLink} →</p>
      </ProseLayout>
    </div>
  );
}
