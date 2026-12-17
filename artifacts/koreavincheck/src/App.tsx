import { Switch, Route, Redirect, Router as WouterRouter, useLocation, Link } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { I18nProvider } from "@/i18n/context";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { Layout } from "@/components/layout";
import type { ListingSlug } from "@/content/listings/sites";
import { useEffect, Suspense, type ReactNode } from "react";
import { lazyWithRetry } from "@/lib/lazy-with-retry";
import { RouteSEO } from "@/components/seo";
import NotFound from "@/pages/not-found";
import { isVin17 } from "@/lib/vin-route";
import { WarmCache } from "@/components/warm-cache";
import { SiteAnalytics } from "@/components/site-analytics";
import { PresenceHeartbeat } from "@/components/presence-heartbeat";
import { RouteErrorBoundary } from "@/components/error-boundary";
import { MaintenanceGuard } from "@/components/maintenance-guard";
import { VinAccessGate } from "@/components/vin-access-gate";
import { RouteShellFallback } from "@/components/route-shell-fallback";
import { ensureDict, useTranslation } from "@/i18n/context";
import {
  pathNeedingLangPrefix,
  buildLocalizedPath,
  markGeoLanguageEvaluated,
  getStoredLangPreference,
  setStoredLangPreference,
} from "@/lib/lang-preference";
import {
  resolveEntryLanguage,
  resolveEntryLanguageSync,
} from "@/lib/geo-language-client";
import { SUPPORTED_LANGS, isSupportedLang, type Language, LANG_PATH_ALT } from "@/lib/languages";
import {
  normalizeAppPath,
  pathNormalizeRedirectTarget,
  splitRouterLocation,
} from "@/lib/normalize-app-path";
import { isAdminAppPath, matchAdminRoute } from "@/lib/admin-routes";
import { canAccessAdminRoute } from "@/lib/admin-staff";

import AdminNotFound from "@/pages/admin/not-found";
import Home from "@/pages/home";
// Lazy-loaded
const AdminLayout     = lazyWithRetry(() =>
  import("@/pages/admin/layout").then((m) => ({ default: m.AdminLayout })),
);
const AdminOverview   = lazyWithRetry(() => import("@/pages/admin/index"));
const Pricing       = lazyWithRetry(() => import("@/pages/pricing"));
const Dashboard     = lazyWithRetry(() => import("@/pages/dashboard"));
const VinResult     = lazyWithRetry(() => import("@/pages/vin-result"));
const VinPublic     = lazyWithRetry(() => import("@/pages/vin-public"));
const VinProcessing = lazyWithRetry(() => import("@/pages/vin-processing"));
const Terms         = lazyWithRetry(() => import("@/pages/terms"));
const Privacy       = lazyWithRetry(() => import("@/pages/privacy"));
const Refunds       = lazyWithRetry(() => import("@/pages/refunds"));
const AdminUsers     = lazyWithRetry(() => import("@/pages/admin/users"));
const AdminUserDetail = lazyWithRetry(() => import("@/pages/admin/user-detail"));
const AdminLookups   = lazyWithRetry(() => import("@/pages/admin/lookups"));
const AdminProviders = lazyWithRetry(() => import("@/pages/admin/providers"));
const AdminPricing   = lazyWithRetry(() => import("@/pages/admin/pricing"));
const AdminSettings  = lazyWithRetry(() => import("@/pages/admin/settings"));
const AdminLogs      = lazyWithRetry(() => import("@/pages/admin/logs"));
const AdminCoupons   = lazyWithRetry(() => import("@/pages/admin/coupons"));
const AdminEmails    = lazyWithRetry(() => import("@/pages/admin/emails"));
const AdminVinCatalog    = lazyWithRetry(() => import("@/pages/admin/vin-catalog"));
const AdminVinDetail     = lazyWithRetry(() => import("@/pages/admin/vin-detail"));
const AdminPendingVinChecks = lazyWithRetry(() => import("@/pages/admin/pending-vin-checks"));
const AdminPendingVinDetail = lazyWithRetry(() => import("@/pages/admin/pending-vin-detail"));
const AdminSecurity      = lazyWithRetry(() => import("@/pages/admin/security"));
const AdminTransactions     = lazyWithRetry(() => import("@/pages/admin/transactions"));
const AdminAnnouncements    = lazyWithRetry(() => import("@/pages/admin/announcements"));
const AdminAnalytics        = lazyWithRetry(() => import("@/pages/admin/analytics"));
const AdminPlugins          = lazyWithRetry(() => import("@/pages/admin/plugins"));
const Checkout         = lazyWithRetry(() => import("@/pages/checkout"));
const CreditsCheckout  = lazyWithRetry(() => import("@/pages/credits-checkout"));
const ForgotPassword  = lazyWithRetry(() => import("@/pages/forgot-password"));
const ResetPassword   = lazyWithRetry(() => import("@/pages/reset-password"));
const SetPassword     = lazyWithRetry(() => import("@/pages/set-password"));
const Purchases       = lazyWithRetry(() => import("@/pages/purchases"));
const HowItWorks      = lazyWithRetry(() => import("@/pages/how-it-works"));
const FAQ             = lazyWithRetry(() => import("@/pages/faq"));
const MeaningHintsDev = import.meta.env.DEV
  ? lazyWithRetry(() => import("@/pages/dev-meaning-hints"))
  : null;
