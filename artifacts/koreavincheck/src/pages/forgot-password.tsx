import { useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "@/i18n/context";
import { useRecaptcha } from "@/hooks/use-recaptcha";
import { AuthPageShell, AuthField, AuthInput, AuthAlert, AuthSubmit } from "@/components/auth-page-shell";
import { SEOHead, usePageSeo } from "@/components/seo";
import { translateClientError } from "@/lib/translate-client-error";
import { shouldBlockAuthWithoutRecaptcha, shouldWaitForAuthRecaptcha } from "@/lib/auth-email-submit";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function ForgotPasswordPage() {
  const { language, t } = useTranslation();
  const { getToken, enabled: rcEnabled, ready: rcReady } = useRecaptcha();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const seo = usePageSeo("forgot_password");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (shouldWaitForAuthRecaptcha(rcEnabled, rcReady)) {
      setError(t("error_recaptcha_loading"));
      return;
    }

    setLoading(true);
    try {
      const recaptchaToken = await getToken("forgot_password") ?? undefined;
      if (shouldBlockAuthWithoutRecaptcha(rcEnabled, recaptchaToken)) {
        setError(t("error_recaptcha_failed"));
        return;
      }

      const res = await fetch(`${basePath}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, recaptchaToken, lang: language }),
      });
      const data = await res.json().catch(() => ({})) as { error?: string; code?: string };
      if (!res.ok) {
        setError(translateClientError(t, data.code, data.error));
      } else {
        setSent(true);
      }
    } catch {
      setError(t("error_network"));
    } finally {
      setLoading(false);
    }
  };

  const submitDisabled = loading || (rcEnabled && !rcReady);

  return (
    <>
      <SEOHead
        title={seo.title}
        description={seo.description}
        lang={seo.lang}
        canonicalPath={seo.canonicalPath}
        noIndex
      />
      <AuthPageShell side="generic">
        {sent ? (
          <>
            <h1>{t("forgot_sent_title")}</h1>
            <p className="lead">{t("forgot_sent_desc").replace("{email}", email)}</p>
            <p className="form-ok on" role="status">{t("forgot_sent_title")}</p>
            <p className="auth-alt">
              <Link href={`/${language}/sign-in`}>{t("back_to_sign_in")}</Link>
            </p>
          </>
        ) : (
          <>
            <h1>{t("forgot_title")}</h1>
            <p className="lead">{t("forgot_subtitle")}</p>

            <form onSubmit={handleSubmit} style={{ marginTop: 28 }}>
              <AuthField id="email" label={t("email")}>
                <AuthInput
                  id="email"
                  type="email"
                  placeholder={t("auth_email_placeholder")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  disabled={loading}
                />
              </AuthField>

              <AuthAlert>{error}</AuthAlert>

              <AuthSubmit
                loading={loading}
                disabled={submitDisabled}
                label={t("forgot_send_button")}
                loadingLabel={t("forgot_sending")}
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