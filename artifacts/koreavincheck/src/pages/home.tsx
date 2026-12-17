import { Fragment, useMemo } from "react";
import { useTranslation } from "@/i18n/context";
import { SEOHead, usePageSeo, organizationJsonLd } from "@/components/seo";
import { HeroVinForm } from "@/components/hero-vin-form";
import { PrefetchLink } from "@/components/prefetch-link";
import { KvdIcon } from "@/components/kvd/sprite";
import { KvdRoad } from "@/components/kvd/road";
import { KvdSkyline } from "@/components/kvd/skyline";
import { KvdReportCard } from "@/components/kvd/report-card";
import { KvdTruth } from "@/components/kvd/truth";
import { KvdPlans } from "@/components/kvd/plans";
import { SampleReport } from "@/components/kvd/sample-report";
import { KvdCta } from "@/components/kvd/blocks";
import { rich } from "@/components/kvd/rich";
import { useVinCheckout } from "@/hooks/use-vin-checkout";

const BRANDS: [string, string][] = [
  ["Hyundai", "현대"], ["Kia", "기아"], ["Genesis", "제네시스"], ["BMW", "비엠더블유"],
  ["Mercedes-Benz", "벤츠"], ["Audi", "아우디"], ["Volkswagen", "폭스바겐"], ["Toyota", "토요타"],
  ["Lexus", "렉서스"], ["Volvo", "볼보"], ["Tesla", "테슬라"], ["Porsche", "포르쉐"], ["KGM", "KG모빌리티"],
];

const BRAND_TILES: { slug: string; name: string; kr: string; made: boolean }[] = [
  { slug: "hyundai-vin-check", name: "Hyundai", kr: "현대", made: true },
  { slug: "kia-vin-check", name: "Kia", kr: "기아", made: true },
  { slug: "genesis-vin-check", name: "Genesis", kr: "제네시스", made: true },
  { slug: "kgm-vin-check", name: "KGM · SsangYong", kr: "KG모빌리티", made: true },
  { slug: "renault-korea-vin-check", name: "Renault Korea", kr: "르노코리아", made: true },
  { slug: "bmw-vin-check", name: "BMW", kr: "비엠더블유", made: false },
  { slug: "mercedes-benz-vin-check", name: "Mercedes-Benz", kr: "메르세데스-벤츠", made: false },
  { slug: "audi-vin-check", name: "Audi", kr: "아우디", made: false },
  { slug: "tesla-vin-check", name: "Tesla", kr: "테슬라", made: false },
  { slug: "lexus-vin-check", name: "Lexus", kr: "렉서스", made: false },
];

const MORE_BRANDS: [string, string][] = [
  ["Chevrolet Korea", "chevrolet-korea-vin-check"],
  ["Volkswagen", "volkswagen-vin-check"],
  ["Toyota", "toyota-vin-check"],
  ["Volvo", "volvo-vin-check"],
  ["Porsche", "porsche-vin-check"],
];

function MarqueeRun({ hidden = false }: { hidden?: boolean }) {
  return (
    <>
      {BRANDS.map(([name, kr]) => (
        <Fragment key={`${name}${hidden ? "-h" : ""}`}>
          <span aria-hidden={hidden || undefined}>
            {name} <small>{kr}</small>
          </span>
          <i />
        </Fragment>
      ))}
    </>
  );
}