const Maintenance     = lazyWithRetry(() => import("@/pages/maintenance"));
const AuthFormLazy    = lazyWithRetry(() => import("@/pages/auth").then((m) => ({ default: m.AuthForm })));

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Scroll to `#id` once the (possibly lazy-loaded) section exists; gives up after ~3s. */
function scrollToHash(hash: string): () => void {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return () => {};
  let tries = 0;
  let timer: number | undefined;
  const attempt = () => {
    const el = document.getElementById(id);
    if (el) {
      const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hh")) || 80;
      const top = el.getBoundingClientRect().top + window.scrollY - hh - 12;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: Math.max(0, top), left: 0, behavior: reduce ? "instant" : "smooth" });
      // Images above the target finish loading and shift it; settle once the scroll is done.
      timer = window.setTimeout(() => {
        const drift = el.getBoundingClientRect().top - hh - 12;
        if (Math.abs(drift) > 8) window.scrollBy({ top: drift, left: 0, behavior: "instant" });
      }, 1100);
      return;
    }
    if (++tries < 60) timer = window.setTimeout(attempt, 50);
  };
  attempt();
  return () => window.clearTimeout(timer);
}

function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    // Include dashboard tab switches (reports / loyalty / account / help) —
    // staying mid-page after a mobile bottom-nav change feels broken.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    // Links such as `/en#report` land on their section (wouter ignores the hash).
    return window.location.hash ? scrollToHash(window.location.hash) : undefined;
  }, [location]);

  // Same-page hash links (e.g. "Sample report" while already on the home page) don't change `location`.
  useEffect(() => {
    let cancel: (() => void) | undefined;
    let lastPath = window.location.pathname;
    const onNav = () => {
      const samePage = window.location.pathname === lastPath;
      lastPath = window.location.pathname;
      cancel?.();
      // Route changes are handled by the effect above once the new page mounts.
      cancel = samePage && window.location.hash ? scrollToHash(window.location.hash) : undefined;
    };
    window.addEventListener("pushState", onNav);
    window.addEventListener("hashchange", onNav);
    return () => {
      window.removeEventListener("pushState", onNav);
      window.removeEventListener("hashchange", onNav);
      cancel?.();
    };
  }, []);
  return null;
}

function PageLoader() {
  return <RouteShellFallback />;
}

/** Hold the shell until the locale dictionary is ready — avoids English text flash on /ru, /ar. */
function LocaleReadyGate({ children }: { children: ReactNode }) {
  const { ready, language } = useTranslation();
  if (!ready && language !== "en") return <RouteShellFallback />;
  return <>{children}</>;
}

/** Keep ?gclid= and other query/hash params on language / legacy redirects. */
function redirectPreservingSearch(to: string) {
  const search = typeof window !== "undefined" ? window.location.search : "";
  const hash = typeof window !== "undefined" ? window.location.hash : "";
  return <Redirect to={`${to}${search}${hash}`} />;
}

/** Retired locales (Albanian) keep their path and land on the English page; anything else goes to the English home. */
function retiredLangRedirectTarget(location: string, lang: string): string {
  if (lang !== "sq") return "/en";
  const path = (location.split("?")[0] ?? location).replace(/^\/sq/, "").replace(/\/+$/, "");
  return `/en${path}`;
}

