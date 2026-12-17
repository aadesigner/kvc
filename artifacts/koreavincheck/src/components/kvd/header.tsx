import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { PrefetchLink } from "@/components/prefetch-link";
import { useTranslation, ensureDict } from "@/i18n/context";
import { useAuth } from "@/lib/auth-context";
import { KvdIcon } from "@/components/kvd/sprite";
import { FlagImg } from "@/components/flag-img";
import { setStoredLangPreference } from "@/lib/lang-preference";
import { LANG_PICKER_OPTIONS, isSupportedLang, replaceLangInPath, type Language } from "@/lib/languages";
import { dashboardPath } from "@/lib/dashboard-nav";
import { cn } from "@/lib/utils";
import { HUB_SLUG, LISTINGS } from "@/content/listings/sites";
import { BRANDS } from "@/content/brands/brands";

const POPULAR_BRANDS = [
  "hyundai-vin-check",
  "kia-vin-check",
  "genesis-vin-check",
  "bmw-vin-check",
  "mercedes-benz-vin-check",
  "tesla-vin-check",
  "toyota-vin-check",
];

const CHECKS = [
  { path: "korea-car-history", icon: "road", t: "kv_chk_history", d: "kv_chk_history_d" },
  { path: "korean-accident-history", icon: "wreck", t: "kv_chk_accident", d: "kv_chk_accident_d" },
  { path: "korean-mileage-check", icon: "gauge", t: "kv_chk_mileage", d: "kv_chk_mileage_d" },
  { path: "korean-vin-check", icon: "plate", t: "kv_chk_guide", d: "kv_chk_guide_d" },
] as const;

