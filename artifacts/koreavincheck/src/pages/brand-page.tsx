import { Fragment, useMemo, type ReactNode } from "react";
import { useTranslation } from "@/i18n/context";
import { SEOHead, usePageSeo, faqPageJsonLd } from "@/components/seo";
import { HeroVinForm } from "@/components/hero-vin-form";
import { PrefetchLink } from "@/components/prefetch-link";
import { useVinCheckout } from "@/hooks/use-vin-checkout";
import { SITE_ORIGIN } from "@/lib/seo-config";
import type { SeoPageKey } from "@/lib/seo-pages";
import { Crumbs, FaqList, KvdCta } from "@/components/kvd/blocks";
import { KvdIcon, type KvdIconName } from "@/components/kvd/sprite";
import { rich } from "@/components/kvd/rich";
import { CarMakeLogo } from "@/components/car-make-logo";
import { INDEXED_BRANDS, brandMeta, brandSeoKey, brandText } from "@/content/korea-brands";
import { brandDeep } from "@/content/brands/deep";
import { GUIDE_SLUGS, guideLabel } from "@/content/korea-guides";

const fill = (s: string, vars: Record<string, string>) =>
  Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, v), s);

/** Replace a `{link}` marker in a translated sentence with a node. */
function withLink(text: string, node: ReactNode): ReactNode {
  const parts = text.split("{link}");
  return parts.map((p, i) => (
    <Fragment key={i}>
      {p}
      {i < parts.length - 1 ? node : null}
    </Fragment>
  ));
}

const CHECK_ICONS: KvdIconName[] = ["car", "gauge", "wreck"];

/** Dataset names that differ from the brand-page labels. */
function brandLogoMake(slug: string, name: string): string {
  if (slug.startsWith("kgm-")) return "KGM";
  if (slug.startsWith("renault-")) return "Renault";
  if (slug.startsWith("chevrolet-")) return "Chevrolet";
  return name;
}

