import { PrefetchLink } from "@/components/prefetch-link";
import { useTranslation } from "@/i18n/context";
import { INDEXED_BRANDS, PRIORITY_BRAND_SLUGS } from "@/content/brands/brands";

/**
 * "Korean VIN checks by brand" band used on the guide pages.
 * `all` lists every indexable brand page (the main guide); otherwise just the five high-demand ones.
 */
export function GuideBrandLinks({ all }: { all?: boolean }) {
  const { t, language } = useTranslation();
  const list = all
    ? INDEXED_BRANDS
    : INDEXED_BRANDS.filter((b) => (PRIORITY_BRAND_SLUGS as readonly string[]).includes(b.slug));

  return (
    <section className="sec" aria-labelledby="by-brand-title">
      <div className="wrap">
        <span className="kicker reveal">{t("kv_gd_brands_k")}</span>
        <h2 className="h2 reveal" id="by-brand-title">{t("kv_gd_brands_h")}</h2>
        <p className="sub reveal" style={{ maxWidth: 640, marginTop: 12 }}>{t("kv_gd_brands_p")}</p>
        <div className="chips" style={{ marginTop: 20 }}>
          {list.map((b) => (
            <PrefetchLink key={b.slug} href={`/${language}/${b.slug}`}>{b.name}</PrefetchLink>
          ))}
        </div>
      </div>
    </section>
  );
}
