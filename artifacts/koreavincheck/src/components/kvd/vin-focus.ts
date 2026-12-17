/** Scroll the page's primary VIN form into view and focus its field (used by CTAs). Returns false if none exists. */
export function focusVinForm(selector = ".kvd .hero .vin-form, .kvd .seo-hero .vin-form, .kvd .lhero .vin-form, .kvd [data-vin-form]"): boolean {
  const target = document.querySelector<HTMLElement>(selector);
  if (!target) return false;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  window.setTimeout(() => target.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }), 450);
  return true;
}
