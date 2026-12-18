import { useCallback, useEffect, useMemo, useState } from "react";
import { KvdIcon, type KvdIconName } from "@/components/kvd/sprite";
import { cn } from "@/lib/utils";

export type VinReportNavItem = {
  id: string;
  label: string;
  icon: KvdIconName;
  /** Count / check badge in the sidebar. */
  badge?: string | number | null;
  tone?: "r" | "g" | "n";
  /** When false, tab is omitted. Default true. */
  show?: boolean;
};

type SideFact = { label: string; value: string; valueClass?: string };

type Props = {
  title: string;
  vin: string;
  year?: string | number | null;
  photo?: string | null;
  plate?: string | null;
  facts?: SideFact[];
  nav: VinReportNavItem[];
  sectionsLabel: string;
  children: React.ReactNode;
  className?: string;
};

/**
 * Live report shell matching the homepage sample (`.rx` / `.rx-full`):
 * ink sidebar with photo + section tabs, white document main that scrolls all panels.
 */
export function VinReportExplorer({
  title,
  vin,
  year,
  photo,
  plate,
  facts = [],
  nav,
  sectionsLabel,
  children,
  className,
}: Props) {
  const items = useMemo(
    () => nav.filter((n) => n.show !== false),
    [nav],
  );
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const [menuOpen, setMenuOpen] = useState(false);

  const activeIndex = Math.max(0, items.findIndex((n) => n.id === activeId));
  const active = items[activeIndex] ?? items[0];

  const scrollTo = useCallback((id: string) => {
    setActiveId(id);
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, []);

  useEffect(() => {
    if (items.length === 0) return;
    const nodes = items
      .map((n) => document.getElementById(n.id))
      .filter((n): n is HTMLElement => !!n);
    if (nodes.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) setActiveId(visible.target.id);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] },
    );
    for (const n of nodes) io.observe(n);
    return () => io.disconnect();
  }, [items]);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".rx-mnav")) setMenuOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuOpen]);

  const step = (delta: number) => {
    if (items.length === 0) return;
    const next = (activeIndex + delta + items.length) % items.length;
    scrollTo(items[next]!.id);
  };

  return (
    <div className={cn("rx-full", className)}>
      <div className="rx">
        <aside className="rx-side print:hidden">
          <div className="rx-car">
            {photo ? (
              <div className="rx-photo">
                <div className="photo-real">
                  <img src={photo} alt={title} loading="eager" decoding="async" />
                </div>
              </div>
            ) : null}
            {plate ? <span className="kplate">{plate}</span> : null}
            <b>
              {title}
              {year != null && String(year).trim() ? <span> {year}</span> : null}
            </b>
            <small>VIN {vin}</small>
            {facts.length > 0 ? (
              <dl className="rx-facts">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd className={f.valueClass}>{f.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>

          <div className="rx-tabs" role="tablist" aria-label={sectionsLabel} aria-orientation="vertical">
            {items.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className="rx-tab"
                role="tab"
                aria-selected={activeId === tab.id}
                onClick={() => scrollTo(tab.id)}
              >
                <KvdIcon name={tab.icon} size={18} />
                {tab.label}
                {tab.badge != null && String(tab.badge) !== "" ? (
                  <span className={cn("rx-n", tab.tone ?? "n")}>{tab.badge}</span>
                ) : null}
              </button>
            ))}
          </div>
        </aside>

        <div className="rx-main vin-report-screen">
          <div className="rx-mnav print:hidden" data-mnav>
            <button type="button" className="mn-btn mn-prev" aria-label="Previous section" onClick={() => step(-1)}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className="mn-cur"
              aria-expanded={menuOpen}
              aria-haspopup="true"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span className="mn-n">
                {activeIndex + 1}/{items.length || 1}
              </span>
              <b className="mn-t">{active?.label ?? ""}</b>
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" className="mn-btn mn-next" aria-label="Next section" onClick={() => step(1)}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="mn-menu" hidden={!menuOpen}>
              {items.map((tab, i) => (
                <button
                  key={tab.id}
                  type="button"
                  className={cn(activeId === tab.id && "on")}
                  onClick={() => scrollTo(tab.id)}
                >
                  <KvdIcon name={tab.icon} size={18} />
                  <span>{tab.label}</span>
                  {tab.badge != null && String(tab.badge) !== "" ? (
                    <span className={cn("rx-n", tab.tone ?? "n")}>{tab.badge}</span>
                  ) : null}
                </button>
              ))}
            </div>
            <div className="mn-prog" aria-hidden="true">
              <i style={{ width: `${((activeIndex + 1) / Math.max(1, items.length)) * 100}%` }} />
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
