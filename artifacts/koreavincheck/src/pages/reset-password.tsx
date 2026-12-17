import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useTranslation } from "@/i18n/context";
import type { Language } from "@/lib/languages";
import { AuthPageShell, AuthField, AuthInput, AuthAlert, AuthSubmit } from "@/components/auth-page-shell";
import { SEOHead } from "@/components/seo";
import { PasswordRequirements } from "@/components/password-requirements";
import { isPasswordStrongEnough, getPasswordErrorMessage } from "@/lib/password-policy";
import { translateClientError } from "@/lib/translate-client-error";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function ResetPasswordPage() {
  const { language, t } = useTranslation();
  const [, setLocation] = useLocation();

  const token = new URLSearchParams(window.location.search).get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [tokenExpired, setTokenExpired] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      return;
    }
    fetch(`${basePath}/api/auth/reset-password?token=${encodeURIComponent(token)}`, {
      credentials: "include",
    })
      .then(r => r.json())
      .then((data: { valid?: boolean; expired?: boolean }) => {
        setTokenValid(data.valid ?? false);
        setTokenExpired(data.expired ?? false);
      })
      .catch(() => setTokenValid(false));
  }, [token]);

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
      const res = await fetch(`${basePath}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(translateClientError(t, data.code, data.error));
      } else {
        setDone(true);
        setTimeout(() => setLocation(`/${language}/sign-in`), 3000);
      }
    } catch {
      setError(t("error_network"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEOHead
        title={`${t("reset_title")} — koreavincheck.com`}
        description={t("reset_subtitle")}
        lang={language as Language}
        noIndex
      />
      <AuthPageShell side="generic">
        {done ? (
          <>
            <h1>{t("reset_done_title")}</h1>
            <p className="lead">{t("reset_done_desc")}</p>
            <p className="form-ok on" role="status">{t("reset_done_title")}</p>
          </>
        ) : tokenValid === null ? (
          <p className="lead" aria-busy="true">…</p>
        ) : tokenValid === false ? (
          <>
            <h1>{t("reset_title")}</h1>
            <AuthAlert>
              {tokenExpired ? t("reset_expired") : t("reset_invalid")}{" "}
              <Link href={`/${language}/forgot-password`} style={{ textDecoration: "underline" }}>
                {t("reset_request_new")}
              </Link>
              .
            </AuthAlert>
            <p className="auth-alt">
              <Link href={`/${language}/sign-in`}>{t("back_to_sign_in")}</Link>
            </p>
          </>
        ) : (
          <>
            <h1>{t("reset_title")}</h1>
            <p className="lead">{t("reset_subtitle")}</p>

            <form onSubmit={handleSubmit} style={{ marginTop: 28 }}>
              <AuthField id="password" label={t("reset_new_password_label")}>
                <AuthInput
                  password
                  id="password"
                  placeholder={t("reset_new_password_placeholder")}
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
                label={t("reset_submit")}
                loadingLabel={t("reset_submitting")}
              />
            </form>

            <p className="auth-alt">
              <Link href={`/${language}/sign-in`}>{t("back_to_sign_in")}</Link>
            </p>
          </>
        )}
      </AuthPageShell>
    </>
  );
}
