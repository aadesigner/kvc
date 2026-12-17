import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "@/i18n/context";
import { useAuth } from "@/lib/auth-context";
import { useVinLookupDisabledForUser } from "@/hooks/use-site-public-flags";
import { getVinValidationErrorKey } from "@/lib/vin-validation";
import { redirectGuestForVinCheckout, persistVinForCheckout, clearStoredPendingVin } from "@/lib/checkout-vin-flow";

const normalize = (raw: string) => raw.trim().toUpperCase().replace(/[\s-]/g, "");

/**
 * VIN entry → checkout hand-off shared by every VIN form on the public site.
 * Behaviour is identical to the original home page handler:
 *  validate → guests are sent to sign-in/up with the VIN remembered → signed-in users go to checkout.
 * No provider call happens here.
 */
export function useVinCheckout(options: { readUrlVin?: boolean } = {}) {
  const { t, language } = useTranslation();
  const [, setLocation] = useLocation();
  const { isSignedIn, user } = useAuth();
  const disabled = useVinLookupDisabledForUser(user?.isAdmin);
  const [vin, setVinState] = useState(() => {
    if (!options.readUrlVin || typeof window === "undefined") return "";
    const urlVin = new URLSearchParams(window.location.search).get("vin");
    return urlVin ? normalize(urlVin) : "";
  });
  const [error, setError] = useState("");

  const normalized = normalize(vin);

  useEffect(() => {
    if (normalized.length !== 17) return;
    const key = getVinValidationErrorKey(normalized);
    setError(key ? t(key) : "");
  }, [normalized, t]);

  const setVin = useCallback((v: string) => {
    setVinState(v);
    setError((e) => (e ? "" : e));
  }, []);

  const submit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (disabled) return;
      const v = normalize(vin);
      const validationKey = getVinValidationErrorKey(v);
      if (validationKey) {
        setError(t(validationKey));
        return;
      }
      setError("");
      if (!isSignedIn) {
        const authPath = redirectGuestForVinCheckout(v, language);
        if (authPath) setLocation(authPath);
        return;
      }
      const stored = persistVinForCheckout(v);
      if (!stored) clearStoredPendingVin();
      setLocation(`/${language}/checkout?vin=${encodeURIComponent(stored || v)}`);
    },
    [disabled, vin, t, isSignedIn, language, setLocation],
  );

  return { vin, setVin, error, disabled, submit };
}
