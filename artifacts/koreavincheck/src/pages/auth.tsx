import { useState, useEffect, useRef } from "react";
import { useLocation, Link } from "wouter";
import { useAuth, ApiRequestError } from "@/lib/auth-context";
import { useTranslation } from "@/i18n/context";
import { useRecaptcha, executeRecaptchaToken } from "@/hooks/use-recaptcha";
import { SEOHead, usePageSeo } from "@/components/seo";
import { translateAuthOAuthError, translateClientError } from "@/lib/translate-client-error";
import { getPostAuthRedirectPath, applyPostAuthRedirect, captureVinFromSearch } from "@/lib/checkout-vin-flow";
import { prefetchRoute } from "@/lib/prefetch-route";
import { PasswordRequirements } from "@/components/password-requirements";
import { AuthPageShell, AuthField, AuthInput, AuthAlert, AuthSubmit, AuthTabs, AuthHead } from "@/components/auth-page-shell";
import {
  readAuthCredentials,
  resolveAuthRecaptchaToken,
  shouldBlockAuthWithoutRecaptcha,
  validateAuthSignupInput,
} from "@/lib/auth-email-submit";
import {
  parseUserCountryCode,
} from "@/lib/user-countries";
import { UserCountrySelect } from "@/components/user-country-select";
import { captureAcquisitionOnce, syncAcquisitionCookie } from "@/lib/acquisition";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");


import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  publicSettingsQueryOptions,
  parseOAuthPublicFlags,
  readPersistedOAuthFlags,
  persistOAuthFlags,
  resolveOAuthPublicFlags,
  readPersistedOAuthAsPublicSettings,
  oauthFlagsAnyEnabled,
} from "@/lib/public-settings";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

type SocialProviderId = "google";

function SocialAuthButtons({
  language,
  mode,
  googleEnabled,
  loading,
}: {
  language: string;
  mode: "sign-in" | "sign-up";
  googleEnabled: boolean;
  loading?: boolean;
}) {
  const { t } = useTranslation();
  const isSignIn = mode === "sign-in";

  const providers: Array<{
    id: SocialProviderId;
    enabled: boolean;
    href: string;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "google",
      enabled: googleEnabled,
      href: `${basePath}/api/auth/google?lang=${language}`,
      label: isSignIn ? t("auth_continue_with_google") : t("auth_signup_with_google"),
      icon: <GoogleIcon className="h-[18px] w-[18px] shrink-0" />,
    },
  ];

  const active = providers.filter((p) => p.enabled);

  if (loading) {
    return (
      <>
        <div className="oauth" aria-hidden="true">
          <div className="btn" style={{ opacity: 0.5 }} />
        </div>
        <div className="divider">{t("kv_auth_or_email")}</div>
      </>
    );
  }

  if (active.length === 0) return null;

  return (
    <>
      <div className="oauth">
        {active.map((provider) => (
          <a
            key={provider.id}
            href={provider.href}
            className="btn"
            onClick={() => {
              captureAcquisitionOnce();
              syncAcquisitionCookie();
            }}
          >
            {provider.icon}
            {provider.label}
          </a>
        ))}
      </div>
      <div className="divider">{t("kv_auth_or_email")}</div>
    </>
  );
}

interface AuthFormProps {
  lang: string;
  mode: "sign-in" | "sign-up";
}