/** Tightly cropped marks for the brand-page hero, so the plate has little empty padding. */
function brandHeroLogoSrc(slug: string): string {
  const file = slug.startsWith("kgm-")
    ? "kgm"
    : slug.startsWith("renault-")
      ? "renault"
      : slug.startsWith("chevrolet-")
        ? "chevrolet"
        : slug.replace(/-vin-check$/, "");
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}/kvd/makes/${file}.png?v=4`;
}

/** One car brand (Hyundai, Kia, BMW, …) — design reference `templates/brand.html`. */
export default function BrandPage({ params, slug }: { params: { lang: string }; slug: string }) {
  const { t, language } = useTranslation();
  const v = useVinCheckout();
  const m = brandMeta(slug);
  const x = brandText(language, slug);
  const seo = usePageSeo(brandSeoKey(slug) as SeoPageKey);
  const others = INDEXED_BRANDS.filter((b) => b.slug !== slug);
  const deep = brandDeep(language, slug);
  const placeholder = m.sample;
  const vars = { name: m.name };
  const isKr = m.origin === "kr";
  const codesList = m.wmi.join(` ${t("kv_br_f2kr_or")} `);

  const faqs = useMemo(() => {
    const list: { q: string; a: string }[] = [{ q: fill(t("kv_br_f1_q"), vars), a: t("kv_br_f1_a") }];
    list.push(
      isKr
        ? { q: fill(t("kv_br_f2kr_q"), vars), a: fill(t("kv_br_f2kr_a"), { codes: codesList }) }
        : { q: fill(t("kv_br_f2imp_q"), vars), a: fill(t("kv_br_f2imp_a"), vars) },
    );
    list.push({ q: fill(t("kv_br_f3_q"), vars), a: t("kv_br_f3_a") });
    list.push({ q: x.faq[0], a: x.faq[1] });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, slug, t, x]);

  const jsonLd = useMemo(() => {
    const canonical = `${SITE_ORIGIN}${seo.canonicalPath === "/" ? "" : seo.canonicalPath}`;
    const home = `${SITE_ORIGIN}/${language === "en" ? "" : language}`;
    return [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("kv_crumb_home"), item: home },
          { "@type": "ListItem", position: 2, name: t("kv_br_crumb_guide"), item: `${SITE_ORIGIN}/${language}/korean-vin-check` },
          { "@type": "ListItem", position: 3, name: m.name, item: canonical },
        ],
      },
      faqPageJsonLd(faqs),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, seo.canonicalPath, slug, t, faqs]);

  const guideLink = <PrefetchLink href={`/${language}/korean-vin-check`}>{t("kv_br_guide_link")}</PrefetchLink>;

  return (
    <div className="brand-page">
      <SEOHead
        title={seo.title}
        description={seo.description}
        lang={seo.lang}
        canonicalPath={seo.canonicalPath}
        ogImage={seo.ogImage}
        ogImageAlt={seo.ogImageAlt}
        jsonLd={jsonLd}
        noIndex={seo.noIndex}
      />

      <section className="seo-hero brand-hero">
        <div className="aurora a1" aria-hidden="true" />
        <div className="aurora a2" aria-hidden="true" />
        <span className="gx-glyph" aria-hidden="true" lang="ko">{m.kr}</span>
        <div className="wrap">
          <Crumbs
            items={[
              { label: t("kv_crumb_home"), href: `/${language}` },
              { label: t("kv_br_crumb_guide"), href: `/${language}/korean-vin-check` },
              { label: m.name },
            ]}
          />
          <div className="bh-head">
            <CarMakeLogo
              make={brandLogoMake(slug, m.name)}
              src={brandHeroLogoSrc(slug)}
              alt=""
              className="bh-logo"
              plain
              priority
              showFallback={false}
            />
            <span className="site-chip">
              <i style={{ background: "var(--blue)" }} />
              {m.name} · <span className="kr">{m.kr}</span>
              <span className="bh-origin">{isKr ? t("kv_made_in_korea") : t("kv_imported")}</span>
            </span>
            <h1>{rich(x.h1)}</h1>
            <p className="lead">{x.intro}</p>
            <div id="vin">
              <HeroVinForm
                vin={v.vin}
                onVinChange={v.setVin}
                onSubmit={v.submit}
                error={v.error}
                disabled={v.disabled}
                placeholder={placeholder}
                plateLabel={fill(t("kv_br_plate"), { name: m.name.toUpperCase() })}
                helpVariant="default"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="sec brand-sec" aria-labelledby="shows-title">
        <div className="wrap">
          <span className="kicker reveal">{t("kv_br_chk_k")}</span>
          <h2 className="h2 reveal" id="shows-title">{fill(t("kv_br_chk_h"), vars)}</h2>
          <div className="bento" style={{ marginTop: 40 }}>
            {x.checks.map(([title, desc], i) => (
              <article className="card c-4 half reveal" style={{ ["--d" as string]: `${(i * 0.06).toFixed(2)}s` }} key={title}>
                <div className="card-ic"><KvdIcon name={CHECK_ICONS[i]} size={20} /></div>
                <h3>{title}</h3>
                <p className="d">{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec bg-soft brand-sec" id="models" aria-labelledby="models-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker reveal">{t("kv_br_models_k")}</span>
              <h2 className="h2 reveal" id="models-title">{fill(t("kv_br_models_h"), vars)}</h2>
            </div>
            <p className="sub reveal">{t("kv_br_models_sub")}</p>
          </div>
          <div className="models">
            {m.models.map(([name, kr], i) => (
              <PrefetchLink className="model reveal" href={`/${language}#vin`} key={name}>
                <b>{name}</b>
                <span className="kr">{kr}</span>
                <span>{x.models[i]}</span>
              </PrefetchLink>
            ))}
          </div>
        </div>
      </section>

      {deep ? (
        <section className="sec" aria-labelledby="deep-vin-title">
          <div className="wrap seo-layout" style={{ gridTemplateColumns: "1fr" }}>
            <article className="prose" style={{ maxWidth: 820 }}>
              <h2 id="deep-vin-title">{deep.vinH}</h2>
              {deep.vin.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
              <h2 id="deep-models-title">{deep.modelsH}</h2>
              {deep.models.map(([name, text]) => (
                <div key={name}>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </div>
              ))}
              <h2 id="deep-claims-title">{deep.claimsH}</h2>
              {deep.claims.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </article>
          </div>
        </section>
      ) : null}

      <section className="sec" aria-labelledby="codes-title">
        <div className="wrap seo-layout" style={{ gridTemplateColumns: "1fr" }}>
          <article className="prose" style={{ maxWidth: 820 }}>
            <h2 id="about-title">{fill(t("kv_br_about_h"), vars)}</h2>
            {x.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {isKr ? (
              <>
                <h2 id="codes-title">{fill(t("kv_br_codes_kr_h"), vars)}</h2>
                <p>{fill(t("kv_br_codes_kr_p"), vars)}</p>
                <div style={{ overflowX: "auto" }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col" style={{ width: "25%" }}>{t("kv_br_th_code")}</th>
                        <th scope="col" style={{ width: "75%" }}>{t("kv_br_th_meaning")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {m.wmi.map((code, i) => (
                        <tr key={code}>
                          <td>{code}</td>
                          <td>{x.wmi[i]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p>{withLink(t("kv_br_guide_more"), guideLink)}</p>
              </>
            ) : (
              <>
                <h2 id="codes-title">{fill(t("kv_br_codes_imp_h"), vars)}</h2>
                <p>{fill(t("kv_br_codes_imp_p1"), vars)}</p>
                <p>{withLink(t("kv_br_codes_imp_p2"), guideLink)}</p>
              </>
            )}

            <h2>{t("kv_br_rel_h")}</h2>
            <p>{fill(t("kv_br_rel_p"), vars)}</p>
            <div className="chips" style={{ marginTop: 16 }}>
              {GUIDE_SLUGS.map((g) => (
                <PrefetchLink key={g} href={`/${params.lang}/${g}`}>{guideLabel(language, g)}</PrefetchLink>
              ))}
            </div>

            <h2>{t("kv_br_faq_h")}</h2>
            <div style={{ marginTop: 18 }}>
              <FaqList items={faqs} />
            </div>

            <h2>{t("kv_br_others_h")}</h2>
            <div className="chips" style={{ marginTop: 16 }}>
              {others.map((o) => (
                <PrefetchLink key={o.slug} href={`/${params.lang}/${o.slug}`}>{o.name}</PrefetchLink>
              ))}
            </div>
          </article>
        </div>
      </section>

      <KvdCta title={fill(t("kv_br_cta_h"), vars)} text={t("kv_br_cta_p")} />
    </div>
  );
}
