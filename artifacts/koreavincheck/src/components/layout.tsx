import { useState, useLayoutEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "@/i18n/context";
import { useTheme } from "@/components/theme-provider";
import { Footer } from "@/components/footer";
import { BannedSessionRedirect } from "@/components/banned-session-redirect";
import { AnnouncementBar } from "@/components/announcement-bar";
import { NavAssetWarmup } from "@/components/nav-asset-warmup";
import { clearLeakedAdminDocumentStyles } from "@/lib/admin-revenue-mood";
import { KvdSprite } from "@/components/kvd/sprite";
import { KvdHeader } from "@/components/kvd/header";
import { useKvdBehaviors } from "@/components/kvd/behaviors";
import { cn } from "@/lib/utils";
import { HUB_SLUG, isListingSlug } from "@/content/listings/sites";

/**
 * Public shell, ported from the design reference.
 * `page-*` classes mirror the reference `<body>` classes so its page CSS applies unchanged.
 * `kvd-float` = the page opens with a hero that already reserves room for the header (`--hh`),
 * so the header floats over it exactly like the reference; other pages get an in-flow header.
 */
function routeClasses(path: string, lang: string): { page: string; float: boolean; bare?: boolean } {
  const rest = path.replace(new RegExp(`^/${lang}`), "").replace(/\/+$/, "") || "/";
  const seg = rest.split("/")[1] ?? "";
  switch (true) {
    case rest === "/":
      return { page: "page-home", float: true };
    // Flip `float` to true as each page is ported to the reference markup (hero reserves `--hh`).
    case seg === "pricing":
      return { page: "page-pricing", float: true };
    case ["sign-in", "sign-up", "forgot-password", "reset-password", "set-password"].includes(seg):
      return { page: "page-auth", float: false };
    case seg === "dashboard" || seg === "purchases":
      return { page: "page-app page-account", float: false, bare: true };
    case seg === "checkout" || (seg === "credits" && rest.endsWith("/checkout")):
      return { page: "page-app page-checkout", float: false };
    case seg === "vin" && rest !== "/vin/processing":
      return { page: "page-report", float: false };
    case isListingSlug(seg):
      return { page: "page-listing", float: true };
    case seg === HUB_SLUG:
      return { page: "page-landing", float: true };
    default:
      return { page: "", float: false };
  }
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { language, t } = useTranslation();
  const { resolvedTheme } = useTheme();
  const [location] = useLocation();
  const [announcementHeight, setAnnouncementHeight] = useState(0);
  const { page, float, bare } = useMemo(() => routeClasses(location, language), [location, language]);
  useKvdBehaviors();

  // Admin themes used to write CSS vars onto <html>; scrub leftovers on public shell.
  useLayoutEffect(() => {
    clearLeakedAdminDocumentStyles();
  }, []);

  // The public site is a light design; the dark theme stays available for the admin area only.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark");
    root.classList.add("light");
    root.style.colorScheme = "light";
    return () => {
      root.classList.remove("light", "dark");
      root.classList.add(resolvedTheme);
      root.style.colorScheme = resolvedTheme;
    };
  }, [resolvedTheme]);

  useLayoutEffect(() => {
    if (page !== "page-report") return;
    document.documentElement.style.setProperty("--rp-sec-label", `"${t("kv_rp_sec_word")}"`);
    return () => {
      document.documentElement.style.removeProperty("--rp-sec-label");
    };
  }, [page, t]);

  // The announcement bar now sits in normal flow above the sticky header.
  useLayoutEffect(() => {
    document.documentElement.style.setProperty("--announcement-bar-height", `${announcementHeight}px`);
    return () => {
      document.documentElement.style.removeProperty("--announcement-bar-height");
    };
  }, [announcementHeight]);

  if (bare) {
    return (
      <div className={cn("kvd", page)}>
        <KvdSprite />
        <BannedSessionRedirect />
        {children}
      </div>
    );
  }

  return (
    <div className={cn("kvd", page, !float && "kvd-flow")}>
      <KvdSprite />
      <NavAssetWarmup />
      <BannedSessionRedirect />
      <AnnouncementBar onHeightChange={setAnnouncementHeight} />
      <KvdHeader />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
