import { useEffect } from "react";

const REVEAL_SEL = ".kvd .reveal, .kvd .vs-row, .kvd .steps, .kvd .chart-wrap, .kvd [data-count]";

function countUp(el: HTMLElement, reduce: boolean) {
  const end = parseFloat(el.dataset.count ?? "0");
  const prefix = el.dataset.prefix ?? "";
  const suffix = el.dataset.suffix ?? "";
  const fmt = (n: number) => prefix + Math.round(n).toLocaleString("en-US") + suffix;
  if (reduce) {
    el.textContent = fmt(end);
    return;
  }
  const t0 = performance.now();
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / 1400);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(end * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Site-wide behaviours from the design reference, delegated so any page can opt in with markup alone:
 *  - `.reveal` / `.vs-row` / `.steps` / `.chart-wrap` / `[data-count]` get `.in` when scrolled into view
 *  - hero cards tilt toward the pointer on hover-capable devices
 */
export function useKvdBehaviors() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new WeakSet<Element>();

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const en of entries) {
                if (!en.isIntersecting) continue;
                const el = en.target as HTMLElement;
                el.classList.add("in");
                if (el.dataset.count) countUp(el, reduce);
                io?.unobserve(el);
              }
            },
            { threshold: 0.18, rootMargin: "0px 0px -40px 0px" },
          )
        : null;

    const scan = () => {
      document.querySelectorAll<HTMLElement>(REVEAL_SEL).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (io) io.observe(el);
        else {
          el.classList.add("in");
          if (el.dataset.count) countUp(el, reduce);
        }
      });
    };
    scan();
    let raf = 0;
    const mo = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Hero card tilt
    let tiltRaf = 0;
    let ev: PointerEvent | null = null;
    let tiltHero: HTMLElement | null = null;
    const canTilt = !reduce && window.matchMedia("(hover:hover)").matches;
    const onMove = (e: PointerEvent) => {
      const hero = (e.target as HTMLElement | null)?.closest?.<HTMLElement>(".kvd .hero, .kvd .seo-hero, .kvd .lhero");
      if (!hero) {
        if (tiltHero) resetTilt(tiltHero);
        tiltHero = null;
        return;
      }
      tiltHero = hero;
      ev = e;
      if (tiltRaf) return;
      tiltRaf = requestAnimationFrame(() => {
        tiltRaf = 0;
        if (!ev || !tiltHero) return;
        const card = tiltHero.querySelector<HTMLElement>(".rc, .live-card, .lmock, .vis-card");
        if (!card) return;
        const c = card.getBoundingClientRect();
        const dx = (ev.clientX - (c.left + c.width / 2)) / c.width;
        const dy = (ev.clientY - (c.top + c.height / 2)) / c.height;
        card.style.setProperty("--ry", (Math.max(-1, Math.min(1, dx)) * 5).toFixed(2) + "deg");
        card.style.setProperty("--rx", (Math.max(-1, Math.min(1, -dy)) * 4).toFixed(2) + "deg");
      });
    };
    const resetTilt = (hero: HTMLElement) => {
      const card = hero.querySelector<HTMLElement>(".rc, .live-card, .lmock, .vis-card");
      card?.style.setProperty("--rx", "0deg");
      card?.style.setProperty("--ry", "0deg");
    };
    if (canTilt) document.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      io?.disconnect();
      mo.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (canTilt) document.removeEventListener("pointermove", onMove);
    };
  }, []);
}