export function LangPicker() {
  const { language, setLanguage, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const current = LANG_PICKER_OPTIONS.find((l) => l.code === language) ?? LANG_PICKER_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (code: string) => {
    if (!isSupportedLang(code)) return;
    const next: Language = code;
    const path = replaceLangInPath(window.location.pathname, language, next);
    const target = `${path}${window.location.search}${window.location.hash}`;
    setOpen(false);
    void ensureDict(next)
      .catch(() => undefined)
      .finally(() => {
        setStoredLangPreference(next);
        setLanguage(next);
        setLocation(target);
      });
  };

  return (
    <div className="langpick" ref={ref}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("kv_lang_label")}
        onClick={() => setOpen((v) => !v)}
      >
        <FlagImg code={current.flag} variant="nav" size={18} alt="" />
        <span className="lname">{current.short}</span>
        <svg className="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <ul className={cn(open && "open")} role="listbox" aria-label={t("kv_lang_label")}>
        {LANG_PICKER_OPTIONS.map((l) => (
          <li key={l.code}>
            <a
              href={replaceLangInPath(typeof window === "undefined" ? `/${language}` : window.location.pathname, language, l.code)}
              aria-current={l.code === language ? "true" : undefined}
              lang={l.hreflang}
              tabIndex={open ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                choose(l.code);
              }}
            >
              <span className="flex items-center gap-2.5">
                <FlagImg code={l.flag} variant="list" size={16} alt="" />
                {l.label}
              </span>
              <small>{l.short}</small>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function KvdHeader() {
  const { t, language } = useTranslation();
  const { isSignedIn, isLoaded, user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const ddRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDdOpen(false);
  }, [location]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ddRef.current && !ddRef.current.contains(e.target as Node)) setDdOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDdOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("click", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const isAdmin = user?.isAdmin === true || user?.isEditor === true;
  const here = (seg: string) => location.includes(`/${seg}`);
  const initial = (user?.name ?? user?.email ?? "?").trim().charAt(0).toUpperCase();

  const onCheckVin = useCallback(
    (e: React.MouseEvent) => {
      const form = document.querySelector<HTMLElement>(".kvd .hero .vin-form, .kvd .seo-hero .vin-form, .kvd .lhero .vin-form");
      if (!form) {
        e.preventDefault();
        setLocation(`/${language}#vin`);
        return;
      }
      e.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      window.setTimeout(() => form.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }), 450);
    },
    [language, setLocation],
  );

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setLocation(`/${language}`);
  };

  return (
    <>
      <a className="skip" href="#main">
        {t("kv_skip")}
      </a>
      <header className={cn("header", scrolled && "scrolled")}>
        <div className="hbar">
          <PrefetchLink href={`/${language}`} className="brand" aria-label={t("kv_home_aria")}>
            <KvdIcon name="logo" size={32} />
            <span>
              KoreaVIN<b>Check</b>
            </span>
          </PrefetchLink>

          <nav className={cn("nav", menuOpen && "open")} id="nav" aria-label={t("kv_nav_main")}>
            <PrefetchLink href={`/${language}#report`} onClick={() => setMenuOpen(false)}>{t("kv_nav_sample")}</PrefetchLink>
            <div className="dd" ref={ddRef}>
              <button
                className="dd-btn"
                type="button"
                aria-expanded={ddOpen}
                aria-controls="dd-checks"
                onClick={(e) => {
                  e.stopPropagation();
                  setDdOpen((v) => !v);
                }}
              >
                {t("kv_nav_checks")}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              <div className={cn("dd-panel", ddOpen && "open")} id="dd-checks">
                <div className="dd-col dd-c1">
                  <p className="dd-h">{t("kv_nav_what")}</p>
                  {CHECKS.map((c) => (
                    <PrefetchLink key={c.path} className="dd-chk" href={`/${language}/${c.path}`}>
                      <span className="dd-ic"><KvdIcon name={c.icon} size={18} /></span>
                      <span className="dd-tx">
                        <b>{t(c.t)}</b>
                        <span>{t(c.d)}</span>
                      </span>
                    </PrefetchLink>
                  ))}
                </div>
                <div className="dd-col dd-c2">
                  <p className="dd-h">{t("kv_nav_sites")}</p>
                  <div className="dd-sites">
                    {LISTINGS.map((s) => (
                      <PrefetchLink key={s.slug} className="dd-site" href={`/${language}/${s.slug}`} style={{ ["--c" as string]: s.acc }}>
                        <i />
                        <b>{s.name}</b>
                        <span className="kr">{s.kr}</span>
                      </PrefetchLink>
                    ))}
                  </div>
                  <PrefetchLink className="dd-all" href={`/${language}/${HUB_SLUG}`}>
                    {t("kv_ls_all")} <KvdIcon name="arrow" size={14} />
                  </PrefetchLink>
                </div>
                <div className="dd-brands">
                  <span className="dd-h">{t("kv_br_nav_popular")}</span>
                  {POPULAR_BRANDS.map((slug) => (
                    <PrefetchLink key={slug} href={`/${language}/${slug}`}>
                      {BRANDS.find((b) => b.slug === slug)?.name}
                    </PrefetchLink>
                  ))}
                  <PrefetchLink className="dd-all" href={`/${language}#brands`}>
                    {t("kv_br_nav_all")} <KvdIcon name="arrow" size={14} />
                  </PrefetchLink>
                </div>
              </div>
            </div>
            <PrefetchLink href={`/${language}/pricing`} aria-current={here("pricing") ? "page" : undefined}>
              {t("pricing")}
            </PrefetchLink>
            <PrefetchLink href={`/${language}/faq`} aria-current={here("faq") ? "page" : undefined}>
              {t("nav_faq")}
            </PrefetchLink>
            <div className="nav-m">
              {isLoaded && isSignedIn ? (
                <>
                  <PrefetchLink className="btn btn-line btn-block" href={dashboardPath(language, "reports")}>
                    {t("kv_my_reports")}
                  </PrefetchLink>
                  <button type="button" className="btn btn-dark btn-block" onClick={handleLogout}>
                    {t("kv_logout")}
                  </button>
                </>
              ) : (
                <>
                  <PrefetchLink className="btn btn-line btn-block" href={`/${language}/sign-in`}>
                    {t("kv_login")}
                  </PrefetchLink>
                  <PrefetchLink className="btn btn-dark btn-block" href={`/${language}/sign-up`}>
                    {t("kv_register")}
                  </PrefetchLink>
                </>
              )}
            </div>
          </nav>

          <div className="h-right">
            <LangPicker />
            {isLoaded && isSignedIn ? (
              <>
                <PrefetchLink className="h-user" href={dashboardPath(language, "reports")}>
                  <span className="h-av">{initial}</span>
                  <span>{t("kv_my_reports")}</span>
                </PrefetchLink>
              </>
            ) : (
              <PrefetchLink className="h-login" href={`/${language}/sign-in`}>
                {t("kv_login")}
              </PrefetchLink>
            )}
            <a className="btn btn-dark h-cta" href={`/${language}#vin`} onClick={onCheckVin}>
              {t("kv_check_vin")}
            </a>
            <button
              className="menu-btn"
              id="menuBtn"
              type="button"
              aria-label={menuOpen ? t("kv_menu_close") : t("kv_menu_open")}
              aria-expanded={menuOpen}
              aria-controls="nav"
              onClick={() => {
                setMenuOpen((v) => !v);
                setDdOpen(false);
              }}
            >
              <svg className="i-open" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
              <svg className="i-close" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      {isLoaded && isSignedIn && isAdmin && (
        <PrefetchLink className="admin-fab" href="/adminx" aria-label={t("kv_admin")} title={t("kv_admin")}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
        </PrefetchLink>
      )}
    </>
  );
}
