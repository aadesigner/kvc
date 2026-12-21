import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { PrefetchLink } from "@/components/prefetch-link";
import { HUB_SLUG, LISTINGS } from "@/content/listings/sites";
import { IMPORT_BRANDS, KR_BRANDS } from "@/content/brands/brands";
import { useTranslation } from "@/i18n/context";
import { useAuth } from "@/lib/auth-context";
import { KvdIcon } from "@/components/kvd/sprite";
import { setStoredLangPreference } from "@/lib/lang-preference";
import { LANG_PICKER_OPTIONS, localeHomePath } from "@/lib/languages";
import { dashboardPath } from "@/lib/dashboard-nav";
import { cn } from "@/lib/utils";

const SUPPORT_EMAIL = "info@koreavincheck.com";

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  // Accordions on small screens, always open on larger ones (same rule as the design reference).
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const sync = () => setOpen(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <details
      ref={detailsRef}
      className="fcol"
      open={open}
      onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
    >
      <summary
        className="fh"
        onClick={(e) => {
          // Columns only collapse on phones.
          if (!window.matchMedia("(max-width: 760px)").matches) e.preventDefault();
        }}
      >
        {title}
        <KvdIcon name="arrow" size={14} />
      </summary>
      <nav aria-label={title}>{children}</nav>
    </details>
  );
}

function isCheckoutPath(path: string, lang: string): boolean {
  const rest = path.replace(new RegExp(`^/${lang}`), "").replace(/\/+$/, "") || "/";
  const seg = rest.split("/")[1] ?? "";
  return seg === "checkout" || (seg === "credits" && rest.endsWith("/checkout"));
}

/** Pages where the floating “Check a car’s history” pill is not useful. */
function hidesMobileCta(path: string, lang: string): boolean {
  const rest = path.replace(new RegExp(`^/${lang}`), "").replace(/\/+$/, "") || "/";
  const seg = rest.split("/")[1] ?? "";
  if (isCheckoutPath(path, lang)) return true;
  if (["sign-in", "sign-up", "forgot-password", "reset-password", "set-password"].includes(seg)) return true;
  if (seg === "vin" && rest !== "/vin/processing") return true;
  return false;
}

/** Pill pinned to the bottom of the screen on phones; hides near forms and the footer. */
export function KvdMobileCta() {
  const { t, language } = useTranslation();
  const [location, setLocation] = useLocation();
  const [shown, setShown] = useState(false);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const onCheckout = hidesMobileCta(location, language);

  useEffect(() => {
    setShown(false);
    if (onCheckout) return;
    if (!("IntersectionObserver" in window)) return;
    const seen = new Set<Element>();
    let blocked = false;
    const update = () => {
      setShown(!blocked && seen.size === 0 && window.scrollY > 380);
    };
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) seen.add(en.target);
        else seen.delete(en.target);
      }
      update();
    });
    // Forms mount after route paint — observe once they exist.
    const targets = new Set<Element>();
    const scan = () => {
      document.querySelectorAll(".kvd [data-vin-form], .kvd .footer").forEach((el) => {
        if (!targets.has(el)) {
          targets.add(el);
          io.observe(el);
        }
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    const onFocusIn = (e: FocusEvent) => {
      if ((e.target as HTMLElement | null)?.matches?.("input, textarea, select")) {
        blocked = true;
        update();
      }
    };
    const onFocusOut = () => {
      blocked = false;
      update();
    };
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", update);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, [location, onCheckout]);

  const onClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const target = document.querySelector<HTMLElement>(".kvd .hero .vin-form, .kvd .seo-hero .vin-form, .kvd .lhero .vin-form, .kvd [data-vin-form]");
      if (!target) {
        setLocation(`/${language}#vin`);
        return;
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      window.setTimeout(() => target.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }), 500);
    },
    [language, setLocation],
  );

  if (onCheckout) return null;

  return (
    <div className={cn("mcta", shown && "show")} id="mcta" aria-hidden={!shown}>
      <a className="mc-pill" href={`/${language}#vin`} tabIndex={shown ? 0 : -1} ref={linkRef} onClick={onClick}>
        <span className="mc-ic" aria-hidden="true"><KvdIcon name="shield" size={16} /></span>
        <span className="mc-lbl">{t("kv_mcta")}</span>
        <span className="mc-arr" aria-hidden="true"><KvdIcon name="arrow" size={16} /></span>
      </a>
    </div>
  );
}