function withLang(
  Component: React.ComponentType<{ params: { lang: string; [key: string]: string } }>,
  errorScope?: string,
) {
  return function LangWrapper(props: { params: { lang: string; [key: string]: string } }) {
    const [location] = useLocation();
    const resetKey = location.split("?")[0] ?? location;
    const validLangs = SUPPORTED_LANGS as readonly string[];
    if (!validLangs.includes(props.params.lang)) {
      return redirectPreservingSearch(retiredLangRedirectTarget(location, props.params.lang));
    }
    const page = (
      <Suspense fallback={<PageLoader />}>
        <Component {...props} />
      </Suspense>
    );
    return (
      <I18nProvider initialLanguage={props.params.lang as Language}>
        <RouteSEO />
        <LocaleReadyGate>
          <Layout>
            {errorScope ? <RouteErrorBoundary scope={errorScope} resetKey={resetKey}>{page}</RouteErrorBoundary> : page}
          </Layout>
        </LocaleReadyGate>
      </I18nProvider>
    );
  };
}

function AuthPage({ params, mode }: { params: { lang: string }; mode: "sign-in" | "sign-up" }) {
  const [location] = useLocation();
  const resetKey = location.split("?")[0] ?? location;
  const validLangs = SUPPORTED_LANGS as readonly string[];
  const lang = validLangs.includes(params.lang) ? params.lang : "en";

  return (
    <I18nProvider initialLanguage={lang as Language}>
      <RouteSEO />
      <LocaleReadyGate>
        <Layout>
          <RouteErrorBoundary scope="auth" resetKey={resetKey}>
            <Suspense fallback={<PageLoader />}>
              <AuthFormLazy lang={lang} mode={mode} />
            </Suspense>
          </RouteErrorBoundary>
        </Layout>
      </LocaleReadyGate>
    </I18nProvider>
  );
}

function AuthSubPage({ lang, children }: { lang: Language; children: React.ReactNode }) {
  const [location] = useLocation();
  const resetKey = location.split("?")[0] ?? location;
  return (
    <I18nProvider initialLanguage={lang}>
      <RouteSEO />
      <LocaleReadyGate>
        <Layout>
          <RouteErrorBoundary scope="auth" resetKey={resetKey}>
            <Suspense fallback={<PageLoader />}>{children}</Suspense>
          </RouteErrorBoundary>
        </Layout>
      </LocaleReadyGate>
    </I18nProvider>
  );
}

const HomeLang         = withLang(Home, "home");
const PricingLang      = withLang(Pricing as React.ComponentType<{ params: { lang: string; [key: string]: string } }>, "pricing");
const CheckoutLang     = withLang(Checkout as React.ComponentType<{ params: { lang: string; [key: string]: string } }>, "checkout");
const CreditsCheckoutLang = withLang(CreditsCheckout as React.ComponentType<{ params: { lang: string; [key: string]: string } }>, "credits-checkout");
const DashboardLang    = withLang(Dashboard as React.ComponentType<{ params: { lang: string; [key: string]: string } }>, "dashboard");
const VinProcessingLang = withLang(VinProcessing as React.ComponentType<{ params: { lang: string; [key: string]: string } }>, "vin-processing");
const TermsLang           = withLang(Terms as React.ComponentType<{ params: { lang: string; [key: string]: string } }>);
const PrivacyLang         = withLang(Privacy as React.ComponentType<{ params: { lang: string; [key: string]: string } }>);
const RefundsLang           = withLang(Refunds as React.ComponentType<{ params: { lang: string; [key: string]: string } }>);
const PurchasesLang       = withLang(Purchases as React.ComponentType<{ params: { lang: string; [key: string]: string } }>, "purchases");
const HowItWorksLang      = withLang(HowItWorks as React.ComponentType<{ params: { lang: string; [key: string]: string } }>);
const FAQLang             = withLang(FAQ as React.ComponentType<{ params: { lang: string; [key: string]: string } }>);
const MeaningHintsDevLang = MeaningHintsDev
  ? withLang(MeaningHintsDev as React.ComponentType<{ params: { lang: string; [key: string]: string } }>)
  : null;
const MaintenanceLang     = withLang(Maintenance as React.ComponentType<{ params: { lang: string; [key: string]: string } }>);

const SeoLandingPage = lazyWithRetry(() => import("@/pages/seo-landing"));

