import { useTranslation } from "@/i18n/context";
import type { Language } from "@/lib/languages";
import { useLocation } from "wouter";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLookupVin } from "@workspace/api-client-react";
import { SEOHead } from "@/components/seo";
import { PrefetchLink } from "@/components/prefetch-link";
import { KvdIcon } from "@/components/kvd/sprite";

interface Props {
  params: { lang: string };
}

export default function VinProcessing({ params }: Props) {
  const { t, language } = useTranslation();
  const [, setLocation] = useLocation();
  const lookupVin = useLookupVin();
  const hasStarted = useRef(false);

  const [vin, setVin] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | undefined>(undefined);

  const runLookup = useCallback(() => {
    if (!vin) return;
    if (lookupVin.isError) lookupVin.reset();
    lookupVin.mutate(
      {
        data: {
          vin,
          paymentIntentId: paymentIntentId ?? null,
        },
      },
      {
        onSuccess: (result) => {
          sessionStorage.removeItem("pending_vin");
          setLocation(`/${language}/vin/${result.vin}`);
        },
      },
    );
  }, [vin, paymentIntentId, lookupVin, language, setLocation]);

  useEffect(() => {
    if (hasStarted.current) return;

    const searchParams = new URLSearchParams(window.location.search);
    const intentId = searchParams.get("payment_intent") || undefined;
    const pendingVin = sessionStorage.getItem("pending_vin") || searchParams.get("vin");

    if (!pendingVin) {
      setLocation(`/${language}/dashboard`);
      return;
    }

    hasStarted.current = true;
    setVin(pendingVin);
    setPaymentIntentId(intentId);
  }, [language, setLocation]);

  useEffect(() => {
    if (!vin || lookupVin.isPending || lookupVin.isSuccess || lookupVin.isError) return;
    runLookup();
  }, [vin, lookupVin.isPending, lookupVin.isSuccess, lookupVin.isError, runLookup]);

  const isError = lookupVin.isError;

  return (
    <>
      <SEOHead
        title={`${t("processing_payment")} — koreavincheck.com`}
        description={t("processing_desc")}
        lang={language as Language}
        noIndex
      />
      <section className="sec kv-maint">
        <div className="wrap">
          <div className="kv-maint-card" role="status" aria-live="polite">
            {isError ? (
              <>
                <span className="kv-maint-ic err"><KvdIcon name="alert" size={30} /></span>
                <h1>{t("processing_failed")}</h1>
                <p className="kv-maint-body">{t("processing_failed_desc")}</p>
                {vin ? <code className="kv-vin">{t("processing_vin_label")}: {vin}</code> : null}
                <div className="kv-maint-act">
                  <button type="button" className="btn btn-dark" onClick={() => runLookup()} disabled={lookupVin.isPending || !vin}>
                    {lookupVin.isPending ? t("processing_retrying") : t("processing_retry")}
                  </button>
                  <PrefetchLink className="btn btn-line" href={`/${language}/dashboard`}>{t("back_to_dashboard")}</PrefetchLink>
                </div>
              </>
            ) : (
              <>
                <span className={`kv-maint-ic${lookupVin.isSuccess ? " ok" : ""}`}>
                  {lookupVin.isSuccess ? <KvdIcon name="check" size={30} /> : <i className="kv-spin" aria-hidden="true" />}
                </span>
                <h1>{t("processing_payment")}</h1>
                <p className="kv-maint-body">{t("processing_desc")}</p>
                {vin ? <code className="kv-vin">{vin}</code> : null}
                <span className="pill neutral">{t("processing_retrieving_data")}</span>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