export function Footer() {
  const { t, language, setLanguage } = useTranslation();
  const { isSignedIn, isLoaded } = useAuth();
  const L = (path: string) => `/${language}/${path}`;

  return (
    <>
      <footer className="footer print:hidden">
        <div className="wrap">
          <div className="ftop">
            <div className="fabout">
              <PrefetchLink className="brand" href={`/${language}`} aria-label={t("kv_home_aria")}>
                <KvdIcon name="logo" size={34} />
                <span>
                  KoreaVIN<b>Check</b>
                </span>
              </PrefetchLink>
              <p className="fdesc">{t("kv_footer_desc")}</p>
              <a className="fmail" href={`mailto:${SUPPORT_EMAIL}`}>
                <span>{t("kv_footer_questions")}</span>
                <b>{SUPPORT_EMAIL}</b>
              </a>
              <ul className="ftrust">
                <li><KvdIcon name="lock" size={15} />{t("kv_trust_secure")}</li>
                <li><KvdIcon name="shield" size={15} />{t("kv_trust_private")}</li>
              </ul>
              <div className="flang" role="group" aria-label={t("kv_footer_language")}>
                <span className="flang-l">{t("kv_footer_language")}</span>
                <div className="flang-opts">
                  {LANG_PICKER_OPTIONS.map((l) => (
                    <PrefetchLink
                      key={l.code}
                      href={localeHomePath(l.code)}
                      lang={l.hreflang}
                      aria-current={l.code === language ? "page" : undefined}
                      onClick={() => {
                        setStoredLangPreference(l.code);
                        setLanguage(l.code);
                      }}
                    >
                      {l.label}
                    </PrefetchLink>
                  ))}
                </div>
              </div>
            </div>

            <div className="fcols">
              <div className="fstack">
              <FooterCol title={t("kv_br_ft_kr")}>
                {KR_BRANDS.map((b) => (
                  <PrefetchLink key={b.slug} href={L(b.slug)}>{b.name}</PrefetchLink>
                ))}
              </FooterCol>

              <FooterCol title={t("kv_footer_checks")}>
                <PrefetchLink href={L("korea-car-history")}>{t("kv_footer_history")}</PrefetchLink>
                <PrefetchLink href={L("korean-accident-history")}>{t("kv_footer_accident")}</PrefetchLink>
                <PrefetchLink href={L("korean-mileage-check")}>{t("kv_footer_mileage")}</PrefetchLink>
                <PrefetchLink href={L("korean-vin-check")}>{t("kv_chk_guide")}</PrefetchLink>
              </FooterCol>
              </div>

              <div className="fstack">
              <FooterCol title={t("kv_br_ft_imp")}>
                {IMPORT_BRANDS.map((b) => (
                  <PrefetchLink key={b.slug} href={L(b.slug)}>{b.name}</PrefetchLink>
                ))}
              </FooterCol>
              </div>

              <div className="fstack">
              <FooterCol title={t("kv_footer_sites")}>
                {LISTINGS.map((s) => (
                  <PrefetchLink key={s.slug} href={L(s.slug)}>{s.name}</PrefetchLink>
                ))}
                <PrefetchLink href={L(HUB_SLUG)}>{t("kv_ls_all")}</PrefetchLink>
              </FooterCol>
              </div>

              <div className="fstack">
              <FooterCol title={t("kv_footer_company")}>
                <PrefetchLink href={L("pricing")}>{t("pricing")}</PrefetchLink>
                <PrefetchLink href={L("how-it-works")}>{t("nav_how_it_works")}</PrefetchLink>
                <PrefetchLink href={L("faq")}>{t("nav_faq")}</PrefetchLink>
              </FooterCol>
              </div>


            </div>
          </div>

          <div className="fbottom">
            <span>
              © {new Date().getFullYear()} KoreaVINCheck · {t("kv_footer_disclaimer")}
            </span>
            <nav aria-label={t("kv_footer_legal")}>
              <PrefetchLink href={L("privacy")}>{t("privacy")}</PrefetchLink>
              <PrefetchLink href={L("terms")}>{t("terms")}</PrefetchLink>
              <PrefetchLink href={L("refunds")}>{t("kv_footer_refunds")}</PrefetchLink>
              <PrefetchLink href={`${L("privacy")}#cookies`}>{t("cookies")}</PrefetchLink>
            </nav>
          </div>
        </div>
        <div className="fbig" aria-hidden="true">
          KoreaVIN<span>Check</span>
        </div>
      </footer>
      <KvdMobileCta />
    </>
  );
}