function SeoLandingKoreanVinCheck(props: { params: { lang: string; [key: string]: string } }) {
  return <SeoLandingPage {...props} variant="korean-vin-check" />;
}
function SeoLandingKoreaCarHistory(props: { params: { lang: string; [key: string]: string } }) {
  return <SeoLandingPage {...props} variant="korea-car-history" />;
}
function SeoLandingAccident(props: { params: { lang: string; [key: string]: string } }) {
  return <SeoLandingPage {...props} variant="korean-accident-history" />;
}
function SeoLandingMileage(props: { params: { lang: string; [key: string]: string } }) {
  return <SeoLandingPage {...props} variant="korean-mileage-check" />;
}

const KoreanVinCheckLang = withLang(SeoLandingKoreanVinCheck, "seo-landing");
const KoreaCarHistoryLang = withLang(SeoLandingKoreaCarHistory, "seo-landing");
const KoreanAccidentLang = withLang(SeoLandingAccident, "seo-landing");
const KoreanMileageLang = withLang(SeoLandingMileage, "seo-landing");
const ListingSitePage = lazyWithRetry(() => import("@/pages/listing-site"));
const ListingHubPage = lazyWithRetry(() => import("@/pages/listing-hub"));
type LangParams = { params: { lang: string; [key: string]: string } };
const listingRoute = (slug: ListingSlug) =>
  withLang(function ListingRoute(props: LangParams) {
    return <ListingSitePage {...props} slug={slug} />;
  }, "seo-landing");
const EncarVinCheckLang = listingRoute("encar-vin-check");
const KbChachachaLang = listingRoute("kb-chachacha-vin-check");
const KcarVinLang = listingRoute("kcar-vin-check");
const BobaedreamLang = listingRoute("bobaedream-vin-check");
const MangoCarLang = listingRoute("mango-car-vin-check");
const AutowiniLang = listingRoute("autowini-vin-check");
const ListingHubLang = withLang(ListingHubPage as React.ComponentType<LangParams>, "seo-landing");
const BrandPageLazy = lazyWithRetry(() => import("@/pages/brand-page"));
const brandRoute = (slug: string) =>
  withLang(function BrandRoute(props: LangParams) {
    return <BrandPageLazy {...props} slug={slug} />;
  }, "seo-landing");
const Brand_hyundai_vin_check_Lang = brandRoute("hyundai-vin-check");
const Brand_kia_vin_check_Lang = brandRoute("kia-vin-check");
const Brand_genesis_vin_check_Lang = brandRoute("genesis-vin-check");
const Brand_kgm_vin_check_Lang = brandRoute("kgm-vin-check");
const Brand_renault_korea_vin_check_Lang = brandRoute("renault-korea-vin-check");
const Brand_chevrolet_korea_vin_check_Lang = brandRoute("chevrolet-korea-vin-check");
const Brand_bmw_vin_check_Lang = brandRoute("bmw-vin-check");
const Brand_mercedes_benz_vin_check_Lang = brandRoute("mercedes-benz-vin-check");
const Brand_audi_vin_check_Lang = brandRoute("audi-vin-check");
const Brand_volkswagen_vin_check_Lang = brandRoute("volkswagen-vin-check");
const Brand_toyota_vin_check_Lang = brandRoute("toyota-vin-check");
const Brand_lexus_vin_check_Lang = brandRoute("lexus-vin-check");
const Brand_volvo_vin_check_Lang = brandRoute("volvo-vin-check");
const Brand_tesla_vin_check_Lang = brandRoute("tesla-vin-check");
const Brand_porsche_vin_check_Lang = brandRoute("porsche-vin-check");

function CountryLang(props: { params: { lang: string; country: string } }) {
  const lang = (SUPPORTED_LANGS as readonly string[]).includes(props.params.lang)
    ? props.params.lang
    : "en";
  const dest = props.params.country === "korea"
    ? `/${lang}/korea-car-history`
    : `/${lang}/korean-vin-check`;
  return redirectPreservingSearch(dest);
}

/** Signed-in report route by numeric lookup ID (legacy; VinResult redirects to /vin/:VIN). */
function VinLookupRoute(props: { params: { lang: string; id: string } }) {
  const { isSignedIn, isLoaded } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setLocation(`/${props.params.lang}/sign-in`, { replace: true });
    }
  }, [isLoaded, isSignedIn, setLocation, props.params.lang]);

  if (!isLoaded) return null;
  if (!isSignedIn) return null;

  return (
    <Suspense fallback={<PageLoader />}>
      <VinResult params={props.params} />
    </Suspense>
  );
}

