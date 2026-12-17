import { useMemo } from "react";
import { useTranslation } from "@/i18n/context";
import { SEOHead, usePageSeo, faqPageJsonLd } from "@/components/seo";
import { Crumbs, FaqList } from "@/components/kvd/blocks";
import { PrefetchLink } from "@/components/prefetch-link";
import { KvdIcon, type KvdIconName } from "@/components/kvd/sprite";
import { hiwCopy, type HiwCopy } from "@/content/hiw-copy";
import { rich } from "@/components/kvd/rich";

const SAMPLE_VIN = "KMHL14JA8PA123456";
const FIND_ICONS: KvdIconName[] = ["car", "plate", "file"];
const TRUST = [
  { icon: "check", t: "hiw_trust_speed" },
  { icon: "file", t: "hiw_trust_official" },
  { icon: "shield", t: "hiw_trust_refund" },
] as const;

function FindVisual({ c }: { c: HiwCopy }) {
  return (
    <div className="hs-card hv-find" dir="auto">
      {c.find.rows.map((r, i) => (
        <div className="hv-loc" key={r.t} style={{ ["--i" as string]: i }}>
          <span className="hv-ic" aria-hidden="true">
            <KvdIcon name={FIND_ICONS[i]} size={20} />
          </span>
          <div>
            <b>{r.t}</b>
            <small>{r.d}</small>
            <code dir="ltr" aria-hidden="true">{SAMPLE_VIN}</code>
          </div>
        </div>
      ))}
    </div>
  );
}