export default function Home() {
  const { t, language } = useTranslation();
  const hero = useVinCheckout({ readUrlVin: true });
  const seo = usePageSeo("home");
  const orgJsonLd = useMemo(
    () =>
      organizationJsonLd(
        typeof window !== "undefined" ? window.location.origin : "https://koreavincheck.com",
        seo.description,
      ),
    [seo.description],
  );
  const placeholder = t("vin_placeholder");
  const brandsMore = t("kv_br_home_more")
    .split("{list}")
    .map((part, i, arr) => (
      <Fragment key={i}>
        {part}
        {i < arr.length - 1
          ? MORE_BRANDS.map(([name, slug], j) => (
              <Fragment key={slug}>
                {j > 0 ? (language === "ar" ? "، " : ", ") : null}
                <PrefetchLink href={`/${language}/${slug}`}>{name}</PrefetchLink>
              </Fragment>
            ))
          : null}
      </Fragment>
    ));

  return (
    <>
      <SEOHead
        title={seo.title}
        description={seo.description}
        lang={seo.lang}
        canonicalPath={seo.canonicalPath}
        ogImage={seo.ogImage}
        ogImageAlt={seo.ogImageAlt}
        jsonLd={orgJsonLd}
      />

      {/* ===================== HERO ===================== */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-grid-bg" aria-hidden="true" />
        <div className="aurora a1" aria-hidden="true" />
        <div className="aurora a2" aria-hidden="true" />
        <div className="aurora a3" aria-hidden="true" />
        <KvdSkyline />
        <KvdRoad />

        <div className="wrap hero-cols">
          <div>
            <h1 id="hero-title" className="reveal hero-h1" style={{ ["--d" as string]: ".05s" }}>
              {rich(t("kv_hero_h1"))}
            </h1>
            <p className="lead reveal" style={{ ["--d" as string]: ".1s" }}>{t("kv_hero_lead")}</p>

            <div id="vin" className="reveal" style={{ ["--d" as string]: ".15s" }}>
              <HeroVinForm
                vin={hero.vin}
                onVinChange={hero.setVin}
                onSubmit={hero.submit}
                error={hero.error}
                disabled={hero.disabled}
                placeholder={placeholder}
                typer
              />
            </div>

            <div className="trust reveal" style={{ ["--d" as string]: ".2s" }}>
              <span><KvdIcon name="check" size={16} />{t("kv_trust_brands")}</span>
              <span><KvdIcon name="check" size={16} />{t("kv_trust_photos")}</span>
            </div>
          </div>

          <KvdReportCard />
        </div>
      </section>

      {/* ===================== BRAND MARQUEE ===================== */}
      <div className="marquee" aria-label={t("kv_marquee_aria")}>
        <div className="marquee-track">
          <MarqueeRun />
          <MarqueeRun hidden />
        </div>
      </div>

      {/* ===================== LISTING VS RECORD ===================== */}
      <section className="sec" aria-labelledby="vs-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker reveal">{t("kv_why_kicker")}</span>
              <h2 className="h2 reveal" id="vs-title">{rich(t("kv_vs_h2"))}</h2>
            </div>
            <p className="sub reveal">{t("kv_vs_sub")}</p>
          </div>
          <KvdTruth />
        </div>
      </section>

      {/* ===================== SAMPLE REPORT ===================== */}
      <section className="sec bg-soft" id="report" aria-labelledby="report-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker reveal">{t("kv_nav_sample")}</span>
              <h2 className="h2 reveal" id="report-title">{t("kv_sr_h2")}</h2>
            </div>
            <p className="sub reveal">{t("kv_sr_sub")}</p>
          </div>
          <SampleReport />
        </div>
      </section>

      {/* ===================== HOW IT WORKS ===================== */}
      <section className="sec" id="how" aria-labelledby="how-title">
        <div className="wrap" style={{ textAlign: "center" }}>
          <span className="kicker reveal">{t("kv_how_kicker")}</span>
          <h2 className="h2 reveal" id="how-title">{t("kv_how_h2")}</h2>
          <div className="steps">
            <div className="steps-line" aria-hidden="true"><i /></div>
            {[1, 2, 3].map((n) => (
              <div className="step" key={n}>
                <div className="n"><span>{n}</span></div>
                <h3>{t(`kv_how${n}_t`)}</h3>
                <p>{t(`kv_how${n}_d`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== PRICING ===================== */}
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

      {/* ===================== BRANDS ===================== */}
      <section className="sec" id="brands" aria-labelledby="brands-title">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker reveal">{t("kv_brands_kicker")}</span>
              <h2 className="h2 reveal" id="brands-title">{rich(t("kv_brands_h2"))}</h2>
            </div>
            <p className="sub reveal">{t("kv_brands_sub")}</p>
          </div>
          <div className="brands">
            {BRAND_TILES.map((b) => (
              <PrefetchLink className="brand-tile reveal" href={`/${language}/${b.slug}`} key={b.name}>
                <b>{b.name}</b>
                <span className="kr">{b.kr}</span>
                <span className={b.made ? "origin kr-made" : "origin imp"}>{b.made ? t("kv_made_in_korea") : t("kv_imported")}</span>
              </PrefetchLink>
            ))}
          </div>
          <p className="brands-more reveal">{brandsMore}</p>
        </div>
      </section>

      {/* ===================== FAQ ===================== */}
      <section className="sec bg-soft" id="faq" aria-labelledby="faq-title">
        <div className="wrap faq-cols">
          <div className="faq-side">
            <span className="kicker reveal">{t("kv_faq_kicker")}</span>
            <h2 className="h2 reveal" id="faq-title">{t("kv_faq_h2")}</h2>
            <div className="help reveal">
              <b>{t("kv_faq_help_t")}</b>
              <p>{t("kv_faq_help_d")}</p>
              <PrefetchLink className="btn btn-soft" href={`/${language}/korean-vin-check`}>
                {t("kv_faq_help_cta")} <KvdIcon name="arrow" size={16} />
              </PrefetchLink>
            </div>
          </div>
          <div className="faq-list">
            {[1, 2, 3, 4, 5].map((n) => (
              <details className="reveal" key={n} open={n === 1}>
                <summary>{t(`kv_faq${n}_q`)}<span className="pl" aria-hidden="true" /></summary>
                <div className="ans"><p>{t(`kv_faq${n}_a`)}</p></div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <KvdCta />
    </>
  );
}