function stripLegacyShareParam(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has("s")) return;
  url.searchParams.delete("s");
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

function VinRouteByAuth(props: { params: { lang: string; id: string } }) {
  const { isSignedIn, isLoaded } = useAuth();
  const vin = props.params.id.toUpperCase();

  useEffect(() => {
    stripLegacyShareParam();
  }, [vin]);

  if (!isLoaded) return null;

  // Guests: public locked preview. Signed-in: ownership gate (purchase required per account).
  if (!isSignedIn) {
    return (
      <Suspense fallback={<PageLoader />}>
        <VinPublic params={{ lang: props.params.lang, id: vin }} />
      </Suspense>
    );
  }

  // Signed-in: full report only when API confirms ownership (purchase, pending, or admin).
  return <VinAccessGate params={props.params} vin={vin} />;
}

function VinResultLang(props: { params: { lang: string; id: string } }) {
  const [location] = useLocation();
  const resetKey = location.split("?")[0] ?? location;
  const validLangs = SUPPORTED_LANGS as readonly string[];
  if (!validLangs.includes(props.params.lang)) return redirectPreservingSearch(retiredLangRedirectTarget(location, props.params.lang));
  const isVin = isVin17(props.params.id);
  return (
    <I18nProvider initialLanguage={props.params.lang as Language}>
      <RouteSEO />
      <Layout>
        <RouteErrorBoundary scope="vin" resetKey={resetKey}>
          <Suspense fallback={<PageLoader />}>
            {isVin
              ? <VinRouteByAuth params={props.params} />
              : <VinLookupRoute params={props.params} />
            }
          </Suspense>
        </RouteErrorBoundary>
      </Layout>
    </I18nProvider>
  );
}

