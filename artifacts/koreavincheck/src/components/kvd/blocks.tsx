import type { ReactNode } from "react";
import { PrefetchLink } from "@/components/prefetch-link";
import { HeroVinForm } from "@/components/hero-vin-form";
import { useTranslation } from "@/i18n/context";
import { useVinCheckout } from "@/hooks/use-vin-checkout";
import { rich } from "@/components/kvd/rich";
import { KvdIcon, type KvdIconName } from "@/components/kvd/sprite";

/** Dark closing block with a VIN form (design reference `cta` partial). */
export function KvdCta({ title, text }: { title?: string; text?: string }) {
  const { t, language } = useTranslation();
  const v = useVinCheckout();
  const placeholder = t("vin_placeholder");
  return (
    <section className="sec-sm" aria-labelledby="cta-title">
      <div className="wrap">
        <div className="cta reveal">
          <div className="aurora a1" aria-hidden="true" />
          <div className="aurora a2" aria-hidden="true" />
          <div className="aurora a3" aria-hidden="true" />
          <div className="cta-in">
            <div>
              <h2 id="cta-title">{rich(title ?? t("kv_cta_h2"))}</h2>
              <p>{text ?? t("kv_cta_p")}</p>
            </div>
            <HeroVinForm
              vin={v.vin}
              onVinChange={v.setVin}
              onSubmit={v.submit}
              error={v.error}
              disabled={v.disabled}
              placeholder={placeholder}
              helpVariant="on-dark"
              plateLabel={t("kv_cta_vin")}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export type Crumb = { label: string; href?: string };

export function Crumbs({ items }: { items: Crumb[] }) {
  const { t } = useTranslation();
  return (
    <ol className="crumbs" aria-label={t("kv_breadcrumb")}>
      {items.map((c, i) => (
        <li key={`${c.label}-${i}`} aria-current={!c.href ? "page" : undefined}>
          {c.href ? <PrefetchLink href={c.href}>{c.label}</PrefetchLink> : c.label}
        </li>
      ))}
    </ol>
  );
}

export function FaqList({ items, openFirst = true }: { items: { q: string; a: ReactNode }[]; openFirst?: boolean }) {
  return (
    <div className="faq-list">
      {items.map((it, i) => (
        <details className="reveal" key={it.q} open={openFirst && i === 0}>
          <summary>
            {it.q}
            <span className="pl" aria-hidden="true" />
          </summary>
          <div className="ans">{typeof it.a === "string" ? <p>{it.a}</p> : it.a}</div>
        </details>
      ))}
    </div>
  );
}

export function IncludeGrid({ items }: { items: { icon: KvdIconName; t: string; d?: string }[] }) {
  const { t } = useTranslation();
  return (
    <div className="incl">
      {items.map((it, i) => (
        <div className="reveal" style={{ ["--d" as string]: `${(i % 4) * 0.05}s` }} key={it.t}>
          <KvdIcon name={it.icon} size={24} />
          <b>{t(it.t)}</b>
          {it.d ? <span>{t(it.d)}</span> : null}
        </div>
      ))}
    </div>
  );
}
