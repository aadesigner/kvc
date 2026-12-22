import type { ReactNode } from "react";
import { useTranslation } from "@/i18n/context";
import { PrefetchLink } from "@/components/prefetch-link";
import { Crumbs, type Crumb } from "@/components/kvd/blocks";
import { KvdIcon } from "@/components/kvd/sprite";
import { dashboardPath } from "@/lib/dashboard-nav";
import { cn } from "@/lib/utils";

export type ReportFact = {
  label: string;
  value: string;
  tone?: "bad" | "ok";
  /** Optional color class for the value (e.g. mileage tier). */
  valueClass?: string;
};

const INTL_LOCALE: Record<string, string> = { en: "en-GB", ru: "ru-RU", ar: "ar-u-nu-latn" };

/** "18 Apr 2025" in the report language (Western digits for Arabic). */
export function formatReportDate(iso: string | null | undefined, language: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return d.toLocaleDateString(INTL_LOCALE[language] ?? "en-GB", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return null;
  }
}

/**
 * Signed-in report document head — crumbs, identity, actions, key facts.
 * Photo stays modest here; the hero gallery owns the large images.
 */
export function ReportHead({
  crumbs,
  title,
  vin,
  photo,
  issuedAt,
  facts,
  shareTargetId,
  score,
}: {
  crumbs: Crumb[];
  title: string;
  vin: string;
  photo?: string | null;
  issuedAt?: string | null;
  facts: ReportFact[];
  shareTargetId: string;
  /** Compact rating — sits on the identity row (not its own band). */
  score?: ReactNode;
}) {
  const { t, language } = useTranslation();
  const issued = formatReportDate(issuedAt, language);

  return (
    <section className="rp-head print:hidden">
      <div className="wrap">
        <Crumbs items={crumbs} />

        <div className="rp-row">
          <div className="rp-id">
            {photo ? (
              <figure className="rp-ph">
                <img src={photo} alt="" loading="eager" decoding="async" />
                <figcaption className="rp-ok">{t("kv_rp_verified")}</figcaption>
              </figure>
            ) : null}
            <div className="rp-id-copy">
              <p className="rp-kicker">{t("kv_rp_report_label")}</p>
              <h1>
                <bdi dir="ltr">{title}</bdi>
              </h1>
              <p className="rp-meta">
                <span className="mono">VIN {vin}</span>
                {issued ? (
                  <>
                    <span className="rp-dot" aria-hidden />
                    <span>{t("kv_rp_issued").replace("{date}", issued)}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <div className="rp-aside">
            {score ? <div className="rp-score">{score}</div> : null}
            <div className="rp-actions">
              <button type="button" className="btn btn-line" onClick={() => window.print()}>
                <KvdIcon name="file" size={16} />
                {t("kv_rp_print")}
              </button>
              <button
                type="button"
                className="btn btn-dark"
                onClick={() =>
                  document.getElementById(shareTargetId)?.scrollIntoView({ behavior: "smooth", block: "center" })
                }
              >
                <KvdIcon name="share" size={16} />
                {t("kv_rp_share")}
              </button>
            </div>
          </div>
        </div>

        {facts.length > 0 ? (
          <dl className="rp-facts">
            {facts.map((f) => (
              <div key={f.label} className={cn(f.tone)}>
                <dt>{f.label}</dt>
                <dd className={f.valueClass}>
                  {f.label === t("kv_rp_f_owners") && !(Number(f.value) >= 1) ? "1" : f.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  );
}

/** Closing banner of the report (design reference `.rp-end`). */
export function ReportEnd() {
  const { t, language } = useTranslation();
  return (
    <section className="rp-end print:hidden">
      <div className="wrap rp-end-in">
        <div>
          <h2>{t("kv_rp_end_h")}</h2>
          <p>{t("kv_rp_end_p")}</p>
        </div>
        <div className="rp-end-a">
          <PrefetchLink className="btn btn-shine" href={dashboardPath(language, "reports")}>
            {t("kv_rp_end_check")} <KvdIcon name="arrow" size={16} />
          </PrefetchLink>
          <PrefetchLink className="btn btn-line" href={dashboardPath(language, "reports")}>
            {t("kv_rp_end_all")}
          </PrefetchLink>
        </div>
      </div>
    </section>
  );
}