function AdminPage({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const resetKey = location.split("?")[0] ?? location;
  const adminLang = getStoredLangPreference() ?? "en";
  return (
    <I18nProvider initialLanguage={adminLang}>
      <RouteErrorBoundary scope="admin" resetKey={resetKey}>
        <Suspense fallback={<PageLoader />}>
          <AdminLayout>{children}</AdminLayout>
        </Suspense>
      </RouteErrorBoundary>
    </I18nProvider>
  );
}


function NotFoundLang() {
  const [location] = useLocation();
  const { pathname } = splitRouterLocation(location);
  const validLangs = SUPPORTED_LANGS;
  const match = location.match(new RegExp(`^/(${LANG_PATH_ALT})(?:/|$)`));
  const lang = validLangs.includes((match?.[1] ?? "en") as typeof validLangs[number])
    ? (match?.[1] ?? "en") as typeof validLangs[number]
    : "en";

  // Safety net: unprefixed paths (e.g. /pricing) should redirect, not 404.
  const unprefixedRest = pathNeedingLangPrefix(pathname);
  if (unprefixedRest !== null) {
    return <UnprefixedPathLangRedirect pathname={pathname} />;
  }

  // Safety net: admin paths are handled by AdminSwitch — never public 404.
  if (isAdminAppPath(pathname)) {
    return <AdminSwitch />;
  }

  return (
    <I18nProvider initialLanguage={lang}>
      <RouteSEO />
      <Layout>
        <NotFound />
      </Layout>
    </I18nProvider>
  );
}

/**
 * Shared first-visit geo for `/` and unprefixed paths (`/cars/usa`, `/faq`).
 * Prefixed URLs (`/en/…`) never use this — Google/deep links keep their language.
 * Preference + geo-evaluated flag make homepage and deep unprefixed entry stick together.
 */
function redirectWithEntryLanguage(
  setLocation: ReturnType<typeof useLocation>[1],
  buildTarget: (lang: Language) => string,
) {
  let cancelled = false;
  const search = typeof window !== "undefined" ? window.location.search : "";
  const hash = typeof window !== "undefined" ? window.location.hash : "";

  const go = async (lang: Language) => {
    if (cancelled) return;
    void ensureDict(lang).catch(() => {});
    setStoredLangPreference(lang);
    markGeoLanguageEvaluated();
    setLocation(`${buildTarget(lang)}${search}${hash}`, { replace: true });
  };

  const immediate = resolveEntryLanguageSync();
  if (immediate != null) {
    void go(immediate);
    return () => {
      cancelled = true;
    };
  }

  void resolveEntryLanguage().then(go);
  return () => {
    cancelled = true;
  };
}

function RootLangRedirect() {
  const [, setLocation] = useLocation();

  useEffect(
    () => redirectWithEntryLanguage(setLocation, (lang) => `/${lang}`),
    [setLocation],
  );

  return <RouteShellFallback />;
}

function UnprefixedPathLangRedirect({ pathname }: { pathname: string }) {
  const [, setLocation] = useLocation();

  useEffect(() => {
    const rest = pathNeedingLangPrefix(pathname);
    if (rest === null) return undefined;
    return redirectWithEntryLanguage(setLocation, (lang) => buildLocalizedPath(lang, rest));
  }, [pathname, setLocation]);

  return <RouteShellFallback />;
}

function parseRouteLang(lang: string): Language {
  return isSupportedLang(lang) ? lang : "en";
}

function createLegacyCountryRedirect(to: string) {
  function LegacyCountryRedirect() {
    return redirectPreservingSearch(to);
  }
  return LegacyCountryRedirect;
}

const RedirectUsaCars = createLegacyCountryRedirect("/en/korean-vin-check");
const RedirectKoreaCars = createLegacyCountryRedirect("/en/korea-car-history");
const RedirectCanadaCars = createLegacyCountryRedirect("/en/korean-vin-check");

function SignInRoute(props: { params: { lang: string } }) {
  return <AuthPage params={props.params} mode="sign-in" />;
}

function SignUpRoute(props: { params: { lang: string } }) {
  return <AuthPage params={props.params} mode="sign-up" />;
}

function ForgotPasswordRoute(props: { params: { lang: string } }) {
  return (
    <AuthSubPage lang={parseRouteLang(props.params.lang)}>
      <ForgotPassword />
    </AuthSubPage>
  );
}

function ResetPasswordRoute(props: { params: { lang: string } }) {
  return (
    <AuthSubPage lang={parseRouteLang(props.params.lang)}>
      <ResetPassword />
    </AuthSubPage>
  );
}

function SetPasswordRoute(props: { params: { lang: string } }) {
  return (
    <AuthSubPage lang={parseRouteLang(props.params.lang)}>
      <SetPassword />
    </AuthSubPage>
  );
}

function AdminRouteShell({ children, lazy = false }: { children: ReactNode; lazy?: boolean }) {
  return (
    <AdminPage>
      {lazy ? (
        <Suspense fallback={<PageLoader />}>
          {children}
        </Suspense>
      ) : children}
    </AdminPage>
  );
}

function AdminRouteOutlet() {
  const [location] = useLocation();
  const { user, isLoaded } = useAuth();
  const { pathname } = splitRouterLocation(location);
  const match = matchAdminRoute(pathname);

  if (isLoaded && user && !canAccessAdminRoute(user, match.id)) {
    return (
      <AdminRouteShell>
        <AdminNotFound />
      </AdminRouteShell>
    );
  }

  switch (match.id) {
    case "overview":
      return (
        <AdminRouteShell lazy>
          <AdminOverview />
        </AdminRouteShell>
      );
    case "not-found":
      return (
        <AdminRouteShell>
          <AdminNotFound />
        </AdminRouteShell>
      );
    case "analytics":
      return (
        <AdminRouteShell lazy>
          <AdminAnalytics />
        </AdminRouteShell>
      );
    case "users":
      return (
        <AdminRouteShell lazy>
          <AdminUsers />
        </AdminRouteShell>
      );
    case "user-detail":
      return (
        <AdminRouteShell lazy>
          <AdminUserDetail params={{ userId: match.userId }} />
        </AdminRouteShell>
      );
    case "lookups":
      return (
        <AdminRouteShell lazy>
          <AdminLookups />
        </AdminRouteShell>
      );
    case "providers":
      return (
        <AdminRouteShell lazy>
          <AdminProviders />
        </AdminRouteShell>
      );
    case "pricing":
      return (
        <AdminRouteShell lazy>
          <AdminPricing />
        </AdminRouteShell>
      );
    case "settings":
      return (
        <AdminRouteShell lazy>
          <AdminSettings />
        </AdminRouteShell>
      );
    case "plugins":
      return (
        <AdminRouteShell lazy>
          <AdminPlugins />
        </AdminRouteShell>
      );
    case "logs":
      return (
        <AdminRouteShell lazy>
          <AdminLogs />
        </AdminRouteShell>
      );
    case "coupons":
      return (
        <AdminRouteShell lazy>
          <AdminCoupons />
        </AdminRouteShell>
      );
    case "emails":
      return (
        <AdminRouteShell lazy>
          <AdminEmails />
        </AdminRouteShell>
      );
    case "security":
      return (
        <AdminRouteShell lazy>
          <AdminSecurity />
        </AdminRouteShell>
      );
    case "vin-catalog":
      return (
        <AdminRouteShell lazy>
          <AdminVinCatalog />
        </AdminRouteShell>
      );
    case "pending-vin-checks":
      return (
        <AdminRouteShell lazy>
          <AdminPendingVinChecks />
        </AdminRouteShell>
      );
    case "pending-vin-detail":
      return (
        <AdminRouteShell lazy>
          <AdminPendingVinDetail params={{ id: match.checkId }} />
        </AdminRouteShell>
      );
    case "vin-detail":
      return (
        <AdminRouteShell lazy>
          <AdminVinDetail params={{ vin: match.vin }} />
        </AdminRouteShell>
      );
    case "transactions":
      return (
        <AdminRouteShell lazy>
          <AdminTransactions />
        </AdminRouteShell>
      );
    case "announcements":
      return (
        <AdminRouteShell lazy>
          <AdminAnnouncements />
        </AdminRouteShell>
      );
    default:
      return (
        <AdminRouteShell lazy>
          <AdminOverview />
        </AdminRouteShell>
      );
  }
}

/** Isolated admin router — never competes with /:lang in the public Switch. */
function AdminSwitch() {
  return (
    <>
      <ScrollToTop />
      <MaintenanceGuard>
        <AdminRouteOutlet />
      </MaintenanceGuard>
    </>
  );
}

function AppRouter() {
  const [location] = useLocation();
  const { pathname, suffix } = splitRouterLocation(location);
  const normalized = normalizeAppPath(pathname);

  if (normalized !== pathname) {
    // Server often 301s to a trailing slash; wouter location has no ?query — keep it.
    const search =
      typeof window !== "undefined" && window.location.search
        ? window.location.search
        : suffix.startsWith("?")
          ? suffix.split("#")[0] ?? ""
          : "";
    const hash =
      typeof window !== "undefined" && window.location.hash
        ? window.location.hash
        : suffix.includes("#")
          ? `#${suffix.split("#").slice(1).join("#")}`
          : "";
    return <Redirect to={pathNormalizeRedirectTarget(normalized, search, hash)} />;
  }

  const unprefixedRest = pathNeedingLangPrefix(pathname);

  if (unprefixedRest !== null) {
    return <UnprefixedPathLangRedirect pathname={pathname} />;
  }

  if (isAdminAppPath(pathname)) {
    return <AdminSwitch />;
  }

  return (
    <>
      <ScrollToTop />
      <MaintenanceGuard>
        <Switch>
        <Route path="/" component={RootLangRedirect} />

        <Route path="/usa-cars" component={RedirectUsaCars} />
        <Route path="/usa-cars/" component={RedirectUsaCars} />
        <Route path="/korea-cars" component={RedirectKoreaCars} />
        <Route path="/korea-cars/" component={RedirectKoreaCars} />
        <Route path="/canada-cars" component={RedirectCanadaCars} />
        <Route path="/canada-cars/" component={RedirectCanadaCars} />

        {/* Auth routes */}
        <Route path="/:lang/sign-in/*?" component={SignInRoute} />
        <Route path="/:lang/sign-up/*?" component={SignUpRoute} />
        <Route path="/:lang/forgot-password" component={ForgotPasswordRoute} />
        <Route path="/:lang/reset-password" component={ResetPasswordRoute} />
        <Route path="/:lang/set-password" component={SetPasswordRoute} />

        {/* VIN routes */}
        <Route path="/:lang/vin/processing" component={VinProcessingLang} />
        <Route path="/:lang/vin/:id" component={VinResultLang} />

        {/* Country SEO pages */}
        <Route path="/:lang/cars/:country" component={CountryLang} />

        {/* Legal */}
        <Route path="/:lang/terms" component={TermsLang} />
        <Route path="/:lang/privacy" component={PrivacyLang} />
        <Route path="/:lang/refunds" component={RefundsLang} />

        {/* Main pages */}
        <Route path="/:lang/pricing" component={PricingLang} />
        <Route path="/:lang/checkout" component={CheckoutLang} />
        <Route path="/:lang/credits/checkout" component={CreditsCheckoutLang} />
        <Route path="/:lang/dashboard/loyalty" component={DashboardLang} />
        <Route path="/:lang/dashboard/account" component={DashboardLang} />
        <Route path="/:lang/dashboard/help" component={DashboardLang} />
        <Route path="/:lang/dashboard" component={DashboardLang} />
        <Route path="/:lang/purchases" component={PurchasesLang} />
        <Route path="/:lang/how-it-works" component={HowItWorksLang} />
        <Route path="/:lang/faq" component={FAQLang} />
        <Route path="/:lang/korean-vin-check" component={KoreanVinCheckLang} />
        <Route path="/:lang/korea-car-history" component={KoreaCarHistoryLang} />
        <Route path="/:lang/encar-vin-check" component={EncarVinCheckLang} />
        <Route path="/:lang/korean-accident-history" component={KoreanAccidentLang} />
        <Route path="/:lang/korean-mileage-check" component={KoreanMileageLang} />
        <Route path="/:lang/kb-chachacha-vin-check" component={KbChachachaLang} />
        <Route path="/:lang/kcar-vin-check" component={KcarVinLang} />
        <Route path="/:lang/bobaedream-vin-check" component={BobaedreamLang} />
        <Route path="/:lang/mango-car-vin-check" component={MangoCarLang} />
        <Route path="/:lang/autowini-vin-check" component={AutowiniLang} />
        <Route path="/:lang/korean-car-listing-sites" component={ListingHubLang} />
        <Route path="/:lang/hyundai-vin-check" component={Brand_hyundai_vin_check_Lang} />
        <Route path="/:lang/kia-vin-check" component={Brand_kia_vin_check_Lang} />
        <Route path="/:lang/genesis-vin-check" component={Brand_genesis_vin_check_Lang} />
        <Route path="/:lang/kgm-vin-check" component={Brand_kgm_vin_check_Lang} />
        <Route path="/:lang/renault-korea-vin-check" component={Brand_renault_korea_vin_check_Lang} />
        <Route path="/:lang/chevrolet-korea-vin-check" component={Brand_chevrolet_korea_vin_check_Lang} />
        <Route path="/:lang/bmw-vin-check" component={Brand_bmw_vin_check_Lang} />
        <Route path="/:lang/mercedes-benz-vin-check" component={Brand_mercedes_benz_vin_check_Lang} />
        <Route path="/:lang/audi-vin-check" component={Brand_audi_vin_check_Lang} />
        <Route path="/:lang/volkswagen-vin-check" component={Brand_volkswagen_vin_check_Lang} />
        <Route path="/:lang/toyota-vin-check" component={Brand_toyota_vin_check_Lang} />
        <Route path="/:lang/lexus-vin-check" component={Brand_lexus_vin_check_Lang} />
        <Route path="/:lang/volvo-vin-check" component={Brand_volvo_vin_check_Lang} />
        <Route path="/:lang/tesla-vin-check" component={Brand_tesla_vin_check_Lang} />
        <Route path="/:lang/porsche-vin-check" component={Brand_porsche_vin_check_Lang} />
        <Route path="/:lang/maintenance" component={MaintenanceLang} />
        {MeaningHintsDevLang ? (
          <Route path="/:lang/dev/meaning-hints" component={MeaningHintsDevLang} />
        ) : null}

        <Route path="/:lang" component={HomeLang} />

        <Route component={NotFoundLang} />
      </Switch>
      </MaintenanceGuard>
    </>
  );
}

function AppShell() {
  const [location] = useLocation();
  const resetKey = location.split("?")[0] ?? location;

  return (
    <RouteErrorBoundary scope="app" resetKey={resetKey}>
      <AuthProvider>
        <PresenceHeartbeat />
        <SiteAnalytics />
        <WarmCache />
        <TooltipProvider>
          <AppRouter />
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </RouteErrorBoundary>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="koreavincheck-theme">
      <QueryClientProvider client={queryClient}>
        <WouterRouter base={basePath}>
          <AppShell />
        </WouterRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
