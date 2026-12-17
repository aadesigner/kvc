import { useMemo } from "react";
import { useTranslation } from "@/i18n/context";
import { SEOHead, usePageSeo, faqPageJsonLd } from "@/components/seo";
import { HeroVinForm } from "@/components/hero-vin-form";
import { PrefetchLink } from "@/components/prefetch-link";
import { useVinCheckout } from "@/hooks/use-vin-checkout";
import { SITE_ORIGIN } from "@/lib/seo-config";
import type { SeoPageKey } from "@/lib/seo-pages";
import { Crumbs, FaqList, KvdCta } from "@/components/kvd/blocks";
import { KvdIcon } from "@/components/kvd/sprite";
import { rich } from "@/components/kvd/rich";
import { ListingVisualBlock } from "@/components/kvd/listing-visuals";
import { DeepSections } from "@/components/kvd/deep-sections";
import {
  HUB_SLUG,
  LISTINGS,
  listingMeta,
  listingSeoKey,
  listingText,
  listingDeep,
  type ListingSlug,
} from "@/content/korea-listings";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const fill = (s: string, vars: Record<string, string>) =>
  Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, v), s);

/** One Korean listing site (Encar, KB Chachacha, K Car, …) — design reference `templates/listing.html`. */
export default function ListingSite({ params, slug }: { params: { lang: string }; slug: ListingSlug }) {
  const { t, language } = useTranslation();
  const v = useVinCheckout();
  const m = listingMeta(slug);
  const x = listingText(language, slug);
  const seo = usePageSeo(listingSeoKey(slug) as SeoPageKey);
  const others = LISTINGS.filter((l) => l.slug !== slug);
  const placeholder = t("vin_placeholder");
  const carShort = x.carName.split(" · ")[0];
  const vars = { name: m.name };

  const jsonLd = useMemo(() => {
    const canonical = `${SITE_ORIGIN}${seo.canonicalPath === "/" ? "" : seo.canonicalPath}`;
    const home = `${SITE_ORIGIN}/${language === "en" ? "" : language}`;
    return [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("kv_crumb_home"), item: home },
          { "@type": "ListItem", position: 2, name: t("kv_ls_crumb_hub"), item: `${SITE_ORIGIN}/${language}/${HUB_SLUG}` },
          { "@type": "ListItem", position: 3, name: fill(t("kv_ls_go"), vars), item: canonical },
        ],
      },
      faqPageJsonLd(x.faqs),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, seo.canonicalPath, slug, t, x]);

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

      <section className="lhero lp-hero" aria-labelledby="hero-title" style={{ ["--acc" as string]: m.acc }}>
        <div className="aurora a1" aria-hidden="true" />
        <div className="aurora a3" aria-hidden="true" />
        <div className="wrap lhero-cols">
          <div>
            <Crumbs
              items={[
                { label: t("kv_crumb_home"), href: `/${language}` },
                { label: t("kv_ls_crumb_hub"), href: `/${language}/${HUB_SLUG}` },
                { label: m.name },
              ]}
            />
            <span className="site-chip reveal">
              <i />
              {x.type} · <span className="kr">{m.kr}</span>
            </span>
            <h1 id="hero-title" className="reveal" style={{ ["--d" as string]: ".05s" }}>{rich(x.h1)}</h1>
            <p className="lead reveal" style={{ ["--d" as string]: ".1s" }}>{x.lead}</p>
            <div id="vin" className="reveal" style={{ ["--d" as string]: ".15s", marginTop: 30, maxWidth: 640 }}>
              <HeroVinForm
                vin={v.vin}
                onVinChange={v.setVin}
                onSubmit={v.submit}
                error={v.error}
                disabled={v.disabled}
                placeholder={placeholder}
                plateLabel={fill(t("kv_ls_vin_from"), { name: m.name.toUpperCase() })}
                helpVariant="default"
              />
            </div>
          </div>
          <div className="reveal lv-wrap" style={{ ["--d" as string]: ".2s" }}>
            <ListingVisualBlock kind={m.visual} />
          </div>
        </div>
        <div className="wrap">
          <dl className="sfacts reveal" style={{ ["--d" as string]: ".25s" }} aria-label={fill(t("kv_ls_glance"), vars)}>
            {x.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="sec" aria-labelledby="angle-title" style={{ ["--acc" as string]: m.acc }}>
        <div className="wrap">
          <div className="ang-head">
            <span className="kicker reveal">{x.angleK}</span>
            <h2 className="h2 reveal" id="angle-title">{x.angleH}</h2>
            <p className="sub reveal">{x.angleP}</p>
          </div>
          <div className="ang-grid">
            {x.cards.map((c, i) => (
              <article className="ang-card reveal" style={{ ["--d" as string]: `${i * 0.07}s` }} key={c.t}>
                <div className="ac-ic"><KvdIcon name={m.cardIcons[i]} size={20} /></div>
                <h3>{c.t}</h3>
                <p>{c.d}</p>
                <div className="ac-rep"><span>{t("kv_ls_in_report")}</span>{c.r}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec ex-sec" aria-labelledby="ex-title" style={{ ["--acc" as string]: m.acc }}>
        <div className="wrap">
          <div className="ex-head">
            <span className="kicker reveal">{t("kv_ls_ex_k")}</span>
            <h2 className="h2 reveal" id="ex-title">{fill(t("kv_ls_ex_h"), { ...vars, car: carShort })}</h2>
          </div>
          <div className="ex-grid">
            <figure className="ex-card reveal">
              <div className="ex-photo">
                <img
                  src={`${BASE}/kvd/cars/${m.car}.webp`}
                  srcSet={`${BASE}/kvd/cars/${m.car}-sm.webp 480w, ${BASE}/kvd/cars/${m.car}.webp 1200w`}
                  sizes="(max-width:860px) 92vw, 560px"
                  alt={x.carName}
                  loading="lazy"
                  decoding="async"
                />
                <span className="ex-badge">{t("kv_ls_sample")}</span>
              </div>
              <figcaption><b>{x.carName}</b><span>{x.carSub}</span></figcaption>
              <ul className="ex-finds">
                {x.finds.map((f, i) => (
                  <li className={m.findTones[i]} key={f.t}>
                    <i />
                    <span><b>{f.t}</b><small>{f.d}</small></span>
                  </li>
                ))}
              </ul>
            </figure>
            <div className="ex-ask reveal" style={{ ["--d" as string]: ".1s" }}>
              <h3>{t("kv_ls_ask_h")}</h3>
              <p>{t("kv_ls_ask_p")}</p>
              <ol>{x.ask.map((q) => <li key={q}>{q}</li>)}</ol>
              <PrefetchLink className="btn btn-dark" href={`/${language}#report`}>
                {t("kv_ls_ask_cta")}
                <KvdIcon name="arrow" size={16} />
              </PrefetchLink>
            </div>
          </div>
        </div>
      </section>

      <section className="sec bg-soft" id="find" aria-labelledby="find-title">
        <div className="wrap find-cols">
          <div>
            <span className="kicker reveal">{t("kv_ls_find_k")}</span>
            <h2 className="h2 reveal" id="find-title">{fill(t("kv_ls_find_h"), vars)}</h2>
            <p className="sub reveal">{x.findSub}</p>
            <div className="kterm reveal">
              <span className="kr">차대번호</span>
              <div><b>{t("kv_ls_kterm_t")}</b><span>{t("kv_ls_kterm_d")}</span></div>
            </div>
          </div>
          <ol className="lsteps lsteps-v">
            {x.steps.map((s, i) => (
              <li className="reveal" style={{ ["--d" as string]: `${i * 0.06}s` }} key={s.t}>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <DeepSections id="ls-deep" sections={listingDeep(language, slug)} />

      <section className="sec" id="faq" aria-labelledby="faq-title">
        <div className="wrap faq-cols">
          <div className="faq-side">
            <span className="kicker reveal">{t("kv_ls_faq_k")}</span>
            <h2 className="h2 reveal" id="faq-title">{fill(t("kv_ls_faq_h"), vars)}</h2>
            <div className="help reveal">
              <b>{t("kv_ls_others")}</b>
              <div className="chips" style={{ marginTop: 10 }}>
                {others.map((o) => (
                  <PrefetchLink key={o.slug} href={`/${params.lang}/${o.slug}`}>{o.name}</PrefetchLink>
                ))}
              </div>
            </div>
            <p className="disclaimer reveal">{fill(t("kv_ls_disc"), vars)}</p>
          </div>
          <FaqList items={x.faqs.map((f) => ({ q: f.q, a: f.a }))} />
        </div>
      </section>

      <KvdCta />
    </div>
  );
}