function ScanVisual({ c }: { c: HiwCopy }) {
  return (
    <div className="hs-card hv-scan" aria-hidden="true">
      <div className="hv-head">
        <span className="hv-pulse" />
        <b>{c.scan.head}</b>
        <code dir="ltr">{SAMPLE_VIN}</code>
      </div>
      <ul>
        {c.scan.rows.map((r, i) => (
          <li key={r.t} style={{ ["--i" as string]: i }}>
            <span>{r.t}</span>
            <span className="hv-st">
              <i className="wait" />
              <em className="done">
                <KvdIcon name="check" size={13} />
                {r.ok}
              </em>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PayVisual({ c }: { c: HiwCopy }) {
  return (
    <div className="hs-card hv-pay" aria-hidden="true">
      <div className="hv-head">
        <b>{c.pay.head}</b>
        <span className="hv-lock">
          <KvdIcon name="lock" size={14} />
          {c.pay.secure}
        </span>
      </div>
      <div className="hv-line">
        <span className="hv-doc"><KvdIcon name="file" size={18} /></span>
        <div>
          <b>{c.pay.line}</b>
          <code dir="ltr">{SAMPLE_VIN}</code>
        </div>
        <span className="hv-qty">× 1</span>
      </div>
      <div className="hv-methods">
        {c.pay.methods.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <div className="hv-refund">
        <KvdIcon name="shield" size={16} />
        {c.pay.refund}
      </div>
    </div>
  );
}

function ReadVisual({ c }: { c: HiwCopy }) {
  return (
    <div className="hs-card hv-read" aria-hidden="true">
      <div className="hv-head">
        <b>{c.read.car}</b>
        <span className="hv-tag">{c.sample}</span>
      </div>
      <ul>
        {c.read.rows.map((r) => (
          <li key={r.k}>
            <span>{r.k}</span>
            <b className={r.tone}>{r.v}</b>
          </li>
        ))}
      </ul>
      <div className="hv-foot">
        <span><KvdIcon name="down" size={14} />{c.read.pdf}</span>
        <span><KvdIcon name="check" size={14} />{c.read.saved}</span>
      </div>
    </div>
  );
}

export default function HowItWorks() {
  const { t, language } = useTranslation();
  const seo = usePageSeo("how_it_works");
  const c = hiwCopy(language);

  const faqs = useMemo(() => [1, 2, 3, 4, 5].map((n) => ({ q: t(`kv_faq${n}_q`), a: t(`kv_faq${n}_a`) })), [t]);
  const jsonLd = useMemo(() => faqPageJsonLd(faqs), [faqs]);

  const steps = [
    { id: "find", h: c.find.h, p: c.find.p, visual: <FindVisual c={c} /> },
    { id: "scan", h: c.scan.h, p: c.scan.p, visual: <ScanVisual c={c} /> },
    {
      id: "pay",
      h: c.pay.h,
      p: c.pay.p,
      visual: <PayVisual c={c} />,
      link: { href: `/${language}/pricing`, label: c.pay.link },
    },
    { id: "read", h: c.read.h, p: c.read.p, visual: <ReadVisual c={c} /> },
  ];

  return (
    <div className="hiw">
      <SEOHead
        title={seo.title}
        description={seo.description}
        lang={seo.lang}
        canonicalPath={seo.canonicalPath}
        ogImage={seo.ogImage}
        ogImageAlt={seo.ogImageAlt}
        jsonLd={jsonLd}
      />

      <section className="seo-hero hiw-hero">
        <div className="aurora a1" aria-hidden="true" />
        <div className="aurora a2" aria-hidden="true" />
        <div className="wrap">
          <Crumbs items={[{ label: t("kv_crumb_home"), href: `/${language}` }, { label: t("hiw_title") }]} />
          <div className="hiw-hero-grid">
            <div className="hiw-hero-copy">
              <span className="site-chip" style={{ marginTop: 18 }}>
                <i style={{ background: "var(--blue)" }} />
                {c.chip}
              </span>
              <h1>{t("hiw_title")}</h1>
              <p className="lead">{t("hiw_subtitle")}</p>
              <div className="hiw-actions">
                <PrefetchLink className="btn btn-dark btn-lg btn-shine" href={`/${language}#vin`}>
                  {c.cta.primary}
                  <KvdIcon name="arrow" size={20} />
                </PrefetchLink>
                <PrefetchLink className="btn btn-line btn-lg" href={`/${language}#report`}>
                  {c.cta.secondary}
                </PrefetchLink>
              </div>
              <div className="trust">
                {TRUST.map((x) => (
                  <span key={x.t}><KvdIcon name={x.icon} size={16} />{t(x.t)}</span>
                ))}
              </div>
            </div>

            <nav className="hiw-route" aria-label={c.routeTitle}>
              <p className="hr-h">{c.routeTitle}</p>
              <ol>
                {c.stages.map((s, i) => (
                  <li key={s.k} style={{ ["--i" as string]: i }}>
                    <a href={`#${steps[i].id}`}>
                      <span className="hr-n">{s.k}</span>
                      <span className="hr-t">
                        <b>{s.t}</b>
                        <small>{s.d}</small>
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      </section>

      <section className="sec hiw-steps" aria-label={t("hiw_title")}>
        <div className="wrap">
          {steps.map((s, i) => (
            <article className="hiw-step reveal" id={s.id} key={s.id}>
              <div className="hs-text">
                <span className="hs-n" aria-hidden="true">{c.stages[i].k}</span>
                <h2>{s.h}</h2>
                <p>{s.p}</p>
                {s.link ? (
                  <PrefetchLink className="hs-link" href={s.link.href}>
                    {s.link.label}
                    <KvdIcon name="arrow" size={16} />
                  </PrefetchLink>
                ) : null}
              </div>
              <div className="hs-visual">{s.visual}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="sec bg-soft hiw-know" aria-labelledby="know-title">
        <div className="wrap">
          <h2 className="h2 reveal" id="know-title">{c.know.h}</h2>
          <div className="hk-grid">
            {c.know.items.map((it, i) => (
              <div className="hk reveal" style={{ ["--d" as string]: `${i * 0.06}s` }} key={it.t}>
                <h3>{it.t}</h3>
                <p>{it.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="faq" aria-labelledby="faq-title">
        <div className="wrap faq-cols">
          <div className="faq-side">
            <span className="kicker reveal">{t("kv_faq_kicker")}</span>
            <h2 className="h2 reveal" id="faq-title">{rich(t("kv_faq_h2"))}</h2>
          </div>
          <FaqList items={faqs} />
        </div>
      </section>

      <section className="sec-sm" aria-labelledby="hiw-cta-title">
        <div className="wrap">
          <div className="cta hiw-cta reveal">
            <div className="aurora a1" aria-hidden="true" />
            <div className="aurora a2" aria-hidden="true" />
            <div className="hiw-cta-in">
              <h2 id="hiw-cta-title">{c.cta.h}</h2>
              <p>{c.cta.p}</p>
              <div className="hiw-actions">
                <PrefetchLink className="btn btn-lg btn-shine hiw-cta-primary" href={`/${language}#vin`}>
                  {c.cta.primary}
                  <KvdIcon name="arrow" size={20} />
                </PrefetchLink>
                <PrefetchLink className="btn btn-lg hiw-cta-ghost" href={`/${language}#report`}>
                  {c.cta.secondary}
                </PrefetchLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
