import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useTranslation } from "@/i18n/context";
import type { Language } from "@/lib/languages";
import { useAuth } from "@/lib/auth-context";
import { AuthPageShell, AuthField, AuthInput, AuthAlert, AuthSubmit } from "@/components/auth-page-shell";
import { SEOHead } from "@/components/seo";
import { PasswordRequirements } from "@/components/password-requirements";
import { isPasswordStrongEnough, getPasswordErrorMessage } from "@/lib/password-policy";
import { translateClientError } from "@/lib/translate-client-error";
import { getPostAuthRedirectPath, applyPostAuthRedirect } from "@/lib/checkout-vin-flow";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function SetPasswordPage() {
  const { language, t } = useTranslation();
  const { user, isLoaded, isSignedIn, refreshUser } = useAuth();
  const [, setLocation] = useLocation();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setLocation(`/${language}/sign-in`);
      return;
    }
    if (user?.hasPassword) {
      applyPostAuthRedirect(getPostAuthRedirectPath(language), setLocation);
    }
  }, [isLoaded, isSignedIn, user?.hasPassword, language, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError(t("reset_passwords_mismatch"));
      return;
    }
    if (!isPasswordStrongEnough(password)) {
      setError(getPasswordErrorMessage(t, password));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${basePath}/api/auth/set-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({})) as { error?: string; code?: string };
      if (!res.ok) {
        setError(translateClientError(t, data.code, data.error));
        return;
      }
      await refreshUser();
      setDone(true);
      setTimeout(() => applyPostAuthRedirect(getPostAuthRedirectPath(language), setLocation), 2000);
    } catch {
      setError(t("error_network"));
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded || !isSignedIn || user?.hasPassword) {
    return (
      <div className="min-h-[calc(100dvh-64px)] flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <SEOHead
        title={`${t("set_password_title")} — koreavincheck.com`}
        description={t("set_password_subtitle")}
        lang={language as Language}
        noIndex
      />
      <AuthPageShell side="generic">
        {done ? (
          <>
            <h1>{t("set_password_done_title")}</h1>
            <p className="lead">{t("set_password_done_desc")}</p>
            <p className="form-ok on" role="status">{t("set_password_done_title")}</p>
          </>
        ) : (
          <>
            <h1>{t("set_password_title")}</h1>
            <p className="lead">{t("set_password_subtitle")}</p>

            <form onSubmit={handleSubmit} style={{ marginTop: 28 }}>
              <AuthField id="password" label={t("auth_password_label")}>
                <AuthInput
                  password
                  id="password"
                  placeholder={t("auth_password_placeholder_signup")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  disabled={loading}
                />
                {password.length > 0 ? <PasswordRequirements password={password} className="kv-pwreq" /> : null}
              </AuthField>

              <AuthField id="confirm" label={t("reset_confirm_label")}>
                <AuthInput
                  password
                  id="confirm"
                  placeholder={t("reset_confirm_placeholder")}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  autoComplete="new-password"
                  disabled={loading}
                />
              </AuthField>

              <AuthAlert>{error}</AuthAlert>

              <AuthSubmit
                loading={loading}
                disabled={loading || !isPasswordStrongEnough(password) || password !== confirm}
                label={t("set_password_submit")}
                loadingLabel={t("set_password_submitting")}
              />
            </form>
          </>
        )}
      </AuthPageShell>
    </>
  );
}