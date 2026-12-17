import { CoTop, CoFoot } from "@/components/kvd/checkout-chrome";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/i18n/context";
import { useAuth } from "@/lib/auth-context";
import { refreshClientAreaAfterUnlock } from "@/lib/client-area-queries";
import { getCreditPack, isCreditPackId } from "@/lib/creditPacks";
import { DEFAULT_PRICING } from "@/lib/pricing-defaults";
import { useDisplayPrice } from "@/hooks/use-display-price";
import {
  AUTH_RETURN_PATH_KEY,
  clearPaypalCreditPackSession,
  markPaypalCreditPackAwaitingApproval,
  markPaypalCreditPackCapturePending,
  readPaypalCreditPackSession,
  shouldResumePaypalCreditPackCapture,
} from "@/lib/checkout-vin-flow";
import {
  checkoutPublicSettingsQueryOptions,
  isPublicPaymentSettingsHydrated,
  shouldShowPaymentNotConfigured,
  withStickyPaymentGateways,
} from "@/lib/public-settings";
import { useQueryRecovery } from "@/hooks/use-query-recovery";
import { translateClientError } from "@/lib/translate-client-error";
import {
  clearPokCheckoutSession,
  confirmPokOrderWithRetry,
  markPokCheckoutAwaitingConfirm,
  readPokCheckoutSession,
  writePokCheckoutSession,
} from "@/lib/pok-checkout-confirm";
import { Button } from "@/components/ui/button";
import { SEOHead } from "@/components/seo";
import { CheckoutPaymentLogos, usePreloadCheckoutPaymentLogos } from "@/components/checkout-payment-logos";
import { PokGuestCheckout } from "@/components/pok-guest-checkout";
import {
  ArrowLeft, CreditCard, Loader2, Lock,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";
import { KvdIcon } from "@/components/kvd/sprite";
import { isPaypalHiddenForCheckout } from "@/lib/payment-method-policy";
import { preconnectPokHosts } from "@/lib/pok-preconnect";
import { trackGoogleAdsPurchase } from "@/lib/google-ads";

type PublicSettings = {
  paypalClientId: string | null;
  pokEnabled?: boolean;
  pokEnv?: "staging" | "production";
};

type Props = { params: { lang: string } };

const PACK_FEATURES = [
  "full_vehicle_history",
  "pricing_feature_accidents",
  "mileage_verification",
  "credits_checkout_theft",
  "photos_available",
  "auction_history",
] as const;

export default function CreditsCheckout({ params }: Props) {
  const { t, language } = useTranslation();
  const { isSignedIn, isLoaded, user, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const { displayPrice: rawDisplayPrice, basePrice: catalogListPrice, currencySymbol } = useDisplayPrice();
  const [, setLocation] = useLocation();
  const { resolvedTheme } = useTheme();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
  const paypalHidden = isPaypalHiddenForCheckout({
    language,
    countryCode: user?.countryCode,
  });
  const singleUnit = rawDisplayPrice && rawDisplayPrice > 0
    ? rawDisplayPrice
    : DEFAULT_PRICING.discountPrice;
  /** Packs are compared with the list price (e.g. $24.99), so the shown discount is the total saving. */
  const listUnit = Math.max(singleUnit, catalogListPrice ?? DEFAULT_PRICING.basePrice);

  const packId = useMemo(() => {
    const q = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
    const raw = q.get("pack");
    return isCreditPackId(raw) ? raw : null;
  }, []);

  const pack = packId ? getCreditPack(packId) : null;

  const {
    data: pubSettingsRaw,
    isLoading: pubSettingsLoading,
    isError: pubSettingsError,
    isFetching: pubSettingsFetching,
    dataUpdatedAt: pubSettingsUpdatedAt,
    refetch: refetchPubSettings,
  } = useQuery({
    ...checkoutPublicSettingsQueryOptions(),
  });
  useQueryRecovery(pubSettingsError, pubSettingsFetching, refetchPubSettings);
  usePreloadCheckoutPaymentLogos(true);
  const pubSettings = useMemo(
    () => withStickyPaymentGateways(pubSettingsRaw as PublicSettings | undefined) as PublicSettings | undefined,
    [pubSettingsRaw],
  );
  const paymentSettingsHydrated = isPublicPaymentSettingsHydrated(pubSettings, {
    isLoading: pubSettingsLoading,
    dataUpdatedAt: pubSettingsUpdatedAt,
  });
  const showPaymentNotConfiguredBanner = shouldShowPaymentNotConfigured(pubSettings, {
    isLoading: pubSettingsLoading,
    isFetching: pubSettingsFetching,
    isError: pubSettingsError,
    dataUpdatedAt: pubSettingsUpdatedAt,
  });
  const paypalReady = !!pubSettings?.paypalClientId && !paypalHidden;
  const pokEnabled = !!pubSettings?.pokEnabled;
  const [payMethod, setPayMethod] = useState<"paypal" | "card">(paypalHidden ? "card" : "paypal");
  const [status, setStatus] = useState<"idle" | "creating" | "paying" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [paymentStarted, setPaymentStarted] = useState(false);
  const [pokOrderId, setPokOrderId] = useState<string | null>(null);
  const [pokSdkEnv, setPokSdkEnv] = useState<"staging" | "production">("production");
  const pokOrderIdRef = useRef<string | null>(null);
  const pokConfirmingRef = useRef(false);
  const pokCreatingRef = useRef(false);
  const pokResumeAttemptedRef = useRef(false);
  const paypalReturnHandledRef = useRef(false);
  const paypalResumeAttemptedRef = useRef(false);

  const paypalContainerRef = useRef<HTMLDivElement>(null);
  const paypalInstanceRef = useRef<{ close: () => void } | null>(null);
  const pendingOrderRef = useRef<string | null>(null);
  const activeRef = useRef(true);
  const finalizeRef = useRef<(orderId: string) => Promise<void>>(async () => {});

  useEffect(() => {
    if (paypalHidden || (pokEnabled && !paypalReady)) setPayMethod("card");
  }, [pokEnabled, paypalReady, paypalHidden]);

  useEffect(() => {
    if (!pokEnabled) return;
    preconnectPokHosts();
  }, [pokEnabled]);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      paypalInstanceRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      if (packId) {
        sessionStorage.setItem(AUTH_RETURN_PATH_KEY, `/${language}/credits/checkout?pack=${packId}`);
      }
      setLocation(`/${language}/sign-up`);
    }
  }, [isLoaded, isSignedIn, language, packId, setLocation]);

  useEffect(() => {
    if (!pubSettings?.paypalClientId) return;
    // Reuse the normal checkout SDK when already loaded (same client id / USD).
    if (window.paypal || document.getElementById("paypal-sdk") || document.getElementById("paypal-sdk-credits")) {
      return;
    }
    const script = document.createElement("script");
    script.id = "paypal-sdk-credits";
    script.src = `https://www.paypal.com/sdk/js?client-id=${pubSettings.paypalClientId}&currency=USD&intent=capture&components=buttons&disable-funding=card,credit,paylater,venmo`;
    script.async = true;
    document.body.appendChild(script);
  }, [pubSettings?.paypalClientId]);

  const finalizeCapture = useCallback(async (orderId: string) => {
    setStatus("paying");
    setErrorMsg("");
    try {
      const resp = await fetch(`${basePath}/api/payments/capture-credit-pack-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ orderId }),
      });
      const data = await resp.json() as {
        success?: boolean;
        error?: string;
        code?: string;
        creditBalance?: number;
        amount?: number;
        currency?: string;
      };
      if (!resp.ok || !data.success) {
        setErrorMsg(translateClientError(t, data.code, data.error) || t("checkout_error_capture"));
        setStatus("error");
        return;
      }
      clearPaypalCreditPackSession();
      // Google Ads purchase — only after the server confirmed the PayPal capture.
      if (data.amount != null && data.currency) {
        trackGoogleAdsPurchase({
          transactionId: orderId,
          value: data.amount,
          currency: data.currency,
          email: user?.email,
        });
      }
      setStatus("success");
      refreshClientAreaAfterUnlock(queryClient);
      await refreshUser();
    } catch {
      setErrorMsg(t("checkout_error_capture"));
      setStatus("error");
    }
  }, [basePath, queryClient, refreshUser, t, user?.email]);

  const finalizePokCapture = useCallback(async (orderId: string) => {
    if (pokConfirmingRef.current) return;
    pokConfirmingRef.current = true;
    setStatus("paying");
    setErrorMsg("");
    try {
      const outcome = await confirmPokOrderWithRetry(
        () => fetch(`${basePath}/api/payments/confirm-pok-credit-pack-order`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ orderId }),
        }),
        { shouldContinue: () => activeRef.current },
      );
      if (!activeRef.current) return;
      if (!outcome.ok) {
        const code = outcome.data.code ?? "";
        const terminal =
          outcome.data.retryable === false
          || code === "PAYMENT_NOT_FOUND"
          || code === "WRONG_PAYMENT_KIND"
          || code === "PAYMENT_AMOUNT_MISMATCH";
        if (terminal) {
          clearPokCheckoutSession();
          pokOrderIdRef.current = null;
          setPokOrderId(null);
        }
        // Otherwise keep orderId — pack may already be paid at POK; let the user retry confirm.
        setErrorMsg(translateClientError(t, outcome.data.code, outcome.data.error) || t("checkout_error_capture"));
        setStatus("error");
        setPaymentStarted(false);
        return;
      }
      clearPokCheckoutSession();
      // Google Ads purchase — only after the server confirmed the POK payment.
      if (outcome.data.amount != null && outcome.data.currency) {
        trackGoogleAdsPurchase({
          transactionId: orderId,
          value: outcome.data.amount,
          currency: outcome.data.currency,
          email: user?.email,
        });
      }
      setStatus("success");
      refreshClientAreaAfterUnlock(queryClient);
      await refreshUser();
    } catch {
      setErrorMsg(t("checkout_error_capture"));
      setStatus("error");
      setPaymentStarted(false);
    } finally {
      pokConfirmingRef.current = false;
    }
  }, [basePath, queryClient, refreshUser, t, user?.email]);

  useLayoutEffect(() => {
    finalizeRef.current = finalizeCapture;
  }, [finalizeCapture]);

  // PayPal full-page return (?token=ORDER_ID) after mobile/redirect checkout.
  // Always finalize capture even under card-only UI — buyer already approved PayPal.
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !packId) return;
    if (paypalReturnHandledRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token")?.toUpperCase() ?? "";
    if (!/^[A-Z0-9]{8,20}$/.test(token)) return;

    paypalReturnHandledRef.current = true;
    paypalResumeAttemptedRef.current = true;

    const clean = new URL(window.location.href);
    clean.searchParams.delete("token");
    clean.searchParams.delete("PayerID");
    window.history.replaceState({}, "", clean.pathname + clean.search);

    if (user?.id) markPaypalCreditPackCapturePending(token, packId, user.id);
    setPaymentStarted(true);
    void finalizeCapture(token);
  }, [isLoaded, isSignedIn, packId, finalizeCapture, user?.id]);

  // Resume capture after refresh if user approved PayPal but capture did not finish.
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !packId) return;
    if (paypalResumeAttemptedRef.current || paypalReturnHandledRef.current) return;
    const session = readPaypalCreditPackSession(user?.id);
    if (!session || session.packId !== packId || !shouldResumePaypalCreditPackCapture(session)) return;

    paypalResumeAttemptedRef.current = true;
    setPaymentStarted(true);
    void finalizeCapture(session.orderId);
  }, [isLoaded, isSignedIn, packId, finalizeCapture]);

  const mountPaypal = useCallback(async (orderId: string) => {
    // Settings can still be loading after create-order succeeds (server uses env secrets).
    let clientId = pubSettings?.paypalClientId ?? null;
    if (!clientId) {
      try {
        const r = await refetchPubSettings();
        clientId = r.data?.paypalClientId ?? null;
      } catch {
        clientId = null;
      }
    }
    if (!clientId) {
      setErrorMsg(t("checkout_error_payment_create"));
      setStatus("error");
      setPaymentStarted(false);
      return;
    }
    if (!document.getElementById("paypal-sdk") && !document.getElementById("paypal-sdk-credits") && !window.paypal) {
      const script = document.createElement("script");
      script.id = "paypal-sdk-credits";
      script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=USD&intent=capture&components=buttons`;
      script.async = true;
      document.body.appendChild(script);
    }
    let attempts = 0;
    while (!window.paypal && attempts < 40) {
      await new Promise((r) => setTimeout(r, 200));
      attempts++;
    }
    if (!window.paypal || !paypalContainerRef.current) {
      setErrorMsg(t("checkout_error_paypal_load"));
      setStatus("error");
      return;
    }

    paypalInstanceRef.current?.close();
    pendingOrderRef.current = orderId;
    setPaymentStarted(true);
    setStatus("idle");
    if (packId && user?.id) {
      markPaypalCreditPackAwaitingApproval(orderId, packId, user.id);
    }

    const fundingSource = window.paypal!.FUNDING?.PAYPAL;
    const buttons = window.paypal!.Buttons({
      ...(fundingSource ? { fundingSource } : {}),
      style: {
        layout: "vertical",
        color: resolvedTheme === "dark" ? "white" : "blue",
        shape: "pill",
        label: "paypal",
        tagline: false,
        height: 42,
      },
      createOrder: () => {
        const id = pendingOrderRef.current;
        if (!id) throw new Error("Order not ready");
        return id;
      },
      onApprove: async (data: { orderID: string }) => {
        pendingOrderRef.current = null;
        if (packId && user?.id) {
          markPaypalCreditPackCapturePending(data.orderID, packId, user.id);
        }
        await finalizeRef.current(data.orderID);
      },
      onError: () => {
        if (!activeRef.current) return;
        setErrorMsg(t("checkout_error_payment_failed"));
        setStatus("error");
      },
      onCancel: () => {
        setPaymentStarted(false);
        setStatus("idle");
        paypalInstanceRef.current?.close();
        if (paypalContainerRef.current) paypalContainerRef.current.innerHTML = "";
      },
    });
    paypalInstanceRef.current = buttons;
    paypalContainerRef.current.innerHTML = "";
    await buttons.render(paypalContainerRef.current);
  }, [pubSettings?.paypalClientId, refetchPubSettings, resolvedTheme, t, packId]);

  useEffect(() => {
    if (!pokEnabled || pokResumeAttemptedRef.current || pokConfirmingRef.current) return;
    const session = readPokCheckoutSession(user?.id);
    if (!session || session.kind !== "credit_pack") return;
    if (session.phase !== "confirm") return;
    if (pokOrderId) return;

    pokResumeAttemptedRef.current = true;
    pokOrderIdRef.current = session.orderId;
    setPokOrderId(session.orderId);
    setPayMethod("card");
    setPaymentStarted(true);
    void finalizePokCapture(session.orderId);
  }, [pokEnabled, pokOrderId, finalizePokCapture, user?.id]);

  const handleStartPayment = async () => {
    if (!pack) return;
    if (!paymentSettingsHydrated) return;

    // Confirm retry after POK success but failed server finalize.
    if (
      status === "error"
      && pokOrderId
      && pokEnabled
      && readPokCheckoutSession(user?.id)?.phase === "confirm"
    ) {
      void finalizePokCapture(pokOrderIdRef.current ?? pokOrderId);
      return;
    }

    // Order already created — remount form, do not create a second POK charge.
    if (pokEnabled && pokOrderId && readPokCheckoutSession(user?.id)?.phase === "created") {
      setPaymentStarted(true);
      setStatus("idle");
      setErrorMsg("");
      return;
    }

    const usePokCard = pokEnabled && (payMethod === "card" || paypalHidden);
    if (paypalHidden && !pokEnabled) {
      setErrorMsg(t("checkout_error_payment_create"));
      setStatus("error");
      return;
    }
    if (paypalHidden && payMethod !== "card") setPayMethod("card");

    if (usePokCard) {
      if (pokCreatingRef.current) return;
      pokCreatingRef.current = true;
      setStatus("creating");
      setErrorMsg("");
      setPaymentStarted(true);
      try {
        const resp = await fetch(`${basePath}/api/payments/create-pok-credit-pack-order`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ packId: pack.id }),
        });
        const data = await resp.json() as { orderId?: string; error?: string; code?: string; pokEnv?: string };
        if (!resp.ok || !data.orderId) {
          setErrorMsg(translateClientError(t, data.code, data.error) || t("checkout_error_payment_create"));
          setStatus("error");
          setPaymentStarted(false);
          return;
        }
        pokOrderIdRef.current = data.orderId;
        setPokOrderId(data.orderId);
        setPokSdkEnv(
          data.pokEnv === "staging" || data.pokEnv === "production"
            ? data.pokEnv
            : (pubSettings?.pokEnv === "staging" ? "staging" : "production"),
        );
        if (user?.id) {
          writePokCheckoutSession({
            orderId: data.orderId,
            userId: user.id,
            kind: "credit_pack",
            phase: "created",
          });
        }
        setStatus("idle");
      } catch {
        setErrorMsg(t("checkout_error_payment_create"));
        setStatus("error");
        setPaymentStarted(false);
      } finally {
        pokCreatingRef.current = false;
      }
      return;
    }

    if (!paypalReady) {
      if (!paymentSettingsHydrated) return;
      setErrorMsg(t("checkout_error_payment_create"));
      setStatus("error");
      setPaymentStarted(false);
      return;
    }
    setStatus("creating");
    setErrorMsg("");
    try {
      const resp = await fetch(`${basePath}/api/payments/create-credit-pack-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ packId: pack.id }),
      });
      const data = await resp.json() as { orderId?: string; error?: string; code?: string };
      if (!resp.ok || !data.orderId) {
        setErrorMsg(translateClientError(t, data.code, data.error) || t("checkout_error_payment_create"));
        setStatus("error");
        return;
      }
      await mountPaypal(data.orderId);
    } catch {
      setErrorMsg(t("checkout_error_payment_create"));
      setStatus("error");
    }
  };

  if (!isLoaded || !isSignedIn) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!pack) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <p className="font-semibold">{t("credits_checkout_invalid_pack")}</p>
        <Button onClick={() => setLocation(`/${language}/pricing`)}>{t("pricing")}</Button>
      </div>
    );
  }

  const separateTotal = listUnit * pack.credits;
  const discountAmount = Math.max(0, separateTotal - pack.totalPrice);
  const showComparePrice = discountAmount > 0.01;
  const unitLabel = `${currencySymbol}${pack.unitPrice.toFixed(2)}`;
  const [unitWhole, unitFraction] = pack.unitPrice.toFixed(2).split(".");
  /** POK charged but server confirm failed — retry confirm, do not create a second order. */
  const pokAwaitingConfirmRetry =
    payMethod === "card"
    && pokEnabled
    && !!pokOrderId
    && status === "error"
    && readPokCheckoutSession(user?.id)?.phase === "confirm";

  const perReportOff =
    listUnit > pack.unitPrice ? Math.round((1 - pack.unitPrice / listUnit) * 100) : 0;
  const packTitle = t("credits_checkout_pack_title").replace("{n}", String(pack.credits));

  const switchMethod = (next: "paypal" | "card") => {
    if (payMethod === next) return;
    paypalInstanceRef.current?.close();
    if (paypalContainerRef.current) paypalContainerRef.current.innerHTML = "";
    clearPokCheckoutSession();
    setPaymentStarted(false);
    setPokOrderId(null);
    setPayMethod(next);
    setErrorMsg("");
    setStatus("idle");
  };

  return (
    <div className="cp-root">
      <CoTop steps={[t("pricing"), t("checkout_step_pay"), t("checkout_step_done")]} current={status === "success" ? 2 : 1} />
      <SEOHead
        title={t("credits_checkout_title")}
        description={t("credits_checkout_desc")}
        lang={language}
        canonicalPath={`/${language}/credits/checkout`}
      />

      <main id="main" className="co cp-page">
        <div className="wrap">
          <button
            type="button"
            onClick={() => setLocation(`/${language}/pricing`)}
            className="cp-back"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t("credits_checkout_back_pricing")}
          </button>
          <h1 className="cp-h1">{t("credits_checkout_title")}</h1>
          <p className="co-lead">{t("credits_checkout_desc")}</p>

          <div className="co-grid">
            {/* Pack details */}
            <div className="co-main">
              <section className="cp-hero" aria-labelledby="cp-pack">
                <div className="cp-hero-top">
                  <span className="cp-chip">{t("credits_checkout_badge")}</span>
                  {pack.id === "pack5" ? <span className="cp-pop">{t("pricing_best_value")}</span> : null}
                </div>
                <h2 id="cp-pack" className="cp-hero-t">{t(`pricing_plan_${pack.id}_title`)}</h2>
                <div className="cp-hero-price" dir="ltr">
                  {listUnit > pack.unitPrice ? (
                    <s>{currencySymbol}{listUnit.toFixed(2)}</s>
                  ) : null}
                  <b>
                    <i>{currencySymbol}</i>{unitWhole}<em>.{unitFraction}</em>
                  </b>
                  <span>{t("per_report")}</span>
                </div>
                {perReportOff > 0 ? (
                  <span className="cp-off">{t("pricing_save").replace("{n}", String(perReportOff))}</span>
                ) : null}
                <p className="cp-hero-note">
                  <KvdIcon name="check" size={16} />
                  {t("pricing_credits_never_expire")}
                </p>
              </section>

              <section className="co-card cp-feat" aria-labelledby="cp-feat-h">
                <div className="co-h"><h2 id="cp-feat-h">{t("credits_checkout_what_you_get")}</h2></div>
                <ul className="cp-list">
                  {PACK_FEATURES.map((key) => (
                    <li key={key}>
                      <span className="cp-tick" aria-hidden="true"><KvdIcon name="check" size={12} /></span>
                      {t(key)}
                    </li>
                  ))}
                </ul>
              </section>

              <p className="cp-notice">
                <KvdIcon name="shield" size={16} />
                <span>{t("credits_checkout_credit_notice").replace("{n}", String(pack.credits))}</span>
              </p>
            </div>

            {/* Order + payment */}
            <div className="co-right">
              <aside className="co-sum" aria-label={t("order_summary")}>
                <div className="co-sum-in">
                  <h2>{t("order_summary")}</h2>
                  <p className="co-rtitle">{packTitle}</p>

                  <dl className="co-lines cp-lines">
                    <div>
                      <dt>{t("credits_checkout_credits")}</dt>
                      <dd className="tabular-nums">{pack.credits}</dd>
                    </div>
                    {showComparePrice && (
                      <>
                        <div>
                          <dt>{t("checkout_standard_price")}</dt>
                          <dd className="cp-was tabular-nums">{currencySymbol}{separateTotal.toFixed(2)}</dd>
                        </div>
                        <div>
                          <dt>{t("discount")}</dt>
                          <dd className="cp-disc tabular-nums">−{currencySymbol}{discountAmount.toFixed(2)}</dd>
                        </div>
                      </>
                    )}
                    <div className="tot">
                      <dt>
                        {t("total")}
                        <small>{unitLabel} {t("per_report").toLowerCase()}</small>
                      </dt>
                      <dd className="tabular-nums">{currencySymbol}{pack.totalPrice.toFixed(2)}</dd>
                    </div>
                  </dl>

                  <section className="co-card cp-pay" aria-labelledby="cp-pay-h">
                    <div className="co-h"><h2 id="cp-pay-h">{t("kv_co_payment")}</h2></div>

                    {status === "success" ? (
                      <div className="cp-done">
                        <span className="cp-done-ic" aria-hidden="true"><KvdIcon name="check" size={28} /></span>
                        <p>{t("credits_checkout_success")}</p>
                        <button
                          type="button"
                          className="btn btn-dark btn-lg btn-block"
                          onClick={() => setLocation(`/${language}/dashboard`)}
                        >
                          {t("go_to_dashboard")}
                        </button>
                        <button
                          type="button"
                          className="btn btn-line btn-lg btn-block"
                          onClick={() => setLocation(`/${language}/checkout`)}
                        >
                          {t("check_vin_short")}
                        </button>
                      </div>
                    ) : (
                      <>
                        {status === "error" && errorMsg && (
                          <div className="co-err cp-err" role="alert">{errorMsg}</div>
                        )}

                        {pokEnabled && paypalReady && !paypalHidden && !pokAwaitingConfirmRetry && (
                          <div className="cp-seg" role="group" aria-label={t("kv_co_payment")}>
                            <button
                              type="button"
                              className={cn(payMethod === "paypal" && "on", payMethod === "paypal" && paymentStarted && "started")}
                              aria-pressed={payMethod === "paypal"}
                              onClick={() => switchMethod("paypal")}
                            >
                              {t("checkout_pay_method_paypal")}
                            </button>
                            <button
                              type="button"
                              className={cn(payMethod === "card" && "on", payMethod === "card" && paymentStarted && "started")}
                              aria-pressed={payMethod === "card"}
                              onClick={() => switchMethod("card")}
                            >
                              <CreditCard className="h-3.5 w-3.5" />
                              {t("checkout_pay_method_card")}
                            </button>
                          </div>
                        )}

                        {!paypalHidden && (
                          <div
                            ref={paypalContainerRef}
                            className={cn(
                              "[color-scheme:none] min-h-0",
                              (!paymentStarted || payMethod === "card") && "hidden",
                            )}
                          />
                        )}

                        {payMethod === "card" && pokOrderId && !pokAwaitingConfirmRetry && (
                          <PokGuestCheckout
                            orderId={pokOrderId}
                            pokEnv={pokSdkEnv}
                            onSuccess={() => {
                              const orderId = pokOrderIdRef.current ?? pokOrderId;
                              if (!orderId) return;
                              if (user?.id) {
                                markPokCheckoutAwaitingConfirm({
                                  orderId,
                                  userId: user.id,
                                  kind: "credit_pack",
                                });
                              }
                              void finalizePokCapture(orderId);
                            }}
                            onError={(err) => {
                              if (!err.i18nKey && !err.remount) return;
                              if (err.remount) {
                                clearPokCheckoutSession();
                                pokOrderIdRef.current = null;
                                setPokOrderId(null);
                                setPaymentStarted(false);
                              }
                              if (err.message) setErrorMsg(err.message);
                              setStatus("error");
                            }}
                          />
                        )}

                        {(!paymentStarted || pokAwaitingConfirmRetry) && (
                          <button
                            type="button"
                            className="btn btn-dark btn-lg btn-block cp-paybtn"
                            onClick={() => void handleStartPayment()}
                            disabled={
                              status === "creating"
                              || status === "paying"
                              || !paymentSettingsHydrated
                              || showPaymentNotConfiguredBanner
                            }
                          >
                            {status === "creating" || status === "paying" || !paymentSettingsHydrated ? (
                              <><Loader2 className="h-4 w-4 animate-spin" />{t("processing")}…</>
                            ) : pokAwaitingConfirmRetry ? (
                              <><Lock className="h-4 w-4" />{t("retry")}</>
                            ) : payMethod === "card" && pokEnabled ? (
                              <><CreditCard className="h-4 w-4" />{t("checkout_pay_by_card")}</>
                            ) : (
                              <><Lock className="h-4 w-4" />{t("checkout_pay_with_paypal")}</>
                            )}
                          </button>
                        )}

                        {showPaymentNotConfiguredBanner && (
                          <div className="cp-warn">{t("checkout_payment_not_configured")}</div>
                        )}

                        {status === "paying" && (
                          <div className="cp-proc">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            {t("processing_payment")}
                          </div>
                        )}

                        {(
                          (payMethod === "card" && pokEnabled)
                          || (payMethod === "paypal" && paypalReady && !paymentStarted)
                        ) && (
                          <div className={cn("cp-logos", payMethod === "paypal" && "cp-logos-pp")}>
                            <CheckoutPaymentLogos
                              provider={payMethod === "card" && pokEnabled ? "pok" : "paypal"}
                            />
                          </div>
                        )}
                      </>
                    )}
                  </section>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </main>
      <CoFoot />
    </div>
  );
}