export function AuthForm({ mode: initialMode }: AuthFormProps) {
  const { user, login, register, isSignedIn, isLoaded } = useAuth();
  const { language, t } = useTranslation();
  const { getToken: getRecaptchaToken, enabled: rcEnabled, ready: rcReady, siteKey: rcSiteKey } = useRecaptcha();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const oauthError = searchParams.get("error");
  const persistedOAuthRef = useRef(readPersistedOAuthFlags());
  const {
    data: oauthSettings,
    isPending: oauthSettingsPending,
    isFetched: oauthSettingsFetched,
    isError: oauthSettingsError,
    refetch: refetchOAuthSettings,
  } = useQuery(publicSettingsQueryOptions());

  useEffect(() => {
    void queryClient.ensureQueryData(publicSettingsQueryOptions());
  }, [queryClient]);

  useEffect(() => {
    if (!oauthSettingsFetched || !oauthSettings) return;
    const flags = parseOAuthPublicFlags(oauthSettings);
    if (oauthFlagsAnyEnabled(flags)) {
      persistOAuthFlags(flags);
      persistedOAuthRef.current = flags;
      return;
    }
    // Only clear stored flags after a successful fetch that confirms all providers are off.
    if (oauthSettingsError) return;
    const cached = persistedOAuthRef.current ?? readPersistedOAuthFlags();
    if (!oauthFlagsAnyEnabled(cached)) {
      persistOAuthFlags(flags);
      persistedOAuthRef.current = null;
    }
  }, [oauthSettingsFetched, oauthSettings, oauthSettingsError]);

  useEffect(() => {
    const onPageShow = () => {
      void refetchOAuthSettings();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [refetchOAuthSettings]);

  // After OAuth cancel the server redirects here with ?error=… — refetch in background.
  useEffect(() => {
    if (!oauthError) return;
    void refetchOAuthSettings();
  }, [oauthError, refetchOAuthSettings]);

  const liveOAuthFlags = oauthSettingsFetched
    ? parseOAuthPublicFlags(oauthSettings)
    : null;
  const cachedOAuthFlags = persistedOAuthRef.current ?? readPersistedOAuthFlags();
  const resolvedOAuth = oauthSettingsFetched
    ? resolveOAuthPublicFlags(liveOAuthFlags, cachedOAuthFlags)
    : (cachedOAuthFlags ?? parseOAuthPublicFlags(oauthSettings));
  const googleEnabled = resolvedOAuth.googleEnabled;
  const socialSettingsLoading = !oauthFlagsAnyEnabled(resolvedOAuth)
    && oauthSettingsPending
    && !oauthSettingsError;
  const [mode, setMode] = useState(initialMode);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [countryCode, setCountryCode] = useState("");
  const [geoCountryHint, setGeoCountryHint] = useState<string | null>(null);
  const [countryHintLoaded, setCountryHintLoaded] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);
  const recaptchaPrimeRef = useRef<Promise<string | null> | null>(null);
  const recaptchaPrimeAtRef = useRef(0);

  /** Sign-in and sign-up share one form — reset sensitive fields when switching tabs. */
  const switchAuthMode = (nextMode: "sign-in" | "sign-up") => {
    setMode(nextMode);
    setError("");
    setPassword("");
    setShowPassword(false);
    recaptchaPrimeRef.current = null;
    if (nextMode === "sign-in") {
      setName("");
      setAcceptedTerms(false);
    }
  };

  const recaptchaAction = mode === "sign-in" ? "login" : "register";

  const primeRecaptcha = () => {
    if (!rcEnabled || !rcSiteKey || loading) return;
    const now = Date.now();
    if (recaptchaPrimeRef.current && now - recaptchaPrimeAtRef.current < 800) return;
    recaptchaPrimeAtRef.current = now;
    recaptchaPrimeRef.current = rcReady
      ? executeRecaptchaToken(rcSiteKey, recaptchaAction)
      : getRecaptchaToken(recaptchaAction);
  };

  const syncFieldFromInput = (field: "email" | "password" | "name", value: string) => {
    if (field === "email") setEmail(value);
    else if (field === "password") setPassword(value);
    else setName(value);
  };

  const [error, setError] = useState("");

  // Referral / checkout guest landings pass ?vin= so post-auth can return to checkout with it filled.
  useEffect(() => {
    captureVinFromSearch();
  }, []);

  // Prefill country from IP (informational — does not affect geo redirects).
  useEffect(() => {
    if (mode !== "sign-up" || countryHintLoaded) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`${basePath}/api/auth/geo-country`, { credentials: "include" });
        if (!res.ok) return;
        const data = await res.json() as { countryCode?: string | null };
        const parsed = parseUserCountryCode(data.countryCode);
        if (!cancelled && parsed) {
          setGeoCountryHint(parsed);
          setCountryCode((prev) => prev || parsed);
        }
      } catch {
        /* ignore — user still picks manually */
      } finally {
        if (!cancelled) setCountryHintLoaded(true);
      }
    })();
    return () => { cancelled = true; };
  }, [mode, countryHintLoaded]);

  useEffect(() => {
    if (oauthError) setError(translateAuthOAuthError(t, oauthError));
  }, [oauthError, t]);

  // If already signed in on an auth page with ?vin=, go straight to checkout with prefill.
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    applyPostAuthRedirect(getPostAuthRedirectPath(language), setLocation);
  }, [isLoaded, isSignedIn, language, setLocation]);

  useEffect(() => {
    if (mode === "sign-up") prefetchRoute("checkout");
  }, [mode]);

  useEffect(() => {
    if (!isLoaded || isSignedIn || mode !== "sign-up") return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    const attach = () => {
      const el = passwordRef.current;
      if (!el || cancelled) return;
      cleanup?.();

      const syncPasswordFromDom = () => {
        if (el.value) syncFieldFromInput("password", el.value);
      };
      const onAutofillAnim = (e: AnimationEvent) => {
        if (e.animationName === "native-autofill-start") syncPasswordFromDom();
      };
      el.addEventListener("animationstart", onAutofillAnim);
      const timer = window.setTimeout(syncPasswordFromDom, 200);
      const timer2 = window.setTimeout(syncPasswordFromDom, 600);
      cleanup = () => {
        el.removeEventListener("animationstart", onAutofillAnim);
        window.clearTimeout(timer);
        window.clearTimeout(timer2);
      };
    };

    attach();
    const retry = window.setTimeout(attach, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(retry);
      cleanup?.();
    };
  }, [isLoaded, isSignedIn, mode]);

  const isSignIn = mode === "sign-in";
  const seo = usePageSeo(isSignIn ? "auth" : "sign_up");

  // Signed-in users redirect; guests see the form immediately (don't wait on /me).
  if (isSignedIn || (user !== null && !isLoaded)) {
    return (
      <div className="min-h-[calc(100dvh-64px)] flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const form = e.currentTarget;
    const isSignInMode = mode === "sign-in";
    const creds = readAuthCredentials(form, { email, password, name });

    if (!isSignInMode) {
      const signupCheck = validateAuthSignupInput(creds, acceptedTerms, t);
      if (!signupCheck.ok) {
        setError(signupCheck.error);
        return;
      }
    }

    setLoading(true);
    try {
      // Chrome-from-ad: wait for grecaptcha instead of aborting the first submit.
      // In-app browsers skip recaptcha (shouldWaitForAuthRecaptcha is false there).
      const primed = recaptchaPrimeRef.current;
      recaptchaPrimeRef.current = null;

      const recaptchaToken = await resolveAuthRecaptchaToken({
        enabled: rcEnabled,
        siteKey: rcSiteKey,
        action: recaptchaAction,
        primed,
        getToken: getRecaptchaToken,
      });

      if (shouldBlockAuthWithoutRecaptcha(rcEnabled, recaptchaToken)) {
        setError(t("error_recaptcha_failed"));
        return;
      }

      if (isSignInMode) {
        await login(creds.email, creds.password, recaptchaToken);
      } else {
        await register(
          creds.email,
          creds.password,
          creds.name || undefined,
          recaptchaToken,
          countryCode || undefined,
        );
      }
      applyPostAuthRedirect(getPostAuthRedirectPath(language), setLocation);
    } catch (err) {
      const code = err instanceof ApiRequestError ? err.code : undefined;
      const message = err instanceof Error ? err.message : undefined;
      setError(translateClientError(t, code, message));
    } finally {
      setLoading(false);
    }
  };

  const submitDisabled = loading || (!isSignIn && !acceptedTerms);

  return (
    <>
      <SEOHead
        title={seo.title}
        description={seo.description}
        lang={seo.lang}
        canonicalPath={seo.canonicalPath}
        noIndex
        ogImage={seo.ogImage}
        ogImageAlt={seo.ogImageAlt}
      />
      <AuthPageShell side={isSignIn ? "login" : "register"}>
        <AuthTabs mode={mode} onSwitch={switchAuthMode} />
        <AuthHead
          icon={isSignIn ? "lock" : "user"}
          title={isSignIn ? t("auth_welcome_back") : t("auth_create_account")}
          lead={isSignIn ? t("auth_signin_subtitle") : t("auth_signup_subtitle")}
        />

        <SocialAuthButtons
          language={language}
          mode={mode}
          googleEnabled={googleEnabled}
          loading={socialSettingsLoading}
        />
        {!socialSettingsLoading && !googleEnabled ? (
          <div style={{ height: 28 }} />
        ) : null}

        <form onSubmit={handleSubmit} autoComplete="on" key={mode}>
          <div className={isSignIn ? undefined : "auth-row"}>
          {!isSignIn ? (
            <AuthField id="name" label={t("auth_name_label")} optional={t("auth_name_optional")}>
              <AuthInput
                icon="user"
                id="name"
                name="name"
                type="text"
                placeholder={t("auth_name_placeholder")}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onInput={(e) => syncFieldFromInput("name", e.currentTarget.value)}
                autoComplete="name"
                disabled={loading}
              />
            </AuthField>
          ) : null}

          <AuthField id="email" label={t("email")}>
            <AuthInput
              icon="mail"
              id="email"
              name="email"
              type="email"
              placeholder={t("auth_email_placeholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onInput={(e) => syncFieldFromInput("email", e.currentTarget.value)}
              required
              autoComplete={isSignIn ? "username" : "email"}
              disabled={loading}
            />
          </AuthField>
          </div>

          <AuthField
            id="password"
            label={t("auth_password_label")}
            hint={
              isSignIn ? (
                <Link href={`/${language}/forgot-password`}>{t("forgot_password_link")}</Link>
              ) : undefined
            }
          >
            <AuthInput
              icon="lock"
              password
              inputRef={passwordRef}
              id="password"
              name="password"
              placeholder={isSignIn ? t("auth_password_placeholder_signin") : t("auth_password_placeholder_signup")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onInput={(e) => syncFieldFromInput("password", e.currentTarget.value)}
              required
              minLength={isSignIn ? 1 : 6}
              autoComplete={isSignIn ? "current-password" : "new-password"}
              disabled={loading}
            />
            {!isSignIn && password.length > 0 ? (
              <PasswordRequirements password={password} className="kv-pwreq" />
            ) : null}
          </AuthField>

          {!isSignIn ? (
            <AuthField id="country" label={t("auth_country_label")} optional={t("auth_name_optional")}>
              <UserCountrySelect
                id="country"
                value={countryCode}
                onValueChange={setCountryCode}
                preferredCode={geoCountryHint}
                placeholder={t("auth_country_placeholder")}
                searchPlaceholder={t("auth_country_search")}
                emptySearchLabel={t("auth_country_search_empty")}
                emptyLabel={t("account_country_unset")}
                disabled={loading}
                size="lg"
                skin="kvd"
                triggerClassName="kv-select-trigger"
              />
            </AuthField>
          ) : null}

          <AuthAlert>{error}</AuthAlert>

          {!isSignIn ? (
            <label className="check" htmlFor="accept-terms">
              <input
                id="accept-terms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                disabled={loading}
              />
              <span>
                {t("auth_accept_terms_lead")}{" "}
                <a href={`/${language}/terms`} target="_blank" rel="noopener noreferrer">
                  {t("terms")}
                </a>{" "}
                {t("auth_accept_terms_and")}{" "}
                <a href={`/${language}/privacy`} target="_blank" rel="noopener noreferrer">
                  {t("auth_privacy_link")}
                </a>
              </span>
            </label>
          ) : null}

          <AuthSubmit
            loading={loading}
            disabled={submitDisabled}
            label={isSignIn ? t("sign_in") : t("sign_up")}
            loadingLabel={isSignIn ? t("auth_signing_in") : t("auth_creating_account")}
            onPointerDown={primeRecaptcha}
            onTouchStart={primeRecaptcha}
          />
        </form>

        <p className="auth-alt">
          {isSignIn ? (
            <>
              {t("auth_no_account")}{" "}
              <a
                href={`/${language}/sign-up`}
                onClick={(e) => {
                  e.preventDefault();
                  switchAuthMode("sign-up");
                }}
              >
                {t("auth_sign_up_free")}
              </a>
            </>
          ) : (
            <>
              {t("auth_have_account")}{" "}
              <a
                href={`/${language}/sign-in`}
                onClick={(e) => {
                  e.preventDefault();
                  switchAuthMode("sign-in");
                }}
              >
                {t("sign_in")}
              </a>
            </>
          )}
        </p>
      </AuthPageShell>
    </>
  );
}
