import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "@/i18n/context";
import { useAuth } from "@/lib/auth-context";
import { useClientAreaLiveRefresh } from "@/hooks/use-client-area-live-refresh";
import { cn } from "@/lib/utils";
import { KvdIcon, type KvdIconName } from "@/components/kvd/sprite";
import { LangPicker } from "@/components/kvd/header";
import {
  dashboardPath,
  parseClientAreaSection,
  type ClientAreaSection,
} from "@/lib/dashboard-nav";

type NavItem = {
  id: ClientAreaSection;
  icon: KvdIconName;
  label: string;
  href: string;
};

type Props = {
  children: ReactNode;
  /** Renders above the page content (e.g. pending VIN banner). */
  before?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  className?: string;
};

/**
 * Client-area shell from the design reference: dark sidebar with the credit balance,
 * a top bar with the page title, and a floating tab bar on mobile.
 */
export function ClientAreaLayout({ children, before, title, subtitle, className }: Props) {
  const { t, language } = useTranslation();
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const activeSection = parseClientAreaSection(location, language);

  useClientAreaLiveRefresh();

  const credits = user?.creditBalance ?? 0;
  const initial = (user?.name || user?.email || "?").trim().charAt(0).toUpperCase();

  const navItems: NavItem[] = [
    { id: "reports", icon: "file", label: t("my_reports"), href: dashboardPath(language, "reports") },
    { id: "loyalty", icon: "shield", label: t("loyalty_nav"), href: dashboardPath(language, "loyalty") },
    { id: "purchases", icon: "card", label: t("purchases_title"), href: `/${language}/purchases` },
    { id: "account", icon: "user", label: t("account"), href: dashboardPath(language, "account") },
    { id: "help", icon: "mail", label: t("help"), href: dashboardPath(language, "help") },
  ];
  const pricingHref = `/${language}/pricing`;
  const checkVinHref = `/${language}#vin`;

  const onLogout = async () => {
    await logout();
    setLocation(`/${language}`);
  };

  const tabs: Array<{ id: ClientAreaSection | "buy"; icon: KvdIconName; label?: string; href: string }> = [
    { id: "reports", icon: "file", label: t("nav_tab_reports"), href: dashboardPath(language, "reports") },
    { id: "loyalty", icon: "shield", label: t("nav_tab_loyalty"), href: dashboardPath(language, "loyalty") },
    { id: "buy", icon: "plus", href: checkVinHref },
    { id: "purchases", icon: "card", label: t("nav_tab_purchases"), href: `/${language}/purchases` },
    { id: "account", icon: "user", label: t("nav_tab_account"), href: dashboardPath(language, "account") },
  ];

  return (
    <div className="ac">
      <aside className="ac-side" aria-label={t("account")}>
        <Link href={`/${language}`} className="brand" aria-label={t("kv_brand_home")}>
          <KvdIcon name="logo" size={30} />
          <span>
            KoreaVIN<b>Check</b>
          </span>
        </Link>
        <nav className="ac-nav" aria-label={t("account")}>
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={activeSection === item.id ? "on" : undefined}
              aria-current={activeSection === item.id ? "page" : undefined}
            >
              <KvdIcon name={item.icon} size={18} />
              <span className="ac-nav-l">{item.label}</span>
            </Link>
          ))}
          <Link href={pricingHref} className={activeSection === "offers" ? "on" : undefined}>
            <KvdIcon name="plus" size={18} />
            <span className="ac-nav-l">{t("kv_ac_buy")}</span>
          </Link>
        </nav>
        <div className="ac-credit">
          <span>{t("kv_ac_credits")}</span>
          <b>
            {credits} <small>{t("kv_ac_left")}</small>
          </b>
          <div className="ac-bar"><i style={{ width: credits > 0 ? "100%" : "0%" }} /></div>
          <Link className="btn btn-sm btn-block" href={pricingHref}>{t("kv_ac_buy_more")}</Link>
        </div>
        <button type="button" className="ac-out" onClick={() => void onLogout()}>
          <KvdIcon name="out" size={18} />
          {t("kv_logout")}
        </button>
      </aside>

      <div className={cn("ac-body", className)}>
        <header className="ac-top">
          <Link href={`/${language}`} className="brand ac-mbrand" aria-label={t("kv_brand_home")}>
            <KvdIcon name="logo" size={28} />
          </Link>
          <div className="ac-hi">
            <h1>{title}</h1>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <div className="ac-lang">
            <LangPicker />
          </div>
          <Link className="btn btn-dark ac-buy" href={pricingHref}>
            <KvdIcon name="plus" size={16} />
            {t("kv_ac_buy")}
          </Link>
          <div className="ac-user">
            <span className="ac-av">{initial}</span>
            <span className="ac-mail">{user?.email}</span>
          </div>
        </header>

        {before}

        <main id="main" className="ac-main">
          {children}
        </main>
      </div>

      <nav className="ac-tabbar" aria-label={t("account")}>
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            className={cn(tab.id === "buy" && "buy", activeSection === tab.id && "on")}
            aria-label={tab.id === "buy" ? t("kv_ac_check_h") : tab.label}
            title={tab.id === "buy" ? t("kv_ac_check_h") : tab.label}
          >
            <KvdIcon name={tab.icon} size={tab.id === "buy" ? 22 : 20} />
            {tab.label ? <span className="ac-tab-l">{tab.label}</span> : null}
          </Link>
        ))}
      </nav>
    </div>
  );
}
