import { useEffect, useState, type ReactNode } from "react";
import { Crumbs, type Crumb } from "@/components/kvd/blocks";
import { useTranslation } from "@/i18n/context";

/** `.seo-hero` header used by every content page (design reference `seo-hero`). */
export function SeoHero({
  crumbs,
  h1,
  lead,
  children,
  compact,
  eyebrow,
  glyph,
  aside,
}: {
  crumbs: Crumb[];
  h1: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  compact?: boolean;
  /** Small accent chip above the h1 (guide pages). */
  eyebrow?: ReactNode;
  /** Decorative Hangul watermark behind the hero (guide pages). */
  glyph?: string;
  /** Decorative visual shown beside the copy on wide screens (guide pages). */
  aside?: ReactNode;
}) {
  const copy = (
    <>
      {eyebrow ? (
        <span className="site-chip" style={{ marginTop: 18 }}>
          <i style={{ background: "var(--gx, var(--blue))" }} />
          {eyebrow}
        </span>
      ) : null}
      <h1>{h1}</h1>
      {lead ? <p className="lead">{lead}</p> : null}
      {children}
    </>
  );
  return (
    <section className="seo-hero" style={compact ? { paddingBottom: 48 } : undefined}>
      <div className="aurora a1" aria-hidden="true" />
      <div className="aurora a2" aria-hidden="true" />
      {glyph ? (
        <span className="gx-glyph" aria-hidden="true" lang="ko">
          {glyph}
        </span>
      ) : null}
      <div className="wrap">
        <Crumbs items={crumbs} />
        {aside ? (
          <div className="sh-cols">
            <div className="sh-main">{copy}</div>
            <div className="sh-aside">{aside}</div>
          </div>
        ) : (
          copy
        )}
      </div>
    </section>
  );
}

export type TocItem = { id: string; label: string };

/** `.seo-layout` with sticky "On this page" TOC + `.prose` article (design reference `legal` / guide layout). */
export function ProseLayout({
  toc,
  children,
  legal,
  articleClass,
}: {
  toc: TocItem[];
  children: ReactNode;
  legal?: boolean;
  articleClass?: string;
}) {
  const { t } = useTranslation();
  const [active, setActive] = useState(toc[0]?.id ?? "");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || toc.length === 0) return;
    const els = toc.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [toc]);

  return (
    <div className="sec">
      <div className="wrap seo-layout">
        <nav className="toc" aria-label={t("kv_on_this_page")}>
          <h2>{t("kv_on_this_page")}</h2>
          <ol>
            {toc.map((i) => (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  className={active === i.id ? "active" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(i.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    setActive(i.id);
                  }}
                >
                  {i.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className={[legal ? "prose legal" : "prose", articleClass].filter(Boolean).join(" ")}>{children}</article>
      </div>
    </div>
  );
}
